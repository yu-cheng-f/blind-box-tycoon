/* ============================================================
 * dom.js —— 迷你 DOM 垫片（Phase 1 核心）
 *
 * 目标：不改 logic_*.js 一行代码，为它们提供 document / $ / .innerHTML。
 * 原理：渲染层总共只有 ~39 处 innerHTML、15 处 getElementById，
 *       产出的 HTML 是一个很小的子集：
 *         标签   div span b i em p img button input canvas ul li h3
 *         属性   id class style src onclick onload title alt data-*
 *       于是：innerHTML setter → 解析成 MiniElement 树 →
 *             按 class 表映射成 ui.js 的 h() 节点 → Canvas 画出来。
 *
 * 对外暴露：
 *   createDocument(engine) → { document, $, mount, toNode }
 *     document    塞给 logic 层的 globalThis.document
 *     $           塞给 globalThis.$（原版同款选择器）
 *     mount(id)   取某个 #scene-xxx 的 ui.js 根节点，交给 engine.render
 * ============================================================ */
/* 非严格模式：onclick 内联串需要 with(G){...} 求值 */
const { h } = require('./ui.js');

/* ---------- class → ui.js 样式表（对齐原版 CSS 的关键值） ---------- */
/* 色板严格对齐网页版 demo 的 :root ——
   网页版的 --gold 是砖红 #c8452c（主按钮底/印章），--gold2 是米白 #e6e1d6（标题），
   --cash 才是金额金 #d8b45c。Canvas 版早期把 --gold 当"金色"理解，
   结果标题、按钮、金额全糊成一片金，和网页版气质完全不是一回事。 */
const C = {
  ink: '#e6e1d6', text: '#e2ddd2', dim: '#8f8a80', faint: '#7d7361',
  red: '#c8452c', cash: '#d8b45c', gold: '#d8b45c',
  panel: '#2e2820', panel2: '#352d23', line: '#4a3f2e', inputBg: '#161210',
  cardBg: 'rgba(230,225,214,.06)',
  btnBg: '#3a3226', ghostBg: 'transparent'
};

