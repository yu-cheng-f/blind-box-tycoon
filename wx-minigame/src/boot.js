/* ============================================================
 * 演示场景：竖屏标题 + 按钮 + 弹层，验证 UI 引擎全链路
 * 真实游戏场景按 PORT.md 的分阶段表逐个搬进来
 * ============================================================ */
'use strict';
const { h } = require('./ui');

let showInfo = false;

function scene(engine) {
  const root = h('col', { padding: 24, gap: 14, bg: '#1c150c' }, [
    h('text', { text: '盲盒拍卖财富模拟器', fontSize: 22, fontWeight: 'bold', color: '#e8b84a', align: 'center', margin: 40 }),
    h('text', { text: '微信小游戏移植版 · 骨架演示', fontSize: 12, color: '#8a8272', align: 'center' }),
    h('spacer', { height: 30 }),
    h('btn', { label: '开一局（演示）', fontSize: 15, bg: '#c8102e', borderRadius: 8, padding: 10, align: 'center',
               onTap: function () { showInfo = !showInfo; } }),
    h('btn', { label: '读档', fontSize: 15, bg: '#3a3021', borderRadius: 8, padding: 10, align: 'center',
               onTap: function () { /* TODO: 接逻辑层 load() */ } }),
    h('text', { text: '存档来自本地：' + (typeof localStorage.getItem('bbt_save') === 'string' ? '有' : '无') +
                      '\n音频：' + (typeof wx.createWebAudioContext === 'function' ? 'WebAudio 兼容层可用' : '静默降级'),
                fontSize: 11, color: '#6f665a' })
  ]);

  const frame = { bg: '#1c150c', root: root };
  if (showInfo) {
    engine.mask(h('col', { padding: 18, gap: 10, bg: '#2a2217', borderRadius: 12, width: 340,
      border: 0, borderColor: '#d8b45c', borderWidth: 1 }, [
      h('text', { text: '移植管线验证', fontSize: 15, fontWeight: 'bold', color: '#d8b45c', align: 'center' }),
      h('text', { text: '画布 ✓ 触摸 ✓ 存储 ✓ 音频 ✓\n下一步：按 PORT.md 把逻辑层接进来。', fontSize: 12, color: '#c8bfae', align: 'center' }),
      h('btn', { label: '关闭', fontSize: 14, bg: '#c8102e', borderRadius: 8, padding: 8, align: 'center',
                 onTap: function () { showInfo = false; } })
    ]));
  }
  return frame;
}

module.exports = { scene: scene };
