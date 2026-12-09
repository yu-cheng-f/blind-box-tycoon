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
const C = {
  ink: '#e8dcc0', dim: '#a89b84', faint: '#8a8272', gold: '#d8b45c',
  cardBg: 'rgba(230,225,214,.07)', line: 'rgba(230,225,214,.14)',
  btnBg: '#3a2f1f', ghostBg: 'rgba(230,225,214,.06)'
};

/* 未知 class 的兜底：无样式，照常渲染内容 */
const CLASS_MAP = {
  /* ---- 显隐控制：原版 CSS 里 .hide/.navhide/.hdhide 都是 display:none。
     Canvas 引擎没有样式表，switchTab 全靠 classList.toggle 这三个类切页面——
     缺了映射就会「切了 tab 但九个 scene 全堆在页面上」，这是界面跳转失效的根因。 ---- */
  'hide':    { display: 'none' },
  'navhide': { display: 'none' },
  'hdhide':  { display: 'none' },
  card:      { bg: C.cardBg, borderColor: C.line, borderWidth: 1, borderRadius: 10, padding: 12, gap: 8 },
  notice:    { bg: 'rgba(216,180,92,.08)', borderColor: 'rgba(216,180,92,.3)', borderWidth: 1, borderRadius: 10, padding: 12, gap: 8 },
  sec:       { marginTop: 10 },
  item:      { bg: 'rgba(230,225,214,.05)', borderRadius: 8, padding: 10, gap: 4 },
  row:       { gap: 8 },
  sub:       { color: C.dim, fontSize: 12 },
  center:    { align: 'center' },
  big:       { fontSize: 17, color: C.ink },
  mini:      { fontSize: 11, color: C.faint },
  money:     { color: C.gold, fontSize: 15 },
  price:     { color: C.gold },
  whisper:   { color: C.faint, fontSize: 12 },
  'sec-h':   { fontSize: 14, color: C.gold, fontWeight: 'bold' },
  'sec-b':   { fontSize: 12, color: C.dim },
  plate:     { bg: 'rgba(230,225,214,.06)', borderRadius: 10, padding: 12 },
  statgrid:  { gap: 8 },
  pad:       { padding: 4 },
  lotline:   { gap: 4 },
  'map-link':{ color: C.gold },
  dn:        { fontSize: 12 },
  tx:        { fontSize: 12 },
  /* ---- V5.10 开屏/建号界面样式：原版 .boot-* / .slot* / .gender 在 Canvas 版缺失，
       导致开屏排版全用默认宽高堆叠成一团，这里补齐对齐原版 CSS 的关键值 ---- */
  'boot-logo': { fontSize: 19, color: C.gold, align: 'center', fontWeight: 'bold', marginTop: 12 },
  'boot-tag':  { fontSize: 11, color: C.faint, align: 'center', marginTop: 7 },
  'boot-sub':  { fontSize: 12, color: C.dim, align: 'center', marginTop: 9, marginBottom: 14 },
  'boot-in':   { gap: 10 },
  'boot-back': { fontSize: 12, color: C.dim, align: 'center', marginTop: 14 },
  'boot-dice': { fontSize: 11, color: C.gold },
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
  'launch-logo': { fontSize: 30, color: C.gold, align: 'center', fontWeight: 'bold', marginBottom: 4, font: 'serif' },
  'launch-tag':  { fontSize: 12, color: C.faint, align: 'center', marginBottom: 12 },
  'launch-msg':  { fontSize: 11, color: C.dim, align: 'center' },
  'launch-guest': { fontSize: 12, color: C.dim, align: 'center', marginTop: 8 },
  'primary':   { bg: '#c9a24a', color: '#241a0e' },
  /* 原版 CSS .btn 就是居中文本，Canvas 版之前默认左对齐，按钮文字贴左边 */
  'btn':       { align: 'center' },
  'field':     { gap: 6, marginBottom: 10 },
  'tip':       { fontSize: 11, color: C.faint, marginTop: 4 },
  'gender':    { gap: 8 },
  'slot':      { bg: C.cardBg, borderColor: C.line, borderWidth: 1, borderRadius: 12, padding: 12, gap: 8, marginBottom: 8 },
  'slot-ava':  { bg: '#241c12', borderRadius: 22, width: 44, height: 44 },
  'slot-main': { gap: 3 },
  'slot-t':    { fontSize: 14, color: C.ink },
  'slot-d':    { fontSize: 11, color: C.dim },
  'slot-x':    { bg: C.ghostBg, borderColor: C.line, borderWidth: 1, borderRadius: 8, padding: 6, fontSize: 11 },
  /* ---- V5.11 后续界面高频排版类：Canvas 引擎无 grid，grid 类退化为纵向堆叠（gap 生效） ---- */
  'lotgrid':   { gap: 8, marginTop: 8 },
  'boxgrid':   { gap: 9, marginTop: 10, marginBottom: 10 },
  'dex-grid':  { gap: 6, marginTop: 4 },
  'ach-grid':  { gap: 6, marginTop: 4 },
  'boxico':    { width: 60, height: 60, align: 'center' },
  'illo':      { width: 58, height: 58, borderRadius: 6 },
  'stamp':     { fontSize: 19, color: '#cc6d55', borderColor: '#b8563f', borderWidth: 2, padding: 7, align: 'center' },
  'me-card':   { borderColor: '#3a2a22', borderWidth: 1, borderRadius: 14, padding: 10, gap: 8, marginBottom: 12 },
  'me-chip':   { gap: 8, padding: 6, borderRadius: 20, marginBottom: 5 },
  'close':     { width: 380, marginTop: 8, padding: 11, align: 'center' },
  'backbar':   { gap: 8, padding: 11, marginBottom: 10 },
  'pbar':      { height: 7, borderRadius: 4, bg: '#26241f', marginTop: 4, marginBottom: 10 },
  'pbtn':      { gap: 8, marginTop: 10, padding: 14, borderColor: C.line, borderWidth: 1 },
  'skbtn':     { padding: 8, marginTop: 6, borderRadius: 8, borderColor: C.line, borderWidth: 1, fontSize: 11 },
  'dbtn':      { padding: 7, borderColor: 'rgba(179,137,63,.45)', borderWidth: 1, fontSize: 11 },
  'gp-hd':     { gap: 11, marginBottom: 10, paddingBottom: 9, borderColor: 'rgba(125,100,60,.32)', borderWidth: 1 },
  'pl-cell':   { gap: 12 },
  'pl-main':   { gap: 4 },
  'tellbox':   { bg: C.cardBg, borderRadius: 10, padding: 10, gap: 6 },
  'bidbox':    { bg: C.cardBg, borderRadius: 10, padding: 12, gap: 8 },
  'fee-table': { bg: C.cardBg, borderRadius: 8, padding: 8, gap: 4 },
  'tut-tip':   { bg: 'rgba(216,180,92,.1)', borderRadius: 8, padding: 10, gap: 6 },
  'rain-hud':  { gap: 8, padding: 10 }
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
function pushText(stack, text) {
  const t = text.replace(/\s+/g, ' ');
  if (!t || t === ' ') return;
  stack[stack.length - 1].kids.push({ tag: '#text', text: t, attrs: {}, kids: null });
}
function parseAttrs(s) {
  const out = {};
  const re = /([a-zA-Z-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g;
  let m;
  while ((m = re.exec(s))) out[m[1].toLowerCase()] = m[3] != null ? m[3] : (m[4] != null ? m[4] : m[5]);
  return out;
}

/* ---------- 内联 style 字符串 → ui.js 样式键 ---------- */
const CSS_KEY = {
  'font-size': 'fontSize', 'color': 'color', 'background': 'bg', 'background-color': 'bg',
  'text-align': 'align', 'font-weight': 'fontWeight', 'margin': 'margin', 'margin-top': 'marginTop',
  'margin-bottom': 'marginBottom', 'padding': 'padding', 'border-radius': 'borderRadius',
  'border-color': 'borderColor', 'width': 'width', 'height': 'height', 'gap': 'gap', 'opacity': 'opacity',
  'display': 'display'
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
    if (ui === 'bg') { const m = v.match(/#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)/); if (m) out[ui] = m[0]; return; }
    if (ui === 'display') { out[ui] = v; return; }
    if (ui === 'color' || ui === 'borderColor') { out[ui] = v; return; }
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
      this.children.length = 0;
      build(parseHTML(this._raw), this, this.doc);
      this.doc._dirty = true;
    }
  },
  textContent: {
    get() { return this._text; },
    set(v) { this._text = String(v); this._raw = null; this.children.length = 0; this.doc._dirty = true; }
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
      doc._reg[el.attrs.id] = el;
      _stubCache[key] = el;
    }
    return _stubCache[key];
  }
  doc.getElementById = function (id) { return doc._reg[id] || _stubEl('#' + id); };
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
  function toNode(el) {
    /* 挂回 MiniElement，供渲染层回填真实坐标（getBoundingClientRect） */
    const mk = function (t, s, c) { const n = h(t, s, c); n._el = el; return n; };
    const S = Object.assign({}, styleOfClass(el), el.style || {});
    if (S.marginTop != null) { S.margin = S.marginTop; }
    if (S.display === 'none') return mk('col', { height: 0 }, []);   /* V5.01：bgmBar 收起态 */
    const onTap = el._onclick ? function () { tapEl(el); } : null;

    if (el.tag === 'img') {
      const node = mk('img', S);
      const src = el.attrs.src || '';
      if (src && node.s.width == null) node.s.width = Math.min(340, 340);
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
      /* 小游戏无 DOM input：画成文本条，点击时用 wx 键盘 */
      return mk('btn', Object.assign({ label: el._value || el.attrs.placeholder || '点击输入', fontSize: 14, bg: 'rgba(230,225,214,.08)', color: el._value ? C.ink : C.faint, onTap: function () { doc._focus = el; doc._onInputNeed && doc._onInputNeed(el); } }, S));
    }
    if (el.tag === 'canvas') {
      /* 行情 K 线等：登记为绘制占位，主循环里调 drawKline 真画 */
      return mk('col', Object.assign({ bg: '#241e16', borderRadius: 8, height: parseFloat(el.attrs.style && el.attrs.style.height) || 150, _canvasId: el.attrs.id }, S), []);
    }
    if (el.tag === 'button' || el._cls.indexOf('btn') >= 0) {
      const label = textOf(el) || S.label || '';
      return mk('btn', Object.assign({
        label: label, fontSize: S.fontSize || 15,
        bg: el._cls.indexOf('ghost') >= 0 || el._cls.indexOf('danger') >= 0 ? C.ghostBg : (el._cls.indexOf('on') >= 0 ? C.gold : C.btnBg),
        color: el._cls.indexOf('on') >= 0 ? '#241a0e' : '#f3ede0',
        borderColor: el._cls.indexOf('danger') >= 0 ? '#a05a4a' : undefined,
        borderWidth: el._cls.indexOf('danger') >= 0 ? 1 : undefined,
        borderRadius: 10, padding: 8, onTap: onTap
      }, S));
    }
    if (el._cls.indexOf('tag') >= 0) {
      return mk('tag', Object.assign({
        text: textOf(el), fontSize: 11,
        bg: el._cls.indexOf('y') >= 0 ? 'rgba(216,180,92,.15)' : 'rgba(230,225,214,.1)',
        color: el._cls.indexOf('y') >= 0 ? C.gold : C.dim, borderRadius: 4, padding: 3
      }, S));
    }
    if (el.tag === 'b') return mk('text', Object.assign({ text: textOf(el), color: C.ink, fontWeight: 'bold', fontSize: S.fontSize || 14 }, S));
    /* div/span/p/h3/b/i/em/li/ul → 容器或文本 */
    const kids = [];
    let txt = '';
    el.children.forEach(function (c) {
      if (c.text != null) txt += c.text;
      else { const n = toNode(c); if (n) kids.push(n); }
    });
    if (kids.length === 0 && txt) {
      const st = Object.assign({ text: txt, color: S.color || C.ink, fontSize: S.fontSize || 14 }, S);
      if (S.gap == null && S.padding == null && S.bg == null) st.padding = 0;
      const tn = mk('text', st);
      /* 带 onclick 的纯文本容器（backbar、me-chip、map-link）也要可点 */
      if (el._onclick) tn.s.onTap = function () { tapEl(el); };
      return tn;
    }
    const cn = mk('col', S, kids);
    if (el._onclick && kids.length) cn.s.onTap = function () { tapEl(el); };
    return cn;
  }
  function styleOfClass(el) {
    const out = {};
    el._cls.forEach(function (c) {
      const m = CLASS_MAP[c]; if (m) Object.assign(out, m);
    });
    return out;
  }
  function textOf(el) {
    let t = '';
    el.children.forEach(function (c) { t += c.text != null ? c.text : textOf(c); });
    return t;
  }

  return { document: doc, $: $, toNode: toNode, evalInline: evalInline };
}

module.exports = { createDocument, parseHTML, parseStyle, CLASS_MAP };