/* 未知 class 的兜底：无样式，照常渲染内容 */
const CLASS_MAP = {
  /* ---- 显隐控制：原版 CSS 里 .hide/.navhide/.hdhide 都是 display:none。
     Canvas 引擎没有样式表，switchTab 全靠 classList.toggle 这三个类切页面——
     缺了映射就会「切了 tab 但九个 scene 全堆在页面上」，这是界面跳转失效的根因。 ---- */
  'hide':    { display: 'none' },
  'navhide': { display: 'none' },
  'hdhide':  { display: 'none' },
  /* .card{background:var(--panel);border:none;border-radius:8px;padding:14px 0;margin-bottom:14px;
           border-bottom:1px solid var(--line)} —— 实心深卡，不是描边框 */
  card:      { bg: C.panel, borderRadius: 8, padding: 14, gap: 8, marginBottom: 14,
               borderColor: C.line, borderBottom: true },
  notice:    { bg: 'rgba(216,180,92,.08)', borderColor: 'rgba(216,180,92,.3)', borderWidth: 1, borderRadius: 10, padding: 12, gap: 8 },
  sec:       { marginTop: 10 },
  /* .item{display:flex;justify-content:space-between;align-items:center;padding:9px 0;font-size:13px}
     网页版是虚线下边框的列表行，不是圆角卡片。padding 是「9px 0」——左右为 0，
     之前写成四面 9，导致每行文字比卡片标题还往里缩一截，整页看着往里凹。 */
  item:      { dir: 'row', justify: 'between', gap: 8, paddingY: 9, paddingX: 0 },
  row:       { dir: 'row', gap: 8 },
  sub:       { color: C.dim, fontSize: 12 },
  center:    { align: 'center' },
  /* V7.1 我的页名片行：.mc-body{display:flex;align-items:center;gap:13px;padding:14px}，
     头像 86px 高、资料区 flex:1、改名按钮 flex:none。之前 mc-body 被当竖排、
     mc-av 被撑成通栏大图，整页塌成一坨。 */
  'mc-body': { dir: 'row', alignItems: 'center', gap: 13, padding: 0 },
  'mc-info': { flex: 1 },
  /* .mc-av{width:86px;height:86px;border-radius:50%;object-fit:cover;border:1px solid rgba(230,225,214,.28)}
     —— 是 86×86 的圆形头像，之前写成 64 宽的长方形，脸被压扁 */
  'mc-av':   { height: 86, width: 86, borderRadius: 43, borderColor: 'rgba(230,225,214,.28)', borderWidth: 1 },
  /* 顶栏 chip 里的小字：.me-name{13px/700} .me-sub{10.5px/#9d9384} */
  'me-name': { fontSize: 13, fontWeight: 'bold', color: '#e6e1d6' },
  'me-sub':  { fontSize: 10.5, color: '#9d9384' },
  /* 名片右侧「改名」：网页版 padding:8px 16px、13px 字，图标内边距为 0 —— 之前按主按钮
     算了 24px 的 innerPad，按钮宽出 20px，把资料区挤到折行 */
  'mc-rename': { flex: 0, fontSize: 13, paddingY: 7, paddingX: 13, innerPad: 0,
                 bg: 'transparent', borderColor: '#4a3f2e', borderWidth: 1,
                 borderRadius: 7, align: 'center', color: '#8f8a80' },
  /* 成就墙格子：.ach-cell{border-radius:9px;padding:9px 4px 7px;text-align:center;
     border:1px solid #26241f;background:#1b1a17} + .aic 22×22 徽记 + .an 名称 + .ad 说明 */
  'ach-cell': { align: 'center', paddingY: 9, paddingX: 4, borderRadius: 9,
                borderColor: '#26241f', borderWidth: 1, bg: '#1b1a17', gap: 0 },
  'ach-on':  { borderColor: '#5a4a28', bg: '#241f16' },
  'aic':     { fontSize: 12, fontWeight: 'bold', color: '#8a8274', bg: '#26231e',
               borderRadius: 4, width: 22, align: 'center', marginBottom: 3 },
  'an':      { fontSize: 11, fontWeight: 'bold', color: '#e6e1d6', align: 'center' },
  'ad':      { fontSize: 9, color: '#b39b62', align: 'center', marginTop: 2 },
  'aic-on':  { bg: '#3a2c1a', color: '#d8b45c' },
  /* .boxprice{background:rgba(216,180,92,.12);color:var(--cash);font-size:12px;font-weight:700;
     padding:2px 10px;border-radius:3px;border:1px solid rgba(216,180,92,.35)} */
  'boxprice': { fontSize: 12, fontWeight: 'bold', color: '#d8b45c', bg: 'rgba(216,180,92,.12)',
                paddingY: 2, paddingX: 10, borderRadius: 3, align: 'center',
                borderColor: 'rgba(216,180,92,.35)', borderWidth: 1 },
  'map-chip': { fontSize: 11, color: '#e6e1d6', bg: 'rgba(238,228,201,.07)', paddingY: 2, paddingX: 10,
                borderRadius: 9, borderColor: 'rgba(150,125,80,.5)', borderWidth: 1, align: 'center' },
  'meta':    { fontSize: 11 },
  'gold':    { color: '#e6e1d6', fontWeight: 'bold' },
  /* .map-toggle{display:flex;justify-content:space-between;align-items:center;padding:11px 14px}
     地图切换行：左边"地图切换 1/9 已解锁"，右边"弹出选择 ›"，之前两行各占一边 */
  'map-toggle': { dir: 'row', justify: 'between', alignItems: 'center',
                  paddingY: 11, paddingX: 14, fontSize: 13, fontWeight: 'bold' },
  'mt-arrow':   { fontSize: 12, color: '#c8452c' },
  big:       { fontSize: 17, color: C.ink },
  mini:      { fontSize: 11, color: C.faint },
  money:     { color: C.cash, fontSize: 15, fontWeight: 'bold' },
  price:     { color: C.cash, fontWeight: 'bold' },
  whisper:   { color: C.faint, fontSize: 12 },
  'sec-h':   { dir: 'row', justify: 'between', gap: 9, fontSize: 14, color: C.ink, fontWeight: 'bold' },
  'sec-b':   { fontSize: 12, color: C.dim },
  plate:     { bg: 'rgba(230,225,214,.06)', borderRadius: 10, padding: 12 },
  statgrid:  { grid: 3, gap: 8 },
  pad:       { padding: 4 },
  lotline:   { gap: 4 },
  'map-link':{ color: C.cash },
  /* .park-strip{display:flex;justify-content:space-between;gap:6px;padding:7px 11px;font-size:10.5px}
     园区顶上的「行情/包裹/拍卖/净资产」四栏。缺映射时会被当成普通段落，
     四段话黏成一行长句（还被行内混排合并），读起来像乱码。 */
  'park-strip': { dir: 'row', justify: 'between', gap: 6, bg: '#1d1810',
                  borderColor: '#302824', borderWidth: 1, borderRadius: 9,
                  paddingY: 7, paddingX: 11, marginBottom: 10, fontSize: 10.5, color: '#cfc5b4' },
  /* ---- V7.2 网页版其余 display:flex / column 类（逐条对着 demo 样式表抄） ---- */
  'airow':    { dir: 'row', gap: 6, justify: 'center', marginTop: 8, marginBottom: 8 },
  'gp-loot':  { dir: 'row', alignItems: 'center', gap: 10, marginTop: 9, marginBottom: 2,
                padding: 9, borderRadius: 7, bg: 'rgba(255,250,230,.05)' },
  'gp-seal':  { flex: 0, width: 50, height: 50, borderRadius: 5, align: 'center' },
  'mil-pick': { gap: 9, marginTop: 6 },
  'sc-l':     { dir: 'row', justify: 'between', fontSize: 11.5, color: '#cfc7b9' },
  'stn-badge':{ dir: 'row', justify: 'right', marginTop: -24, paddingX: 8 },
  /* .rk{display:flex;gap:8px;align-items:baseline} 朱点 + 短标题 + 说明 */
  rk:        { dir: 'row', gap: 8, alignItems: 'top', padding: 7 },
  /* .map-card{display:flex;gap:11px;align-items:flex-start} */
  'map-card':{ dir: 'row', gap: 11, alignItems: 'top', padding: 11,
               bg: C.panel, borderColor: C.line, borderWidth: 1, borderRadius: 12, marginBottom: 9 },
  'map-ic':  { flex: 0, width: 34, align: 'center', fontSize: 20 },
  'map-name':{ flex: 1 },
  'mu-cat-h':{ dir: 'row', gap: 10, padding: 9, alignItems: 'center',
               bg: 'rgba(0,0,0,.14)', borderColor: 'rgba(230,225,214,.10)', borderWidth: 1, borderRadius: 7 },
  fbrow:     { dir: 'row', gap: 8, alignItems: 'center' },
  trow:      { dir: 'row', gap: 8, marginTop: 11 },
  /* .boxcell 是 3 列网格里的小卡：竖排居中、最小高 104 */
  boxcell:   { align: 'center', padding: 8, borderRadius: 11,
               bg: '#2a2318',
               borderColor: '#3d3222', borderWidth: 1, height: 104 },
  dn:        { fontSize: 12 },
  tx:        { fontSize: 12 },
  /* ---- V5.10 开屏/建号界面样式：原版 .boot-* / .slot* / .gender 在 Canvas 版缺失，
       导致开屏排版全用默认宽高堆叠成一团，这里补齐对齐原版 CSS 的关键值 ---- */
  /* .boot-logo{font-size:19px;letter-spacing:1px;color:var(--gold2);text-align:center;margin-top:12px;font-weight:600} */
  'boot-logo': { fontSize: 19, color: C.ink, align: 'center', fontWeight: 'bold', marginTop: 12 },
  /* .boot-tag{font-size:11px;letter-spacing:2.5px;color:rgba(200,180,140,.5);text-align:center;margin-top:7px} */
  'boot-tag':  { fontSize: 11, color: 'rgba(200,180,140,.5)', align: 'center', marginTop: 7 },
  /* .boot-sub{margin:9px 0 20px;line-height:1.7} —— 底部 20px 是标题区与表单的呼吸位 */
  'boot-sub':  { fontSize: 12, color: C.dim, align: 'center', marginTop: 9, marginBottom: 20 },
  'boot-in':   { gap: 0 },
  'boot-back': { fontSize: 12, color: C.dim, align: 'center', marginTop: 14 },
  'boot-dice': { fontSize: 11, color: '#c8a05c', align: 'right', hitH: 34 },
  /* 合规：健康游戏忠告 + 适龄提示（开屏底部，弱化但不隐藏） */
  'boot-law':  { fontSize: 10, color: '#c9a24a', align: 'center', marginTop: 14 },
  'boot-law2': { fontSize: 9,  color: C.faint,  align: 'center', marginTop: 4, marginBottom: 4 },
  /* ---- V6.4 启动流程：健康忠告弹窗 + 登录屏 ----
     弹窗走 engine.mask（全屏暗遮罩 + 居中卡片），登录屏走 drawInset（底部留图区、内容居中） */
  'law-in':    { bg: '#241d14', borderColor: '#4a3f2e', borderWidth: 1, borderRadius: 14, padding: 20, gap: 10 },
  'law-t':     { fontSize: 18, color: C.gold, align: 'center', fontWeight: 'bold', marginBottom: 4, font: 'serif' },
  'law-p':     { fontSize: 13, color: C.dim, align: 'center' },
  'law-age':   { fontSize: 11, color: '#c9a24a', align: 'center', marginTop: 6, marginBottom: 6 },
  'launch-in': { gap: 10 },
  /* 对齐网页版 .boot-logo：米白 19px 600、字距 1，不用金色衬线——
     登录屏是同一个世界的第二屏，标题不能比建号屏还抢眼 */
  'launch-logo': { fontSize: 22, color: C.ink, align: 'center', fontWeight: 'bold', marginBottom: 6 },
  'launch-tag':  { fontSize: 12, color: C.dim, align: 'center', marginBottom: 22 },
  'launch-msg':  { fontSize: 11, color: '#d8a35c', align: 'center' },
  'launch-guest': { fontSize: 12, color: C.dim, align: 'center', marginTop: 8, hitH: 30 },
  /* 登录/注册两块面板：同一位置上下切换，切的时候整块换，不做动画 */
  'lg-panel': { gap: 10 },
  'lg-switch': { fontSize: 12, color: '#c8a05c', align: 'center', marginTop: 12, hitH: 30 },
  /* 开局表单里已登录的名号：长得像输入框，但是只读的一行，免得再填一遍 */
  'boot-who': { dir: 'row', justify: 'between', alignItems: 'center',
                padding: 11, paddingX: 12, fontSize: 14, color: C.text,
                bg: C.inputBg, borderColor: C.line, borderWidth: 1, borderRadius: 10 },
  'who-n': { fontSize: 14, color: C.text },
  'primary':   { bg: C.red, color: '#f7f2e6' },
  /* 原版 CSS .btn 就是居中文本，Canvas 版之前默认左对齐，按钮文字贴左边 */
  'btn':       { align: 'center' },
  /* .field{margin-bottom:13px} .field label{font-size:12px;color:var(--dim);margin-bottom:7px} */
  'field':     { gap: 7, marginBottom: 13 },
  'field-lbl': { fontSize: 12, color: C.dim },
  slim:        { marginBottom: 8 },
  /* 算术验证码题目：比说明文字醒目，矮屏下把上边距压到 2px */
  'captcha-q': { fontSize: 14, color: C.cash, fontWeight: 'bold', marginTop: 2 },
  /* .field .tip{font-size:11px;color:#7d7361;margin-top:6px} */
  'tip':       { fontSize: 11, color: '#7d7361', marginTop: 6 },
  /* .gender{display:flex;gap:8px} —— 必须横排，否则男/女、三个存档位会竖着堆 */
  'gender':    { dir: 'row', gap: 8 },
  /* .gender button{flex:1;padding:10px;border-radius:10px;border:1px solid var(--line);background:#161210;color:var(--dim);font-size:13px} */
  'choice':    { flex: 1, bg: C.inputBg, borderColor: C.line, borderWidth: 1, borderRadius: 10,
                 padding: 10, fontSize: 13, color: C.dim, align: 'center' },
  /* .gender button.on{border-color:#d8b45c;color:var(--gold2);background:#221a10} */
  'choice-on': { borderColor: '#d8b45c', color: C.ink, bg: '#221a10' },
  /* .field input{padding:11px 12px;border-radius:10px;border:1px solid var(--line);background:#161210;font-size:14px} */
  'input':     { bg: C.inputBg, borderColor: C.line, borderWidth: 1, borderRadius: 10,
                 padding: 11, fontSize: 14, color: C.text },
  'slot':      { dir: 'row', bg: C.panel, borderColor: C.line, borderWidth: 1, borderRadius: 12,
                 padding: 12, gap: 12, marginBottom: 10 },
  'slot-ava':  { flex: 0, width: 44, height: 44, bg: '#241c12', borderColor: C.line, borderWidth: 1, borderRadius: 22, align: 'center', fontSize: 12, color: C.red },
  'slot-main': { flex: 1 },
  'slot-empty': { opacity: .75 },
  'slot-t':    { fontSize: 14, color: C.text },
  'slot-d':    { fontSize: 11, color: C.dim, marginTop: 4 },
  'slot-x':    { flex: 0, bg: '#1c1710', borderColor: C.line, borderWidth: 1, borderRadius: 8,
                 padding: 7, fontSize: 11, color: C.dim, align: 'center' },
  /* ---- V5.11 后续界面高频排版类：Canvas 引擎无 grid，grid 类退化为纵向堆叠（gap 生效） ---- */
  /* grid 列数严格照网页版：lotgrid 2 / boxgrid 3 / statgrid 3 / dex-grid 4 / ach-grid 3 / skillbar 3 */
  'lotgrid':   { grid: 2, gap: 8, marginTop: 8 },
  'boxgrid':   { grid: 3, gap: 9, marginTop: 10, marginBottom: 10 },
  'dex-grid':  { grid: 4, gap: 6, marginTop: 4 },
  'ach-grid':  { grid: 3, gap: 6, marginTop: 4 },
  'skillbar':  { grid: 3, gap: 7, marginTop: 8 },
  'boxico':    { width: 60, height: 60, align: 'center' },
  'illo':      { width: 58, height: 58, borderRadius: 6 },
  'stamp':     { fontSize: 19, color: '#cc6d55', borderColor: '#b8563f', borderWidth: 2, padding: 7, align: 'center' },
  'me-card':   { borderColor: '#3a2a22', borderWidth: 1, borderRadius: 14, padding: 10, gap: 8, marginBottom: 12 },
  'me-chip':   { dir: 'row', gap: 8, padding: 6, borderRadius: 20, marginBottom: 5 },
  'close':     { width: 380, marginTop: 8, padding: 11, align: 'center' },
  /* .backbar{display:flex;padding:11px 14px;margin:-14px -14px 10px;border-bottom:1px solid}
     左右 14 与 #app 对齐，底 10；margin 负值靠 game.js 把它顶到屏幕最上沿 */
  'backbar':   { dir: 'row', gap: 8, alignItems: 'center', paddingY: 11, paddingX: 14, marginBottom: 10,
                 bg: 'rgba(19,19,18,.96)', borderColor: C.line, borderBottom: true },
  'pbar':      { height: 7, borderRadius: 4, bg: '#26241f', marginTop: 4, marginBottom: 10 },
  'pbtn':      { dir: 'row', gap: 8, marginTop: 10, padding: 14, borderColor: C.line, borderWidth: 1 },
  'skbtn':     { padding: 8, marginTop: 6, borderRadius: 8, borderColor: C.line, borderWidth: 1, fontSize: 11 },
  'dbtn':      { padding: 7, borderColor: 'rgba(179,137,63,.45)', borderWidth: 1, fontSize: 11 },
  'gp-hd':     { dir: 'row', gap: 11, marginBottom: 10, paddingBottom: 9, borderColor: 'rgba(125,100,60,.32)', borderWidth: 1 },
  'pl-cell':   { dir: 'row', gap: 12 },
  'pl-main':   { gap: 4 },
  'tellbox':   { bg: C.cardBg, borderRadius: 10, padding: 10, gap: 6 },
  'bidbox':    { bg: C.cardBg, borderRadius: 10, padding: 12, gap: 8 },
  'fee-table': { bg: C.cardBg, borderRadius: 8, padding: 8, gap: 4 },
  'tut-tip':   { bg: 'rgba(216,180,92,.1)', borderRadius: 8, padding: 10, gap: 6 },
  'rain-hud':  { dir: 'row', gap: 8, padding: 10 }
};

