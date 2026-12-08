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
    const ACCOUNT_ID = 'dsh-account-settings'
    const ACCOUNT_TIP_ID = 'dsh-account-settings-tip'
    const ACCOUNT_TIP_DELAY = 500
    const GEAR_SRC = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAEE0lEQVR42u2bTUhVQRTHf0/cJCKItQgfwVMJJPsE+zKFIigobBFtC6IWQYtoEwiCG1sIhS7btGiTUC1K08CoQDPUcGGJUIlYQYtKJT8QQm+bI4TO3Dvnvnft2bsHBnxz7/nPOX/nzsyZM5PwPI9cljxyXPJNlYlEIup2twOngVPy+ynQCXyIslFjb/c8b02JUI4CXYBnKV3yTmQErPF1HQlo83F8dWn7nwgoAXoVzq+UXtHd0ASUAh9DOL9SPgrGhiRgGzCZhvMrZVKwNhQBO4CvGXB+pXwVzIwTkDA5nOY0eBa4BxRYnv8CHgMDwOe/essB4AxQZNFbAM4Dj7J1GtwDtPv8F2eAhoCBrUTemfHBaZe2suITKAOuAt0BXfi+cjArFR0/zG5pu2y9CTgE3ATeAksBRn4HzqXxOZ0TDL82lsSWm2JbZARcAAYVA9eDDE1hpYLl2u6g2JoxAqqAfuUC5mQEC7mTygVVv9ieFgG1wKJjg8+B+nUI4OqlLRebFsWHUAQkHZ1/CZz4B5HsCWnbhYRkGAJ6AoCXgStZENJfEVv8bO3RElDpMLrvzaJ9jb0Os0WlhoAWH6DfQlC2SaXYZrO7xeRrvgXsoE9DN4CxNAw9BhwHKoCtUvcN+CSD24uQuGNi2y2VT5YeMOwTlISVi8B7h0HrvbwbVmxB2LDmExiwgDSHMKgC6AsRAfaJrlaaLXgDGgI6LSDaBc4uYCqNMHhKMLQLJhNWp8lX27b4gE/3cpUk8BooTqM7FwtGUvkJOPtkGwRfGeqWgXmFIU+AQp/nb4B38vdOn0CmULD2ObY7L7bmOfhk/QQ2AdOGqCvlaMQln279ENht0Nktz2x6lx3bThmi1Glgk3YlaNq/d92W+mJxoslBt8mi+1mxHWfKN6iXwg0GoBoHA+osDnQoPp8OC0adg26NQa/BRoBfbnDIsmXlMgqb5JqCgGtK7CAbhwiRHJ0w1BU5LklXSz8wriBgXHRcsF1snAhDwE9gblVdgYMBmw11oyGmwFFHbAJsnBNf4vS4loASwzy+4ID5wzIyEyK54oJNgI2FfmNXXsB8iiGp4RKVrZbDQLnC+XLRccF2sTEVhoBqy7gQJM8s9a0KAlqV2EE2Vuv2yuOFULwUPoI5A5NSdONhh337O1KC8g7DinZTloxVrYaARoshVcpweDYDqfFZZThcZcFp1CyFD/g4pYnLa6T7hZVpwdDuQzj7ZCNgi6W+VunACLBfNjW08lp0R5R6tSqfcn1T1LYjNIc9U3sduB3CsLtSotoWR2wrVfmU64mRODUWJ0e9OD1uIyDnD0jER2SID0kRH5MjPijJf31UNj4s7eX4cfn4wkSEBOT8lZn40hTxtTmy/uJkFNMgG+nqbMKLb4/ntvwBG+PBieqQpHUAAAAASUVORK5CYII='
    const REFRESH_MS = 2000
    const WHALE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 104" role="img" aria-label="loading" shape-rendering="geometricPrecision">
  <defs><clipPath id="dsh-whale-waterline"><path d="M-140.0,-90 L-140.00,84.10 C-137.61,84.07 -135.22,84.34 -132.84,84.76 C-130.45,85.17 -128.06,85.94 -125.67,86.59 C-123.28,87.25 -120.90,88.12 -118.51,88.68 C-116.12,89.25 -113.73,89.79 -111.34,89.98 C-108.96,90.16 -106.57,90.10 -104.18,89.82 C-101.79,89.54 -99.40,88.90 -97.01,88.29 C-94.63,87.68 -92.24,86.79 -89.85,86.16 C-87.46,85.53 -85.07,84.84 -82.69,84.50 C-80.30,84.17 -77.91,84.03 -75.52,84.16 C-73.13,84.29 -70.75,84.77 -68.36,85.30 C-65.97,85.83 -63.58,86.68 -61.19,87.34 C-58.81,88.01 -56.42,88.81 -54.03,89.27 C-51.64,89.73 -49.25,90.07 -46.87,90.10 C-44.48,90.12 -42.09,89.84 -39.70,89.42 C-37.31,88.99 -34.93,88.22 -32.54,87.57 C-30.15,86.91 -27.76,86.04 -25.37,85.48 C-22.99,84.92 -20.60,84.39 -18.21,84.21 C-15.82,84.03 -13.43,84.11 -11.04,84.40 C-8.66,84.69 -6.27,85.34 -3.88,85.95 C-1.49,86.56 0.90,87.45 3.28,88.08 C5.67,88.71 8.06,89.39 10.45,89.72 C12.84,90.04 15.22,90.17 17.61,90.03 C20.00,89.89 22.39,89.41 24.78,88.87 C27.16,88.33 29.55,87.48 31.94,86.81 C34.33,86.15 36.72,85.36 39.10,84.90 C41.49,84.45 43.88,84.12 46.27,84.10 C48.66,84.09 51.04,84.38 53.43,84.81 C55.82,85.24 58.21,86.02 60.60,86.67 C62.99,87.33 65.37,88.20 67.76,88.75 C70.15,89.31 72.54,89.83 74.93,90.00 C77.31,90.17 79.70,90.08 82.09,89.78 C84.48,89.48 86.87,88.83 89.25,88.21 C91.64,87.60 94.03,86.71 96.42,86.08 C98.81,85.46 101.19,84.78 103.58,84.46 C105.97,84.15 108.36,84.03 110.75,84.18 C113.13,84.33 115.52,84.82 117.91,85.36 C120.30,85.91 122.69,86.77 125.07,87.43 C127.46,88.09 129.85,88.88 132.24,89.32 C134.63,89.77 137.01,90.09 139.40,90.10 C141.79,90.11 144.18,89.80 146.57,89.36 C148.96,88.93 151.34,88.14 153.73,87.48 C156.12,86.83 158.51,85.96 160.90,85.41 C163.28,84.86 165.67,84.35 168.06,84.19 C170.45,84.03 172.84,84.13 175.22,84.44 C177.61,84.74 180.00,85.41 182.39,86.03 C184.78,86.65 187.16,87.54 189.55,88.16 C191.94,88.78 194.33,89.44 196.72,89.75 C199.10,90.06 201.49,90.17 203.88,90.01 C206.27,89.85 208.66,89.35 211.04,88.80 C213.43,88.26 215.82,87.39 218.21,86.73 C220.60,86.07 222.99,85.29 225.37,84.85 C227.76,84.41 230.15,84.10 232.54,84.10 C234.93,84.10 237.31,84.42 239.70,84.86 C242.09,85.31 244.48,86.10 246.87,86.76 C249.25,87.42 251.64,88.28 254.03,88.82 C256.42,89.37 258.81,89.86 261.19,90.02 C263.58,90.17 265.97,90.06 268.36,89.74 C270.75,89.43 273.13,88.76 275.52,88.14 C277.91,87.51 280.30,86.62 282.69,86.01 C285.07,85.39 287.46,84.73 289.85,84.43 C292.24,84.13 294.63,84.03 297.01,84.20 C299.40,84.36 301.79,84.88 304.18,85.43 C306.57,85.98 308.96,86.85 311.34,87.51 C313.73,88.16 316.12,88.95 318.51,89.38 C320.90,89.81 323.28,90.11 325.67,90.10 C328.06,90.09 330.45,89.76 332.84,89.31 C335.22,88.86 337.61,88.06 340.00,87.40 L340.0,-90 Z"/></clipPath></defs>
  <style>
    .dsh-wd { will-change: transform; animation: dsh-drift 3.6s cubic-bezier(.45,0,.55,1) infinite; }
    .dsh-wb { will-change: transform; animation: dsh-bob 1.8s ease-in-out infinite alternate; }
    .dsh-wt { transform-origin: 100.0px 51.8px; animation: dsh-tilt 3.6s cubic-bezier(.45,0,.55,1) infinite; }
    .dsh-surf { fill: none; stroke: currentColor; stroke-width: 5.0; stroke-linecap: round; }
    .dsh-deep { fill: none; stroke: currentColor; stroke-width: 3.0; stroke-linecap: round; will-change: transform; animation: dsh-flow 2.4s linear infinite; }
    @keyframes dsh-drift { 0% { transform: translateX(-11.0px); } 50% { transform: translateX(11.0px); } 100% { transform: translateX(-11.0px); } }
    @keyframes dsh-bob { from { transform: translateY(-3.0px); } to { transform: translateY(3.0px); } }
    @keyframes dsh-tilt { 0% { transform: rotate(-0.85deg); } 50% { transform: rotate(0.85deg); } 100% { transform: rotate(-0.85deg); } }
    @keyframes dsh-flow { from { transform: translateX(0); } to { transform: translateX(-106.0px); } }
    @media (prefers-reduced-motion: reduce) { .dsh-wd,.dsh-wb,.dsh-wt,.dsh-deep { animation: none; } }
  </style>
  <g clip-path="url(#dsh-whale-waterline)">
    <g class="dsh-wd"><g class="dsh-wb"><g class="dsh-wt">
      <path fill="currentColor" fill-rule="evenodd" d="M120.37,13.19 L119.71,13.51 L119.16,14.05 L118.74,14.68 L118.41,15.36 L118.12,16.06 L117.89,16.78 L117.70,17.52 L117.56,18.27 L117.42,19.01 L117.31,19.77 L117.24,20.55 L117.17,21.33 L117.14,22.13 L117.15,22.94 L117.20,23.74 L117.26,24.53 L117.35,25.31 L117.47,26.08 L117.62,26.83 L117.79,27.57 L118.00,28.30 L118.26,29.01 L118.54,29.71 L118.84,30.40 L119.20,31.07 L119.58,31.72 L119.98,32.34 L120.41,32.97 L120.89,33.58 L121.38,34.16 L121.91,34.75 L122.47,35.31 L123.04,35.85 L123.60,36.38 L124.18,36.91 L124.74,37.48 L125.21,38.10 L125.45,38.79 L125.43,39.55 L125.28,40.29 L125.03,41.00 L124.71,41.68 L124.26,42.23 L123.61,42.41 L122.90,42.26 L122.21,41.96 L121.54,41.62 L120.90,41.27 L120.26,40.88 L119.63,40.46 L119.02,40.01 L118.41,39.53 L117.81,39.04 L117.23,38.54 L116.65,38.02 L116.08,37.49 L115.54,36.96 L115.02,36.44 L114.50,35.91 L113.96,35.36 L113.41,34.79 L112.84,34.21 L112.28,33.64 L111.71,33.07 L111.12,32.51 L110.55,31.95 L110.00,31.43 L109.43,30.92 L108.85,30.39 L108.28,29.88 L107.71,29.35 L107.11,28.86 L106.51,28.38 L105.90,27.91 L105.30,27.44 L104.69,26.97 L104.07,26.54 L103.44,26.11 L102.81,25.69 L102.20,25.26 L101.61,24.78 L101.07,24.23 L100.63,23.61 L100.35,22.92 L100.18,22.18 L100.17,21.40 L100.31,20.65 L100.59,19.96 L100.99,19.32 L101.48,18.75 L102.02,18.22 L102.60,17.72 L103.12,17.18 L103.38,16.52 L103.22,15.84 L102.71,15.34 L102.03,15.03 L101.28,14.87 L100.50,14.78 L99.72,14.72 L98.93,14.74 L98.14,14.80 L97.37,14.90 L96.60,15.00 L95.83,15.13 L95.09,15.30 L94.35,15.48 L93.61,15.67 L92.88,15.88 L92.16,16.11 L91.45,16.36 L90.74,16.61 L90.03,16.88 L89.33,17.14 L88.62,17.40 L87.90,17.65 L87.18,17.87 L86.44,18.05 L85.67,18.15 L84.87,18.18 L84.08,18.14 L83.30,18.06 L82.52,17.98 L81.74,17.91 L80.97,17.83 L80.18,17.76 L79.38,17.72 L78.58,17.68 L77.78,17.65 L76.97,17.66 L76.17,17.70 L75.37,17.73 L74.57,17.78 L73.78,17.84 L73.01,17.94 L72.24,18.04 L71.47,18.17 L70.72,18.33 L69.97,18.48 L69.23,18.65 L68.49,18.86 L67.77,19.07 L67.05,19.30 L66.33,19.55 L65.64,19.83 L64.95,20.14 L64.26,20.45 L63.58,20.77 L62.92,21.11 L62.26,21.48 L61.60,21.87 L60.96,22.26 L60.32,22.68 L59.70,23.13 L59.09,23.60 L58.50,24.09 L57.91,24.60 L57.32,25.12 L56.74,25.66 L56.18,26.23 L55.65,26.82 L55.12,27.40 L54.62,27.98 L54.14,28.58 L53.69,29.20 L53.24,29.82 L52.79,30.44 L52.37,31.07 L51.96,31.71 L51.59,32.36 L51.22,33.00 L50.88,33.66 L50.56,34.32 L50.25,35.00 L49.94,35.69 L49.64,36.38 L49.37,37.08 L49.11,37.79 L48.88,38.51 L48.67,39.24 L48.45,39.96 L48.25,40.69 L48.07,41.42 L47.91,42.17 L47.75,42.92 L47.63,43.68 L47.52,44.45 L47.42,45.23 L47.33,46.00 L47.28,46.80 L47.23,47.59 L47.20,48.40 L47.19,49.21 L47.19,50.02 L47.20,50.83 L47.23,51.63 L47.28,52.43 L47.33,53.22 L47.42,54.00 L47.52,54.77 L47.63,55.55 L47.73,56.31 L47.86,57.06 L48.04,57.80 L48.20,58.53 L48.39,59.27 L48.58,60.00 L48.78,60.73 L49.00,61.46 L49.25,62.16 L49.50,62.86 L49.75,63.56 L50.04,64.25 L50.33,64.94 L50.62,65.63 L50.94,66.32 L51.27,66.99 L51.60,67.66 L51.94,68.33 L52.30,68.99 L52.68,69.63 L53.07,70.28 L53.47,70.93 L53.88,71.56 L54.31,72.18 L54.75,72.80 L55.19,73.42 L55.65,74.03 L56.12,74.64 L56.61,75.23 L57.12,75.82 L57.62,76.41 L58.14,76.99 L58.66,77.56 L59.19,78.09 L59.71,78.61 L60.25,79.14 L60.81,79.66 L61.40,80.18 L61.99,80.67 L62.59,81.16 L63.19,81.65 L63.78,82.14 L64.40,82.60 L65.03,83.05 L65.66,83.49 L66.29,83.92 L66.93,84.32 L67.56,84.71 L68.21,85.10 L68.87,85.48 L69.54,85.83 L70.21,86.17 L70.89,86.50 L71.57,86.82 L72.26,87.14 L72.95,87.43 L73.65,87.72 L74.35,87.99 L75.06,88.25 L75.77,88.48 L76.49,88.71 L77.21,88.93 L77.93,89.14 L78.65,89.32 L79.38,89.50 L80.13,89.66 L80.88,89.82 L81.64,89.94 L82.40,90.06 L83.16,90.18 L83.92,90.29 L84.69,90.37 L85.48,90.44 L86.27,90.49 L87.06,90.55 L87.87,90.57 L88.69,90.57 L89.50,90.57 L90.31,90.55 L91.10,90.50 L91.90,90.45 L92.69,90.39 L93.47,90.31 L94.26,90.24 L95.03,90.14 L95.80,90.02 L96.55,89.88 L97.29,89.73 L98.02,89.58 L98.76,89.41 L99.50,89.21 L100.23,89.00 L100.95,88.79 L101.68,88.57 L102.38,88.33 L103.08,88.06 L103.78,87.78 L104.48,87.50 L105.18,87.21 L105.86,86.89 L106.54,86.55 L107.21,86.21 L107.86,85.85 L108.51,85.49 L109.16,85.11 L109.80,84.70 L110.44,84.29 L111.07,83.85 L111.70,83.42 L112.34,83.06 L113.06,82.88 L113.81,82.94 L114.54,83.11 L115.28,83.28 L116.02,83.45 L116.77,83.62 L117.53,83.75 L118.30,83.86 L119.08,83.95 L119.87,84.02 L120.66,84.06 L121.46,84.10 L122.26,84.14 L123.07,84.16 L123.87,84.14 L124.67,84.10 L125.46,84.05 L126.24,83.96 L127.00,83.83 L127.74,83.64 L128.46,83.41 L129.14,83.10 L129.77,82.69 L130.32,82.18 L130.72,81.55 L130.93,80.84 L130.89,80.12 L130.62,79.44 L130.14,78.87 L129.56,78.41 L128.91,78.03 L128.24,77.70 L127.56,77.41 L126.85,77.16 L126.14,76.89 L125.43,76.64 L124.73,76.37 L124.02,76.12 L123.32,75.83 L122.63,75.52 L122.02,75.12 L121.71,74.57 L121.98,73.97 L122.49,73.40 L123.03,72.85 L123.58,72.28 L124.09,71.70 L124.62,71.13 L125.12,70.55 L125.62,69.95 L126.12,69.35 L126.60,68.75 L127.07,68.14 L127.52,67.52 L127.97,66.89 L128.40,66.25 L128.81,65.62 L129.21,64.97 L129.59,64.32 L129.97,63.66 L130.32,63.01 L130.67,62.34 L131.01,61.67 L131.34,60.99 L131.65,60.31 L131.95,59.63 L132.24,58.93 L132.53,58.24 L132.81,57.54 L133.06,56.83 L133.31,56.13 L133.57,55.42 L133.79,54.70 L134.00,53.97 L134.21,53.24 L134.41,52.51 L134.59,51.77 L134.76,51.02 L134.94,50.28 L135.13,49.54 L135.27,48.79 L135.43,48.03 L135.56,47.28 L135.68,46.51 L135.78,45.74 L135.89,44.96 L135.99,44.19 L136.08,43.43 L136.15,42.65 L136.21,41.86 L136.36,41.11 L136.74,40.52 L137.36,40.16 L138.07,39.93 L138.80,39.73 L139.53,39.52 L140.26,39.31 L140.97,39.08 L141.67,38.83 L142.38,38.55 L143.06,38.24 L143.73,37.88 L144.39,37.50 L145.03,37.09 L145.65,36.66 L146.26,36.19 L146.84,35.66 L147.42,35.13 L147.96,34.58 L148.47,33.99 L148.96,33.38 L149.41,32.76 L149.83,32.14 L150.23,31.50 L150.59,30.84 L150.93,30.16 L151.24,29.48 L151.53,28.78 L151.80,28.09 L152.02,27.39 L152.21,26.68 L152.38,25.94 L152.54,25.20 L152.66,24.44 L152.75,23.66 L152.78,22.86 L152.78,22.05 L152.72,21.26 L152.51,20.54 L152.10,19.92 L151.50,19.53 L150.76,19.47 L150.05,19.68 L149.41,20.07 L148.82,20.58 L148.25,21.13 L147.69,21.67 L147.11,22.17 L146.50,22.62 L145.85,23.00 L145.16,23.28 L144.45,23.50 L143.69,23.65 L142.90,23.72 L142.12,23.80 L141.33,23.86 L140.54,23.92 L139.76,24.01 L139.00,24.13 L138.26,24.30 L137.55,24.53 L136.85,24.81 L136.19,25.16 L135.54,25.56 L134.91,25.99 L134.26,26.33 L133.63,26.29 L133.17,25.80 L132.80,25.16 L132.43,24.52 L132.00,23.89 L131.52,23.30 L130.99,22.76 L130.40,22.25 L129.79,21.79 L129.15,21.38 L128.50,21.00 L127.83,20.66 L127.16,20.35 L126.48,20.03 L125.82,19.67 L125.18,19.28 L124.59,18.79 L124.08,18.21 L123.66,17.59 L123.32,16.92 L123.06,16.22 L122.81,15.51 L122.55,14.80 L122.23,14.13 L121.77,13.55 L121.12,13.20 Z M103.55,49.42 L103.88,49.38 L104.20,49.42 L104.49,49.55 L104.75,49.75 L104.94,50.00 L105.07,50.30 L105.11,50.62 L105.07,50.94 L104.96,51.24 L104.76,51.49 L104.49,51.68 L104.20,51.80 L103.89,51.86 L103.59,51.80 L103.29,51.68 L103.03,51.48 L102.82,51.24 L102.70,50.95 L102.66,50.62 L102.70,50.29 L102.82,50.00 L103.01,49.75 L103.26,49.56 Z M104.44,43.93 L105.24,43.92 L106.03,44.01 L106.78,44.18 L107.50,44.44 L108.20,44.75 L108.89,45.09 L109.55,45.50 L110.19,45.95 L110.79,46.44 L111.38,46.97 L111.97,47.53 L112.53,48.12 L113.06,48.72 L113.57,49.32 L114.05,49.93 L114.49,50.55 L114.92,51.18 L115.34,51.82 L115.74,52.48 L116.12,53.14 L116.49,53.82 L116.82,54.51 L117.09,55.23 L117.18,55.98 L117.02,56.72 L116.63,57.36 L116.03,57.83 L115.33,58.13 L114.56,58.27 L113.74,58.30 L112.93,58.28 L112.14,58.18 L111.38,58.00 L110.69,57.69 L110.05,57.25 L109.45,56.73 L108.89,56.18 L108.36,55.60 L107.96,54.95 L107.74,54.22 L107.71,53.42 L107.79,52.63 L107.87,51.83 L107.86,51.02 L107.76,50.24 L107.53,49.51 L107.14,48.84 L106.64,48.26 L106.03,47.82 L105.36,47.50 L104.62,47.31 L103.84,47.19 L103.08,47.04 L102.43,46.70 L102.02,46.11 L101.99,45.41 L102.36,44.79 L102.95,44.33 L103.66,44.06 Z M60.00,41.35 L60.80,41.36 L61.59,41.40 L62.39,41.45 L63.18,41.51 L63.96,41.61 L64.73,41.72 L65.49,41.86 L66.24,42.02 L66.99,42.17 L67.73,42.35 L68.47,42.55 L69.20,42.76 L69.93,42.97 L70.65,43.20 L71.36,43.45 L72.07,43.72 L72.76,44.01 L73.46,44.30 L74.16,44.58 L74.85,44.89 L75.51,45.22 L76.16,45.56 L76.80,45.90 L77.45,46.25 L78.10,46.64 L78.74,47.04 L79.39,47.44 L80.01,47.84 L80.63,48.26 L81.25,48.71 L81.88,49.18 L82.49,49.66 L83.10,50.13 L83.71,50.61 L84.30,51.11 L84.88,51.63 L85.46,52.15 L86.03,52.69 L86.61,53.25 L87.17,53.82 L87.71,54.39 L88.23,54.97 L88.75,55.55 L89.26,56.15 L89.76,56.74 L90.25,57.34 L90.72,57.94 L91.19,58.54 L91.66,59.15 L92.12,59.76 L92.56,60.37 L92.99,60.99 L93.44,61.61 L93.86,62.22 L94.28,62.85 L94.71,63.48 L95.13,64.11 L95.56,64.74 L95.99,65.37 L96.43,65.99 L96.87,66.60 L97.30,67.22 L97.73,67.85 L98.17,68.47 L98.62,69.08 L99.07,69.70 L99.54,70.30 L100.02,70.90 L100.50,71.51 L100.98,72.11 L101.49,72.70 L102.00,73.29 L102.51,73.88 L103.04,74.45 L103.59,75.03 L104.14,75.61 L104.71,76.17 L105.29,76.72 L105.88,77.26 L106.45,77.78 L107.03,78.30 L107.61,78.79 L108.21,79.27 L108.82,79.74 L109.41,80.21 L109.75,80.68 L109.37,81.01 L108.64,81.14 L107.83,81.16 L107.01,81.16 L106.21,81.14 L105.42,81.06 L104.64,80.96 L103.88,80.83 L103.15,80.63 L102.42,80.42 L101.70,80.17 L101.01,79.88 L100.33,79.55 L99.66,79.18 L99.01,78.81 L98.37,78.42 L97.74,78.01 L97.12,77.57 L96.49,77.13 L95.88,76.66 L95.25,76.22 L94.63,75.76 L94.02,75.29 L93.40,74.83 L92.79,74.37 L92.17,73.90 L91.55,73.44 L90.93,72.99 L90.31,72.56 L89.67,72.14 L89.03,71.73 L88.38,71.33 L87.72,70.95 L87.08,70.58 L86.42,70.26 L85.74,69.94 L85.05,69.65 L84.33,69.41 L83.59,69.23 L82.83,69.15 L82.08,69.27 L81.47,69.64 L81.12,70.25 L81.01,71.01 L81.07,71.78 L81.26,72.52 L81.51,73.23 L81.80,73.92 L82.12,74.60 L82.44,75.28 L82.73,75.97 L82.91,76.70 L82.87,77.45 L82.52,78.08 L81.96,78.51 L81.27,78.74 L80.49,78.83 L79.70,78.83 L78.94,78.72 L78.20,78.54 L77.47,78.33 L76.75,78.10 L76.05,77.83 L75.35,77.53 L74.68,77.23 L74.02,76.90 L73.37,76.55 L72.72,76.19 L72.07,75.80 L71.44,75.39 L70.82,74.96 L70.19,74.52 L69.58,74.06 L68.97,73.58 L68.39,73.09 L67.81,72.58 L67.23,72.07 L66.68,71.54 L66.15,71.00 L65.63,70.45 L65.11,69.87 L64.59,69.29 L64.09,68.70 L63.61,68.11 L63.13,67.50 L62.66,66.89 L62.21,66.26 L61.76,65.64 L61.34,65.01 L60.95,64.37 L60.56,63.73 L60.19,63.09 L59.83,62.44 L59.47,61.78 L59.14,61.11 L58.82,60.43 L58.51,59.76 L58.20,59.07 L57.90,58.37 L57.62,57.67 L57.35,56.97 L57.09,56.26 L56.84,55.55 L56.61,54.82 L56.40,54.09 L56.19,53.37 L55.99,52.63 L55.78,51.90 L55.59,51.16 L55.44,50.41 L55.29,49.65 L55.16,48.89 L55.04,48.12 L54.92,47.35 L54.83,46.58 L54.73,45.80 L54.65,45.02 L54.62,44.22 L54.68,43.43 L54.94,42.73 L55.46,42.19 L56.12,41.84 L56.85,41.63 L57.62,41.50 L58.40,41.42 L59.20,41.37 Z"/>
    </g></g></g>
  </g>
  <path class="dsh-deep" d="M-180.00,98.47 C-177.61,98.37 -175.21,98.18 -172.82,97.95 C-170.43,97.73 -168.03,97.43 -165.64,97.12 C-163.25,96.82 -160.85,96.45 -158.46,96.12 C-156.07,95.79 -153.68,95.44 -151.28,95.14 C-148.89,94.84 -146.50,94.56 -144.10,94.35 C-141.71,94.14 -139.32,93.97 -136.92,93.88 C-134.53,93.80 -132.14,93.78 -129.74,93.83 C-127.35,93.89 -124.96,94.02 -122.56,94.20 C-120.17,94.39 -117.78,94.65 -115.38,94.93 C-112.99,95.21 -110.60,95.56 -108.21,95.89 C-105.81,96.21 -103.42,96.58 -101.03,96.90 C-98.63,97.21 -96.24,97.54 -93.85,97.78 C-91.45,98.03 -89.06,98.25 -86.67,98.39 C-84.27,98.52 -81.88,98.60 -79.49,98.60 C-77.09,98.60 -74.70,98.52 -72.31,98.39 C-69.91,98.25 -67.52,98.03 -65.13,97.78 C-62.74,97.53 -60.34,97.21 -57.95,96.89 C-55.56,96.58 -53.16,96.21 -50.77,95.88 C-48.38,95.56 -45.98,95.21 -43.59,94.93 C-41.20,94.65 -38.80,94.39 -36.41,94.20 C-34.02,94.02 -31.62,93.88 -29.23,93.83 C-26.84,93.78 -24.44,93.80 -22.05,93.88 C-19.66,93.97 -17.26,94.14 -14.87,94.35 C-12.48,94.56 -10.09,94.85 -7.69,95.14 C-5.30,95.44 -2.91,95.80 -0.51,96.13 C1.88,96.46 4.27,96.82 6.67,97.12 C9.06,97.43 11.45,97.73 13.85,97.96 C16.24,98.18 18.63,98.37 21.03,98.47 C23.42,98.58 25.81,98.62 28.21,98.59 C30.60,98.55 32.99,98.44 35.38,98.27 C37.78,98.11 40.17,97.86 42.56,97.59 C44.96,97.32 47.35,96.98 49.74,96.66 C52.14,96.34 54.53,95.97 56.92,95.65 C59.32,95.33 61.71,94.99 64.10,94.73 C66.50,94.47 68.89,94.23 71.28,94.08 C73.68,93.92 76.07,93.82 78.46,93.80 C80.85,93.78 83.25,93.84 85.64,93.96 C88.03,94.07 90.43,94.28 92.82,94.51 C95.21,94.74 97.61,95.05 100.00,95.36 C102.39,95.67 104.79,96.04 107.18,96.37 C109.57,96.70 111.97,97.05 114.36,97.34 C116.75,97.63 119.15,97.91 121.54,98.11 C123.93,98.31 126.32,98.47 128.72,98.54 C131.11,98.61 133.50,98.62 135.90,98.55 C138.29,98.49 140.68,98.34 143.08,98.14 C145.47,97.95 147.86,97.68 150.26,97.39 C152.65,97.10 155.04,96.75 157.44,96.42 C159.83,96.09 162.22,95.73 164.62,95.42 C167.01,95.10 169.40,94.79 171.79,94.55 C174.19,94.31 176.58,94.10 178.97,93.98 C181.37,93.85 183.76,93.79 186.15,93.80 C188.55,93.81 190.94,93.91 193.33,94.05 C195.73,94.20 198.12,94.43 200.51,94.69 C202.91,94.95 205.30,95.27 207.69,95.59 C210.09,95.91 212.48,96.28 214.87,96.61 C217.26,96.93 219.66,97.27 222.05,97.55 C224.44,97.82 226.84,98.07 229.23,98.25 C231.62,98.42 234.02,98.54 236.41,98.58 C238.80,98.62 241.20,98.59 243.59,98.49 C245.98,98.39 248.38,98.21 250.77,97.99 C253.16,97.77 255.56,97.48 257.95,97.17 C260.34,96.87 262.74,96.51 265.13,96.18 C267.52,95.85 269.91,95.49 272.31,95.19 C274.70,94.89 277.09,94.60 279.49,94.38 C281.88,94.17 284.27,93.99 286.67,93.90 C289.06,93.80 291.45,93.78 293.85,93.82 C296.24,93.87 298.63,94.00 301.03,94.17 C303.42,94.35 305.81,94.61 308.21,94.88 C310.60,95.16 312.99,95.50 315.38,95.83 C317.78,96.16 320.17,96.52 322.56,96.84 C324.96,97.16 327.35,97.49 329.74,97.74 C332.14,97.99 334.53,98.22 336.92,98.36 C339.32,98.51 341.71,98.59 344.10,98.60 C346.50,98.61 348.89,98.54 351.28,98.41 C353.68,98.28 356.07,98.07 358.46,97.82 C360.85,97.58 363.25,97.26 365.64,96.95 C368.03,96.64 370.43,96.27 372.82,95.94 C375.21,95.61 377.61,95.26 380.00,94.98"/>
  <path class="dsh-surf" d="M-140.00,83.50 C-137.61,83.47 -135.22,83.74 -132.84,84.16 C-130.45,84.57 -128.06,85.34 -125.67,85.99 C-123.28,86.65 -120.90,87.52 -118.51,88.08 C-116.12,88.65 -113.73,89.19 -111.34,89.38 C-108.96,89.56 -106.57,89.50 -104.18,89.22 C-101.79,88.94 -99.40,88.30 -97.01,87.69 C-94.63,87.08 -92.24,86.19 -89.85,85.56 C-87.46,84.93 -85.07,84.24 -82.69,83.90 C-80.30,83.57 -77.91,83.43 -75.52,83.56 C-73.13,83.69 -70.75,84.17 -68.36,84.70 C-65.97,85.23 -63.58,86.08 -61.19,86.74 C-58.81,87.41 -56.42,88.21 -54.03,88.67 C-51.64,89.13 -49.25,89.47 -46.87,89.50 C-44.48,89.52 -42.09,89.24 -39.70,88.82 C-37.31,88.39 -34.93,87.62 -32.54,86.97 C-30.15,86.31 -27.76,85.44 -25.37,84.88 C-22.99,84.32 -20.60,83.79 -18.21,83.61 C-15.82,83.43 -13.43,83.51 -11.04,83.80 C-8.66,84.09 -6.27,84.74 -3.88,85.35 C-1.49,85.96 0.90,86.85 3.28,87.48 C5.67,88.11 8.06,88.79 10.45,89.12 C12.84,89.44 15.22,89.57 17.61,89.43 C20.00,89.29 22.39,88.81 24.78,88.27 C27.16,87.73 29.55,86.88 31.94,86.21 C34.33,85.55 36.72,84.76 39.10,84.30 C41.49,83.85 43.88,83.52 46.27,83.50 C48.66,83.49 51.04,83.78 53.43,84.21 C55.82,84.64 58.21,85.42 60.60,86.07 C62.99,86.73 65.37,87.60 67.76,88.15 C70.15,88.71 72.54,89.23 74.93,89.40 C77.31,89.57 79.70,89.48 82.09,89.18 C84.48,88.88 86.87,88.23 89.25,87.61 C91.64,87.00 94.03,86.11 96.42,85.48 C98.81,84.86 101.19,84.18 103.58,83.86 C105.97,83.55 108.36,83.43 110.75,83.58 C113.13,83.73 115.52,84.22 117.91,84.76 C120.30,85.31 122.69,86.17 125.07,86.83 C127.46,87.49 129.85,88.28 132.24,88.72 C134.63,89.17 137.01,89.49 139.40,89.50 C141.79,89.51 144.18,89.20 146.57,88.76 C148.96,88.33 151.34,87.54 153.73,86.88 C156.12,86.23 158.51,85.36 160.90,84.81 C163.28,84.26 165.67,83.75 168.06,83.59 C170.45,83.43 172.84,83.53 175.22,83.84 C177.61,84.14 180.00,84.81 182.39,85.43 C184.78,86.05 187.16,86.94 189.55,87.56 C191.94,88.18 194.33,88.84 196.72,89.15 C199.10,89.46 201.49,89.57 203.88,89.41 C206.27,89.25 208.66,88.75 211.04,88.20 C213.43,87.66 215.82,86.79 218.21,86.13 C220.60,85.47 222.99,84.69 225.37,84.25 C227.76,83.81 230.15,83.50 232.54,83.50 C234.93,83.50 237.31,83.82 239.70,84.26 C242.09,84.71 244.48,85.50 246.87,86.16 C249.25,86.82 251.64,87.68 254.03,88.22 C256.42,88.77 258.81,89.26 261.19,89.42 C263.58,89.57 265.97,89.46 268.36,89.14 C270.75,88.83 273.13,88.16 275.52,87.54 C277.91,86.91 280.30,86.02 282.69,85.41 C285.07,84.79 287.46,84.13 289.85,83.83 C292.24,83.53 294.63,83.43 297.01,83.60 C299.40,83.76 301.79,84.28 304.18,84.83 C306.57,85.38 308.96,86.25 311.34,86.91 C313.73,87.56 316.12,88.35 318.51,88.78 C320.90,89.21 323.28,89.51 325.67,89.50 C328.06,89.49 330.45,89.16 332.84,88.71 C335.22,88.26 337.61,87.46 340.00,86.80"/>
