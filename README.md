# dsh-menu

给 DSH 桌面端加一个「菜单」：窗口标题栏「编辑」右边多一个「菜单」按钮，点开三项——`重启 DSH`、`资源占用`、`设置`。左下角账号行还多一个设置齿轮，点头像右侧的齿轮会先顿一下、再借惯性转两圈，同时打开原生设置。

> 只支持 **Windows 桌面端**（`DeepSeek Harness.exe`）。在 `dsh web` 或 Linux / macOS 上装它，没有标题栏菜单条可挂，也不会误杀进程。

## 装

```bash
dsh plugin --profile desktop add @manbaout-08/dsh-menu
```

或者在插件市场的「发现」里搜 `dsh-menu`。

装完重启一次 DSH，标题栏「编辑」右边就会出现「菜单」。

## 它做了什么

1. 「菜单」按钮插进窗口自己的标题栏菜单条（和 `应用` / `编辑` 同一排、同一套尺寸与悬停规则）。
2. 弹窗由客户端绘制，逐项对齐软件自带菜单的实测尺寸：`12px` 字号、`28px` 行高、面板上下 `12 / 11px`、条目左右 `20 / 22px`、标签与快捷键列间距 `10px`、分栏占 `17px`、`14px` 圆角、`#d3e3fd` 分隔线；左边缘贴按钮左侧、上边缘贴按钮下方，宽度用 `width: max-content` 按同一套内边距量出（最宽标签 + `10px` + 最宽快捷键 + `20 / 22px` 左右内边距），和原生菜单同一套算法。
3. 三项：

   | 条目 | 快捷键 | 做什么 |
   | --- | --- | --- |
   | 重启 DSH | `Ctrl+R` | 立即关掉并重新拉起整个桌面端 |
   | 资源占用 | — | 打开 DSH 进程的内存 / CPU 面板 |
   | 设置 | `Ctrl+,` | 直接打开 DSH 自己的「设置」窗口（不经过账号菜单） |

4. 「重启 DSH」下面有一条分栏线，跟原生菜单的分隔线同一位置、同一颜色、同一粗细。
5. 点「重启 DSH」（或按 `Ctrl+R`）之后，整个界面先盖上一层和 DSH 冷启动同款的启动页：上方 `HARNESS` 字标、中间游动的鲸鱼、下方 `Loading plugins…`；白底（深色主题为深灰底），不虚化、不带中文。幕布在发请求之前就铺上，所以真正关窗口之前那一段不会留白；请求被拒时会在 8 秒内自动收起，不会把界面锁死。

## 左下角的设置齿轮

账号行（头像 + 名字）右侧多一个 28×28 的设置按钮，图标取 64px 透明底齿轮原图、缩到 18px 显示；深色主题自动反相，侧栏收窄到只剩图标时按钮自动隐藏。位置是账号行内的右对齐动作，不新开第二排底栏。

点击时图标先向左压 11°（按下触感），松手后按 `0 → -40°（17%）→ 720°` 的曲线借惯性转两圈，总时长 `1.75s`。按钮在动画走到右转段时直接调用设置外壳的 `openSettings`，不经过左下角的账号菜单，也不会额外注册快捷键——DSH 本来就有的 `Ctrl+,` 仍然有效。设置已经打开时重复点击不会叠出第二个窗口。

鼠标悬停 500ms 后显示和 DSH 原生一致的深色圆角提示：`#2c2c2e` 底、13px 白字、8px 圆角，右侧是 `#525254` 的 `Ctrl + ,` 快捷键胶囊；不再使用浏览器自带的方框 `title` 提示。齿轮在窗口底部，提示会自动翻到按钮上方，并避开侧栏裁剪。点击或按下齿轮会立刻收起提示，设置打开期间不显示；关闭设置后提示也不会残留，必须先把指针移出齿轮再重新悬停。

## 快捷键

只有一条快捷键是插件注册的：`Ctrl+R` = 重启 DSH。

- 它注册进 **DSH 自己的快捷键服务**（`shortcuts.register`），不是网页层的 `keydown` 监听：桌面壳会在主进程的 `before-input-event` 里先命中已注册的命令，把按键从 Chromium 手里截下来（`Ctrl+R` 原本会刷新页面），再交回渲染层执行命令，所以按下去不会触发网页刷新。
- 命令分组叫「菜单」，在 DSH 的快捷键设置里能看到，也能改。
- 注册用中性默认值（`Ctrl+Alt+F12`）先占位，再用 `shortcuts.edit` 写用户级绑定到 `desktop:windows`，这样不会跟内置命令的默认值撞车、不会让插件包启动失败。

