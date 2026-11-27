# 微信小游戏移植手册（箱中有宝）

## 〇·〇、2026-11-27：动画四件套补齐（V5.01，阶段 2.5 收官）

「已知未搬」清单全部落地，H5 与小游戏同一份 data.js，谱面/数值零分叉：

| 项 | 方案 | 关键文件 |
|---|---|---|
| 金币粒子特效 | 逻辑层 `celebrate()` 检测到 `window.__fxBurst` → `src/fx.js` Canvas 覆盖层（90 颗五色、抛物线+自旋、80 帧淡出，参数与 H5 一致）；H5 仍走 #fx 画布 | `src/fx.js`、game.js 主循环 `FX.tick/draw` |
| 包裹雨下落动画 | `spawnRainBox()` 检测到 `window.__rainAPI` → `src/rainfx.js` 覆盖层：76px 棕箱 SVG 复刻、3.2~4.6s 随机落差、随落渐转、接住 0.18s 放大淡出 + '+1' 飘字；`rainGo` 监测器结算条件加 `__rainAPI.done()`（垫片撑不起 CSS 动画和 `:not(.got)`） | `src/rainfx.js`、data.js 两处守卫 |
| BGM | **在线实时调度**：谱面排法从 `bgmRenderCycle` 抽成 `bgmScheduleScore`（离线/在线共用一份谱），音色函数本就接收 `(ctx,dest,echo)` 零改动；`bgmLiveStart/Pump/Stop` 以 250ms lookahead 排未来 1.2s 音符；店内版前奏跨会话记忆（对齐 H5 `loopStart=introLen`）；能力探测不过关 → 沿用 `BGM.unsupported` 静默降级 | data.js（三处同步补丁） |
| 音量滑条 | `input[type=range]` → ui.js 新 `slider` 节点类型（轨道/已拖段/圆滑块，值走 `read()` 实时读兼容节点缓存）；拖动手势在 game.js onTouchStart/Move 里优先于滚动；拖动写回 el 并派发 `document 'input'` → `setBgmVol` 原监听原样工作；`display:none` 正确隐藏（toggleBgm 展开/收起） | `src/ui.js`、`src/dom.js` |

**顺带修复：小游戏里 `document click` 从未被派发**——dom 垫片只求值内联 onclick，H5 的捕获监听
（按钮点击音 `sfx('click')` + BGM 启动 + 教程点击追踪）从未触发。现在 `tapEl()` 统一入口：
求值 onclick 后 `doc._fire('click', {target})`，MiniElement 补了 `closest()`。

回归：`test/animate.js` **39/0**（粒子/雨/live 调度/滑条/click 链全验），全套
`smoke 12 + dom_test 29 + integration 17 + phase2 20 + rank 46 + audit 87` 不退化；
H5 浏览器回归（v506b BGM 预渲染 43.3s、v500_rec 纪录卡 7 组）全过。

## 〇、2026-11-26 刷新：已对齐 V4.99（逻辑层自检通过）

- `src/game/` 已用 V4.99 原版重新抽取（data.js 2.6MB + 逻辑 10 块 ~190KB，语法全过）
- 整合测试 **17/17 全绿**（`node test/integration.js`）：#quick 开局 → 九场景 renderAll →
  弹层 → 存档，零异常
- 逻辑自检修复：**BGM 离线预渲染依赖 OfflineAudioContext**（小游戏 WebAudio 没有此 API，
  旧代码同步 throw 且 .catch 挂不上，异常穿透 renderAll）。V4.99 已加环境降级：
  缺 API 时 `BGM.unsupported` 标记 + BGM 静默关闭、音效正常；浏览器回归正常
- 垫片（adapter.js）：`window`（镜像 Proxy）/ `location` / `scrollTo` /
  `wx.onHide/onShow → __APP_HIDDEN`
- **小游戏上的 BGM 方案**（阶段 3，二选一）：首发只留音效；或把编排改写成
  JS 手工 PCM 合成（约 2~3 天，效果与 H5 一致）