/* ---------- HTML 解析器（子集足够，快而不求全） ---------- */
/* no-op 2d context：测试/未接真实画布时兜底，任何绘制调用都吞掉 */
function noopCtx() {
  return new Proxy({ canvas: null, measureText: t => ({ width: String(t).length * 14 }) }, {
    get(t, k) { if (k in t) return t[k]; return function () {}; },
    set(t, k, v) { t[k] = v; return true; }
  });
}
function parseHTML(str) {
  const root = { tag: '#root', attrs: {}, kids: [] };
  const stack = [root];
  let i = 0, n = str.length;
  const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>/g;
  /* 有自闭合标签就先吃掉纯文本段 */
  while (i < n) {
    tagRe.lastIndex = i;
    const m = tagRe.exec(str);
    if (!m) { pushText(stack, str.slice(i)); break; }
    if (m.index > i) pushText(stack, str.slice(i, m.index));
    const closing = m[0][1] === '/', tag = m[1].toLowerCase(), attrStr = m[2] || '';
    i = m.index + m[0].length;
    if (closing) {
      /* 弹栈到同名标签（容错：找不到就忽略） */
      for (let k = stack.length - 1; k > 0; k--) {
        if (stack[k].tag === tag) { stack.length = k; break; }
      }
    } else {
      const el = { tag: tag, attrs: parseAttrs(attrStr), kids: [] };
      stack[stack.length - 1].kids.push(el);
      const voids = { img: 1, br: 1, hr: 1, input: 1, meta: 1, link: 1 };
      if (!voids[tag]) stack.push(el);
    }
  }
  return root;
}
/* Canvas 字体（真机 sans-serif、预览思源宋体）对这几个「小号/装饰」几何符号没有字形，
   会画成豆腐块 ▧ —— 用户看到的「快递站标题旁边的乱码」就是 ▾ (U+25BE)。
   在文本解析入口统一替换成常见、两字体都有的等价符号，一处修全部场景。 */
