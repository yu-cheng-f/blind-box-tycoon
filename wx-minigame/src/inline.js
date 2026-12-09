/* ============================================================
 * V6.0 内联 onclick 静态解释器（微信小游戏禁用 eval / new Function）
 *
 * 微信小游戏运行时禁止动态执行 JS——`eval` 与 `new Function` 均不可用
 * （微信开放文档「JS 支持情况 · 运行限制」）。旧 dom.js 的 evalInline 用
 * `new Function('with(G){'+code+'}')` 求值 onclick，真机上每次点击报
 * `f is not a function`，开屏按钮全废、无法注册。
 *
 * 本模块用递归下降解析 + 立即求值覆盖本工程内联串的全部语法：
 *   1. 函数调用：closeMask()  bootGender('f')  pickBox(3)
 *   2. 多语句（;）：closeMask(); saveGame(); renderAll()
 *   3. 赋值（=）：INV_TAB='x'; INV_SEL=null; renderAll()  S._black=null
 *   4. 逻辑与/或短路（&& ||）：__adSkip&&__adSkip()
 *   5. 三元（? :）：setGender(S.gender==='f'?'m':'f')
 *   6. 成员访问 / 成员调用：__rival.manual()  event.stopPropagation()
 *   7. 字面量：字符串 / 数字 / 正负 / true false null undefined
 *   8. 比较（=== == !== !=）、算术（+ - * / %）
 *
 * 作用域：裸标识符从 G（=globalThis）读写，等价旧实现的 `with(G){ code }`。
 * ============================================================ */
'use strict';

/* ---------- 词法分析 ---------- */
function tokenize(src) {
  const out = [];
  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === ' ' || c === '\t' || c === '\r' || c === '\n') { i++; continue; }
    if (c === "'" || c === '"') {
      const q = c; i++; let s = '';
      while (i < n && src[i] !== q) {
        if (src[i] === '\\' && i + 1 < n) {
          const e = src[i + 1];
          s += (e === 'n') ? '\n' : (e === 't') ? '\t' : (e === 'r') ? '\r' : e;
          i += 2;
        } else { s += src[i++]; }
      }
      if (i < n) i++;
      out.push({ t: 'str', v: s });
      continue;
    }
    if (c >= '0' && c <= '9') {
      let s = '';
      while (i < n && ((src[i] >= '0' && src[i] <= '9') || src[i] === '.')) s += src[i++];
      out.push({ t: 'num', v: parseFloat(s) });
      continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      let s = '';
      while (i < n && /[A-Za-z0-9_$]/.test(src[i])) s += src[i++];
      out.push({ t: 'id', v: s });
      continue;
    }
    const three = src.slice(i, i + 3);
    if (three === '===' || three === '!==') { out.push({ t: 'op', v: three }); i += 3; continue; }
    const two = src.slice(i, i + 2);
    if (two === '==' || two === '!=' || two === '&&' || two === '||' ||
        two === '<=' || two === '>=') { out.push({ t: 'op', v: two }); i += 2; continue; }
    if ('=?:.;,()[]{}!<>+-*/%'.indexOf(c) >= 0) { out.push({ t: 'op', v: c }); i++; continue; }
    i++;
  }
  out.push({ t: 'eof', v: '' });
  return out;
}

/* 一个「值 + 可写引用」的包装：__v() 读，__s(x) 写 */
function wrapVal(get, set) { return { __v: get, __s: set }; }
function val(x) { return (x && typeof x === 'object' && typeof x.__v === 'function') ? x.__v() : x; }