「设置」不再自己抢快捷键：DSH 本身就有 `Ctrl+,` 打开设置，菜单里只是把这个加速键照原样显示出来，不重复注册、也不额外改用户绑定。点菜单里的「设置」和按 `Ctrl+,` 打开的是同一个窗口。

## 重启怎么做的

点下去立即重启：宿主启动一个脱离进程组的 node 助手 `restart-helper.js`，由它 `taskkill` 掉 `DeepSeek Harness.exe`，轮询到进程真的没了，再让系统外壳（`explorer.exe`）把应用拉起来。

- 这里不能用 `Start-Process`：宿主把子进程放在随退出关闭的 Job 里，助手是宿主的子进程，它拉起的应用会跟着 Job 一起被清掉，表现就是「关掉了，再也没回来」。经系统外壳启动的进程不在那个 Job 里，能活下来。

进程名不是写死的：助手用当前可执行文件的文件名去匹配，并且只接受名字里带 `deepseek` / `harness` 的镜像，避免在别的环境里把所有 node 进程一起杀掉。

## 重启幕布

- 幕布是客户端在窗口里铺的一层 `position: fixed; inset: 0` 的 div，层级高于设置窗口和菜单；窗口右上角的系统按钮由窗口框架绘制，不会被盖住。
- 构图照 DSH 启动页的实测值：`HARNESS` 16px / 600 字重 / `letter-spacing: .08em`，卡片 `gap: 16px`、整体垂直居中，下方 `Loading plugins…` 12px 灰字；鲸鱼容器 150×78，保持启动页的三段式节奏。
- 鲸鱼 SVG 直接内联进 `client.js`（约 20KB，不额外请求）；黑色描边改成 `currentColor`，深色主题自动变白；所有 class / id / keyframes 都带 `dsh-` 前缀，不污染宿主样式；`prefers-reduced-motion: reduce` 时停掉动画。
- 8 秒兜底：请求被拒或宿主没有退出时，幕布自动收起，不把界面锁死。

## 资源占用怎么做的

- 面板打开时才采样：宿主常驻一个 PowerShell 子进程，每 2 秒输出一行 JSON（各进程 pid / ppid / 内存 / 内核与用户态时间，整机总内存与可用内存）。
- Node 侧读这行数据，用两次样本的 CPU 时间差除以时间差、再除以逻辑核心数，得到瞬时 CPU 百分比；内存直接取工作集。
- 分组按命令行判断：`--type=renderer` → 界面，`--type=gpu-process` → 图形加速，带 `dsh-desktop-host` → 插件宿主，`--type=utility` → 辅助进程，`--type=crashpad-handler` → 崩溃处理，其余 `--type=` → 其他，没有 `--type` → 主进程。
- 面板配色跟 DSH 自己的设置窗口一致（中性灰蓝、无高饱和色块），关掉后采样器 12 秒内自动退出，平时不占 CPU。

## 设置怎么打开的

不跳插件页，也不自己造设置界面：点菜单里的「设置」，客户端直接调用 DSH 设置外壳自己的 `openSettings`，设置窗口马上弹出，中间不会先闪一下左下角的账号菜单；按 DSH 自带的 `Ctrl+,` 打开的是同一个窗口。只有读不到壳的 React 入口时（比如以后的构建方式变了），才退回「点账号行 → 点设置」的手势。

## 路由

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| `POST` | `/dsh-restart/restart` | 立即重启：拉起助手，关闭并重新打开桌面端 |
| `GET` | `/dsh-restart/resources` | 取一份资源采样（面板每 2 秒调一次） |

## 注意

- 这是**立即重启**：正在跑的那一轮会被中断。
- 只在 Windows 桌面端有效；`dsh web` 部署里没有这条标题栏。
- 日志在 `%TEMP%\dsh-restart-host.log` 和 `%TEMP%\dsh-restart-helper.log`，重启没反应就看这两个文件。

## Compatibility

- DSH `>=0.2.0-rc.2 <0.3.0`
- profile: `desktop`
- Node `>=20.18`

## License

MIT

---

A 「菜单」 (Menu) button in the DSH window caption bar, beside the app's own 应用/编辑 items: restart the desktop app (`Ctrl+R`), a per-process memory/CPU panel, and a jump to the app's native settings window (the shell's own `Ctrl+,`). Restarting shows a boot-style screen with the `HARNESS` wordmark, an animated whale, and `Loading plugins…`, matching the app's cold-start page. A gear beside the sidebar account row opens the same native settings directly, with a short left-press / inertia spin. Windows desktop only.
