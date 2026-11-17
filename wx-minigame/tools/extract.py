#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
从 H5 版（盲盒拍卖财富模拟器_demo.html）抽取小游戏移植所需的原料：
  1. 83 张 base64 内嵌图  -> assets-src/<key>.<ext>（上传 CDN 用）
  2. 主数据脚本块         -> src/game/data.js（IMG 换成 CDN 地址，包体从 4.5MB 掉到 ~0.7MB）
  3. 其余逻辑脚本块       -> src/game/logic_01.js ... logic_06.js
用法： python3 tools/extract.py
"""
import base64, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HTML = os.path.join(ROOT, '..', '盲盒拍卖财富模拟器_demo.html')
CDN = 'https://YOUR_CDN_DOMAIN/bbt/'          # 与 src/adapter.js 的 __CDN 保持一致

def main():
    s = open(HTML, encoding='utf-8').read()

    # ---- 1) 抽图 ----
    n_img = 0
    for m in re.finditer(r'"data:image/([a-z]+);base64,([A-Za-z0-9+/=]+)"', s):
        ext, b64 = m.group(1), m.group(2)
        key_m = None
        # 向前找最近的 IMG key："key":"data:image...
        head = s[max(0, m.start()-60):m.start()]
        km = re.search(r'"([A-Za-z0-9_]+)"\s*:\s*$', head)
        key = km.group(1) if km else 'img%02d' % n_img
        fn = os.path.join(ROOT, 'assets-src', key + '.' + ('jpg' if ext == 'jpeg' else ext))
        with open(fn, 'wb') as f:
            f.write(base64.b64decode(b64))
        n_img += 1
    print('图片抽取：%d 张 -> assets-src/（上传 CDN 后，data.js 里的地址就能用）' % n_img)

    # ---- 2) 抽脚本块 ----
    blocks = [m.group(1) for m in re.finditer(r'<script>(.*?)</script>', s, re.S)]
    blocks = [b for b in blocks if len(b.strip()) > 200]
    out, idx = [], 0
    for b in blocks:
        # base64 -> CDN 地址（保持 IMG 对象结构不变）
        def sub(m):
            head = s[max(0, 0):0]  # placeholder
            return '"%s"' % CDN + 'KEY'
        b2 = re.sub(r'"data:image/[a-z]+;base64,[A-Za-z0-9+/=]+"',
                    lambda m: '"__CDNREF__"', b)
        # 用 key 回填：找 "key":"__CDNREF__" 结构
        b2 = re.sub(r'"([A-Za-z0-9_]+)"\s*:\s*"__CDNREF__"',
                    lambda m: '"%s": "%s%s.%s"' % (m.group(1), CDN, m.group(1), 'png'), b2)
        # 剩下未配对的（art 内嵌对象等）先置空串，避免引用泄漏
        b2 = b2.replace('"__CDNREF__"', '""')
        fn = 'src/game/data.js' if len(b) > 1_000_000 else 'src/game/logic_%02d.js' % idx
        idx += 1
        path = os.path.join(ROOT, fn)
        # 主数据块导出 IMG；逻辑块原样保留（require 时即执行，与 H5 的顺序一致）
        if fn.endswith('data.js'):
            # H5 里这是全局作用域，函数/顶层变量对后续 <script> 可见。
            # 包成模块后作用域封闭 —— 在函数体内追加 dump，把函数与
            # 顶层 const/let/var 通过 eval 收进 __ctx.dump，加载器再挂到全局。
            fn_names = sorted(set(re.findall(r'\bfunction\s+([A-Za-z_$][\w$]*)\s*\(', b2)))
            var_names = sorted(set(re.findall(r'(?:^|\n)\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)', b2)))
            dump = ('\n;(function(){ var d={};'
                    ' var ns=' + repr(fn_names) + ';'
                    ' for(var i=0;i<ns.length;i++){ try{ d[ns[i]]=eval(ns[i]); }catch(e){} }'
                    ' var vs=' + repr(var_names) + ';'
                    ' for(var j=0;j<vs.length;j++){ try{ d[vs[j]]=eval(vs[j]); }catch(e){} }'
                    ' if(typeof __ctx==="object"&&__ctx){ __ctx.dump=d; } })();')
            b2 = 'module.exports = function(){\n' + b2 + dump + '\n};'
        else:
            b2 = '(function(){\n' + b2 + '\n})();'
        with open(path, 'w', encoding='utf-8') as f:
            f.write(b2)
        out.append((fn, len(b2)))
    # ---- 3) 抽静态页面骨架（header/nav/scene 容器/mask，垫片初始化 DOM 用） ----
    i = s.index('<div id="app">')
    j = s.rindex('</body>')
    shell = re.sub(r'<script>.*?</script>', '', s[i:j], flags=re.S)
    with open(os.path.join(ROOT, 'src/game/shell.js'), 'w', encoding='utf-8') as f:
        f.write('/* 自动生成：H5 静态页面骨架，勿手改 —— tools/extract.py */\nmodule.exports = ' + repr(shell) + ';\n')
    print('静态骨架：%d 字节，%d 个 id -> src/game/shell.js' % (len(shell), len(set(re.findall(r'id="([^"]+)"', shell)))))

    print('脚本抽取：')
    for fn, sz in out:
        print('  %-24s %6.1f KB' % (fn, sz / 1024))

if __name__ == '__main__':
    main()
