/**
 * Client half of the DSH 「菜单」 plugin.
 *
 * The desktop window draws its own caption menubar (应用 / 编辑) inside a
 * `[data-windows-menu]` shadow root. We join that menubar instead of inventing a
 * second chrome row, so the entry sits exactly where the app's own items sit and
 * inherits their size, hover and no-drag rules.
 *
 * Both pop-ups are drawn here: the host half of this plugin runs in the DSH node
 * service, not in the Electron main process, so it has no `Menu` to pop up with.
 * The menu copies the Windows menu metrics of the shell itself: 12px label,
 * 28px row, 12/11px panel padding, 20/22px item padding, 10px column gap and a
 * 17px separator block with a #d3e3fd hairline.
 */
window.__ModuleLoader__.load({
  id: '@manbaout-08/dsh-menu',
  factory(require) {
    const BUTTON_ID = 'dsh-restart-menubar'
    const MENU_HOST = '[data-windows-menu]'
    const LABEL = '菜单'
    const POPUP_ID = 'dsh-restart-popup'
    const STYLE_ID = 'dsh-restart-menu-style'
    const PANEL_ID = 'dsh-restart-monitor'
    const OVERLAY_ID = 'dsh-restart-overlay'
    const REFRESH_MS = 2000

    const CSS = `
#${POPUP_ID} {
  position: fixed;
  z-index: 2147483000;
  width: max-content;
  min-width: 110px;
  padding: 12px 0 11px;
  box-sizing: border-box;
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  box-shadow: 0 3px 8px rgba(0, 0, 0, .10), 0 12px 30px rgba(0, 0, 0, .18);
  font-family: 'Segoe UI', 'Microsoft YaHei UI', 'Microsoft YaHei', var(--dsw-font-family), sans-serif;
  font-size: 12px;
  color: var(--dsw-alias-label-primary, #1f1f1f);
  -webkit-app-region: no-drag;
}
#${POPUP_ID} [role=menuitem] {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  height: 28px;
  padding: 0 22px 0 20px;
  border-radius: 0;
  font-size: 12px;
  line-height: 1;
  cursor: default;
  user-select: none;
  white-space: nowrap;
}
#${POPUP_ID} [role=menuitem]:hover {
  background: #f2f2f2;
}
#${POPUP_ID} .dsh-menu-accel {
  color: #5c5c5c;
  font-size: 12px;
}
#${POPUP_ID} .dsh-menu-sep {
  display: flex;
  align-items: center;
  height: 17px;
}
#${POPUP_ID} .dsh-menu-sep::after {
  content: '';
  width: 100%;
  height: 1px;
  background: #d3e3fd;
}
html[data-ds-dark-theme] #${POPUP_ID} [role=menuitem]:hover {
  background: rgba(255, 255, 255, .09);
}
html[data-ds-dark-theme] #${POPUP_ID} .dsh-menu-accel {
  color: #a8a8a8;
}
html[data-ds-dark-theme] #${POPUP_ID} .dsh-menu-sep::after {
  background: rgba(255, 255, 255, .14);
}

#${PANEL_ID} {
  position: fixed;
  inset: 0;
  z-index: 2147483001;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(17, 20, 26, .30);
  font-family: var(--dsw-font-family, 'Microsoft YaHei UI', 'Segoe UI', system-ui, sans-serif);
  color: var(--dsw-alias-label-primary, #1f1f1f);
  -webkit-app-region: no-drag;
}
#${PANEL_ID} .dsh-mon-card {
  width: 524px;
  max-height: 78vh;
  display: flex;
  flex-direction: column;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  border: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, .08));
  border-radius: 14px;
  box-shadow: 0 24px 60px rgba(15, 18, 24, .22), 0 2px 8px rgba(15, 18, 24, .08);
  overflow: hidden;
  animation: dsh-mon-in .16s ease-out both;
}
@keyframes dsh-mon-in {
  from { opacity: 0; transform: translateY(6px) scale(.99); }
  to { opacity: 1; transform: none; }
}
#${PANEL_ID} .dsh-mon-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 18px 20px 0;
}
#${PANEL_ID} .dsh-mon-title {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: .2px;
}
#${PANEL_ID} .dsh-mon-close {
  width: 26px;
  height: 26px;
  margin: -4px -6px 0 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b6b6b);
  font-size: 15px;
  line-height: 1;
  cursor: default;
}
#${PANEL_ID} .dsh-mon-close:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, .06));
  color: var(--dsw-alias-label-primary, #1f1f1f);
}
#${PANEL_ID} .dsh-mon-body {
  padding: 2px 20px 18px;
  overflow: auto;
}
#${PANEL_ID} .dsh-mon-note {
  margin: 6px 0 16px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--dsw-alias-label-secondary, #6b6b6b);
}
#${PANEL_ID} .dsh-mon-hero {
  display: flex;
  gap: 36px;
  margin-bottom: 12px;
}
#${PANEL_ID} .dsh-mon-metric {
  display: flex;
  align-items: baseline;
  gap: 4px;
}
#${PANEL_ID} .dsh-mon-value {
  font-size: 26px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
#${PANEL_ID} .dsh-mon-unit {
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #6b6b6b);
}
#${PANEL_ID} .dsh-mon-caption {
  font-size: 11px;
  color: var(--dsw-alias-label-secondary, #6b6b6b);
  margin-left: 2px;
}
#${PANEL_ID} .dsh-mon-bar {
  display: flex;
  height: 6px;
  border-radius: 3px;
  overflow: hidden;
  background: #eef1f5;
}
#${PANEL_ID} .dsh-mon-bar > i {
  display: block;
  height: 100%;
  transition: width .35s ease;
}
#${PANEL_ID} .dsh-mon-bar .dsh-mon-own { background: #4a5a72; }
#${PANEL_ID} .dsh-mon-bar .dsh-mon-other { background: #c2cad6; }
#${PANEL_ID} .dsh-mon-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin: 10px 0 4px;
  font-size: 11px;
  color: var(--dsw-alias-label-secondary, #6b6b6b);
}
#${PANEL_ID} .dsh-mon-legend span {
  display: flex;
  align-items: center;
  gap: 5px;
}
#${PANEL_ID} .dsh-mon-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  display: inline-block;
}
#${PANEL_ID} .dsh-mon-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 16px;
  font-size: 12px;
}
#${PANEL_ID} .dsh-mon-table th {
  padding: 6px 0;
  font-weight: 500;
  text-align: right;
  color: var(--dsw-alias-label-secondary, #6b6b6b);
  border-bottom: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, .07));
}
#${PANEL_ID} .dsh-mon-table th:first-child,
#${PANEL_ID} .dsh-mon-table td:first-child {
  text-align: left;
}
#${PANEL_ID} .dsh-mon-table td {
  padding: 7px 0;
  text-align: right;
  font-variant-numeric: tabular-nums;
  border-bottom: 1px solid rgba(0, 0, 0, .04);
}
#${PANEL_ID} .dsh-mon-table tr:last-child td {
  border-bottom: 0;
}
#${PANEL_ID} .dsh-mon-empty {
  padding: 14px 0 4px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #6b6b6b);
}
#${PANEL_ID} .dsh-mon-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  border-top: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, .07));
  font-size: 11px;
  color: var(--dsw-alias-label-secondary, #6b6b6b);
}
/* Restart curtain: the app is about to close, so the whole window turns into a
   loading surface instead of disappearing mid-click. Neutral ring + one line of
   text, matching the shell's own muted palette. */
#${OVERLAY_ID} {
  position: fixed;
  inset: 0;
  z-index: 2147483003;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  background: rgba(249, 250, 252, .86);
  -webkit-backdrop-filter: blur(7px) saturate(115%);
  backdrop-filter: blur(7px) saturate(115%);
  font-family: var(--dsw-font-family, 'Microsoft YaHei UI', 'Segoe UI', system-ui, sans-serif);
  color: var(--dsw-alias-label-primary, #1f1f1f);
  -webkit-app-region: no-drag;
  cursor: default;
  user-select: none;
  animation: dsh-restart-in .18s ease-out both;
}
html[data-ds-dark-theme] #${OVERLAY_ID} {
  background: rgba(18, 20, 25, .86);
}
@keyframes dsh-restart-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
#${OVERLAY_ID}.dsh-restart-out {
  animation: dsh-restart-out .2s ease-in both;
  pointer-events: none;
}
@keyframes dsh-restart-out {
  from { opacity: 1; }
  to { opacity: 0; }
}
#${OVERLAY_ID} .dsh-restart-spin {
  width: 56px;
  height: 56px;
  color: #4a5a72;
}
html[data-ds-dark-theme] #${OVERLAY_ID} .dsh-restart-spin {
  color: #c2cad6;
}
#${OVERLAY_ID} .dsh-restart-arc {
  transform-origin: 24px 24px;
  animation: dsh-restart-turn .85s linear infinite;
}
@keyframes dsh-restart-turn {
  to { transform: rotate(360deg); }
}
#${OVERLAY_ID} .dsh-restart-text {
  font-size: 15px;
  letter-spacing: .3px;
}
#${OVERLAY_ID} .dsh-restart-sub {
  margin-top: -12px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #6b6b6b);
}
html[data-ds-dark-theme] #${OVERLAY_ID} .dsh-restart-sub {
  color: #a8a8a8;
}
#dsh-restart-toast {
  position: fixed;
  left: 50%;
  bottom: 56px;
  top: auto;
  transform: translateX(-50%);
  z-index: 2147483002;
  padding: 8px 14px;
  border-radius: 8px;
  background: rgba(24, 28, 36, .88);
  color: #f5f7fa;
  font-family: var(--dsw-font-family, 'Microsoft YaHei UI', 'Segoe UI', system-ui, sans-serif);
  font-size: 12px;
  pointer-events: none;
  -webkit-app-region: no-drag;
}
`

    /* ------------------------------------------------------ restart curtain */

    let curtainTimer = 0

    // Ring at r=21 in a 48-unit viewBox, drawn as a 92° arc that keeps turning:
    // the helper waits 1.2s before it kills the app, so this is what the window
    // shows in that gap and while the relaunch happens.
    function showRestarting() {
      if (document.getElementById(OVERLAY_ID) !== null) return
      ensureStyle()
      const overlay = document.createElement('div')
      overlay.id = OVERLAY_ID
      overlay.setAttribute('role', 'status')
      overlay.setAttribute('aria-live', 'polite')
      overlay.innerHTML = `
      <svg class="dsh-restart-spin" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="3.5"></circle>
        <circle class="dsh-restart-arc" cx="24" cy="24" r="21" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="34 98"></circle>
      </svg>
      <div class="dsh-restart-text">正在重启 DSH</div>
      <div class="dsh-restart-sub">窗口马上回来</div>`
      document.body.append(overlay)
      // If the request is refused, or the helper never fires, the app stays
      // alive — lift the curtain instead of trapping the window behind it.
      curtainTimer = setTimeout(() => hideRestarting(), 8000)
    }

    function hideRestarting() {
      clearTimeout(curtainTimer)
      const overlay = document.getElementById(OVERLAY_ID)
      if (overlay === null) return
      overlay.classList.add('dsh-restart-out')
      setTimeout(() => overlay.remove(), 200)
    }

    // One restart at a time: a held Ctrl+R repeats keydown, and two helpers
    // racing would stop and relaunch the app twice.
    let restarting = false
    function restart() {
      if (restarting) return null
      restarting = true
      showRestarting()
      return fetch('dsh-restart/restart', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
        .then((response) => {
          if (!response.ok) {
            restarting = false
            hideRestarting()
            toast(response.status === 501 ? '重启只在 DSH 桌面端可用' : '重启没有启动起来')
            return null
          }
          return response.json()
        })
        .catch(() => {
          restarting = false
          hideRestarting()
          toast('重启请求失败，看一眼宿主日志')
          return null
        })
    }

    function menubar() {
      const host = document.querySelector(MENU_HOST)
      const shadow = host === null ? null : host.shadowRoot
      if (shadow === null) return null
      return shadow.querySelector('[role=menubar]')
    }

    function ensureStyle() {
      if (document.getElementById(STYLE_ID) !== null) return
      const style = document.createElement('style')
      style.id = STYLE_ID
      style.textContent = CSS
      document.head.append(style)
    }

    // The button lives inside the menubar's shadow root, so it can never be
    // found from `document` — keep the node itself around.
    let mounted = null

    function closePopup() {
      const popup = document.getElementById(POPUP_ID)
      if (popup !== null) popup.remove()
      if (mounted !== null) {
        mounted.setAttribute('aria-expanded', 'false')
        mounted.style.background = ''
      }
    }

    // Native popups are opened at exactly (button.left, button.bottom) — that is
    // what the preload passes to `dsh-desktop:windows-menu` — so ours has to sit
    // on the same pixels, with no extra gap.
    function place(anchor) {
      const popup = document.getElementById(POPUP_ID)
      if (popup === null) return
      const rect = anchor.getBoundingClientRect()
      const width = popup.offsetWidth
      const height = popup.offsetHeight
      const x = Math.min(Math.max(2, rect.left), window.innerWidth - width - 2)
      const y = rect.bottom + height > window.innerHeight - 2 ? rect.top - height : rect.bottom
      popup.style.left = `${Math.round(x)}px`
      popup.style.top = `${Math.round(y)}px`
    }

    /* ------------------------------------------------------------- utilities */

    function toast(message) {
      const old = document.getElementById('dsh-restart-toast')
      if (old !== null) old.remove()
      const node = document.createElement('div')
      node.id = 'dsh-restart-toast'
      node.textContent = message
      document.body.append(node)
      setTimeout(() => node.remove(), 2200)
    }

    function deepRoots() {
      const roots = [document]
      const walk = (root) => {
        for (const node of root.querySelectorAll('*')) {
          const shadow = node.shadowRoot
          if (shadow === null) continue
          roots.push(shadow)
          walk(shadow)
        }
      }
      walk(document)
      return roots
    }

    function labelOf(node) {
      return (node.getAttribute('aria-label') ?? node.getAttribute('title') ?? node.textContent ?? '').trim()
    }

    function visible(node) {
      const rect = node.getBoundingClientRect()
      return rect.width > 2 && rect.height > 2
    }

    function findByText(pattern, selector) {
      for (const root of deepRoots()) {
        for (const node of root.querySelectorAll(selector)) {
          if (pattern.test(labelOf(node)) && visible(node)) return node
        }
      }
      return null
    }

    /* ------------------------------------------------------------- settings */

    // Settings is a dialog owned by the shell's sidebar launcher. It has no URL
    // and no public opener, but the launcher's React props carry the shell's own
    // `openSettings`; calling it opens the dialog directly. Replaying the
    // avatar-menu gesture instead would flash that menu for a moment first, so
    // the click dance stays only as a fallback for a shell build whose React
    // fiber we cannot read.
    function settingsOpen() {
      return findByText(/账号与余额/, 'div,p,span,button,h1,h2,h3') !== null
    }

    function settingsOpener() {
      for (const seed of document.querySelectorAll('[data-inset]')) {
        const key = Object.keys(seed).find((name) => name.startsWith('__reactFiber$'))
        if (key === undefined) continue
        let fiber = seed[key]
        for (let depth = 0; fiber !== null && fiber !== undefined && depth < 30; depth += 1) {
          const props = fiber.memoizedProps
          if (props !== null && typeof props === 'object' && typeof props.openSettings === 'function') return props.openSettings
          fiber = fiber.return
        }
      }
      return null
    }

    function menuEntry() {
      for (const node of document.querySelectorAll('button,[role=menuitem],li,div,span')) {
        if ((node.textContent ?? '').trim() !== '设置') continue
        if (node.querySelector('button,[role=menuitem],li')) continue
        const rect = node.getBoundingClientRect()
        if (rect.width < 20 || rect.height < 12) continue
        return node
      }
      return null
    }

    // The account row is the last thing in the left sidebar. Probe that band
    // instead of guessing at class names, innermost element first, so a wrapper
    // is never clicked in place of the button.
    function footerTargets() {
      const found = []
      for (const node of document.querySelectorAll('button,[role=button],a,div')) {
        const rect = node.getBoundingClientRect()
        if (rect.width < 30 || rect.height < 14) continue
        if (rect.left < 0 || rect.left > 220) continue
        if (rect.top < window.innerHeight - 90) continue
        found.push({ node, rect })
      }
      return found.filter((entry) => !found.some((other) => other !== entry && entry.node.contains(other.node))).slice(0, 6)
    }

    function press(node) {
      const rect = node.getBoundingClientRect()
      const clientX = rect.left + Math.min(rect.width / 2, 40)
      const clientY = rect.top + rect.height / 2
      for (const type of ['pointerdown', 'pointerup']) {
        node.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX, clientY, pointerId: 1, isPrimary: true }))
      }
      node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX, clientY }))
    }

    let lastSettingsAt = 0
    async function openSettings() {
      if (settingsOpen()) return
      // Two clicks landing within one gesture would open two dialogs.
      if (Date.now() - lastSettingsAt < 400) return
      lastSettingsAt = Date.now()

      const direct = settingsOpener()
      if (direct !== null) {
        try {
          direct()
          for (let attempt = 0; attempt < 8; attempt += 1) {
            await sleep(100)
            if (settingsOpen()) return
          }
        } catch (error) {
          console.warn('[dsh-restart] direct settings open failed', error)
        }
      }

      const targets = footerTargets()
      for (const entry of targets) {
        press(entry.node)
        await sleep(280)
        if (settingsOpen()) return
        const item = menuEntry()
        if (item !== null) {
          press(item)
          await sleep(340)
          if (settingsOpen()) return
          return
        }
        press(entry.node)
        await sleep(160)
      }
      toast('没找到设置入口，先在左下角点一下头像。')
    }

    /* ------------------------------------------------------------- resources */

    let panelTimer = null
    let panelClosed = false

    function bytes(value) {
      if (value >= 1024 * 1024 * 1024) return `${(value / 1024 / 1024 / 1024).toFixed(2)} GB`
      return `${Math.round(value / 1024 / 1024)} MB`
    }

    function megabytes(value) {
      return `${Math.round(value / 1024 / 1024)} MB`
    }

    function paint(data) {
      const own = document.getElementById('dsh-mon-own-value')
      const ownUnit = document.getElementById('dsh-mon-own-unit')
      const cpu = document.getElementById('dsh-mon-cpu-value')
      const legend = document.getElementById('dsh-mon-legend')
      const barOwn = document.getElementById('dsh-mon-bar-own')
      const barOther = document.getElementById('dsh-mon-bar-other')
      const rows = document.getElementById('dsh-mon-rows')
      const stamp = document.getElementById('dsh-mon-stamp')
      if (own === null || cpu === null) return

      const ownBytes = data.mem
      const otherBytes = Math.max(0, data.total - data.free - ownBytes)
      const freeBytes = data.free
      const totalBytes = Math.max(1, data.total)
      const ownPct = Math.min(100, ownBytes / totalBytes * 100)
      const otherPct = Math.min(100 - ownPct, otherBytes / totalBytes * 100)

      const gb = ownBytes / 1024 / 1024 / 1024
      if (gb >= 1) {
        own.textContent = gb.toFixed(2)
        ownUnit.textContent = 'GB'
      } else {
        own.textContent = String(Math.round(ownBytes / 1024 / 1024))
        ownUnit.textContent = 'MB'
      }
      cpu.textContent = data.cpu.toFixed(1)
      barOwn.style.width = `${ownPct.toFixed(1)}%`
      barOther.style.width = `${otherPct.toFixed(1)}%`

      legend.textContent = ''
      const addLegend = (color, text) => {
        const item = document.createElement('span')
        const dot = document.createElement('em')
        dot.className = 'dsh-mon-dot'
        dot.style.background = color
        item.append(dot, text)
        legend.append(item)
      }
      addLegend('#4a5a72', `DSH ${bytes(ownBytes)}`)
      addLegend('#c2cad6', `其他程序 ${bytes(otherBytes)}`)
      addLegend('#eef1f5', `可用 ${bytes(freeBytes)}`)

      rows.textContent = ''
      const list = data.groups ?? []
      if (list.length === 0) {
        const empty = document.createElement('div')
        empty.className = 'dsh-mon-empty'
        empty.textContent = '没有读到进程。'
        rows.append(empty)
      } else {
        for (const group of list) {
          const tr = document.createElement('tr')
          const name = document.createElement('td')
          name.textContent = group.label
          const count = document.createElement('td')
          count.textContent = `${group.count} 个`
          const mem = document.createElement('td')
          mem.textContent = megabytes(group.mem)
          const value = document.createElement('td')
          value.textContent = `${group.cpu.toFixed(1)}%`
          tr.append(name, count, mem, value)
          rows.append(tr)
        }
      }

      const time = new Date(data.at)
      stamp.textContent = `每 2 秒刷新 · ${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}:${String(time.getSeconds()).padStart(2, '0')}`
    }

    function closePanel() {
      panelClosed = true
      if (panelTimer !== null) {
        clearTimeout(panelTimer)
        panelTimer = null
      }
      const panel = document.getElementById(PANEL_ID)
      if (panel !== null) panel.remove()
    }

    function poll() {
      if (panelClosed) return
      fetch('dsh-restart/resources', { headers: { 'cache-control': 'no-store' } })
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
          if (panelClosed) return
          if (data !== null && data.ok === true) paint(data)
        })
        .catch(() => {})
        .then(() => {
          if (panelClosed) return
          panelTimer = setTimeout(poll, REFRESH_MS)
        })
    }

    function openMonitor() {
      if (document.getElementById(PANEL_ID) !== null) return
      panelClosed = false

      const overlay = document.createElement('div')
      overlay.id = PANEL_ID
      overlay.innerHTML = `
<div class="dsh-mon-card">
  <div class="dsh-mon-head">
    <div class="dsh-mon-title">资源占用</div>
    <button class="dsh-mon-close" type="button" aria-label="关闭">×</button>
  </div>
  <div class="dsh-mon-body">
    <div class="dsh-mon-note">实时统计 DSH 各进程的内存与 CPU，只在打开这个窗口时采样。</div>
    <div class="dsh-mon-hero">
      <div class="dsh-mon-metric"><span class="dsh-mon-value" id="dsh-mon-own-value">–</span><span class="dsh-mon-unit" id="dsh-mon-own-unit">GB</span><span class="dsh-mon-caption">内存</span></div>
      <div class="dsh-mon-metric"><span class="dsh-mon-value" id="dsh-mon-cpu-value">–</span><span class="dsh-mon-unit">%</span><span class="dsh-mon-caption">CPU 合计</span></div>
    </div>
    <div class="dsh-mon-bar"><i class="dsh-mon-own" id="dsh-mon-bar-own" style="width:0"></i><i class="dsh-mon-other" id="dsh-mon-bar-other" style="width:0"></i></div>
    <div class="dsh-mon-legend" id="dsh-mon-legend"></div>
    <table class="dsh-mon-table">
      <thead><tr><th>模块</th><th>进程</th><th>内存</th><th>CPU</th></tr></thead>
      <tbody id="dsh-mon-rows"></tbody>
    </table>
  </div>
  <div class="dsh-mon-foot"><span id="dsh-mon-stamp">采样中…</span><span>CPU 为瞬时估算，按逻辑核心计</span></div>
</div>`

      overlay.addEventListener('pointerdown', (event) => {
        if (event.target === overlay) closePanel()
      })
      overlay.querySelector('.dsh-mon-close').addEventListener('click', () => closePanel())
      document.body.append(overlay)
      poll()
    }

    /* ---------------------------------------------------------------- menubar */

    const ITEMS = [
      { id: 'restart', label: '重启 DSH', accel: 'Ctrl+R', run: () => restart(), sep: true },
      { id: 'resources', label: '资源占用', accel: '', run: () => openMonitor() },
      { id: 'settings', label: '设置', accel: 'Ctrl+,', run: () => openSettings() },
    ]

    function buildPopup(anchor) {
      const popup = document.createElement('div')
      popup.id = POPUP_ID
      popup.setAttribute('role', 'menu')

      for (const entry of ITEMS) {
        const item = document.createElement('div')
        item.setAttribute('role', 'menuitem')
        if (entry.accel === '') item.setAttribute('aria-keyshortcuts', '')

        const text = document.createElement('span')
        text.textContent = entry.label
        item.append(text)

        if (entry.accel !== '') {
          const accel = document.createElement('span')
          accel.className = 'dsh-menu-accel'
          accel.textContent = entry.accel
          item.append(accel)
          item.setAttribute('aria-keyshortcuts', entry.accel)
        }

        item.addEventListener('click', () => {
          item.style.pointerEvents = 'none'
          closePopup()
          entry.run()
        })
        popup.append(item)

        if (entry.sep === true) {
          const line = document.createElement('div')
          line.className = 'dsh-menu-sep'
          popup.append(line)
        }
      }

      document.body.append(popup)
      place(anchor)
      return popup
    }

    // Native menus size the panel from the widest row, with a fixed 20/22px
    // side padding and a 10px column gap. `width: max-content` in the CSS is
    // exactly that: the widest label + gap + accelerator, plus the padding,
    // measured by the very font that draws it — no canvas estimate, so the
    // accelerator lands 22px off the right edge like the shell's own menus.

    function install() {
      const bar = menubar()
      if (bar === null) return false
      if (bar.querySelector('#' + BUTTON_ID) !== null) return true
      ensureStyle()

      const button = document.createElement('button')
      button.id = BUTTON_ID
      button.type = 'button'
      button.setAttribute('role', 'menuitem')
      button.setAttribute('aria-haspopup', 'menu')
      button.setAttribute('aria-expanded', 'false')
      button.tabIndex = -1
      button.textContent = LABEL
      button.style.setProperty('-webkit-app-region', 'no-drag')
      mounted = button

      button.addEventListener('pointerdown', (event) => event.preventDefault())
      button.addEventListener('mousedown', (event) => event.preventDefault())
      button.addEventListener('click', () => {
        if (document.getElementById(POPUP_ID) !== null) {
          closePopup()
          return
        }
        button.setAttribute('aria-expanded', 'true')
        const popup = buildPopup(button)

        const detach = () => {
          document.removeEventListener('pointerdown', dismiss, true)
          document.removeEventListener('keydown', onKey, true)
          window.removeEventListener('blur', detach)
          closePopup()
        }
        const dismiss = (event) => {
          const target = event.target
          if (popup.contains(target) || button.contains(target)) return
          detach()
        }
        const onKey = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            detach()
          }
        }
        document.addEventListener('pointerdown', dismiss, true)
        document.addEventListener('keydown', onKey, true)
        window.addEventListener('blur', detach)
      })

      bar.append(button)
      mounted = button
      return true
    }

    // Commands (not fixed bindings) on purpose: the desktop shell intercepts a
    // command's keys in the main process before Chromium's own accelerators
    // (Ctrl+R reloads a page), hands the gesture back to the renderer and lets
    // the command run. A fixed binding is never intercepted, so those
    // combinations never arrived at all.
    function binding(code, modifiers) {
      // Only Windows: the shell already owns Ctrl+R (page.refresh) on macOS, and
      // a duplicate default fails the whole sidebar-right bundle at boot.
      return { 'desktop:windows': { code, modifiers } }
    }

    function command(id, label, code, modifiers, run) {
      return {
        id,
        label: () => label,
        aliases: [],
        group: '菜单',
        defaults: binding(code, modifiers),
        regions: ['page', 'editable', 'terminal'],
        modals: ['settings', 'other'],
        resolve: () => ({ status: 'handled', run }),
      }
    }

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
    const WANTED = { code: 'KeyR', modifiers: ['control'] }
    // register() refuses a default that any built-in command already declares,
    // even when that other command has been moved aside by the user. So the
    // command is registered on a neutral default and then claimed through the
    // per-user binding overrides, which are checked against what is actually in
    // effect.
    const PLACEHOLDER = { code: 'F12', modifiers: ['control', 'alt'] }

    function keyOf(binding_) {
      return `${binding_.code}+${binding_.modifiers.join('+')}`
    }

    async function settle(shortcuts) {
      for (let attempt = 0; attempt < 60; attempt += 1) {
        const snapshot = shortcuts.config?.getSnapshot?.()
        if (snapshot !== undefined && snapshot.status !== 'loading') return snapshot
        await sleep(150)
      }
      return undefined
    }

    async function reassign(shortcuts, id, wanted) {
      const candidates = [
        { code: wanted.code, modifiers: [...wanted.modifiers, 'alt'] },
        { code: wanted.code, modifiers: ['control', 'alt'] },
        { code: 'F12', modifiers: ['control', 'alt'] },
        { code: 'F11', modifiers: ['control', 'alt'] },
      ].filter((candidate) => keyOf(candidate) !== keyOf(wanted))
      for (const candidate of candidates) {
        for (let attempt = 0; attempt < 10; attempt += 1) {
          const snapshot = await settle(shortcuts)
          if (snapshot === undefined) return false
          const result = await shortcuts.edit({ type: 'set', id, binding: candidate }, snapshot.revision)
          if (result?.status === 'saved') return true
          if (result?.status !== 'stale' && result?.status !== 'not-ready') break
          await sleep(150)
        }
      }
      return false
    }

    // A command cannot be claimed while another one declares the same default,
    // so the owner is moved one step sideways — never onto another live
    // combination and never onto the combination being claimed.
    async function claim(shortcuts, id, wanted) {
      for (let attempt = 0; attempt < 40; attempt += 1) {
        const snapshot = await settle(shortcuts)
        if (snapshot === undefined) return false
        const stored = snapshot.document?.profiles?.['desktop:windows']?.[id]
        if (stored !== undefined && stored !== null && stored.code === wanted.code && (stored.modifiers ?? []).join('+') === wanted.modifiers.join('+')) return true
        const result = await shortcuts.edit({ type: 'set', id, binding: wanted }, snapshot.revision)
        if (result?.status === 'saved') return true
        if (result?.status === 'conflict') {
          const holders = (result.conflicts ?? []).filter((holder) => !String(holder).startsWith('dsh-restart.'))
          let moved = false
          for (const holder of holders) {
            if (await reassign(shortcuts, holder, wanted)) moved = true
          }
          if (moved) continue
          await sleep(300)
          continue
        }
        if (result?.status !== 'stale' && result?.status !== 'not-ready') return false
        await sleep(150)
      }
      return false
    }

    async function bindShortcuts(shortcuts) {
      const disposers = []
      try {
        disposers.push(shortcuts.register(command('dsh-restart.restart', '重启 DSH', PLACEHOLDER.code, PLACEHOLDER.modifiers, () => {
          closePopup()
          restart()
        })))
      } catch (error) {
        console.error('[dsh-restart] shortcut restart unavailable', error)
      }
      // Settings now uses the shell's own Ctrl+, so no key combination is
      // claimed by us on that side any more — undo the earlier displacement of
      // the pet's capture shortcut if one is still recorded.
      const petMove = shortcuts.config?.getSnapshot?.()?.document?.profiles?.['desktop:windows']?.['pet-chat.capture']
      if (petMove !== undefined && petMove !== null && petMove.code === 'KeyS' && (petMove.modifiers ?? []).includes('alt')) {
        for (let attempt = 0; attempt < 6; attempt += 1) {
          const snapshot = await settle(shortcuts)
          if (snapshot === undefined) break
          const restored = await shortcuts.edit({ type: 'reset', id: 'pet-chat.capture' }, snapshot.revision)
          if (restored?.status === 'saved' || restored?.status === 'reset') break
          if (restored?.status !== 'stale' && restored?.status !== 'not-ready') break
          await sleep(180)
        }
      }

      const claimedRestart = await claim(shortcuts, 'dsh-restart.restart', WANTED)
      if (claimedRestart !== true) {
        console.warn('[dsh-restart] Ctrl+R claim incomplete')
      }
      return disposers
    }

    return {
      apply(ctx) {
        // Prefer the app's own shortcut service: it also receives keys pressed
        // while focus sits in a native field or an embedded frame, which a plain
        // document listener never sees.
        if (typeof ctx.inject === 'function') {
          try {
            ctx.inject(['shortcuts'], (scoped) => {
              const shortcuts = scoped.shortcuts
              if (shortcuts === undefined || shortcuts === null || typeof shortcuts.register !== 'function') return
              scoped.effect(() => {
                const disposers = []
                let disposed = false
                bindShortcuts(shortcuts)
                  .then((list) => {
                    if (disposed) {
                      for (const off of list) {
                        try {
                          off?.()
                        } catch {}
                      }
                      return
                    }
                    disposers.push(...list)
                  })
                  .catch((error) => console.error('[dsh-restart] shortcuts failed', error))
                return () => {
                  disposed = true
                  for (const off of disposers.splice(0)) {
                    try {
                      off?.()
                    } catch {}
                  }
                }
              }, 'dsh-restart: shortcuts')
            })
          } catch (error) {
            console.error('[dsh-restart] shortcuts service unavailable', error)
          }
        }

        ctx.effect(() => {
          const settle = () => {
            if (!install()) return false
            mounted = menubar()?.querySelector('#' + BUTTON_ID) ?? null
            return mounted !== null
          }

          // The shell mounts the menubar after the first frame; retry until it lands.
          settle()
          const retry = setInterval(() => {
            if (settle()) clearInterval(retry)
          }, 400)

          const onAccel = (event) => {
            if (event.repeat) return
            if (event.ctrlKey !== true || event.metaKey) return
            const key = String(event.key).toLowerCase()
            const code = String(event.code ?? '')
            if (event.altKey === true || event.shiftKey === true) return
            if (key === 'r' || code === 'KeyR') {
              event.preventDefault()
              event.stopPropagation()
              restart()
            }
          }
          // Captured document-wide, and also on window: the shell registers its
          // own shortcut listener on window first, so both seats stay covered.
          document.addEventListener('keydown', onAccel, true)
          window.addEventListener('keydown', onAccel, true)

          return () => {
            clearInterval(retry)
            document.removeEventListener('keydown', onAccel, true)
            window.removeEventListener('keydown', onAccel, true)
            closePanel()
            closePopup()
            if (mounted !== null) mounted.remove()
            mounted = null
            const style = document.getElementById(STYLE_ID)
            if (style !== null) style.remove()
          }
        }, 'dsh-restart: caption menubar entry')
      },
    }
  },
})