## 〇·五、2026-11-26 下午：Phase 2 主循环接线完成（直接可玩的核心链路）

`game.js` 已从演示场景换成真主循环，`node test/phase2.js` **14/14 全绿**（旧三套 17/12/29 不退化）：

| 模块 | 实现 |
|---|---|
| 可见层合成 | 头栏（hdhide 联动）/ 走马灯 / 二级返回条 / 当前场景 / 底部导航（navhide 联动）/ 弹层 / 开屏 / 包裹雨，每帧按逻辑层的 class 状态拼装 |
| 场景滚动 | 纵向拖动（>12px 判定为拖动，不误触按钮），按场景记忆滚动位置，切场景清零 |
| 点击 | 触摸命中 ui 节点 → dom.js 内联 onclick `with(G)` 求值；弹层打开时清下层命中防穿透 |
| 输入框 | 点击 input → wx 键盘（showKeyboard/onKeyboardInput），回写 el.value（拍卖出价、改名可用） |
| K 线 | 逻辑层 drawKline 画进 wx 离线画布（doc._ctxFor），渲染后按节点位置回贴主画布 |
| 节点缓存 | innerHTML+class 未变的层复用上一帧节点树（图片/换行缓存保留），换行只在宽度变化时重算 |
| 生命周期 | wx.onHide/onShow → `__APP_HIDDEN` → document.hidden + visibilitychange（行情暂停、BGM 停播） |
| 兜底垫片 | window Proxy 镜像到 globalThis（裸标识符 S/IMG 等可解析）、scrollTo、EP.onclick/src/clientWidth、复合选择器 'nav button'、纯文本容器 onclick 可点 |

**已知未搬**（阶段 2.5）：~~金币粒子特效层（#fx）、包裹雨的绝对定位动画（降级为可点按钮列）、
音量滑条（input[type=range] 显示成按钮）、BGM~~ —— 四件套已全部落地，见「〇·〇」节。

**真机步骤**：微信开发者工具导入本目录（appid 先 touristappid）→ 图片已走 pkg-img 分包（V5.02，零域名配置）→ 真机预览调滚动/键盘/触感。

## 〇·七、排行榜：结论（2026-11-26）

**加，但做轻量好友榜，不搭后端。** 游戏是单机经营，全服榜运营成本高、个人主体没必要；
好友攀比是小游戏留存的主力钩子，而且**开放数据域方案零后端、零月费**：

1. 主域：净资产破纪录时 `wx.setUserCloudStorage` 存 KV（`nw` 净资产 / `day` 天数 / `box` 开箱数，≤128KB）
2. 开放数据域（子目录 `open-data/`，game.json 声明）：`wx.getFriendCloudStorage` 拉好友数据 →
   sharedCanvas 画榜单 → 主域以 sprite 覆盖展示
3. 入口：「我的」页加「好友榜」按钮 + 净资产破纪录时的小红点提示
4. 工作量约 1~2 天；将来若上云开发，再升级成全服周榜（云数据库排行集合 + 定时清榜）

合规提醒：榜单数据只读好友的 KV，不涉及收集手机号等敏感信息，个人主体可用。

## 〇·八、好友榜：已落地（2026-11-27）

方案照上面第 1~3 条实施完毕，`node test/rank.js` **46/46 全绿**，`phase2` 增补 6 条榜单断言后 **20/20 全绿**。

| 文件 | 职责 |
|---|---|
| `open-data/index.js` | 开放数据域：`wx.onMessage` 收 `show/hide/size` → `wx.getFriendCloudStorage({keyList:['nw','day']})` → 排序 → 画到 `sharedCanvas`（头像圆形裁切、前三名金色、超长昵称省略号） |
| `src/rank.js` | 主域：净资产上报（60s 节流 + 值未变不发）、右下角「榜」浮标（破纪录亮红点）、面板外壳（标题条 + ✕ + 贴 sharedCanvas）、触摸优先消费 |
| `game.json` | 增 `"openDataContext": "open-data"` |
| `game.js` | 主循环末尾 `rank.render(dt, 弹层/开屏/包裹雨时不出浮标)`；`onTouchEnd` 先给 rank 再给 engine；面板打开时锁底层滚动 |
| `test/rank.js` | 46 项：节流/基线/红点/开合/穿透/降级/KV 格式/shape 排序 |