function normGlyph(s) {
  return String(s).replace(/[\u25BE\u25BF]/g, '\u25BC')   /* ▾ ▿ → ▼ */
                  .replace(/[\u25B8\u25B9]/g, '\u25B6')   /* ▸ ▹ → ▶ */
                  .replace(/\u2715/g, '\u00D7')            /* ✕ → × */
                  .replace(/\u2714/g, '\u2713');           /* ✔ → ✓ */
}
function pushText(stack, text) {
  const t = normGlyph(text).replace(/\s+/g, ' ');
  if (!t || t === ' ') return;
  stack[stack.length - 1].kids.push({ tag: '#text', text: t, attrs: {}, kids: null });
}
function parseAttrs(s) {
  const out = {};
  const re = /([a-zA-Z-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g;
  let m;
  while ((m = re.exec(s))) out[m[1].toLowerCase()] = m[3] != null ? m[3] : (m[4] != null ? m[4] : m[5]);
  /* 布尔属性（disabled / checked / hidden）没有 "=值"，上面那条正则抓不到。
     少了它，disabled 按钮会被当成可点按钮，样式和命中都不对。 */
  const re2 = /(?:^|\s)([a-zA-Z][\w-]*)(?=\s|$)/g;
  while ((m = re2.exec(s))) {
    const k = m[1].toLowerCase();
    if (!(k in out)) out[k] = '';
  }
  return out;
}

/* ---------- 内联 style 字符串 → ui.js 样式键 ---------- */
/* 网页版样式表里的 var(--xxx)：Canvas 没有变量层，内联 style 里出现 var(--gold2)
   时直接塞进 fillStyle 是非法色值，ctx 会沿用上一次的颜色（表现为"整段文字变成上一个元素的色"）。
   这里按原版 :root 的值换算成实色。 */
const CSS_VARS = {
  '--gold': '#c8452c', '--gold2': '#e6e1d6', '--cash': '#d8b45c',
  '--ink': '#e6e1d6', '--text': '#e2ddd2', '--dim': '#8f8a80', '--faint': '#7d7361',
  '--line': '#4a3f2e', '--panel': '#2e2820', '--panel2': '#352d23',
  '--red': '#c8452c', '--bg': '#1c150c', '--paper': '#1c150c'
};
function resolveColor(v) {
  if (!v) return v;
  const m = /var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)/.exec(v);
  if (m) return CSS_VARS[m[1]] || (m[2] ? m[2].trim() : v);
  return v;
}
const CSS_KEY = {
  'font-size': 'fontSize', 'color': 'color', 'background': 'bg', 'background-color': 'bg',
  'text-align': 'align', 'font-weight': 'fontWeight', 'margin': 'margin', 'margin-top': 'marginTop',
  'margin-bottom': 'marginBottom', 'padding': 'padding', 'border-radius': 'borderRadius',
  'border-color': 'borderColor', 'width': 'width', 'height': 'height', 'gap': 'gap', 'opacity': 'opacity',
  'display': 'display', 'flex': 'flex', 'flex-direction': 'dir', 'letter-spacing': 'letterSpacing',
  'flex-wrap': 'wrap'
};
function parseStyle(str) {
  const out = {};
  if (!str) return out;
  str.split(';').forEach(function (kv) {
    const c = kv.indexOf(':'); if (c < 0) return;
    const k = kv.slice(0, c).trim().toLowerCase(), v = kv.slice(c + 1).trim();
    const ui = CSS_KEY[k]; if (!ui) return;
    if (ui === 'fontWeight') { out[ui] = v.indexOf('bold') >= 0 || v === '600' ? 'bold' : undefined; return; }
    if (ui === 'align') { out[ui] = v === 'center' ? 'center' : (v === 'right' ? 'right' : undefined); return; }
    if (ui === 'bg') { const vv = resolveColor(v); const m = vv.match(/#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)/); if (m) out[ui] = m[0]; return; }
    if (ui === 'display') { out[ui] = v; return; }
    if (ui === 'wrap') { out.wrap = v.indexOf('wrap') >= 0 && v.indexOf('nowrap') < 0; return; }
    if (ui === 'dir') { out[ui] = v === 'row' ? 'row' : 'col'; return; }
    if (ui === 'flex') {
      /* flex:none → 0（不伸缩，按内容宽）；flex:1 / flex:2 → 权重；其它非法值当 0。
         旧实现把 none 当 1，导致「改名」按钮去抢 flex:1，把资料区挤成一条 */
      if (v === 'none' || v === '0' || v === 'initial') { out[ui] = 0; return; }
      const n0 = parseFloat(v); out[ui] = isFinite(n0) ? n0 : 0; return;
    }
    if (ui === 'color' || ui === 'borderColor') { out[ui] = resolveColor(v); return; }
    /* 数值类（margin/padding/border-radius/gap…）一律转 number。
       绝不能把 "40px" 原样塞进布局运算——`y + "40px"` 会变成字符串拼接
       "52.34"+"40px"+"0"，之后所有元素的 top 全烂掉，表现为整页排版错位。 */
    const num = parseFloat(v);
    if (isFinite(num)) out[ui] = num;
  });
  return out;
}

/* ---------- MiniElement ---------- */
function MiniElement(tag, doc) {
  this.tag = tag;
  this.doc = doc;
  this.attrs = {};
  this.children = [];
  this.parent = null;
  this.style = {};        /* 解析后的 ui.js 样式键 */
  this._cls = [];         /* class 拆分 */
  this._text = '';
  this._value = '';
  this._onclick = null;
  this._onload = null;
  this._listeners = {};
}
Object.defineProperties(MiniElement.prototype, {
  className: {
    get() { return this._cls.join(' '); },
    set(v) { this._cls = String(v || '').split(/\s+/).filter(Boolean); this.doc._dirty = true; }
  },
  id: {
    get() { return this.attrs.id; },
    set(v) { this.attrs.id = v; this.doc._reg[v] = this; }
  },
  innerHTML: {
    get() { return this._raw || ''; },
    set(html) {
      this._raw = String(html);
      unregTree(this, this.doc);
      this.children.length = 0;
      build(parseHTML(this._raw), this, this.doc);
      this.doc._dirty = true;
    }
  },
  textContent: {
    get() { return this._text; },
    set(v) { this._text = String(v); this._raw = null; unregTree(this, this.doc); this.children.length = 0; this.doc._dirty = true; }
  },
  innerText: {
    get() { return this._text; },
    set(v) { this.textContent = v; }
  },
  value: {
    get() { return this._value; },
    set(v) { this._value = String(v); this.doc._dirty = true; }
  },
  offsetWidth: { get() { return 380; } }
});
/* 把 parseHTML 的裸节点挂到 MiniElement 树上 */
/* innerHTML 整块替换前，把旧子树里的 id 从注册表摘掉。
   不摘的话表里留着上一屏的僵尸节点：登录后开张，boot-name 还能被查出来、
   读到的却是已经不在页面上的旧输入框（值当然空了）。 */
function unregTree(el, doc) {
  (el.children || []).forEach(function (c) {
    if (!c || c.text != null || !c.attrs) return;
    const id = c.attrs.id;
    if (id && doc._reg[id] === c) delete doc._reg[id];
    unregTree(c, doc);
  });
}
function build(bare, parentEl, doc) {
  bare.kids.forEach(function (k) {
    if (k.tag === '#text') {
      parentEl.children.push({ text: k.text });
      return;
    }
    const el = new MiniElement(k.tag, doc);
    el.attrs = k.attrs;
    el.parent = parentEl;
    if (k.tag === 'canvas') {
      /* 行情 K 线等：getContext 交给 doc._ctxFor（小游戏侧接 OffscreenCanvas，测试侧给 no-op） */
      el.getContext = function () {
        if (!el._ctx) el._ctx = doc._ctxFor ? doc._ctxFor(el) : noopCtx();
        return el._ctx;
      };
    }
    if (k.attrs.id) doc._reg[k.attrs.id] = el;
    if (k.attrs.class) el._cls = k.attrs.class.split(/\s+/).filter(Boolean);
    el.style = parseStyle(k.attrs.style || '');
    if (k.attrs.onclick) el._onclick = k.attrs.onclick;
    if (k.attrs.oninput) el._oninput = k.attrs.oninput;
    if (k.attrs.onload) el._onload = k.attrs.onload;
    if (k.attrs.value != null) el._value = k.attrs.value;
    if (k.tag === 'input') { el.tag = 'input'; el.attrs = k.attrs; }
    parentEl.children.push(el);
    build(k, el, doc);
  });
}
/* ---------- 元素行为 ---------- */
const EP = MiniElement.prototype;
/* dataset：读写 attrs 里 data-* 键（renderInvest 用 dataset.locked 防重渲染） */
Object.defineProperty(EP, 'dataset', {
  get() {
    const self = this;
    return new Proxy({}, {
      get(t, k) { return self.attrs['data-' + k] != null ? self.attrs['data-' + k] : t['_' + k]; },
      set(t, k, v) { t['_' + k] = v; self.attrs['data-' + k] = v; return true; }
    });
  }
});
EP.classList = {
  get _c() {}, /* 占位，实际走下面的方法（每实例覆盖） */
};
Object.defineProperty(EP, '_classList', {
  get() {
    const self = this;
    return {
      add: function () { for (const c of arguments) if (self._cls.indexOf(c) < 0) self._cls.push(c); self.doc._dirty = true; },
      remove: function () { for (const c of arguments) { const i = self._cls.indexOf(c); if (i >= 0) self._cls.splice(i, 1); } self.doc._dirty = true; },
      contains: function (c) { return self._cls.indexOf(c) >= 0; },
      /* 标准 DOM 语义：第二个参数 force 是「强制添加/移除」。
         业务层大量使用 toggle(cls, 布尔条件) 控制显隐，旧实现忽略 force、
         一律翻转，导致 switchTab 的显示判断整体反向（当前页被藏、其他页放出来）。
         这是界面跳转错乱的根因，不能省。 */
      toggle: function (c, force) {
        const i = self._cls.indexOf(c);
        const want = (force === undefined) ? (i < 0) : !!force;
        if (want) { if (i < 0) self._cls.push(c); self.doc._dirty = true; return true; }
        if (i >= 0) self._cls.splice(i, 1);
        self.doc._dirty = true;
        return false;
      }
    };
  }
});
/* classList 要像对象一样用：el.classList.add(...) —— defineProperty get 即可 */
Object.defineProperty(EP, 'classList', { get() { return this._classList; } });

EP.appendChild = function (el) {
  el.parent = this; this.children.push(el);
  if (el.attrs && el.attrs.id) this.doc._reg[el.attrs.id] = el;
  this.doc._dirty = true; return el;
};
EP.removeChild = function (el) {
  const i = this.children.indexOf(el);
  if (i >= 0) this.children.splice(i, 1);
  this.doc._dirty = true;
};
EP.setAttribute = function (k, v) {
  this.attrs[k] = v;
  if (k === 'id') this.doc._reg[v] = this;
  if (k === 'class') this.className = v;
  if (k === 'style') this.style = parseStyle(v);
  this.doc._dirty = true;
};
EP.getAttribute = function (k) { return this.attrs[k] != null ? this.attrs[k] : (k === 'class' ? this.className : null); };
EP.addEventListener = function (type, fn) {
  if (type === 'click' && !this._onclick) this._onclick = fn;
  else { (this._listeners[type] = this._listeners[type] || []).push(fn); }
};
EP.querySelector = function (sel) { return this.querySelectorAll(sel)[0] || null; };
EP.querySelectorAll = function (sel) {
  const out = [];
  walkTree(this, function (el) { if (matchSel(el, sel)) out.push(el); });
  return out;
};
/* 真实布局坐标：渲染层（ui.js draw）每帧把绝对坐标回填到 _rect。
   新手引导高亮、拍卖行定位等 5 处逻辑都依赖它——返回固定值会让高亮框指错位置。 */
EP.getBoundingClientRect = function () {
  const r = this._rect;
  if (r) return { left: r.left, top: r.top, width: r.width, height: r.height, right: r.left + r.width, bottom: r.top + r.height };
  return { left: 0, top: 0, width: 380, height: 40, right: 380, bottom: 40 };
};
/* V5.01：closest —— 逻辑层的 document click 监听用 e.target.closest('button') 判按钮 */
EP.closest = function (sel) {
  let cur = this;
  while (cur && cur.tag) { if (matchSel(cur, sel)) return cur; cur = cur.parent; }
  return null;
};
EP.focus = function () { this.doc._focus = this; };
EP.blur = function () { this.doc._focus = null; };
/* 逻辑层是「赋值式」绑定：b.onclick = fn、$('#snd').onclick = toggleSound。
   不定义 setter 就只是往实例上塞了个普通属性，toNode 读不到 */
Object.defineProperty(EP, 'onclick', {
  get() { return this._onclick; },
  set(fn) { this._onclick = fn; this.doc._dirty = true; }
});
Object.defineProperty(EP, 'oninput', {
  get() { return this._oninput; },
  set(fn) { this._oninput = fn; this.doc._dirty = true; }
});
Object.defineProperty(EP, 'src', {
  get() { return this.attrs.src || ''; },
  set(v) { this.attrs.src = String(v); this.doc._dirty = true; }
});
Object.defineProperty(EP, 'clientWidth', { get() { return this.offsetWidth; } });
Object.defineProperty(EP, 'clientHeight', { get() { return 40; } });

function matchSel(el, sel) {
  /* 复合选择器：'nav button' → el 匹配最后一段 + 祖先链匹配前段 */
  const parts = sel.trim().split(/\s+/);
  if (parts.length > 1) {
    if (!matchSel(el, parts[parts.length - 1])) return false;
    let anc = el.parent, i = parts.length - 2;
    while (anc && i >= 0) {
      if (matchSel(anc, parts[i])) i--;
      anc = anc.parent;
    }
    return i < 0;
  }
  if (sel[0] === '#') return el.attrs.id === sel.slice(1);
  if (sel[0] === '.') return el._cls.indexOf(sel.slice(1)) >= 0;
  return el.tag === sel.toLowerCase();
}
function walkTree(el, fn) {
  el.children.forEach(function (c) {
    if (c.tag) { fn(c); walkTree(c, fn); }
  });
}

/* ---------- document ---------- */
function createDocument(G) {
  const doc = {
    _reg: {}, _dirty: true, _focus: null, hidden: false,
    _head: new MiniElement('head', null),
    body: new MiniElement('body', null)
  };
  doc._head.doc = doc; doc.body.doc = doc;
  /* document.documentElement：承接 setTheme 的 CSS 变量写入（小游戏里样式表无效，仅作缓冲） */
  const cssVars = {};
  doc.documentElement = new MiniElement('html', doc);
  doc.documentElement.style = {
    setProperty(k, v) { cssVars[k] = v; },
    getPropertyValue(k) { return cssVars[k] != null ? cssVars[k] : ''; },
    removeProperty(k) { delete cssVars[k]; }
  };
  doc._cssVars = cssVars;

  /* V5.07 惰性桩：小游戏里 H5 静态骨架的元素不一定注册（Canvas 层自绘），未注册 id
     返回缓存桩而不是 null，链式 DOM 操作安全 no-op，避免真机 null 炸 */
  const _stubCache = {};
  function _stubEl(key) {
    if (!_stubCache[key]) {
      const el = new MiniElement('div', doc);
      el.attrs.id = key.replace(/^[#.]/, '');
      /* 桩也具备 canvas 能力（行情 K 线等会向未注册元素要 ctx），与 build 的 canvas 路径一致 */
      el.getContext = function () {
        if (!el._ctx) el._ctx = doc._ctxFor ? doc._ctxFor(el) : noopCtx();
        return el._ctx;
      };
      /* 桩不写进注册表：否则 getElementById 会把「不存在」伪装成「存在」，
         上层拿它当真实节点用（bootCommit 读了个空的旧输入框就是这样） */
      el._stub = true;
      _stubCache[key] = el;
    }
    return _stubCache[key];
  }
  doc.getElementById = function (id) { return doc._reg[id] || _stubEl('#' + id); };
  /* 需要区分「真存在 / 只是兜底桩」的地方用它（取输入值、判元素在不在） */
  doc.byId = function (id) { return doc._reg[id] || null; };
  doc.createElement = function (tag) { return new MiniElement(tag, doc); };
  doc.addEventListener = function (type, fn) {
    /* 游戏注册了两个 visibilitychange 监听（行情暂停 + BGM 停播），要都保留 */
    const L = (doc._listeners = doc._listeners || {});
    (L[type] = L[type] || []).push(fn);
  };
  doc._fire = function (type, ev) {
    const L = (doc._listeners || {})[type] || [];
    L.forEach(function (fn) { try { fn(ev); } catch (e) {} });
  };
  doc.querySelector = function (sel) {
    if (sel === '#mask') return doc._reg.mask || _stubEl(sel);
    if (sel === '#mask-box') return doc._reg['mask-box'] || _stubEl(sel);
    return doc.body.querySelector(sel) || _stubEl(sel);
  };
  doc.querySelectorAll = function (sel) {
    /* nav button → 底部导航（游戏里静态注册） */
    if (/nav\s+button/.test(sel)) return (doc._navButtons && doc._navButtons.length) ? doc._navButtons : doc.body.querySelectorAll(sel);
    return doc.body.querySelectorAll(sel);
  };
  Object.defineProperty(doc, 'head', { get() { return doc._head; } });

  /* $ 选择器：原版同款 */
  const $ = function (sel) {
    if (sel[0] === '#') return doc._reg[sel.slice(1)] || _stubEl(sel);
    return doc.body.querySelector(sel) || _stubEl(sel);
  };

  /* V6.0 onclick 内联串求值：真机禁 new Function / eval，改用静态解释器。
     G 是求值表（=globalThis），裸标识符从它读写，等价旧 with(G){...}。
     绝不能再引入 new Function——真机上它返回非函数，每次点击都报
     「f is not a function」，开屏按钮全废、无法注册。 */
  const Inline = require('./inline');
  function evalInline(code, extra) {
    try { Inline.doEval(code, G, extra && extra.event); }
    catch (e) { console.warn('[dom] onclick 出错:', String(code).slice(0, 60), e && e.message); }
  }
  doc._evalInline = evalInline;

  /* V5.01：统一点击入口 —— 求值内联串后再派发 document click（捕获监听），
     对齐 H5 行为：按钮点击音 sfx('click') + BGM 启动 + 教程点击追踪都靠它 */
  function tapEl(el) {
    evalInline(el._onclick);
    doc._fire('click', { target: el });
  }

  /* ---------- MiniElement 树 → ui.js 节点树 ---------- */
  function toNode(el, inh) {
    /* 挂回 MiniElement，供渲染层回填真实坐标（getBoundingClientRect） */
    const mk = function (t, s, c) { const n = h(t, s, c); n._el = el; return n; };
    const S = Object.assign({}, styleOfClass(el), el.style || {});
    /* 头栏那句信息很长（第N天·季节·[地图]·拍卖会·[称号]），网页版 12px 在窄左栏里
       本来就要折行，Canvas 左栏只有 179px 会折成 3 行、把头栏撑到 156px。
       降到 11.5px 压回 2 行，观感更接近网页版的紧凑小字。 */
    if (el.attrs && el.attrs.id === 'h-sub') S.fontSize = 11;
    /* 网页版的 font-size / color 是继承的（.park-strip 定 10.5px，里面的 span 就该 10.5px）。
       但注意：**不能把继承值写进 S** —— 按钮的 color 是写死的（.btn{color:#f7f2e6}），
       一旦被父级 .sec-b 的灰色盖掉，主按钮就变成灰字。所以只在文本节点上兜底。 */
    const iCol = S.color || (inh && inh.color);
    const iFs = S.fontSize || (inh && inh.fontSize);
    const iFw = S.fontWeight || (inh && inh.fontWeight);
    const ci = { color: iCol, fontSize: iFs, fontWeight: iFw };
    if (S.marginTop != null) { S.margin = S.marginTop; }
    if (S.display === 'none') return mk('col', { height: 0 }, []);   /* V5.01：bgmBar 收起态 */
    const onTap = el._onclick ? function () { tapEl(el); } : null;

    /* V7.1 .banner：网页版是 150px 高横幅（图 cover 铺满 + 渐变蒙层 + 左下标题），
       流式布局做不了"文字叠在图上"，旧版把 img 撑成 340×340 方块、cap 挤到图下，
       二级场景顶部就是一大片空白。这里收成一个专用节点，交给 ui.js 画。 */
    if (el._cls && el._cls.indexOf('banner') >= 0) {
      let src = '', title = '', sub = '';
      (function f(x) {
        ((x && x.children) || []).forEach(function (c) {
          if (c.tag === 'img' && c.attrs && c.attrs.src && !src) src = c.attrs.src;
          if (c.tag === 'b') title += (c.text != null ? c.text : textOf(c));
          if (c.tag === 'span') sub += (c.text != null ? c.text : textOf(c));
          f(c);
        });
      })(el);
      return mk('banner', {
        height: 150, borderRadius: 13, borderColor: '#34302a', borderWidth: 1,
        marginBottom: 12, _src: src, title: title, sub: sub
      }, []);
    }

    /* V7.1 park-wrap：园区页的"大图 + 热区钉在建筑上 + 小人站广场"。
       网页版靠 position:absolute 把 .hot/.park-me 叠到图上（layoutPark 写 left/top），
       Canvas 流式布局认不了绝对定位，热区全被排到图下面变成一行行文字。
       这里收成专用节点：图 + 标题 + 热区数组（含百分比坐标/可点回调）+ 小人。 */
    if (el._cls && el._cls.indexOf('park-wrap') >= 0) {      let src = '', title = '', sub = '', me = null;
      const hots = [];
      (function f(x) {
        ((x && x.children) || []).forEach(function (c) {
          if (!c || c.text != null) return;
          if (c.tag === 'img' && c.attrs && c.attrs.src && !src && c._cls.indexOf('park-img') >= 0) src = c.attrs.src;
          if (c._cls.indexOf('park-title') >= 0) {
            /* <div class="park-title">古玩仓储园区<i>地图 · 第N天</i></div>
               文本节点是主标题，<i> 里是副标题 */
            let t = '';
            ((c.children) || []).forEach(function (k) {
              if (k.text != null) t += k.text;
              else if (k.tag === 'i') sub = (k.text != null ? k.text : textOf(k));
            });
            title = t.trim();
          }
          if (c._cls.indexOf('hot') >= 0) {
            let name = '', desc = '';
            ((c.children) || []).forEach(function (k) {
              if (k.tag === 'b') name = (k.text != null ? k.text : textOf(k));
              if (k.tag === 'span') desc = (k.text != null ? k.text : textOf(k));
            });
            hots.push({
              x: parseFloat(c.attrs['data-x']) || 0, y: parseFloat(c.attrs['data-y']) || 0,
              name: name, desc: desc, lock: c._cls.indexOf('lock') >= 0,
              onTap: c._onclick ? (function (cc) { return function () { tapEl(cc); }; })(c) : null
            });
          }
          if (c._cls.indexOf('park-me') >= 0) {
            let nm = '', av = '';
            ((c.children) || []).forEach(function (k) {
              if (k.tag === 'i') nm = (k.text != null ? k.text : textOf(k));
              if (k.tag === 'img' && k.attrs && k.attrs.src) av = k.attrs.src;
            });
            me = { x: parseFloat(c.attrs['data-x']) || 45, y: parseFloat(c.attrs['data-y']) || 54,
                   name: nm, avatar: av, onTap: c._onclick ? (function (cc) { return function () { tapEl(cc); }; })(c) : null };
          }
          f(c);
        });
      })(el);
      return mk('park', {
        borderRadius: 0, _src: src, title: title, sub: sub, hots: hots, me: me,
        /* .park-wrap{margin:0 -14px 10px}：满宽出血 + 底 10。
           bleed 让 layoutCol 按屏幕宽排、左移一个 section 内边距，左右顶到屏边。 */
        bleed: true, marginBottom: 10, fillH: true
        /* height 不设：ui.js 先按 calc(100dvh - 300px) 估，再由 fillH 吃满剩余高度 */
      }, []);
    }

    /* V7.2 .home-scene（我的页小院）：一张画 + 顶部房名/季节条 + 底部四扇门。
       网页版全是 position:absolute 叠在图上，Canvas 里会变成"大图 + 四个通栏红按钮"，
       四个门按钮长得像主行动按钮，整页结构全乱。收成专用节点。 */
    if (el._cls && el._cls.indexOf('home-scene') >= 0) {
      let src = '', capT = '', capS = '';
      const doors = [];
      (function f(x) {
        ((x && x.children) || []).forEach(function (c) {
          if (!c || c.text != null) return;
          if (c.tag === 'img' && c.attrs && c.attrs.src && !src) src = c.attrs.src;
          if (c._cls.indexOf('hs-cap') >= 0) {
            ((c.children) || []).forEach(function (k) {
              if (k.tag === 'b') capT = (k.text != null ? k.text : textOf(k));
              if (k.tag === 'span') capS = (k.text != null ? k.text : textOf(k));
            });
          }
          if (c._cls.indexOf('hs-doors') >= 0) {
            ((c.children) || []).forEach(function (k) {
              if (k.tag !== 'button') return;
              doors.push({
                label: textOf(k),
                onTap: k._onclick ? (function (kk) { return function () { tapEl(kk); }; })(k) : null
              });
            });
          }
          f(c);
        });
      })(el);
      return mk('home', { _src: src, capTitle: capT, capSub: capS, doors: doors }, []);
    }

    /* V7.1 .me-card：网页版是"博物馆底图铺满 + 半透明遮罩 + 头像/资料/改名"叠在上面。
       mc-bg / mc-shade 都是 position:absolute，流式布局会把它撑成一张大图 + 内容塌到下面。
       这里提取底图交给 ui.js 当背景画，只把 .mc-body 的内容照常转节点。 */
    if (el._cls && el._cls.indexOf('me-card') >= 0) {
      let bg = '', bodyEl = null;
      (function f(x) {
        ((x && x.children) || []).forEach(function (c) {
          if (!c || c.text != null) return;
          if (c._cls.indexOf('mc-bg') >= 0 && c.attrs && c.attrs.src) bg = c.attrs.src;
          if (c._cls.indexOf('mc-body') >= 0) bodyEl = c;
          if (!bodyEl) f(c);
        });
      })(el);
      const kids = [];
      if (bodyEl) {
        /* 头像上的「换装」是 position:absolute 的小标签，流式布局会把它甩到卡片左边，
           跟资料区完全脱节。这里摘掉，改成头像底部的角标（_badge，由 ui.js 画）。 */
        (function strip(x) {
          if (!x || !x.children) return;
          x.children = x.children.filter(function (c) {
            return !(c && c._cls && c._cls.indexOf('av-edit') >= 0);
          });
          x.children.forEach(function (c) {
            if (c && c._cls && c._cls.indexOf('mc-av') >= 0) c._badge = '换装';
            strip(c);
          });
        })(bodyEl);
        const bn = toNode(bodyEl, ci); if (bn) kids.push(bn);
      }
      const bgN = mk('col', {
        borderRadius: 14, borderColor: '#3a2a22', borderWidth: 1, marginBottom: 12,
        padding: 14, _bgimgSrc: bg, _bgopacity: 0.5
      }, kids);
      return bgN;
    }

    if (el.tag === 'img') {
      /* 顶栏头像在 .me-chip 里，网页版是 30px 小圆图；不给尺寸会被当成通栏大图 */
      if (el.parent && el.parent._cls && el.parent._cls.indexOf('me-chip') >= 0) {
        S.width = 30; S.height = 30;
      }
      const node = mk('img', S);
      const src = el.attrs.src || '';
      if (src && node.s.width == null) node.s.width = Math.min(340, 340);
      if (el._badge) node.s._badge = el._badge;
      node.s._src = src;   /* 游戏主循环里用 engine.loadInto 拉真图 */
      return node;
    }
    if (el.tag === 'input' && (el.attrs.type || '').toLowerCase() === 'range') {
      /* V5.01：Canvas 滑条 —— 拖动回调写回 el 值并派发 document 'input'，
         逻辑层 setBgmVol 的监听原样工作；值走 read() 实时读，兼容节点树缓存 */
      return mk('slider', Object.assign({
        min: parseFloat(el.attrs.min || 0), max: parseFloat(el.attrs.max || 100),
        color: '#c8452c', width: S.width || 120, height: S.height || 24,
        read: function () { return parseFloat(el._value) || 0; },
        onInput: function (k) {
          const max = parseFloat(el.attrs.max || 100);
          el._value = String(Math.round(max * Math.max(0, Math.min(1, k))));
          doc._dirty = true;
          doc._fire('input', { target: el });
        }
      }, S));
    }
    if (el.tag === 'input') {
      /* 小游戏无 DOM input：画成文本条，点击时用 wx 键盘。
         外观照抄 .field input：深底 #161210 + 1px 边框 + 圆角 10 + padding 11/12，
         之前是浅灰实心条，跟网页版的"凹进去的输入格"完全不像。 */
      return mk('btn', Object.assign({
        label: el._value || el.attrs.placeholder || '点击输入',
        fontSize: 14, padding: 11, paddingX: 12, extraH: 0,
        bg: C.inputBg, borderColor: C.line, borderWidth: 1, borderRadius: 10,
        color: el._value ? C.text : C.faint, align: 'left',
        onTap: function () { doc._focus = el; doc._onInputNeed && doc._onInputNeed(el); }
      }, S));
    }
    if (el.tag === 'canvas') {
      /* 行情 K 线等：登记为绘制占位，主循环里调 drawKline 真画 */
      return mk('col', Object.assign({ bg: '#241e16', borderRadius: 8, height: parseFloat(el.attrs.style && el.attrs.style.height) || 150, _canvasId: el.attrs.id }, S), []);
    }
    if (el.tag === 'button' || el._cls.indexOf('btn') >= 0) {
      const label = textOf(el) || el._text || S.label || '';
      const isOn = el._cls.indexOf('on') >= 0;
      const inGender = !!(el.parent && el.parent._cls && el.parent._cls.indexOf('gender') >= 0);
      /* .gender 里的按钮是「选择块」：flex:1 均分、深底描边，选中换金边——
         和 .btn（砖红实心主按钮）是两套完全不同的外观，不能混用 */
      if (inGender) {
        const base = Object.assign({
          label: label, flex: 1, fontSize: 13, padding: 10, extraH: 0,
          bg: C.inputBg, borderColor: C.line, borderWidth: 1, borderRadius: 10,
          color: C.dim, align: 'center', onTap: onTap
        }, S);
        if (isOn) Object.assign(base, { borderColor: '#d8b45c', color: C.ink, bg: '#221a10' });
        return mk('btn', base);
      }
      /* 底部导航：无底色、10px 字、均分（nav button{flex:1;font-size:10px;background:none}） */
      if (el.parent && el.parent.tag === 'nav') {
        return mk('btn', Object.assign({
          label: label, flex: 1, fontSize: 10, paddingY: 6, paddingX: 0, extraH: 0,
          bg: 'transparent', color: isOn ? C.ink : C.dim, align: 'center', onTap: onTap
        }, S));
      }
      /* 顶栏 .snd：透明底 + 1px 描边 + 20 圆角 + 11px */
      if (el._cls.indexOf('snd') >= 0) {
        return mk('btn', Object.assign({
          label: label, fontSize: 11, paddingY: 5, paddingX: 9, extraH: 0,
          bg: 'transparent', color: '#9d9384', borderColor: C.line, borderWidth: 1,
          borderRadius: 20, align: 'right', shrink: true, onTap: onTap
        }, S));
      }
      const isGhost = el._cls.indexOf('ghost') >= 0;
      const isDanger = el._cls.indexOf('danger') >= 0;
      const base = {
        label: label, fontSize: 14, fontWeight: 'bold',
        padding: 12, paddingX: 12, extraH: 0, align: 'center',
        bg: isDanger ? 'rgba(74,26,14,.45)' : isGhost ? 'transparent' : C.red,
        color: isDanger ? '#e2a288' : isGhost ? C.dim : '#f7f2e6',
        borderColor: isDanger ? '#9a4a32' : isGhost ? C.line : undefined,
        borderWidth: isDanger || isGhost ? 1 : undefined,
        borderRadius: 6, onTap: onTap
      };
      /* .btn:disabled{opacity:.38;filter:grayscale(.5);cursor:not-allowed}
         之前 disabled 只是个属性，Canvas 照样画成亮红主按钮、照样能点——
         "钱不够/今天没开张"的按钮长得跟可点的一模一样，误导性极强。 */
      if (el.attrs.disabled != null || el._cls.indexOf('disabled') >= 0) {
        base.opacity = 0.38; base.disabled = true; base.onTap = null;
      }
      /* 自身 class 已给了底色/边框（.slot-x / .pbtn / .dbtn 等）时，别用主按钮样式盖掉 */
      if (S.bg != null || S.borderColor != null) {
        return mk('btn', Object.assign(base, { bg: undefined, color: C.dim, borderColor: undefined, borderWidth: undefined }, S));
      }
      return mk('btn', Object.assign(base, S));
    }
    if (el._cls.indexOf('tag') >= 0) {
      return mk('tag', Object.assign({
        text: textOf(el) || el._text || '', fontSize: 11,
        bg: el._cls.indexOf('y') >= 0 ? 'rgba(216,180,92,.15)' : 'rgba(230,225,214,.1)',
        color: el._cls.indexOf('y') >= 0 ? C.gold : C.dim, borderRadius: 4, padding: 3
      }, S));
    }
    if (el.tag === 'label') {
      /* <label>主理人名号 <span class="boot-dice">懒得想？摇一个</span></label>
         网页版是 block 文本 + 右侧 float 链接；Canvas 里拍成一行，右侧项 flex 撑开 */
      const kids = [];
      let head = '';
      el.children.forEach(function (c) {
        if (c.text != null) { head += c.text; return; }
        if (c._cls && c._cls.indexOf('boot-dice') >= 0) {
          kids.push(mk('text', { text: textOf(c), fontSize: 11, color: '#c8a05c', align: 'right', hitH: 34,
            onTap: c._onclick ? function () { tapEl(c); } : null }));
        } else { const n = toNode(c, ci); if (n) kids.push(n); }
      });
      if (head.trim()) kids.unshift(mk('text', { text: head.trim(), fontSize: 12, color: C.dim, flex: 1 }));
      return mk('row', { dir: 'row', gap: 6, marginBottom: 7, alignItems: 'center' }, kids);
    }
    if (el.tag === 'h3') {
      /* .card h3{display:flex;justify-content:space-between;align-items:center;font-size:14px}
         之前 h3 内混排的 tag 被挤到下一行 —— 标题和"0/6 格"分家了 */
      const kids3 = [];
      let head3 = '';
      el.children.forEach(function (c) {
        if (c.text != null) { head3 += c.text; return; }
        const n0 = toNode(c, ci); if (n0) kids3.push(n0);
      });
      if (head3.trim()) kids3.unshift(mk('text', { text: head3.trim(), fontSize: 14, color: C.text, fontWeight: 'bold', flex: 1 }));
      if (kids3.length === 1 && kids3[0].t === 'text') return kids3[0];
      return mk('row', { dir: 'row', justify: 'between', alignItems: 'center', gap: 8, marginBottom: 10 }, kids3);
    }
    if (el.tag === 'b') return mk('text', Object.assign({ text: textOf(el), color: C.ink, fontWeight: 'bold', fontSize: iFs || 14 }, S));
    /* ---- V7.2 行内混排：<p>房租 <b>¥35</b>/天 · 下次拍卖会 <b>2 天后</b></p> ----
       网页版这些是同一段里的富文本，Canvas 版之前按块级处理，每段各占一行：
       「房租」「¥35」「/天 · 下次拍卖会」「2 天后」竖着排四行，卡片高度翻倍、
       文案被拆得七零八落——这是二级页面和网页版最普遍的差异。
       这里把「纯字级内联子节点」合并成一个 rich 节点（逐段换色/加粗）。 */
    if (el.tag !== 'header' && el.tag !== 'nav' && !S.grid && S.dir !== 'row' && !el._onclick) {
      const inl = el.children.filter(function (c) { return c.text == null; });
      if (inl.length && inl.every(isInlineEl)) {
        const segs = segsOf(el, S, { fs: iFs || 14, color: iCol || C.text, bold: iFw === 'bold' });
        if (segs.length) {
          const st = Object.assign({ segs: segs, fontSize: iFs || 14,
            color: iCol || C.text, align: S.align || 'left' }, S);
          return mk('rich', st);
        }
      }
    }
    /* div/span/p/h3/b/i/em/li/ul → 容器或文本 */
    const kids = [];
    /* textContent setter 只写 _text、清空 children；不读 _text 的话，
       boot-sub（"签下这间仓库…"）、launch-msg 这类用 textContent 更新的文案会整条消失 */
    let txt = el._text || '';
    el.children.forEach(function (c) {
      if (c.text != null) txt += c.text;
      else { const n = toNode(c, ci); if (n) kids.push(n); }
    });
    if (kids.length === 0 && txt) {
      const st = Object.assign({ text: txt, color: iCol || C.text, fontSize: iFs || 14 }, S);
      if (S.gap == null && S.padding == null && S.bg == null) st.padding = 0;
      const tn = mk('text', st);
      /* 带 onclick 的纯文本容器（backbar、me-chip、map-link）也要可点 */
      if (el._onclick) tn.s.onTap = function () { tapEl(el); };
      return tn;
    }
    /* header{display:flex;justify-content:space-between;align-items:flex-end}
       nav button{flex:1} —— 这两个是标签选择器，class 表拿不到，只能按 tag 认 */
    const isRow = S.dir === 'row' || String(S.display || '').indexOf('flex') >= 0;
    const isHeader = el.tag === 'header';
    const isNav = el.tag === 'nav';
    /* 场景页左右留白：网页版 #app{padding:14px}，header/section 都在这个 14px 里，
       不是 12。差这 2px 会让横幅、卡片、底栏都窄一圈，整页比网页版"缩"。 */
    if (el.tag === 'section' && !S.paddingX) Object.assign(S, { paddingX: 14 });
    if (isHeader) {
      Object.assign(S, { dir: 'row', justify: 'between', alignItems: 'bottom',
        paddingX: 14, paddingBottom: 10, marginBottom: 10, borderColor: C.line, borderBottom: true });
      /* 顶栏 .snd 胶囊禁止文字折行：否则 26px 高的按钮被折成两行、撑到 74px */
      (function markNowrap(ns) { ns.forEach(function (k) {
        if (k.t === 'btn' && k.s && k.s.borderRadius === 20) k.s.nowrap = true;
        if (k.c && k.c.length) markNowrap(k.c);
      }); })(kids);
      /* 左右两栏按内容测量很容易算窄（顶栏里的名字会被挤成竖排），直接各占一半。
         右栏三个 .snd 胶囊横排约需 170px，写死 1.4:1 只给 149px → 文字折行、按钮变两行高，
         所以这里对等分，右栏拿到 ~175px 胶囊才能单行。 */
      kids.forEach(function (k) { if (k.s.flex == null) k.s.flex = 1; });
      if (kids[1] && kids[1].c) {
        kids[1].c.forEach(function (k) { if (k.t === 'text') k.s.align = 'right'; });
        /* 网页版右侧三个 .snd 胶囊是 inline-block 横排一行。Canvas 里没有 inline 流，
           默认竖排成三行会把头栏撑高一大截，显得「佩戴称号压住横幅、UI 很丑」。
           把 snd 按钮和隐藏的音量滑条一起收进一个横排 row，还原网页版单行胶囊。 */
        const rc = kids[1].c;
        const snds = rc.filter(function (k) { return k.t === 'btn' && k.s && k.s.borderRadius === 20; });
        if (snds.length >= 2) {
          const rowKids = [], rest = [];
          rc.forEach(function (k) {
            if ((k.t === 'btn' && k.s && k.s.borderRadius === 20) ||
                (k.t === 'col' && (!k.c || !k.c.length))) {
              if (k.s) { k.s.marginTop = 0; k.s.marginLeft = 0; }
              if (k.s) k.s.align = 'center';
              rowKids.push(k);
            } else rest.push(k);
          });
          if (rowKids.length >= 2) {
            const btnRow = h('row', { dir: 'row', gap: 6, justify: 'right', alignItems: 'center', marginTop: 6 }, rowKids);
            kids[1].c = rest.concat([btnRow]);
          }
        }
      }
    }
    /* nav{background:rgba(33,28,21,.62);border-top:1px solid rgba(58,50,38,.55);
           backdrop-filter:blur(6px)} —— 没有底板的话，滚动内容从标签底下透出来，
           底栏像是"浮在字上面"。 */
    if (isNav) Object.assign(S, { dir: 'row', justify: 'between', gap: 0, padding: 8,
      bg: 'rgba(33,28,21,.86)', borderColor: 'rgba(58,50,38,.55)', borderTop: true });
    const kind = S.grid ? 'grid' : (isRow || isHeader || isNav ? 'row' : 'col');
    const cn = mk(kind, S, kids);
    if (el._onclick && kids.length) cn.s.onTap = function () { tapEl(el); };
    return cn;
  }
  function styleOfClass(el) {
    const out = {};
    el._cls.forEach(function (c) {
      const m = CLASS_MAP[c]; if (m) Object.assign(out, m);
    });
    /* .ach-cell.on 是"已解锁"态：格子描金、徽记变金、名称/说明提亮。
       .on 本身是通用类（底部导航当前项也用它），只能按父级组合判断。 */
    if (el._cls.indexOf('ach-cell') >= 0 && el._cls.indexOf('on') >= 0) {
      Object.assign(out, CLASS_MAP['ach-on']);
    }
    const p = el.parent;
    if (p && p._cls && p._cls.indexOf('ach-cell') >= 0 && p._cls.indexOf('on') >= 0) {
      if (el._cls.indexOf('aic') >= 0) Object.assign(out, CLASS_MAP['aic-on']);
      if (el._cls.indexOf('an') >= 0) Object.assign(out, { color: '#e8c87a' });
      if (el._cls.indexOf('ad') >= 0) Object.assign(out, { color: '#c0a86a' });
    }
    return out;
  }
  /* 可以并进 rich 的标签：只改字形，不占独立一块。
     带背景/边框/内边距的（.tag / .boxico …）仍然各自成节点。 */
  const INLINE_TAG = { b: 1, i: 1, em: 1, strong: 1, span: 1, small: 1, a: 1, u: 1 };
  /* 允许出现在行内的纯字级 class（其余 class 一律视为块级，避免把胶囊/标签搅进正文） */
  const INLINE_CLS = { sub: 1, mini: 1, whisper: 1, money: 1, price: 1, big: 1, center: 1, 'map-link': 1 };
  function isInlineEl(el) {
    if (el.text != null) return true;
    if (!INLINE_TAG[el.tag]) return false;
    /* 行内小胶囊/链接（地图 chip、称号 link）虽然要独立命中，但必须留在同一行
       文字流里 —— 否则 h-sub 会被拆成「地图 chip」「称号」两三个块级各自成行，
       夹在中间的「第 1 天 · 春 · 拍卖会还有 N 天」整段丢失（kids 非空时 txt 被丢弃）。 */
    const icl = el._cls || [];
    if (icl.indexOf('map-chip') >= 0 || icl.indexOf('map-link') >= 0) return true;
    if (el._onclick) return false;
    /* <i style="display:block;width:..%;background:.."> 是色块/图标，不是文字，
       无条件当内联会把资产结构那条彩色比例条整条吞掉 */
    const st = parseStyle(el.attrs && el.attrs.style || '');
    if (st.display === 'block' || st.bg) return false;
    if (st.width != null && st.height != null) return false;
    /* class 自带底色/边框/内边距的（.tag 胶囊、.boxico 图标格）仍然是独立块 */
    const boxy = (el._cls || []).some(function (c) {
      const m = CLASS_MAP[c]; return m && (m.bg || m.borderWidth || m.padding || m.paddingX || m.width);
    });
    if (boxy) return false;
    return el.children.every(function (c) {
      return c.text != null || isInlineEl(c);
    });
  }
  /* 把「文本 + 内联标签」摊平成段：每段自带字号/颜色/是否加粗 */
  function segsOf(el, S, base0) {
    const out = [];
    const b0 = base0 || { fs: S.fontSize || 14, color: S.color || C.text, bold: S.fontWeight === 'bold' };
    el.children.forEach(function (c) {
      if (c.text != null) {
        if (c.text) out.push({ t: c.text, fs: b0.fs, color: b0.color, bold: b0.bold });
        return;
      }
      const st = Object.assign({}, styleOfClass(c), parseStyle(c.attrs && c.attrs.style || ''));
      const isB = c.tag === 'b' || c.tag === 'strong' || st.fontWeight === 'bold';
      const cls = c._cls || [];
      const seg = {
        t: textOf(c),
        fs: st.fontSize || b0.fs,
        color: st.color || (isB ? C.ink : b0.color),
        bold: isB || b0.bold
      };
      /* 段级点击：地图 chip / 称号 link 在富文本里仍要各自可点。
         闭包捕获当前 c，避免循环变量串到最后一项。 */
      if (c._onclick) seg.onTap = (function (cc) { return function () { tapEl(cc); }; })(c);
      if (cls.indexOf('map-chip') >= 0) { seg.chip = true; seg.bold = true; }
      if (cls.indexOf('map-link') >= 0) seg.underline = true;
      out.push(seg);
    });
    return out.filter(function (s) { return s.t; });
  }
  function textOf(el) {
    let t = '';
    el.children.forEach(function (c) { t += c.text != null ? c.text : textOf(c); });
    return t;
  }

  return { document: doc, $: $, toNode: toNode, evalInline: evalInline };
}

module.exports = { createDocument, parseHTML, parseStyle, CLASS_MAP };