</svg>`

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
/* Restart curtain: mirror the shell's own boot surface — HARNESS above the
   whale loader, one English loading line below — so a restart looks like the
   app starting again instead of a custom dialog. */
#${OVERLAY_ID} {
  position: fixed;
  inset: 0;
  z-index: 2147483003;
  display: grid;
  place-items: center;
  background: var(--dsw-alias-bg-base, var(--dsh-boot-bg, #ffffff));
  font-family: Montserrat, var(--dsw-font-family, 'Segoe UI', 'Microsoft YaHei UI', system-ui, sans-serif);
  color: var(--dsw-alias-label-primary, #0f1115);
  -webkit-app-region: no-drag;
  cursor: default;
  user-select: none;
  animation: dsh-restart-in .18s ease-out both;
}
html[data-ds-dark-theme] #${OVERLAY_ID},
body[data-ds-dark-theme] #${OVERLAY_ID} {
  background: #151517;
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
#${OVERLAY_ID} .dsh-restart-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}
#${OVERLAY_ID} .dsh-restart-wordmark {
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
  letter-spacing: .08em;
  color: var(--dsw-alias-label-primary, #0f1115);
}
#${OVERLAY_ID} .dsh-restart-loader {
  width: 150px;
  height: 78px;
  color: var(--dsw-alias-label-primary, #0f1115);
}
#${OVERLAY_ID} .dsh-restart-loader svg {
  display: block;
  width: 100%;
  height: 100%;
}
#${OVERLAY_ID} .dsh-restart-text {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary, #81858c);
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

/* The native account row already owns the whole footer. Put the gear beside
   the avatar/name inside that same row, right-aligned like a workbench action,
   instead of adding a second footer bar. */
#dsh-account-settings {
  position: absolute;
  top: 50%;
  right: 9px;
  z-index: 2;
  width: 28px;
  height: 28px;
  margin: 0;
  padding: 0;
  display: grid;
  place-items: center;
  appearance: none;
  -webkit-appearance: none;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: 0;
  cursor: pointer;
  user-select: none;
  -webkit-app-region: no-drag;
  transform: translateY(-50%);
  opacity: .68;
  transition: opacity .16s ease, background-color .16s ease, transform .12s ease;
}
#dsh-account-settings:hover,
#dsh-account-settings:focus-visible {
  opacity: .92;
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, .05));
}
#dsh-account-settings:active {
  transform: translateY(-50%) scale(.94);
}
#dsh-account-settings:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary, #4d6bfe);
  outline-offset: 2px;
}
html[data-ds-dark-theme] #dsh-account-settings:hover,
html[data-ds-dark-theme] #dsh-account-settings:focus-visible {
  background: rgba(255, 255, 255, .08);
}
#dsh-account-settings .dsh-gear-img {
  display: block;
  width: 18px;
  height: 18px;
  pointer-events: none;
  user-select: none;
  transform-origin: 50% 50%;
  transition: transform .12s cubic-bezier(.2, .8, .2, 1);
}
html[data-ds-dark-theme] #dsh-account-settings .dsh-gear-img {
  filter: invert(1);
}
#dsh-account-settings .dsh-gear-img.dsh-gear-pressed {
  transform: rotate(-11deg) scale(.94);
  transition-duration: .08s;
}
#dsh-account-settings .dsh-gear-img.dsh-gear-spinning {
  animation: dsh-account-gear-spin 1.75s linear both;
}
@keyframes dsh-account-gear-spin {
  0% { transform: rotate(-11deg); animation-timing-function: cubic-bezier(.42, .05, .62, 1); }
  17% { transform: rotate(-40deg); animation-timing-function: cubic-bezier(.30, .02, .16, 1); }
  100% { transform: rotate(720deg); }
}
@media (prefers-reduced-motion: reduce) {
  #dsh-account-settings .dsh-gear-img.dsh-gear-spinning { animation-duration: .01ms; }
}

/* The shell's own tooltip is a 26px #2c2c2e pill with 13px white text,
   an 8px radius and a #525254 shortcut chip. Render the gear's hover hint in
   the same language instead of falling back to the browser's square title. */
.dsh-account-tip {
  position: fixed;
  z-index: 2147483003;
  display: none;
  align-items: center;
  gap: 8px;
  height: 26px;
  box-sizing: border-box;
  padding: 3px 5px 3px 7px;
  border: 0;
  border-radius: 8px;
  background: #2c2c2e;
  color: #fff;
  font-family: var(--dsw-font-family, 'Segoe UI', 'Microsoft YaHei UI', sans-serif);
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  white-space: nowrap;
  pointer-events: none;
  -webkit-app-region: no-drag;
}
.dsh-account-tip .dsh-account-tip-label { display: block; }
.dsh-account-tip .dsh-account-tip-keys {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 16px;
  padding: 0 4px;
  border-radius: 4px;
  background: #525254;
  color: #fff;
  font-family: inherit;
  font-size: 11px;
  font-weight: 400;
  line-height: 16px;
}
.dsh-account-tip kbd {
  display: inline-flex;
  align-items: center;
  height: 16px;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: 14px;
}
button.dsh-account-menu-has-gear[data-signed-out="false"]:not([data-collapsed="true"]) { padding-right: 38px; }
`

    /* ------------------------------------------------------ restart curtain */

    let curtainTimer = 0

    // Mirrors the shell's boot surface exactly: HARNESS, a whale loader, one
    // English line underneath. The helper waits 1.2s before it kills the app,
    // so this is what the window shows in that gap and while the relaunch
    // happens.
    function showRestarting() {
      if (document.getElementById(OVERLAY_ID) !== null) return
      ensureStyle()
      const overlay = document.createElement('div')
      overlay.id = OVERLAY_ID
      overlay.setAttribute('role', 'status')
      overlay.setAttribute('aria-live', 'polite')
      overlay.innerHTML = `
<div class="dsh-restart-card">
  <div class="dsh-restart-wordmark">HARNESS</div>
  <div class="dsh-restart-loader" aria-hidden="true">${WHALE_SVG}</div>
  <div class="dsh-restart-text">Loading plugins…</div>
</div>`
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

    /* ------------------------------------------------------- account settings */

    let accountMounted = null
    let accountObserver = null
    let gearSpinTimer = 0
    let accountTipTimer = 0
    let accountTipSuppressed = false
    let settingsTipMonitor = 0
    let settingsWasOpen = false

    function ensureAccountTip() {
      let tip = document.getElementById(ACCOUNT_TIP_ID)
      if (tip !== null) return tip
      tip = document.createElement('span')
      tip.id = ACCOUNT_TIP_ID
      tip.className = 'dsh-account-tip'
      tip.setAttribute('role', 'tooltip')
      tip.setAttribute('aria-label', '设置 Ctrl + ,')

      const label = document.createElement('span')
      label.className = 'dsh-account-tip-label'
      label.textContent = '设置'

      const keys = document.createElement('span')
      keys.className = 'dsh-account-tip-keys'
      for (const value of ['Ctrl', '+', ',']) {
        const key = document.createElement('kbd')
        key.textContent = value
        keys.append(key)
      }
      tip.append(label, keys)
      ;(document.body ?? document.documentElement).append(tip)
      return tip
    }

    function hideAccountTip() {
      clearTimeout(accountTipTimer)
      accountTipTimer = 0
      const tip = document.getElementById(ACCOUNT_TIP_ID)
      if (tip !== null) tip.style.display = 'none'
    }

    function suppressAccountTip() {
      accountTipSuppressed = true
      hideAccountTip()
    }

    function showAccountTip() {
      accountTipTimer = 0
      if (accountTipSuppressed || settingsOpen()) return
      if (accountMounted === null || accountMounted.hidden || !document.contains(accountMounted)) return
      const tip = ensureAccountTip()
      const rect = accountMounted.getBoundingClientRect()
      if (rect.width < 1 || rect.height < 1) return

      // The gear sits on the last row of the window, so the shell-style tip
      // flips above it. Keep the bubble centered over the 28px button and clamp
      // it into the viewport; portal it to <body> so the sidebar cannot crop it.
      tip.style.display = 'flex'
      tip.style.visibility = 'hidden'
      const width = tip.offsetWidth
      const height = tip.offsetHeight
      let left = Math.round(rect.left + rect.width / 2 - width / 2)
      left = Math.max(8, Math.min(window.innerWidth - width - 8, left))
      let top = Math.round(rect.top - height - 8)
      let side = 'top'
      if (top < 8) {
        top = Math.round(rect.bottom + 8)
        side = 'bottom'
      }
      tip.dataset.side = side
      tip.style.left = `${left}px`
      tip.style.top = `${top}px`
      tip.style.visibility = 'visible'
    }

    function scheduleAccountTip() {
      if (accountTipSuppressed) return
      clearTimeout(accountTipTimer)
      accountTipTimer = setTimeout(showAccountTip, ACCOUNT_TIP_DELAY)
    }

    function watchSettingsTip() {
      if (settingsTipMonitor !== 0) return
      settingsWasOpen = settingsOpen()
      settingsTipMonitor = setInterval(() => {
        const open = settingsOpen()
        if (open) suppressAccountTip()
        else if (settingsWasOpen) suppressAccountTip()
        settingsWasOpen = open
      }, 250)
    }

    function wireAccountTip(button) {
      if (button.dataset.dshAccountTipWired === '1') return
      button.dataset.dshAccountTipWired = '1'
      button.addEventListener('pointerenter', () => {
        if (!accountTipSuppressed) scheduleAccountTip()
      })
      button.addEventListener('pointerleave', () => {
        accountTipSuppressed = false
        hideAccountTip()
      })
      button.addEventListener('focus', () => {
        if (!accountTipSuppressed) scheduleAccountTip()
      })
      button.addEventListener('blur', hideAccountTip)
    }

    function accountTrigger() {
      return document.querySelector('button[aria-label="账号菜单"]') ??
        document.querySelector('button[title="账号菜单"]') ??
        null
    }

    function spinGear(image) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        image.classList.remove('dsh-gear-spinning')
        return
      }
      image.classList.remove('dsh-gear-spinning')
      void image.offsetWidth
      image.classList.add('dsh-gear-spinning')
      clearTimeout(gearSpinTimer)
      gearSpinTimer = setTimeout(() => image.classList.remove('dsh-gear-spinning'), 1900)
    }

    function installAccountSettings() {
      const trigger = accountTrigger()
      if (trigger === null) return false
      const root = trigger.closest('[data-inset="true"]') ?? trigger.parentElement?.parentElement ?? null
      if (root === null) return false
      ensureStyle()
      hideAccountTip()

      const existing = root.querySelector('#' + ACCOUNT_ID)
      if (existing !== null) {
        accountMounted = existing
        existing.removeAttribute('title')
        existing.setAttribute('aria-label', '设置 (Ctrl+,)')
        existing.setAttribute('aria-describedby', ACCOUNT_TIP_ID)
        ensureAccountTip()
        wireAccountTip(existing)
        trigger.classList.add('dsh-account-menu-has-gear')
        return true
      }

      const button = document.createElement('button')
      button.id = ACCOUNT_ID
      button.type = 'button'
      button.setAttribute('aria-label', '设置 (Ctrl+,)')
      button.setAttribute('aria-describedby', ACCOUNT_TIP_ID)
      ensureAccountTip()
      wireAccountTip(button)

      const image = document.createElement('img')
      image.className = 'dsh-gear-img'
      image.src = GEAR_SRC
      image.alt = ''
      image.draggable = false
      button.append(image)

      const release = () => image.classList.remove('dsh-gear-pressed')
      button.addEventListener('pointerdown', (event) => {
        event.stopPropagation()
        suppressAccountTip()
        image.classList.remove('dsh-gear-spinning')
        image.classList.add('dsh-gear-pressed')
      })
      button.addEventListener('pointerup', (event) => {
        event.stopPropagation()
        release()
      })
      button.addEventListener('pointercancel', release)
      button.addEventListener('pointerleave', release)
      button.addEventListener('click', (event) => {
        event.preventDefault()
        event.stopPropagation()
        suppressAccountTip()
        release()
        spinGear(image)
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        setTimeout(() => { openSettings() }, reduced ? 0 : 520)
      })
      image.addEventListener('animationend', () => image.classList.remove('dsh-gear-spinning'))

      trigger.classList.add('dsh-account-menu-has-gear')
      root.append(button)
      accountMounted = button
      watchSettingsTip()

      const syncVisibility = () => {
        button.hidden = root.clientWidth < 140
        if (button.hidden) hideAccountTip()
      }
      syncVisibility()
      accountObserver?.disconnect()
      if (typeof ResizeObserver === 'function') {
        accountObserver = new ResizeObserver(syncVisibility)
        accountObserver.observe(root)
      }
      return true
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

          // The footer account row can be rebuilt when the sidebar toggles, so
          // keep the gear attached rather than mounting it once.
          const ensureAccount = () => {
            if (accountMounted !== null && document.contains(accountMounted)) return true
            return installAccountSettings()
          }
          ensureAccount()
          const accountRetry = setInterval(ensureAccount, 800)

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
            clearInterval(accountRetry)
            document.removeEventListener('keydown', onAccel, true)
            window.removeEventListener('keydown', onAccel, true)
            closePanel()
            closePopup()
            if (accountObserver !== null) {
              accountObserver.disconnect()
              accountObserver = null
            }
            if (accountMounted !== null) accountMounted.remove()
            accountMounted = null
            clearTimeout(gearSpinTimer)
            clearTimeout(accountTipTimer)
            clearInterval(settingsTipMonitor)
            settingsTipMonitor = 0
            document.getElementById(ACCOUNT_TIP_ID)?.remove()
            for (const node of document.querySelectorAll('.dsh-account-menu-has-gear')) {
              node.classList.remove('dsh-account-menu-has-gear')
            }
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
