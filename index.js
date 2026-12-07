/**
 * Host half of the DSH 「菜单」 plugin.
 *
 * The plugin runs in the DSH node service process, not in the Electron main
 * process, so the menus themselves are drawn by the client. What lives here:
 *
 *   /dsh-restart/restart    stop the app and bring it back through a detached
 *                           helper (the job object would kill a plain spawn).
 *   /dsh-restart/resources  sampled memory / CPU of the DSH process tree, for
 *                           the 资源占用 panel.
 */
import { spawn } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { createInterface } from 'node:readline'
import os from 'node:os'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const logPath = join(tmpdir(), 'dsh-restart-host.log')

function log(message) {
  try {
    appendFileSync(logPath, `${new Date().toISOString()} ${message}\n`)
  } catch {}
}

function nodeExecutable() {
  const runtime = process.env.DSH_PRIMARY_RUNTIME
  if (runtime !== undefined && runtime.trim() !== '') {
    return join(runtime, 'dependencies', 'node', 'bin', process.platform === 'win32' ? 'node.exe' : 'node')
  }
  return null
}

function appExecutable() {
  const exe = process.execPath
  return /DeepSeek[ -]?Harness/i.test(exe) ? exe : null
}

function spawnHelper() {
  const exe = appExecutable()
  const nodePath = nodeExecutable()
  if (exe === null) {
    log('restart refused: not the desktop app')
    return false
  }
  if (nodePath === null) {
    log('restart refused: runtime node missing')
    return false
  }
  try {
    const helper = join(here, 'restart-helper.js')
    const child = spawn(nodePath, [helper, String(process.ppid), exe], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
      cwd: here,
    })
    child.on('error', (error) => log(`spawn error: ${String(error?.message ?? error)}`))
    child.unref()
    log(`helper spawned pid=${child.pid}`)
    return true
  } catch (error) {
    log(`spawn threw: ${String(error?.message ?? error)}`)
    return false
  }
}

function json(res, code, body) {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(body))
}

/* ------------------------------------------------------------------ sampler */

let sampler = null
let sample = null
let previous = null
let lastHit = 0

const GROUP_ORDER = ['主进程', '界面', '图形加速', '插件宿主', '辅助进程', '崩溃处理', '其他']

function classify(command) {
  const text = command ?? ''
  // The plugin host is a plain Electron child (`--expose-internals ...dsh-desktop-host`)
  // without a --type flag, so it has to be recognised before the fallback.
  if (text.includes('dsh-desktop-host')) return '插件宿主'
  if (text.includes('--type=renderer')) return '界面'
  if (text.includes('--type=gpu-process')) return '图形加速'
  if (text.includes('--type=crashpad-handler')) return '崩溃处理'
  if (text.includes('--type=utility')) return '辅助进程'
  if (text.includes('--type=')) return '其他'
  return '主进程'
}

function startSampler() {
  if (sampler !== null) return
  try {
    const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', join(here, 'resources.ps1')], {
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
    sampler = child
    const lines = createInterface({ input: child.stdout })
    lines.on('line', (line) => {
      const text = line.trim()
      if (!text.startsWith('{')) return
      try {
        sample = JSON.parse(text)
      } catch {}
    })
    child.on('exit', () => {
      if (sampler === child) sampler = null
    })
    child.on('error', () => {
      if (sampler === child) sampler = null
    })
  } catch (error) {
    log(`sampler spawn failed: ${String(error?.message ?? error)}`)
    sampler = null
  }
}

function stopSampler() {
  if (sampler === null) return
  try {
    sampler.removeAllListeners('exit')
    sampler.kill()
  } catch {}
  sampler = null
  sample = null
  previous = null
}

function summarize(current, before) {
  const cores = os.cpus()?.length ?? 1
  const at = current.ticks ?? Date.now()
  const groups = new Map()
  const next = new Map()
  let mem = 0
  let cpu = 0
  let count = 0

  for (const proc of current.procs ?? []) {
    const label = classify(proc.cmd)
    const row = groups.get(label) ?? { label, count: 0, mem: 0, cpu: 0 }
    row.count += 1
    row.mem += proc.mem
    count += 1
    mem += proc.mem

    let percent = 0
    const was = before?.get(proc.pid)
    if (was !== undefined) {
      const gap = at - was.t
      const delta = proc.k + proc.u - was.c
      if (gap > 200 && delta >= 0) percent = Math.max(0, (delta / 1e7) / (gap / 1000) / cores * 100)
    }
    row.cpu += percent
    cpu += percent
    next.set(proc.pid, { c: proc.k + proc.u, t: at })

    groups.set(label, row)
  }

  const rows = [...groups.values()].sort((a, b) => GROUP_ORDER.indexOf(a.label) - GROUP_ORDER.indexOf(b.label))

  return {
    sample: {
      at,
      total: current.total ?? 0,
      free: current.free ?? 0,
      count,
      mem,
      cpu,
      groups: rows.map((row) => ({ ...row, cpu: Math.round(row.cpu * 10) / 10 })),
    },
    next,
  }
}

/* ------------------------------------------------------------------- routes */

export const name = 'dsh-restart'
export const inject = ['webServer']

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/dsh-restart/restart',
    handler: (req, res) => {
      if (req.method !== 'POST') {
        json(res, 405, { ok: false, error: 'method-not-allowed' })
        return
      }
      if (appExecutable() === null) {
        json(res, 501, { ok: false, error: 'desktop-only', message: '重启只在 DSH 桌面端可用' })
        return
      }
      log('restart requested')
      const ok = spawnHelper()
      json(res, ok ? 200 : 500, { ok })
    },
  }), 'dsh-restart: restart route')


  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/dsh-restart/resources',
    handler: async (req, res) => {
      if (req.method !== 'GET') {
        json(res, 405, { ok: false, error: 'method-not-allowed' })
        return
      }
      if (appExecutable() === null) {
        json(res, 501, { ok: false, error: 'desktop-only' })
        return
      }
      lastHit = Date.now()
      startSampler()
      const deadline = Date.now() + 5000
      while (Date.now() < deadline) {
        if (sample !== null && Math.abs(Date.now() - (sample.ticks ?? 0)) < 4000) break
        await new Promise((resolve) => setTimeout(resolve, 60))
      }
      if (sample === null) {
        json(res, 503, { ok: false, error: 'sampling', message: '采样还没就绪' })
        return
      }
      const { sample: view, next } = summarize(sample, previous)
      previous = next
      json(res, 200, { ok: true, ...view })
    },
  }), 'dsh-restart: resources route')

  ctx.effect(() => {
    const watchdog = setInterval(() => {
      if (sampler !== null && Date.now() - lastHit > 12000) stopSampler()
    }, 4000)
    return () => {
      clearInterval(watchdog)
      stopSampler()
    }
  }, 'dsh-restart: sampler watchdog')
}