**几个实现决定（踩过的坑）**：

1. **逻辑层导出的 `S` 是加载时快照**，`newGame()` 换档后 `window.S` 不再同步。所以净资产走 `netWorth()`（闭包内实时 S），
   天数走「当前槽存档」`JSON.parse(localStorage[SLOT_KEYS[curSlot()]]).day`——存档每天结算落盘，最多差一天，够用。
2. **KV 用 `wxgame` 打分格式** `{"wxgame":{"score":n,"update_time":t}}`。好处是以后想接微信原生排行榜组件不用改数据，
   开放数据域里 `parseScore` 同时兼容纯数字字符串（防旧数据）。
3. **榜上是「当前净资产」不是「历史最高」**：净资产是存量指标，玩家破产了榜上还挂着一亿会很怪。
   本地另存 `bbt.rank.best` 只用来点亮红点（首次开局静默建基线，不亮）。
4. **尺寸只能算完再发**：开放数据域的画布大小由主域卡片内区决定，而内区要等布局跑完才知道。
   所以 `drawPanel` 里比对 `sig = w+'x'+h`，变了才 `postMessage`——否则每帧一条消息，开放数据域会被刷爆。
5. **降级链**：`wx.getOpenDataContext` 不存在 / 返回 null / 抛错 → `degraded=true`，浮标照画、点开显示
   「开发者工具需正式 AppID」。`touristappid` 下就是这条路径，不影响主流程。

**真机必做**：`project.config.json` 的 `appid` 换正式小游戏 appid，否则 `getFriendCloudStorage` 永远拿不到数据
（开发者工具里也会提示开放数据域不可用）。上线前在后台「设置 → 基本设置」确认开放数据域已开启。

## 〇·九、网页版要不要加排行榜：不加（结论）

**不加，也不建议加。** 三条硬理由：

1. **网页版没有关系链**。「好友榜」的前提是拿到「谁和谁是好友」，这个数据只有微信/QQ 这类 IM 给得了，
   H5 页面拿不到。没有好友维度，就只剩「全服榜」。
2. **全服榜 = 必须上后端**（服务器 + 数据库 + HTTPS 域名 + ICP 备案 + 防刷分），对一个还在迭代玩法的个人项目，
   这是纯负债：每月几十块 + 备案时间 + 被刷分后的运营成本，换来的曝光几乎为零。
3. **没登录就没有身份**。网页版是「打开就能玩、存档在 localStorage」，同一台设备换个浏览器就是另一个人。
   强行做榜只能靠随机 ID，重装即失联，榜单很快变成几个幽灵 ID 的刷分墙。

**真正该做的替代品（零成本，1 小时）**：在「我的」页加一块「个人纪录」——历史最高净资产、最高天数、
最多开箱数、最快破百万，全部读 localStorage。它的作用不是攀比，而是**给玩家一个分享截图**（截图天然带传播）。
等小游戏上架、好友榜跑起来之后，网页版这块纪录卡还能当「试玩版」的留存钩子，两边互不冲突。

## 一、现状：骨架已跑通的部分

