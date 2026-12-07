/**
 * Detached relaunch helper.
 *
 * Runs on the bundled runtime node (image name `node.exe`), so the app kill
 * below cannot take it down. It stops the whole application tree — Electron main
 * plus the host process it spawned — waits for the images to disappear, then
 * starts the app again from the same executable and reports whether the new
 * process actually stayed alive.
 */
import { spawnSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { tmpdir } from 'node:os'

const logPath = join(tmpdir(), 'dsh-restart-helper.log')
const log = (message) => {
  try {
    appendFileSync(logPath, `${new Date().toISOString()} ${message}\n`)
  } catch {}
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const appPid = process.argv[2]
const appExe = process.argv[3]
const image = basename(appExe && appExe !== '' ? appExe : '')
if (!/deepseek|harness/i.test(image)) {
  log('refusing to stop ' + (image || '(no exe)') + ': not the DSH desktop app')
  process.exit(0)
}
log(`start self=${process.pid} appPid=${appPid} exe=${appExe}`)

// The host process carries a trimmed environment: resolve system tools by their
// absolute path instead of relying on PATH.
const sys32 = join(process.env.SystemRoot ?? 'C:\\WINDOWS', 'System32')
const taskkill = join(sys32, 'taskkill.exe')
const tasklist = join(sys32, 'tasklist.exe')
const powershell = join(sys32, 'WindowsPowerShell', 'v1.0', 'powershell.exe')

const aliveCount = () => {
  const probe = spawnSync(tasklist, ['/FI', 'IMAGENAME eq ' + image, '/NH'], { encoding: 'utf8', windowsHide: true })
  const text = String(probe.stdout ?? '')
  if (!text.includes(image)) return 0
  return text.split('\n').filter((line) => line.includes(image)).length
}

// Let the HTTP response reach the renderer before the app disappears.
await sleep(1200)

// Kill by image only: this helper is itself a node.exe descendant of the app,
// so a tree kill (/T) would take the helper down mid-restart and leave nothing
// to relaunch. The Electron image covers main, renderer, utility and the host.
const kill = spawnSync(taskkill, ['/F', '/IM', image], { encoding: 'utf8', windowsHide: true })
log(`taskkill image status=${kill.status} err=${String(kill.stderr ?? '').trim()}`)

// The host carries the same image name, so it is gone; a direct pid kill is a
// belt-and-braces pass in case it survived the image sweep.
if (appPid && appPid !== '') {
  const host = spawnSync(taskkill, ['/PID', appPid, '/F'], { encoding: 'utf8', windowsHide: true })
  log(`taskkill host status=${host.status} err=${String(host.stderr ?? '').trim()}`)
}

for (let attempt = 0; attempt < 80; attempt++) {
  if (aliveCount() === 0) break
  await sleep(250)
}
log(`app processes cleared (alive=${aliveCount()})`)

await sleep(800)

if (!appExe) {
  log('no executable path available')
  process.exit(0)
}

// Launch through the shell, not as our own child: the DSH host keeps its
// children in a kill-on-close job, so anything spawned here dies the moment the
// job is released — which is exactly what made "restart" look like "quit".
// explorer.exe is outside that job, so the app it opens survives.
const explorer = join(dirname(sys32), 'explorer.exe')
const shell = spawnSync(explorer, [appExe], { encoding: 'utf8', windowsHide: true })
log(`shell launch status=${shell.status} err=${String(shell.stderr ?? '').trim()}`)

let alive = 0
for (let attempt = 0; attempt < 15; attempt++) {
  await sleep(2000)
  alive = aliveCount()
  if (attempt === 0 || attempt === 4 || attempt === 14) log(`relaunch check +${(attempt + 1) * 2}s alive=${alive}`)
  if (alive > 0 && attempt >= 1) break
}

if (alive === 0) {
  log('shell launch did not stay up; falling back to Start-Process')
  try {
    const cwd = dirname(appExe)
    const script = `$p = Start-Process -FilePath '${appExe.replaceAll("'", "''")}' -WorkingDirectory '${cwd.replaceAll("'", "''")}' -PassThru; $p.Id`
    const launched = spawnSync(powershell, ['-NoProfile', '-NonInteractive', '-Command', script], {
      encoding: 'utf8',
      windowsHide: true,
      timeout: 20000,
    })
    log(`start-process status=${launched.status} pid=${String(launched.stdout ?? '').trim()} err=${String(launched.stderr ?? '').trim()}`)
    await sleep(4000)
    log(`fallback check alive=${aliveCount()}`)
  } catch (error) {
    log(`relaunch threw: ${String(error?.message ?? error)}`)
  }
}