function Evaluator(tokens, G, event) { this.tk = tokens; this.p = 0; this.G = G; this.event = event; }
Evaluator.prototype = {
  cur: function () { return this.tk[this.p]; },
  next: function () { return this.tk[this.p++]; },
  eat: function (v) { if (this.cur().v === v) { this.p++; return true; } return false; },
  expect: function (v) { if (!this.eat(v)) throw new Error('expected ' + v + ' got ' + this.cur().v); },

  program: function () {
    let last;
    while (this.cur().t !== 'eof') {
      if (this.eat(';')) continue;
      last = this.expr();
      if (this.cur().v === ';') this.next();
    }
    return val(last);
  },

  // expr := assign
  expr: function () { return this.assign(); },

  // assign := 先尝试「纯左值链 = 」，否则走三元
  assign: function () {
    const save = this.p;
    const ref = this.tryRef();
    if (ref && this.cur().v === '=') {
      this.next();
      const right = this.assign();
      ref.__s(right);
      return right;
    }
    this.p = save;
    return this.ternary();
  },

  /* 前瞻解析 id (.id | [expr])* 形式的左值，构造可写引用；遇到调用 '(' 或非左值返回 null。
     不做副作用执行——只读 token 构造闭包。 */
  tryRef: function () {
    const t = this.cur();
    if (t.t !== 'id' || ['true','false','null','undefined'].indexOf(t.v) >= 0) return null;
    this.next();
    const G = this.G;
    const firstKey = t.v;
    let ref = wrapVal(
      function () { return G[firstKey]; },
      function (v) { try { G[firstKey] = v; } catch (e) {} }
    );
    let parent = G[firstKey];
    while (true) {
      if (this.cur().v === '.') {
        this.next();
        const k = this.next().v;
        const p = parent;                       // 每级用独立 const 捕获，避免闭包共享变量
        parent = (p != null) ? p[k] : undefined;
        ref = wrapVal(
          function () { return (p != null) ? p[k] : undefined; },
          function (v) { if (p != null) { try { p[k] = v; } catch (e) {} } }
        );
      } else if (this.cur().v === '[') {
        this.next();
        const k = val(this.expr());
        this.expect(']');
        const p = parent;
        parent = (p != null) ? p[k] : undefined;
        ref = wrapVal(
          function () { return (p != null) ? p[k] : undefined; },
          function (v) { if (p != null) { try { p[k] = v; } catch (e) {} } }
        );
      } else break;
    }
    return ref;
  },

  ternary: function () {
    const cond = val(this.logicOr());
    if (this.eat('?')) {
      const a = this.expr();
      this.expect(':');
      const b = this.expr();
      return val(cond ? a : b);
    }
    return cond;
  },

  logicOr: function () {
    let v = val(this.logicAnd());
    while (this.cur().v === '||') { this.next(); const r = val(this.logicAnd()); v = v || r; }
    return v;
  },

  logicAnd: function () {
    let v = val(this.equality());
    while (this.cur().v === '&&') {
      this.next();
      if (!v) { val(this.equality()); continue; }  // 短路：仍解析右值以推进 token，但不影响结果
      v = val(this.equality());
    }
    return v;
  },

  equality: function () {
    let v = val(this.relational());
    while (['===', '!==', '==', '!='].indexOf(this.cur().v) >= 0) {
      const op = this.next().v;
      const r = val(this.relational());
      if (op === '===') v = (v === r);
      else if (op === '!==') v = (v !== r);
      else if (op === '==') v = (v == r);
      else v = (v != r);
    }
    return v;
  },

  relational: function () {
    let v = val(this.additive());
    while (['<', '>', '<=', '>='].indexOf(this.cur().v) >= 0) {
      const op = this.next().v;
      const r = val(this.additive());
      if (op === '<') v = (v < r); else if (op === '>') v = (v > r);
      else if (op === '<=') v = (v <= r); else v = (v >= r);
    }
    return v;
  },

  additive: function () {
    let v = val(this.multiplicative());
    while (this.cur().v === '+' || this.cur().v === '-') {
      const op = this.next().v;
      const r = val(this.multiplicative());
      v = op === '+' ? (v + r) : (v - r);
    }
    return v;
  },

  multiplicative: function () {
    let v = val(this.unary());
    while (['*', '/', '%'].indexOf(this.cur().v) >= 0) {
      const op = this.next().v;
      const r = val(this.unary());
      v = op === '*' ? (v * r) : op === '/' ? (v / r) : (v % r);
    }
    return v;
  },

  unary: function () {
    if (this.cur().v === '!') { this.next(); return !val(this.unary()); }
    if (this.cur().v === '-') { this.next(); return -val(this.unary()); }
    if (this.cur().v === '+') { this.next(); return +val(this.unary()); }
    return this.postfix();
  },

  // postfix := primary ('.' id | '[' expr ']' | args)* —— 维护 this 绑定
  postfix: function () {
    let obj = this.primary();
    let curVal = val(obj);
    let thisArg = undefined;
    while (true) {
      if (this.eat('.')) {
        const k = this.next().v;
        thisArg = (curVal && curVal.__isEventObj) ? curVal.__obj : curVal;
        const p = (curVal && curVal.__isEventObj) ? curVal.__obj : curVal;
        curVal = (p != null) ? p[k] : undefined;
        obj = undefined;
      } else if (this.eat('[')) {
        const k = val(this.expr());
        this.expect(']');
        thisArg = (curVal && curVal.__isEventObj) ? curVal.__obj : curVal;
        const p = (curVal && curVal.__isEventObj) ? curVal.__obj : curVal;
        curVal = (p != null) ? p[k] : undefined;
        obj = undefined;
      } else if (this.cur().v === '(') {
        const args = this.args();
        const fn = curVal;
        curVal = (typeof fn === 'function') ? fn.apply(thisArg, args) : undefined;
        obj = undefined;
      } else break;
    }
    return curVal;
  },

  args: function () {
    this.expect('(');
    const out = [];
    while (this.cur().v !== ')') {
      out.push(val(this.expr()));
      if (this.cur().v === ',') { this.next(); continue; }
      break;
    }
    this.expect(')');
    return out;
  },

  primary: function () {
    const t = this.next();
    if (t.t === 'str' || t.t === 'num') return t.v;
    if (t.v === '(') { const v = this.expr(); this.expect(')'); return v; }
    if (t.t === 'id') {
      const key = t.v;
      if (key === 'true') return true;
      if (key === 'false') return false;
      if (key === 'null') return null;
      if (key === 'undefined') return undefined;
      const G = this.G;
      if (key === 'event' && this.event) {
        const evt = this.event;   // 局部捕获，避免闭包内 this 丢失
        return wrapVal(function () { return { __isEventObj: true, __obj: evt }; }, function () {});
      }
      return wrapVal(function () { return G[key]; }, function (v) { try { G[key] = v; } catch (e) {} });
    }
    return undefined;
  }
};

/* 对外入口：等价于旧 with(G){ code } */
function doEval(code, G, event) {
  try {
    if (typeof code !== 'string' || !code.trim()) return undefined;
    return new Evaluator(tokenize(code), G || globalThis, event).program();
  } catch (e) {
    try { console.warn('[inline] 解释失败:', String(code).slice(0, 60), e && e.message); } catch (_) {}
    return undefined;
  }
}

module.exports = { doEval: doEval, tokenize: tokenize };