```
wx-minigame/
├── game.js              入口：画布 → UI 引擎 → 触摸 → 主循环（含榜单浮标/面板接层）
├── game.json            竖屏、无状态栏、openDataContext: open-data
├── project.config.json  微信开发者工具工程配置（appid 先用 touristappid）
├── open-data/
│   └── index.js         ★ 开放数据域：好友榜（getFriendCloudStorage → sharedCanvas）
├── src/
│   ├── adapter.js       环境垫片：屏幕/存储/音频(WebAudio兼容层)/图片分包重写/震动
│   ├── ui.js            Canvas 版 UI 引擎：col/text/btn/tag/img + 弹层 + 点击命中
│   ├── dom.js           迷你 DOM 垫片：innerHTML → 节点树 → ui 节点（onclick 走 with(G)）
│   ├── rank.js          ★ 好友榜主域：KV 上报 / 浮标 / 面板 / 触摸消费
│   ├── boot.js          演示场景（验证管线）
│   └── game/            ★ tools/extract.py 从 V4.99 抽出的逻辑层（已接入）
│       ├── data.js      2.6MB 主数据（图片为 CDN 占位符，加载层重写进分包）
│       └── logic_*.js   ~190KB 逻辑分块（九场景共用）
├── pkg-img/             ★ 图片分包（61 jpg + 22 png，2.8MB，随包发布）
├── assets-src/          83 张原图（jpg+webp 双份，抽取源，不进包）
├── tools/extract.py     H5 → 小游戏原料抽取器
└── test/                smoke 12 / dom_test 29 / integration 17 / phase2 20 / rank 46 / audit 83
```

**已验证**：环境垫片、Canvas 布局引擎（换行/不重叠/命中）、弹层、演示场景，
`node test/smoke.js` 12 项全过；`src/game/*.js` 全部通过语法检查。

## 二、在微信开发者工具里打开

1. 安装「微信开发者工具」，导入 `wx-minigame/` 目录
2. appid 先用测试号（touristappid），能直接看到演示场景
3. 想传手机试：需要注册小游戏账号（mp.weixin.qq.com → 小游戏），换上正式 appid

## 三、图片：pkg-img 分包（V5.02 已落地，零域名配置）

- **方案定稿：分包本地资源**，不再依赖任何 CDN。主包（代码）2.8MB < 4MB ✓，
  图片独立分包 `pkg-img/` 2.8MB（61 jpg + 22 png），总包 6MB << 30MB ✓
- `game.json` 配 `subpackages: [{ name: 'pkg-img', root: 'pkg-img/' }]`；
  adapter 启动即 `wx.loadSubpackage('pkg-img')`，就绪前图片请求排队、失败也放行（永不被分包卡死）
- data.js 里 67 处 `https://YOUR_CDN_DOMAIN/bbt/xxx.png` 占位符**保持原样**（该文件与 H5 共享），
  `adapter.resolveImgSrc` 在加载层统一重写为 `pkg-img/xxx.jpg|.png`（av1~6 与 img* 是 png，其余 jpg）
- 抽好的原图仍在 `assets-src/`（jpg+webp 双份，webp 备用）；`pkg-img/` 才是随包发布的图

## 四、分阶段移植计划（真正的工作量在这里）

| 阶段 | 内容 | 量级 |
|---|---|---|
| 0 | 合规材料（见下节），**与开发并行**，软著排队要 1~2 个月 | 办手续 |
| 1 | ✅ **已完成（本次）**：`src/dom.js` 迷你 DOM 垫片（innerHTML→节点树→ui.js 映射，onclick 走 with(G) 求值）；`src/game/shell.js` 静态骨架（33 个 id）；extract.py 补作用域导出。**整合验证 17 项全绿**：9100 行真实逻辑层在垫片上跑通 #quick 开局 → 九场景 renderAll → openMapPicker 弹层 → localStorage 存档，零异常。测试：`test/integration.js` | 完成 |
| 2 | 场景逐个搬：园区(主页) → 拍卖行 → 库房/博物馆 → 投资 → 图鉴/成就 → 支线。**垫片已产出节点树，剩下的是 game.js 主循环接线 + 滚动/触摸 + 真机 K 线画布（doc._ctxFor 接 OffscreenCanvas）** | 每个场景 0.5~1 天（垫片减负后） |
| 3 | 音效（WebAudio 兼容层已通）、震动、开屏求签 | 1~2 天 |
| 4 | 体验版真机调 → 提审 → 发布 | 审核数天 |

