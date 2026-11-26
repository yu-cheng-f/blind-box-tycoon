# 微信小游戏移植手册（箱中有宝）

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

**已知未搬**（阶段 2.5）：金币粒子特效层（#fx）、包裹雨的绝对定位动画（降级为可点按钮列）、
音量滑条（input[type=range] 显示成按钮）、BGM（见上节方案二选一）。

**真机步骤**：微信开发者工具导入本目录（appid 先 touristappid）→ 图片传 CDN 改
`adapter.js __CDN` 与 data.js 域名 → 后台登记 downloadFile 域名 → 真机预览调滚动/键盘/触感。

## 〇·七、排行榜：结论（2026-11-26）

**加，但做轻量好友榜，不搭后端。** 游戏是单机经营，全服榜运营成本高、个人主体没必要；
好友攀比是小游戏留存的主力钩子，而且**开放数据域方案零后端、零月费**：

1. 主域：净资产破纪录时 `wx.setUserCloudStorage` 存 KV（`nw` 净资产 / `day` 天数 / `box` 开箱数，≤128KB）
2. 开放数据域（子目录 `open-data/`，game.json 声明）：`wx.getFriendCloudStorage` 拉好友数据 →
   sharedCanvas 画榜单 → 主域以 sprite 覆盖展示
3. 入口：「我的」页加「好友榜」按钮 + 净资产破纪录时的小红点提示
4. 工作量约 1~2 天；将来若上云开发，再升级成全服周榜（云数据库排行集合 + 定时清榜）

合规提醒：榜单数据只读好友的 KV，不涉及收集手机号等敏感信息，个人主体可用。

## 一、现状：骨架已跑通的部分

```
wx-minigame/
├── game.js              入口：画布 → UI 引擎 → 触摸 → 主循环
├── game.json            竖屏、无状态栏
├── project.config.json  微信开发者工具工程配置（appid 先用 touristappid）
├── src/
│   ├── adapter.js       环境垫片：屏幕/存储/音频(WebAudio兼容层)/CDN图片/震动
│   ├── ui.js            Canvas 版 UI 引擎：col/text/btn/tag/img + 弹层 + 点击命中
│   ├── boot.js          演示场景（验证管线）
│   └── game/            ★ tools/extract.py 从 H5 抽出的原料（尚未接入）
│       ├── data.js      697KB 主数据（IMG 已换成 CDN 占位地址）
│       └── logic_*.js   125KB 逻辑分块（原样保留，含浏览器 DOM 调用，接入前不改）
├── assets-src/          83 张原图（2.6MB，上传 CDN 用）
├── tools/extract.py     H5 → 小游戏原料抽取器
└── test/smoke.js        Node 冒烟测试（mock wx，12 项全过）
```

**已验证**：环境垫片、Canvas 布局引擎（换行/不重叠/命中）、弹层、演示场景，
`node test/smoke.js` 12 项全过；`src/game/*.js` 全部通过语法检查。

## 二、在微信开发者工具里打开

1. 安装「微信开发者工具」，导入 `wx-minigame/` 目录
2. appid 先用测试号（touristappid），能直接看到演示场景
3. 想传手机试：需要注册小游戏账号（mp.weixin.qq.com → 小游戏），换上正式 appid

## 三、图片上 CDN

- 83 张图共 2.6MB。两个方案：
  - **方案 A（推荐）**：上传到任意对象存储/CDN，把 `src/adapter.js` 的 `__CDN`
    和 `src/game/data.js` 里的 `https://YOUR_CDN_DOMAIN/bbt/` 换成真实地址，
    后台「downloadFile 合法域名」登记该域名
  - 方案 B：直接打进分包（代码 0.9MB + 图 2.6MB ≈ 3.5MB，主包限 4MB 内可行），
    省掉域名配置，但包体大了审核下载慢
- 抽好的图在 `assets-src/`，文件名就是 data.js 里的 key（如 `av1.png`、`auction.jpg`）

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