**关键认识**：逻辑层（行情引擎、拍卖拍卖、孤品、支线、存档）≈ 9000 行可直接复用；
要重写的只有渲染层——原版是 DOM/CSS，小游戏没有 DOM，所有画面都要过 ui.js 画出来。
这也是「小游戏路线开发量最大」的具体含义。

## 五、合规清单（个人主体可走，缺一不可）

| 事项 | 说明 | 成本 |
|---|---|---|
| 小游戏账号 | mp.weixin.qq.com 注册「小游戏」，个人主体可注册 | 免费 |
| **软件著作权** | 提审必备。官方登记免费（排队约 1~2 个月），代办 300~800 元。材料：源码前后各 30 页 + 操作说明书 | 免费~800 元 |
| **小游戏备案** | 平台内提交，按通信管理局流程走，数个工作日至数周 | 免费 |
| 内购 | **个人主体禁用虚拟支付**。本作无内购设计，正好合规；变现走 `wx.createBannerAd` 激励视频 | — |
| 内容标注 | 游戏内加「模拟经营，仅供娱乐，不构成任何投资建议」（股票/拍卖题材要点） | 一行字 |
| 类目 | 游戏 → 休闲游戏 | — |

> 注意：软著、备案、小游戏账号的**主体名称必须一致**，这是最常见的驳回原因。
> 你可以个人名义登记软著；若以后换企业主体上线，要补授权文件。

## 六、风险与实话

- 渲染层重写是持续 2~4 周的活，且期间 H5 版每改一版，移植面就要跟着同步——
  建议骨架期结束后**冻结玩法功能、只修 bug**，否则移植永远追不上
- 审核对「模拟炒股 + 开箱（包裹）」组合可能出内容问询：开箱概率已在游戏内公示
  （鉴定风险表），提审材料里主动写清楚「无真实货币、无抽奖付费」会更顺
- 小游戏没有 web-view，**不存在「套壳上线」的捷径**，这条路就是真移植

## 七、快捷登录与后端：结论（2026-11-26）

**现在不加后端，上线后再考虑云开发。** 依据：

1. **不登录也能上架**：存档走本地 `wx.setStorageSync`（adapter 已接），小游戏不强制登录，
   没有存档云同步也完全成立。首发减一个变量，审核更快。
2. **「快捷登录」的本质**：`wx.login` 拿 code 只是一半，换 openid 必须拿 AppSecret 调
   `code2session`——**AppSecret 绝不能放前端**，所以凡是登录就必然有一个服务端角色。
   没有纯前端的登录方案。
3. 三个路线对比（要加的时候按这个选）：

| 路线 | 成本 | 适合 |
|---|---|---|
| **微信云开发**（推荐） | 最低套餐约 19.9 元/月，无服务器、无域名、无备案，云函数里调 code2session + 云数据库存 openid→存档 | 个人主体，做云存档/防丢档/简单排行 |
| 自建后端 | 轻量服务器 + HTTPS 域名 + ICP 备案 + 运维，月成本 30~60 元 | 已有服务器/想完全掌控数据时才划算 |
| 开放数据域 wx.setUserCloudStorage | 免费、零后端 | 只能做好友排行榜（128KB，仅开放数据域可读），**不能做存档云同步**，别误用 |

4. 云开发接入清单（到时候照抄）：开通云开发 → 建 `login` 云函数（code2session 换 openid，
   AppSecret 放云函数环境变量）→ 云数据库集合 `saves`（_openid 自动注入，天然防串档）→
   前端 `wx.cloud.callFunction` + 静默登录（首次 wx.login 不弹任何授权框，符合"快捷"）。
   注意：openid 是静默可得的，**不需要用户点授权弹窗**；要拿昵称头像才需要 `wx.getUserProfile`。

> 顺带的合规提醒：个人主体小游戏**禁用虚拟支付**，登录/云存档不涉及支付，无冲突。
