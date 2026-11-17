module.exports = function(){

/* ================= 数据层：全部数值写死在这里，改这里就能改手感 ================= */
const START_MONEY = 1000;

const PHOTO = {"lock": "https://YOUR_CDN_DOMAIN/bbt/lock.png","stamps": "https://YOUR_CDN_DOMAIN/bbt/stamps.png","coin": "https://YOUR_CDN_DOMAIN/bbt/coin.png","fan": "https://YOUR_CDN_DOMAIN/bbt/fan.png","vase": "https://YOUR_CDN_DOMAIN/bbt/vase.png","scroll": "https://YOUR_CDN_DOMAIN/bbt/scroll.png","scroll2": "https://YOUR_CDN_DOMAIN/bbt/scroll2.png","scroll3": "https://YOUR_CDN_DOMAIN/bbt/scroll3.png","jade": "https://YOUR_CDN_DOMAIN/bbt/jade.png","jewelry": "https://YOUR_CDN_DOMAIN/bbt/jewelry.png","bronze": "https://YOUR_CDN_DOMAIN/bbt/bronze.png","watch": "https://YOUR_CDN_DOMAIN/bbt/watch.png","plate": "https://YOUR_CDN_DOMAIN/bbt/plate.png","wood": "https://YOUR_CDN_DOMAIN/bbt/wood.png","misc": "https://YOUR_CDN_DOMAIN/bbt/misc.png","tinbox": "https://YOUR_CDN_DOMAIN/bbt/tinbox.png","plush": "https://YOUR_CDN_DOMAIN/bbt/plush.png","glass": "https://YOUR_CDN_DOMAIN/bbt/glass.png","frame": "https://YOUR_CDN_DOMAIN/bbt/frame.png","button": "https://YOUR_CDN_DOMAIN/bbt/button.png","vinyl": "https://YOUR_CDN_DOMAIN/bbt/vinyl.png","weapon": "https://YOUR_CDN_DOMAIN/bbt/weapon.png","oldkey": "https://YOUR_CDN_DOMAIN/bbt/oldkey.png","books": "https://YOUR_CDN_DOMAIN/bbt/books.png","postcard": "https://YOUR_CDN_DOMAIN/bbt/postcard.png","oldtools": "https://YOUR_CDN_DOMAIN/bbt/oldtools.png","powerbank": "https://YOUR_CDN_DOMAIN/bbt/powerbank.png","phonecase": "https://YOUR_CDN_DOMAIN/bbt/phonecase.png","raincoat": "https://YOUR_CDN_DOMAIN/bbt/raincoat.png","sunglasses": "https://YOUR_CDN_DOMAIN/bbt/sunglasses.png","expiredfood": "https://YOUR_CDN_DOMAIN/bbt/expiredfood.png","cup": "https://YOUR_CDN_DOMAIN/bbt/cup.png","mouse": "https://YOUR_CDN_DOMAIN/bbt/mouse.png","sneaker": "https://YOUR_CDN_DOMAIN/bbt/sneaker.png","earbuds": "https://YOUR_CDN_DOMAIN/bbt/earbuds.png","brokencup": "https://YOUR_CDN_DOMAIN/bbt/brokencup.png","perfume": "https://YOUR_CDN_DOMAIN/bbt/perfume.png","brick": "https://YOUR_CDN_DOMAIN/bbt/brick.png","nailkit": "https://YOUR_CDN_DOMAIN/bbt/nailkit.png","goods": "https://YOUR_CDN_DOMAIN/bbt/goods.png","umbrella": "https://YOUR_CDN_DOMAIN/bbt/umbrella.png","keyboard": "https://YOUR_CDN_DOMAIN/bbt/keyboard.png","cable": "https://YOUR_CDN_DOMAIN/bbt/cable.png","shampoo": "https://YOUR_CDN_DOMAIN/bbt/shampoo.png"};

/* ---- 物品图标库：普通/惊喜/坑件为手绘 SVG，稀有/极品为实物照片 ---- */
const ART = {
  goods:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="34" ry="5" fill="#000" opacity=".25"/><rect x="20" y="46" width="60" height="32" rx="3" fill="#a67c52" stroke="#2e2519" stroke-width="2"/><rect x="14" y="38" width="72" height="10" rx="3" fill="#8a6543" stroke="#2e2519" stroke-width="2"/><rect x="34" y="24" width="10" height="16" rx="2" fill="#4f9a6a" stroke="#2e2519" stroke-width="1.5"/><rect x="52" y="20" width="12" height="20" rx="4" fill="#d8a441" stroke="#2e2519" stroke-width="1.5"/></svg>',
  books:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="32" ry="5" fill="#000" opacity=".25"/><rect x="22" y="62" width="56" height="12" rx="2" fill="#8a4a3a" stroke="#2e2519" stroke-width="2"/><rect x="26" y="50" width="48" height="12" rx="2" fill="#4a6a8a" stroke="#2e2519" stroke-width="2"/><rect x="30" y="38" width="40" height="12" rx="2" fill="#4f9a6a" stroke="#2e2519" stroke-width="2"/><path d="M36 62 v10 M42 50 v10 M58 38 v10" stroke="#2e2519" stroke-width="1.2" opacity=".6"/></svg>',
  cup:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="26" ry="5" fill="#000" opacity=".25"/><rect x="36" y="32" width="28" height="46" rx="9" fill="#b03a2e" stroke="#2e2519" stroke-width="2"/><rect x="32" y="26" width="36" height="9" rx="4" fill="#8a2b22" stroke="#2e2519" stroke-width="2"/><rect x="42" y="54" width="16" height="12" rx="2" fill="#e8e2d8" opacity=".75"/></svg>',
  cable:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="30" ry="5" fill="#000" opacity=".25"/><path d="M32 44 C32 74 68 74 68 44 C68 28 40 28 40 50" fill="none" stroke="#4a3a2a" stroke-width="5" stroke-linecap="round"/><rect x="26" y="36" width="12" height="18" rx="3" fill="#d8a441" stroke="#2e2519" stroke-width="2"/><rect x="62" y="36" width="12" height="18" rx="3" fill="#d8a441" stroke="#2e2519" stroke-width="2"/></svg>',
  phonecase:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="22" ry="4" fill="#000" opacity=".25"/><rect x="36" y="20" width="28" height="58" rx="7" fill="#2f3d4d" stroke="#2e2519" stroke-width="2"/><circle cx="50" cy="31" r="4" fill="#12100e" stroke="#2e2519" stroke-width="1.5"/><rect x="41" y="42" width="18" height="26" rx="3" fill="#d8a441" opacity=".85"/></svg>',
  earrings:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="26" ry="4" fill="#000" opacity=".25"/><circle cx="38" cy="32" r="7" fill="none" stroke="#f0c877" stroke-width="3"/><path d="M38 39 L38 52" stroke="#f0c877" stroke-width="2"/><ellipse cx="38" cy="62" rx="8" ry="11" fill="#f0c877" stroke="#8a6520" stroke-width="1.5"/><circle cx="62" cy="32" r="7" fill="none" stroke="#f0c877" stroke-width="3"/><path d="M62 39 L62 52" stroke="#f0c877" stroke-width="2"/><ellipse cx="62" cy="62" rx="8" ry="11" fill="#f0c877" stroke="#8a6520" stroke-width="1.5"/></svg>',
  perfume:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="26" ry="5" fill="#000" opacity=".25"/><rect x="38" y="44" width="24" height="32" rx="5" fill="#d8a441" stroke="#2e2519" stroke-width="2"/><rect x="44" y="30" width="12" height="14" rx="2" fill="#8a6543" stroke="#2e2519" stroke-width="2"/><path d="M56 34 L66 28" stroke="#2e2519" stroke-width="2"/><rect x="43" y="52" width="14" height="12" rx="2" fill="#f0e8d8" opacity=".85"/></svg>',
  bracelet:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="30" ry="5" fill="#000" opacity=".25"/><circle cx="50" cy="46" r="22" fill="none" stroke="#c8d0d4" stroke-width="4" stroke-dasharray="6 4"/><circle cx="50" cy="72" r="6" fill="#e8e2d8" stroke="#2e2519" stroke-width="1.5"/><path d="M50 66 L50 62" stroke="#c8d0d4" stroke-width="2"/></svg>',
  sneaker:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="34" ry="5" fill="#000" opacity=".25"/><path d="M20 62 Q20 50 34 48 L48 42 Q54 40 58 46 L76 54 Q82 56 82 62 L82 66 L20 66 Z" fill="#c8503c" stroke="#2e2519" stroke-width="2"/><rect x="18" y="64" width="66" height="9" rx="4" fill="#e8e2d8" stroke="#2e2519" stroke-width="2"/><path d="M34 52 Q44 56 56 58" stroke="#2e2519" stroke-width="2" fill="none"/></svg>',
  emptybox:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="30" ry="5" fill="#000" opacity=".25"/><rect x="26" y="44" width="48" height="32" rx="3" fill="#8a6543" stroke="#2e2519" stroke-width="2"/><path d="M26 44 L14 30 M74 44 L86 30" stroke="#8a6543" stroke-width="4" stroke-linecap="round"/><rect x="30" y="44" width="40" height="8" fill="#12100e"/></svg>',
  powerbank:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="24" ry="4" fill="#000" opacity=".25"/><rect x="30" y="22" width="40" height="56" rx="9" fill="#3a4a5a" stroke="#2e2519" stroke-width="2"/><path d="M38 30 L48 44 L42 54 L52 68" stroke="#12100e" stroke-width="2.5" fill="none"/><rect x="58" y="56" width="8" height="10" rx="2" fill="#d8a441" stroke="#2e2519" stroke-width="1.5"/></svg>',
  mouse:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="22" ry="4" fill="#000" opacity=".25"/><ellipse cx="50" cy="54" rx="19" ry="26" fill="#5a6a7a" stroke="#2e2519" stroke-width="2"/><path d="M50 28 L50 52" stroke="#2e2519" stroke-width="2"/><path d="M42 60 L50 66 L46 74" stroke="#12100e" stroke-width="2" fill="none"/></svg>',
  brick:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="30" ry="5" fill="#000" opacity=".25"/><rect x="22" y="48" width="56" height="26" rx="2" fill="#a35a3a" stroke="#2e2519" stroke-width="2"/><path d="M22 48 L78 48 M36 48 L36 74 M60 48 L60 74" stroke="#2e2519" stroke-width="1.2" opacity=".5"/><rect x="22" y="48" width="56" height="7" fill="#c97a56" opacity=".6"/></svg>',
  toolbox:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="32" ry="5" fill="#000" opacity=".25"/><rect x="22" y="44" width="56" height="30" rx="3" fill="#a35a3a" stroke="#2e2519" stroke-width="2"/><path d="M40 44 Q40 32 50 32 Q60 32 60 44" fill="none" stroke="#2e2519" stroke-width="3"/><rect x="46" y="54" width="8" height="8" rx="2" fill="#d8a441" stroke="#2e2519" stroke-width="1.5"/><rect x="26" y="34" width="7" height="14" rx="2" fill="#c8d0d4" stroke="#2e2519" stroke-width="1.5" transform="rotate(-18 29 41)"/></svg>',
  lamp:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="28" ry="5" fill="#000" opacity=".25"/><path d="M36 34 L54 52" stroke="#2e2519" stroke-width="3"/><path d="M26 40 L40 20 L56 32 L42 50 Z" fill="#4a6a4a" stroke="#2e2519" stroke-width="2"/><circle cx="52" cy="54" r="6" fill="#f0c877"/><rect x="42" y="70" width="26" height="7" rx="3" fill="#3a322a" stroke="#2e2519" stroke-width="2"/></svg>',
  camera:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="30" ry="5" fill="#000" opacity=".25"/><rect x="22" y="38" width="56" height="36" rx="6" fill="#3a3a42" stroke="#2e2519" stroke-width="2"/><rect x="38" y="30" width="20" height="8" rx="2" fill="#3a3a42" stroke="#2e2519" stroke-width="2"/><circle cx="48" cy="56" r="13" fill="#12100e" stroke="#2e2519" stroke-width="2"/><circle cx="48" cy="56" r="6" fill="#2e4a6a"/><rect x="66" y="44" width="7" height="7" rx="1.5" fill="#f0c877"/></svg>',
  chair:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="30" ry="5" fill="#000" opacity=".25"/><rect x="34" y="22" width="9" height="36" rx="2" fill="#8a6543" stroke="#2e2519" stroke-width="2"/><rect x="30" y="56" width="40" height="7" rx="2" fill="#a67c52" stroke="#2e2519" stroke-width="2"/><path d="M34 63 L28 82" stroke="#8a6543" stroke-width="5" stroke-linecap="round"/><path d="M66 63 L72 82" stroke="#8a6543" stroke-width="5" stroke-linecap="round"/><path d="M48 63 L58 74 L54 80" stroke="#6b6152" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
  tv:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="34" ry="5" fill="#000" opacity=".25"/><rect x="16" y="28" width="68" height="42" rx="5" fill="#1a1d22" stroke="#2e2519" stroke-width="2"/><rect x="23" y="35" width="54" height="28" fill="#26313d"/><path d="M40 35 L48 47 L42 55 L50 63" stroke="#0a0c0e" stroke-width="2.5" fill="none"/><path d="M48 47 L58 50" stroke="#0a0c0e" stroke-width="2"/><rect x="42" y="70" width="16" height="7" fill="#2e2519"/></svg>',
  jade:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="30" ry="5" fill="#000" opacity=".25"/><ellipse cx="40" cy="52" rx="16" ry="20" fill="none" stroke="#9fd8c8" stroke-width="6"/><ellipse cx="62" cy="50" rx="14" ry="18" fill="none" stroke="#d4f0e4" stroke-width="6" opacity=".9"/><path d="M28 26 L32 30 M70 24 L74 28" stroke="#f0f8f4" stroke-width="2" stroke-linecap="round"/></svg>',
  fakebronze:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="28" ry="5" fill="#000" opacity=".25"/><path d="M42 30 C40 44 44 48 40 62 C38 70 62 70 60 62 C56 48 60 44 58 30 Z" fill="#7a8a5a" stroke="#2e2519" stroke-width="2"/><ellipse cx="50" cy="30" rx="10" ry="3.5" fill="#8a9a6a" stroke="#2e2519" stroke-width="1.5"/><rect x="34" y="70" width="32" height="8" rx="2" fill="#5a4a2e" stroke="#2e2519" stroke-width="2"/></svg>',
  dusty:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="30" ry="5" fill="#000" opacity=".25"/><g transform="rotate(-4 50 60)"><rect x="26" y="46" width="48" height="30" rx="3" fill="#7d7466" stroke="#2e2519" stroke-width="2"/><path d="M26 46 L18 34 M74 46 L82 34" stroke="#7d7466" stroke-width="4" stroke-linecap="round"/></g><path d="M20 24 Q34 32 46 22" stroke="#6b6152" stroke-width="1.5" fill="none" opacity=".7"/><circle cx="58" cy="30" r="1.6" fill="#6b6152"/><circle cx="66" cy="26" r="1.6" fill="#6b6152"/><circle cx="62" cy="36" r="1.6" fill="#6b6152"/></svg>'  ,
  umbrella:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="86" rx="26" ry="4" fill="#000" opacity=".25"/><path d="M16 50 Q50 16 84 50 Z" fill="#8a4a3a" stroke="#2e2519" stroke-width="2"/><path d="M16 50 Q33 42 50 50 Q67 42 84 50" stroke="#2e2519" stroke-width="1.5" fill="none" opacity=".6"/><path d="M50 50 L50 76 Q50 84 42 82" stroke="#2e2519" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  plush:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="86" rx="26" ry="4" fill="#000" opacity=".25"/><circle cx="30" cy="30" r="9" fill="#c9a06a" stroke="#2e2519" stroke-width="2"/><circle cx="70" cy="30" r="9" fill="#c9a06a" stroke="#2e2519" stroke-width="2"/><circle cx="50" cy="52" r="24" fill="#d9b382" stroke="#2e2519" stroke-width="2"/><circle cx="42" cy="46" r="3" fill="#2e2519"/><circle cx="58" cy="46" r="3" fill="#2e2519"/><ellipse cx="50" cy="58" rx="7" ry="5" fill="#f0e0c8" stroke="#2e2519" stroke-width="1.5"/></svg>',
  glasscup:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="86" rx="24" ry="4" fill="#000" opacity=".25"/><path d="M32 24 L36 72 Q50 78 64 72 L68 24 Z" fill="#cfe3e8" opacity=".85" stroke="#5b7a85" stroke-width="2"/><path d="M35 48 L64 48 L63 70 Q50 75 37 70 Z" fill="#7ea8c8" opacity=".7"/><path d="M40 30 L42 40" stroke="#fff" stroke-width="2" opacity=".6"/></svg>',
  shampoo:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="86" rx="22" ry="4" fill="#000" opacity=".25"/><rect x="36" y="34" width="28" height="46" rx="5" fill="#4f7a9a" stroke="#2e2519" stroke-width="2"/><rect x="44" y="24" width="12" height="12" rx="2" fill="#2e2519"/><path d="M46 20 L46 24 M54 20 L54 24" stroke="#2e2519" stroke-width="2"/><rect x="42" y="46" width="16" height="18" rx="2" fill="#e8e2d8" opacity=".8"/></svg>',
  nailkit:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="86" rx="26" ry="4" fill="#000" opacity=".25"/><rect x="26" y="44" width="48" height="28" rx="6" fill="#6a5a7a" stroke="#2e2519" stroke-width="2"/><path d="M40 44 Q40 32 50 32 Q60 32 60 44" fill="none" stroke="#2e2519" stroke-width="3"/><path d="M34 58 L44 58 M50 58 L60 58" stroke="#e8e2d8" stroke-width="2.5" stroke-linecap="round"/></svg>',
  earbuds:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="86" rx="24" ry="4" fill="#000" opacity=".25"/><rect x="30" y="52" width="40" height="24" rx="8" fill="#e8e2d8" stroke="#2e2519" stroke-width="2"/><circle cx="40" cy="34" r="8" fill="#f4efe6" stroke="#2e2519" stroke-width="2"/><path d="M40 42 L40 52" stroke="#2e2519" stroke-width="2"/><circle cx="60" cy="30" r="7" fill="#f4efe6" stroke="#2e2519" stroke-width="2"/><path d="M60 37 L60 46" stroke="#2e2519" stroke-width="2"/><circle cx="50" cy="64" r="3" fill="#4f9a6a"/></svg>',
  keyboard:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="86" rx="32" ry="4" fill="#000" opacity=".25"/><rect x="18" y="40" width="64" height="34" rx="5" fill="#3a3a42" stroke="#2e2519" stroke-width="2"/><g fill="#8a8578"><rect x="24" y="46" width="7" height="6" rx="1"/><rect x="34" y="46" width="7" height="6" rx="1"/><rect x="44" y="46" width="7" height="6" rx="1"/><rect x="54" y="46" width="7" height="6" rx="1"/><rect x="64" y="46" width="12" height="6" rx="1"/><rect x="24" y="56" width="12" height="6" rx="1"/><rect x="40" y="56" width="7" height="6" rx="1"/><rect x="51" y="56" width="7" height="6" rx="1"/><rect x="62" y="56" width="14" height="6" rx="1"/><rect x="30" y="66" width="40" height="4" rx="1"/></g></svg>',
  sunglasses:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="86" rx="28" ry="4" fill="#000" opacity=".25"/><path d="M14 44 L86 44" stroke="#2e2519" stroke-width="4"/><rect x="18" y="44" width="26" height="18" rx="6" fill="#3a3a42" stroke="#2e2519" stroke-width="2"/><rect x="56" y="44" width="26" height="18" rx="6" fill="#3a3a42" stroke="#2e2519" stroke-width="2"/><path d="M26 50 L34 50" stroke="#8aa8c0" stroke-width="2" opacity=".8"/><path d="M64 50 L72 50" stroke="#8aa8c0" stroke-width="2" opacity=".8"/></svg>',
  expiredfood:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="86" rx="24" ry="4" fill="#000" opacity=".25"/><rect x="34" y="34" width="32" height="46" rx="4" fill="#a8a090" stroke="#2e2519" stroke-width="2"/><ellipse cx="50" cy="34" rx="16" ry="5" fill="#c8c0b0" stroke="#2e2519" stroke-width="2"/><circle cx="42" cy="52" r="4" fill="#6a7a4a" opacity=".8"/><circle cx="56" cy="62" r="5" fill="#6a7a4a" opacity=".7"/><circle cx="48" cy="70" r="3" fill="#6a7a4a" opacity=".7"/></svg>',
  raincoat:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="86" rx="28" ry="4" fill="#000" opacity=".25"/><path d="M38 26 Q50 18 62 26 L74 44 L66 50 L66 76 L34 76 L34 50 L26 44 Z" fill="#c8b04a" stroke="#2e2519" stroke-width="2"/><circle cx="50" cy="44" r="4" fill="#2e2519" opacity=".55"/><circle cx="56" cy="56" r="3" fill="#2e2519" opacity=".45"/></svg>',
  brokencup:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="86" rx="24" ry="4" fill="#000" opacity=".25"/><path d="M34 32 L38 74 Q50 78 62 74 L66 32 Z" fill="#d8d2c4" opacity=".9" stroke="#5b5a52" stroke-width="2"/><path d="M46 32 L50 48 L44 56 L50 72" stroke="#12100e" stroke-width="2" fill="none"/><path d="M34 32 L66 32" stroke="#5b5a52" stroke-width="2"/></svg>',
  bike:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="86" rx="34" ry="4" fill="#000" opacity=".25"/><circle cx="28" cy="64" r="14" fill="none" stroke="#3a322a" stroke-width="3"/><circle cx="72" cy="64" r="14" fill="none" stroke="#3a322a" stroke-width="3"/><path d="M28 64 L44 40 L60 64 L28 64 M44 40 L66 40 L72 64" stroke="#8a6543" stroke-width="3" fill="none"/><path d="M40 32 L52 32" stroke="#2e2519" stroke-width="3"/></svg>',
  mirror:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="88" rx="24" ry="4" fill="#000" opacity=".25"/><ellipse cx="50" cy="44" rx="22" ry="28" fill="#b8c8d0" opacity=".85" stroke="#8a6543" stroke-width="4"/><path d="M40 30 Q46 42 42 58" stroke="#fff" stroke-width="2" opacity=".55"/><path d="M40 72 L32 84 M60 72 L68 84" stroke="#8a6543" stroke-width="4"/></svg>',
  cabinet:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="86" rx="28" ry="4" fill="#000" opacity=".25"/><rect x="28" y="24" width="44" height="58" rx="3" fill="#7a6a52" stroke="#2e2519" stroke-width="2"/><path d="M50 24 L50 82" stroke="#2e2519" stroke-width="2"/><circle cx="44" cy="54" r="2.5" fill="#d8a441"/><circle cx="56" cy="54" r="2.5" fill="#d8a441"/><path d="M30 34 L40 46 L34 52" stroke="#3a322a" stroke-width="1.5" fill="none" opacity=".8"/><path d="M60 62 L70 74" stroke="#3a322a" stroke-width="1.5" opacity=".7"/></svg>',
  rustpot:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="86" rx="28" ry="4" fill="#000" opacity=".25"/><path d="M26 44 Q50 66 74 44" fill="#8a5a3a" stroke="#2e2519" stroke-width="2"/><ellipse cx="50" cy="44" rx="24" ry="7" fill="#a87050" stroke="#2e2519" stroke-width="2"/><path d="M26 44 L30 66 Q50 78 70 66 L74 44" fill="#7a4a30" stroke="#2e2519" stroke-width="2"/><circle cx="40" cy="56" r="3" fill="#5a3a26" opacity=".8"/><circle cx="58" cy="62" r="4" fill="#5a3a26" opacity=".7"/></svg>',
  fakebag:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="86" rx="26" ry="4" fill="#000" opacity=".25"/><path d="M30 44 L70 44 L74 78 L26 78 Z" fill="#8a3a4a" stroke="#2e2519" stroke-width="2"/><path d="M40 44 Q40 28 50 28 Q60 28 60 44" fill="none" stroke="#2e2519" stroke-width="3"/><rect x="44" y="56" width="12" height="9" rx="2" fill="#d8a441" opacity=".85"/><path d="M30 50 L70 50" stroke="#2e2519" stroke-width="1.5" opacity=".4"/></svg>'

};
function giftArt(kind){ /* kind 按档次：0 坑件 · 1 普通 · 2 惊喜 · 3 稀有 */
  const TIER_ORD = { '坑件':0, '普通':1, '惊喜':2, '稀有':3 };
  const conf = [
    {m:'#6e675c', l:'#57514a', r:'#8f887c'},
    {m:'#a67c52', l:'#8a6543', r:'#e8d8b0'},
    {m:'#7a5ab8', l:'#5e4494', r:'#d0b8f0'},
    {m:'#c8963a', l:'#d8a441', r:'#f6e9c4', gold:1}
  ][typeof kind === 'number' ? kind : TIER_ORD[kind]];
  const spark = conf.gold ?
    '<path d="M16 20 l2 4.2 4.2 2 -4.2 2 -2 4.2 -2 -4.2 -4.2 -2 4.2 -2 Z" fill="#fdf2cc"/>'+
    '<path d="M84 16 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6 Z" fill="#fdf2cc"/>'+
    '<path d="M78 72 l1.4 3 3 1.4 -3 1.4 -1.4 3 -1.4 -3 -3 -1.4 3 -1.4 Z" fill="#fdf2cc" opacity=".9"/>'+
    '<circle cx="24" cy="72" r="1.8" fill="#fdf2cc" opacity=".85"/>' : '';
  return '<svg viewBox="0 0 100 100" class="illo sm'+(conf.gold?' glow-gold':'')+'">'+
    '<ellipse cx="50" cy="87" rx="30" ry="4" fill="#000" opacity=".25"/>'+
    '<rect x="22" y="44" width="56" height="36" rx="4" fill="'+conf.m+'" stroke="#2e2519" stroke-width="2"/>'+
    '<rect x="16" y="30" width="68" height="15" rx="4" fill="'+conf.l+'" stroke="#2e2519" stroke-width="2"/>'+
    '<rect x="44" y="30" width="12" height="50" fill="'+conf.r+'"/>'+
    '<rect x="22" y="58" width="56" height="6" fill="'+conf.r+'" opacity=".85"/>'+
    '<path d="M50 28 C42 15 29 17 31 25 C33 31 44 30 50 30 Z" fill="'+conf.r+'" stroke="#2e2519" stroke-width="1.5"/>'+
    '<path d="M50 28 C58 15 71 17 69 25 C67 31 56 30 50 30 Z" fill="'+conf.r+'" stroke="#2e2519" stroke-width="1.5"/>'+
    '<circle cx="50" cy="29" r="4.5" fill="'+conf.l+'" stroke="#2e2519" stroke-width="1.5"/>'+
    spark + '</svg>';
}
function itemArt(item, sm){
  const c = sm ? ' sm' : '';
  if(item.photo && PHOTO[item.photo]){
    return '<img class="photo glow-gold'+c+'" src="'+PHOTO[item.photo]+'">';
  }
  return (ART[item.a] || ART.goods).replace('<svg ', '<svg class="illo'+c+'" ');
}
/* ================= V3.2：包裹池 · 侦查技能 · 藏品生成 ================= */

/* ---- 8 档品级 ----
   V4.18 对齐 PRD 第 18 章：白—红为常规开箱/拍卖产出；
   金色 = 随机事件 + 高难度成就奖励；彩色 = 终极成就产出（开箱和拍卖不再直接掉）。 */
const GRADES = [
  { n:'白色', c:'#cfc7b9', v:[40,90]   },
  { n:'绿色', c:'#7fbf95', v:[90,220]  },
  { n:'蓝色', c:'#8fb8d8', v:[220,520] },
  { n:'紫色', c:'#c89bd8', v:[520,1200]},
  { n:'黑色', c:'#b8b2a6', v:[1200,2800]},
  { n:'红色', c:'#c9705a', v:[2800,7000]},
  { n:'金色', c:'#f0c877', v:[7000,18000]},
  { n:'彩色传说', c:'#9fe8d8', v:[18000,45000]}
];
const GRADE_P = [0.26,0.28,0.18,0.14,0.08,0.06];   /* 只到红色；金彩份额并入红 */
function rollGrade(){
  let r = Math.random(), acc = 0;
  for(let i=0;i<GRADE_P.length;i++){ acc += GRADE_P[i]; if(r <= acc) return i; }
  return 0;
}

/* ---- 15 大类藏品：shape/metal/smell/sound 供侦查技能生成线索 ---- */
const ITEM_CATS = [
  { cat:'古钱币',   shape:'圆片',     metal:1, smell:'土锈和铜腥味', sound:'实心硬物碰撞声', items:['银元','铜钱串'],       a:'medal', photo:'coin' },
  { cat:'玉器',     shape:'温润小件', metal:0, smell:'清凉石粉味',   sound:'清脆瓷实声',     items:['玉佩','玉镯'],         a:'jade', photo:'jade' },
  { cat:'瓷器',     shape:'瓶罐',     metal:0, smell:'釉料和陈土味', sound:'空心陶罐声',     items:['瓷盘','小瓷罐'],       a:'cup', photo:'vase' },
  { cat:'首饰',     shape:'小巧件',   metal:1, smell:'抛光油味',     sound:'细碎金属声',     items:['宝石戒指','耳坠'],     a:'earrings', photo:'jewelry' },
  { cat:'铜器',     shape:'摆件',     metal:1, smell:'铜锈味',       sound:'沉闷金属声',     items:['铜香炉','铜镜'],       a:'fakebronze', photo:'bronze' },
  { cat:'书画',     shape:'纸本卷轴', metal:0, smell:'旧纸和油墨味', sound:'轻微纸张摩擦声', items:['字画卷轴'],            a:'fan', paint:1, photo:'scroll' },
  { cat:'老玩具',   shape:'轻质摆件', metal:0, smell:'塑胶和积灰味', sound:'空壳轻响',       items:['铁皮玩具','布偶'],     a:'plush', photo:'plush' },
  { cat:'老相机',   shape:'方块硬物', metal:1, smell:'机油和皮革味', sound:'实心硬物声',     items:['胶片相机'],            a:'camera', photo:'misc' },
  { cat:'徽章',     shape:'圆片',     metal:1, smell:'烤漆味',       sound:'金属轻碰声',     items:['纪念章'],              a:'medal', photo:'coin' },
  { cat:'钟表',     shape:'圆盒',     metal:1, smell:'机油味',       sound:'齿轮咔哒声',     items:['老座钟','黄铜怀表'],   a:'lock', photo:'watch' },
  { cat:'武器藏品', shape:'长条',     metal:1, smell:'防锈油味',     sound:'金属长物声',     items:['刀剑模型'],            a:'toolbox', photo:'weapon' },
  { cat:'手工摆件', shape:'不规则摆件', metal:0, smell:'木屑味',     sound:'实心木料声',     items:['木雕摆件','根雕'],     a:'chair', photo:'wood' },
  { cat:'邮票',     shape:'薄纸本',   metal:0, smell:'浆糊和旧纸味', sound:'轻微纸张摩擦声', items:['集邮册'],              a:'stamps', photo:'stamps' },
  { cat:'纪念币',   shape:'圆片',     metal:1, smell:'金属抛光味',   sound:'实心硬物声',     items:['纪念币套装'],          a:'coin', photo:'coin' },
  { cat:'老唱片',   shape:'圆盘',     metal:0, smell:'胶木味',       sound:'脆薄圆盘声',     items:['黑胶唱片'],            a:'tv', photo:'vinyl' },
  /* ===== V4.48 军品重货 =====
     只在前四站之后的地图出现，且拆成部件：单个部件能卖能捐，凑齐一套可以组装成整机。
     部件不带时代后缀（"战机仪表盘 · 民国"念着别扭），估值仍按时代系数走。 */
  { cat:'军机',     shape:'航空残件', metal:1, smell:'航空煤油和旧漆味', sound:'空腔金属回响', items:['战机机身蒙皮','战机机翼残段','战机仪表盘','战机弹射座椅'], a:'toolbox', photo:'weapon', late:1, noEra:1 },
  { cat:'装甲',     shape:'铸钢件',   metal:1, smell:'防锈油和柴油味',   sound:'沉闷铸钢声',   items:['坦克炮塔铸件','坦克履带节','坦克观瞄镜','坦克车体铭牌'], a:'toolbox', photo:'weapon', late:1, noEra:1 },
  { cat:'火炮',     shape:'重铸铜件', metal:1, smell:'铜锈和硝烟味',     sound:'厚重铜鸣',     items:['火炮炮管铜箍','火炮瞄准具','火炮炮架齿轮','火炮炮闩'], a:'toolbox', photo:'weapon', late:1, noEra:1 }
];
const MIL_CATS = ITEM_CATS.filter(function(c){ return c.late; });
/* 常规池：军品不混进来——否则前期开箱也会摸到坦克铸件 */
const BASE_CATS = ITEM_CATS.filter(function(c){ return !c.late; });
/* 后期地图：前四站（家/片区/园区/航站）不出军品，海关之后才开始摸到 */
const LATE_MAPS = ['customs','old','rich','sea','anti'];
function isLateMap(k){ return LATE_MAPS.indexOf(k) >= 0; }
/* ===== V4.48 军品组装 =====
   部件单独能卖能捐，凑齐一套可以拼成整机：整机估值 = 部件估值之和 × mul。
   这是一条给后期开箱的"长线目标"——开到重复的部件不再是废纸，是另一套的进度。 */
const PART_SETS = [
  { k:'jet',    n:'退役战机', out:'退役战机（整机）', mul:3.4,
    parts:['战机机身蒙皮','战机机翼残段','战机仪表盘','战机弹射座椅'],
    story:'机身上的编号被人用角磨机磨掉了，只剩蒙皮铆钉的排布还认得出型号。' },
  { k:'tank',   n:'主战坦克', out:'主战坦克（整机）', mul:3.2,
    parts:['坦克炮塔铸件','坦克履带节','坦克观瞄镜','坦克车体铭牌'],
    story:'铭牌上还留着出厂批次，铸件厚重得两个人抬不动——这是它最值钱的地方。' },
  { k:'cannon', n:'岸防火炮', out:'岸防火炮（整机）', mul:3.0,
    parts:['火炮炮管铜箍','火炮瞄准具','火炮炮架齿轮','火炮炮闩'],
    story:'铜箍上的锈是海风咬出来的，瞄准具的玻璃还在，齿轮咬合时仍能转动。' }
];
function partSetOf(name){
  for(let i = 0; i < PART_SETS.length; i++){
    if(PART_SETS[i].parts.indexOf(name) >= 0) return PART_SETS[i];
  }
  return null;
}
function isPartName(name){ return !!partSetOf(name); }

/* ---- 年代版本：同外观价值差距巨大，开箱瞬间判定，图鉴分开收录 ---- */
const ERAS = [
  { n:'现代仿', mult:0.12, p:0.26 },
  { n:'近代',   mult:0.7,  p:0.28 },
  { n:'民国',   mult:1.1,  p:0.20 },
  { n:'清代',   mult:2.0,  p:0.17 },
  { n:'明以前', mult:3.2,  p:0.09 }
];

/* ---- 画类双维度：作者层级 × 真伪状态 ---- */
const PAINTERS = {
  unk:['佚名','民间画师','地区画师'],
  mod:['陈墨丘','林晚舟','周白石','王青崖','赵松山'],
  his:['沈听澜','顾言蹊','陆长风','李墨香','江秋白'],
  leg:['傅玄舟','苍砚山','白行雁','仇墨痴','苏清侯']
};
const PAINT_TITLES = ['空山听雨','江舟夜雪图','松风高士图','寒江独钓','春山云海','旧巷斜阳','荷塘清夏','雪岭行旅图'];
function genPaint(){
  const r = Math.random(), t = '《' + pick(PAINT_TITLES) + '》';
  if(r < 0.30) return { name:'不知名习作 '+t, painter:pick(PAINTERS.unk), status:'真迹', g:[0,1], v:[30,110] };
  if(r < 0.45) return { name:'普通装饰画 '+t, painter:'无明确作者', status:'印刷复刻', g:[0,0], v:[20,70] };
  if(r < 0.58) return { name:'印刷复刻名画 '+t, painter:pick(PAINTERS.leg), status:'印刷复刻', g:[1,2], v:[150,420] };
  if(r < 0.70) return { name:'名家临摹作 '+t, painter:pick(PAINTERS.his), status:'弟子临摹', g:[3,4], v:[800,2100] };
  if(r < 0.80) return { name:'佚名老画 '+t, painter:'佚名', status:'真迹', g:[1,2], v:[280,760] };
  if(r < 0.90) return { name:'近代画家作品 '+t, painter:pick(PAINTERS.mod), status:'真迹', g:[2,3], v:[560,1500] };
  if(r < 0.96) return { name:'名家真迹 '+t, painter:pick(PAINTERS.his), status:'真迹', g:[4,5], v:[2800,7500] };
  if(r < 0.98) return { name:'早期大师作品 '+t, painter:pick(PAINTERS.leg), status:'本人早期作品', g:[5,6], v:[6000,16000] };
  return { name:'大师真迹 '+t, painter:pick(PAINTERS.leg), status:'真迹', g:[6,6], v:[15000,40000], mega:1 };
}

/* ---- 普通杂物（ 清单） ---- */
const JUNKS = [
  { n:'旧书本', a:'books', photo:'books' }, { n:'玻璃摆件', a:'glasscup', photo:'glass' }, { n:'老式工具', a:'toolbox', photo:'oldtools' },
  { n:'一把纽扣', a:'bracelet', photo:'button' }, { n:'旧明信片', a:'stamps', photo:'postcard' }, { n:'老钥匙', a:'powerbank', photo:'oldkey' },
  { n:'铁皮盒', a:'brick', photo:'tinbox' }, { n:'旧相框', a:'chair', photo:'frame' }
];

/* ---- 开箱结果生成（V4.18 对齐 PRD 第 7 章）：
   产出极品概率、假货/残次翻车概率与包裹售价完全脱钩——豪赌箱不再单独一套概率，
   高价箱的「盈亏波动更大」只体现在价值缩放（ps 曲线）与绝对金额上。 ---- */
/* 箱子真品基准缩放：普通箱（≤2000）目标回本约 60%；
   大箱（≥2500）同样一套概率与品级，只把价值曲线抬到与普通箱同回本率，胜在单件金额大。 */
const BOX_PS_PTS = [[88,0.036],[200,0.196],[600,0.82],[1300,2.56],[1900,4.13]];
const BOX_PS_PTS_BIG = [[2500,5.2],[6000,15.2],[13000,38],[50000,152],[200000,600]];   /* V4.21r：与普通箱同回本率（约 1.1–1.3），大箱只放大绝对额 */
function boxPsOf(price){
  const p = Math.max(40, price || 0);
  const pts = (p >= 2500) ? BOX_PS_PTS_BIG : BOX_PS_PTS;
  for(let i = 0; i < pts.length - 1; i++){
    const a = pts[i], b = pts[i+1];
    if(p <= b[0]){
      const t = (Math.log(p) - Math.log(a[0])) / (Math.log(b[0]) - Math.log(a[0]));
      return a[1] + (b[1] - a[1]) * t;
    }
  }
  if(p <= pts[0][0]) return pts[0][1] * (p / pts[0][0]);
  const last = pts[pts.length-1];
  return last[1] * (p / last[0]);
}
/* V4.21u 两条暗线：连热（连续真品 → 越来越极端）与连霉（连续破烂 → 悄悄转运）
   ——都不弹窗、不送礼，只改分布，玩家感受到的是「手气」而不是「系统补偿」 */
function streakState(){
  if(!S.streak) S.streak = { hot:0, dud:0 };
  if(S.streak.hot == null) S.streak.hot = 0;
  if(S.streak.dud == null) S.streak.dud = 0;
  return S.streak;
}
function genBoxLoot(price, mk, mode){
  const M = MAPS[mk || S.map] || {};
  const cap = M.itemCap || 0;          /* 本图单件封顶：早期图不许爆出天价，防止卡图刷钱 */
  const boost = M.lootBoost || 0;      /* 前三张图好货概率提升 */
  const gBoost = M.gradeBoost || 0;    /* 前三张图品级上偏概率 */
  const floorR = M.itemFloor || 0.42;  /* 本图常见真品保底（占标价比例，卖出×1.6 后即回本率） */
  const big = (price||0) >= ((window.CFG && CFG.box && CFG.box.bigPrice) || 2500);  /* V4.22：阈值改由 CFG 管 */
  const ps = boxPsOf(price);
  /* 大箱的单件硬顶：不吃地图 itemCap（否则暴富档全被削平），改按标价 24 倍封住 */
  const hard = big ? Math.max(cap || 0, Math.round((price || 0) * 24 / 10) * 10) : (cap || 0);
  /* 开局手气：正数把随机数整体推离垃圾档（成色更好），负数相反；25 天后自动归零 */
  const ST = streakState();
  const heat = Math.min(1, Math.max(0, ST.hot || 0) / 5);    /* 连热程度 0→1，连出 5 件像样的真品到顶 */
  const rescue = (mode === 'rescue');                        /* 连霉转运：由 rollPool 随机挑一个箱子给 */
  let r = Math.min(0.999, Math.max(0, Math.random() + fortBox() + boost));
  /* 固定翻车率：所有包裹一视同仁（约 5.5%），保留「偶尔坑你一下」，但不允许连续坑 */
  if(!rescue && Math.random() < 0.055) r = Math.random() * 0.2;
  let pityUsed = false;
  if(rescue){ r = 0.58 + Math.random() * 0.34; pityUsed = true; }
  /* 分档：普通箱六成以上真品；后期地图的大箱垃圾档被地图系数压高（地图维度差异） */
  /* V4.21t 大箱：真品 90%——贵箱子开出一堆废纸最伤体感，赌性全交给真品内部的价值双峰 */
  /* V4.22：分档阈值搬到 CFG，以后调概率只改配置，不动这行逻辑 */
  const _TIER = (window.CFG && CFG.box && CFG.box.tier) || { big:[0.02,0.05,0.08,0.10,0.10], normal:[0.02,0.09,0.15,0.20,0.35] };
  let T = (big ? _TIER.big : _TIER.normal).slice();
  /* 连热：真品率持续下滑（普通箱最多 −10 个点、大箱 −15 个点），烂尾与爆货一起变多 */
  if(!rescue && heat > 0){
    const k = (T[4] + (big ? 0.15 : 0.10) * heat) / T[4];
    T = T.map(function(x){ return x * k; });
  }
  if(r < T[0]) return { type:'empty', pity:pityUsed };
  if(r < T[1]) return { type:'broken', cat:pick(BASE_CATS), pity:pityUsed };
  if(r < T[2]) return { type:'fake',   cat:pick(BASE_CATS), pity:pityUsed };
  if(r < T[3]) return { type:'print',  paint:genPaint(), pity:pityUsed };
  if(r < T[4]){
    const j = pick(JUNKS);
    return { type:'junk', name:j.n, base:int(5,30), a:j.a, photo:j.photo, pity:pityUsed };
  }
  let cat = pick(BASE_CATS);
  /* V4.48：后期地图有 14% 的箱子摸到军品部件，前期地图一件不出 */
  if(!cat.paint && isLateMap(mk || S.map) && Math.random() < 0.14) cat = pick(MIL_CATS);   /* 认箱子的地图，不是你站着的地图 */
  if(cat.paint) return { type:'paint', paint:genPaint(), ps: (big ? ps * 0.6 : ps) * (1 - 0.45 * heat), cap: hard, big, pity:pityUsed };
  const era = weightedPick(ERAS);
  let g = rollGrade();               /* V4.18：所有箱子同一套品级概率 */
  if(gBoost && Math.random() < gBoost) g = Math.min(5, g + 1);   /* 前三图：偶尔升一级成色 */
  const it = pick(cat.items);
  let base = Math.max(15, Math.round(rnd(GRADES[g].v[0], GRADES[g].v[1]) * era.mult * ps / 10) * 10);
  if(big && pityUsed){
    /* 连霉转运：这一箱不再赌，给件回本的货 */
    base = Math.round((price || 0) * rnd(1.2, 2.0) / 10) * 10; g = 4;
  } else if(big){
    /* 命运骰（真品内部）：底档 30/42/23/3.5/1.2/0.3 ——
       连热时普货被不断抽走，残货与天堂同时膨胀，中间那档越来越窄 */
    const c1 = 0.30 + 0.25 * heat;    /* 坑货：30% → 55% */
    const c2 = 0.72 - 0.10 * heat;    /* 普货：42% → 7%（被两头抽干） */
    const c3 = 0.95 - 0.15 * heat;    /* 小赚：23% → 18% */
    const c4 = 0.985 - 0.015 * heat;  /* 大货：3.5% → 17% */
    const c5 = 0.997;                 /* 巨漏与天堂不额外放量，只随残货一起稀释 */
    const f = Math.random();
    let vm;
    if(f < c1){        vm = rnd(0.14, 0.26); g = 1; }
    else if(f < c2){   vm = rnd(0.30, 0.42); g = 2; }
    else if(f < c3){   vm = rnd(0.95, 1.55); g = 3; }
    else if(f < c4){   vm = rnd(3.0, 4.5) * (1 - 0.28 * heat); g = 4; }
    else if(f < c5){   vm = rnd(8, 11)    * (1 - 0.28 * heat); g = 5; }
    else {             vm = rnd(30, 45)   * (1 - 0.35 * heat); g = Math.random() < 0.35 ? 7 : 6; }
    base = Math.round((price || 0) * vm / 10) * 10;
  } else {
    /* 普通箱保底：常见真品至少值标价的 floorR（卖出×1.6 → 回本率约 floorR×1.6） */
    const floor = Math.round((price || 0) * floorR / 10) * 10;
    if(floor && base < floor) base = floor;
    /* 连热：普通箱也不再「稳稳出普通货」——六成缩水成坑货、四成爆一下 */
    if(heat > 0 && Math.random() < 0.40 * heat){
      base = Math.round(base * (Math.random() < 0.62 ? rnd(0.30, 0.62) : rnd(2.5, 6) * (1 - 0.28 * heat)) / 10) * 10;
    }
    /* 连霉转运：这一箱至少回本，别让「终于转运」只转了半口气 */
    if(pityUsed){
      const back = Math.round((price || 0) * rnd(0.95, 1.45) / 10) * 10;
      if(base < back) base = back;
    }
  }
  if(big){
    if(base > hard) base = Math.round(hard * rnd(0.55, 0.95) / 10) * 10;
  } else if(cap && base > cap){
    base = Math.round(cap * rnd(0.35, 0.85) / 10) * 10;   /* 封顶后再打折，避免件件顶格 */
  }
  /* 书画按名称取三种装裱变体（山水/花鸟/书法），避免同场拍品立绘重复 */
  const ph = cat.paint ? ['scroll','scroll2','scroll3'][it.length % 3] : cat.photo;
  return { type:'treasure', name:it, cat:cat.cat, era:(cat.noEra ? '' : era.n), g, base, a:cat.a, photo:ph,
           cap: hard, big, pity:pityUsed, shape:cat.shape, metal:cat.metal, smell:cat.smell, sound:cat.sound };
}
/* 连霉保底：连续 3 箱不划算，次日池子里给一个「开门红」 */
function pityState(){ if(!S.pity) S.pity = { miss:0 }; return S.pity; }
function weightedPick(arr){
  let r = Math.random(), acc = 0;
  for(const x of arr){ acc += x.p; if(r <= acc) return x; }
  return arr[arr.length-1];
}
/* 仿品/残次的基准价：按品类+品级折算 */
function fakeBaseOf(cat, g, ratio){
  const era = ERAS[0];
  return Math.max(10, Math.round(rnd(GRADES[g].v[0], GRADES[g].v[1]) * era.mult * ratio / 10) * 10);
}

/* 独立头像系统（V4.21b）：头像=脸部特写，角色=全身立绘；两者按服装档位一一对应。
   头像用于导航栏与「我的」身份卡；全身立绘只出现在园区小人与造型间。 */
/* 独立头像系统：头像直接从对应服装立绘裁脸（与造型间/园区小人同一角色同一体化），
   男女各三档一一对应；导航栏与「我的」身份卡使用。 */
const AVATARS = {
  m:["","",""],
  f:["","",""]
};
function getAvatars(){
  return AVATARS[S.gender === 'f' ? 'f' : 'm'];
}
/* ---- 包裹池：价格随净资产上台阶；每图每日 9 个、独立标价、价格互不相同 ---- */
const BOX_TIERS = [
  [88,128,188,268,388,588,888,1288,1888],          /* 起步档：净资产 <3万 */
  [388,688,1088,1688,2588,3888,5888,8888,12888],   /* 进阶档：3–15万 */
  [1888,3388,5388,7888,11888,16888,23888,32888,48888],  /* 豪横档：15–60万 */
  [8888,15888,23888,35888,52888,72888,98888,138888,188888] /* 赌王档：60万+ */
];
function poolTier(){
  const nw = netWorth();
  return nw < 30000 ? 0 : (nw < 150000 ? 1 : (nw < 600000 ? 2 : 3));
}
function boxCap(){
  let cap = 6;
  if(S.ach && S.ach.box6) cap += 3;
  if(S.title === 'courier_f') cap += 1;                              /* 快递常客：上限 +1 */
  if(S.capDay === S.day) cap += (S.capBonus || 0);                   /* 机遇：当日临时上限 */
  return cap;
}
function rollPool(mapKey){
  const mk = mapKey || S.map;
  const mult = (MAPS[mk] && MAPS[mk].boxMult) || 1;
  const tpl = BOX_TIERS[poolTier()];
  const boxes = [];
  /* V4.21u 连霉转运：攒够 4 分破烂，下一批里随机挑一个箱子给件回本的货。
     位置随机（2–5 号），不标记、不提示——玩家只会觉得「这批总算有件像样的」。 */
  const ST = streakState();
  const rescueIdx = (ST.dud || 0) >= 4 ? (1 + Math.floor(Math.random() * 4)) : -1;
  for(let i=0;i<9;i++){
    let price = Math.round(tpl[Math.min(i,tpl.length-1)] * mult / 10) * 10;
    if(mk === 'home' && i < 1) price = 0;   /* 每天只送 1 个免费包裹，升级不加量 */
    const loot = genBoxLoot(price, mk, i === rescueIdx ? 'rescue' : null);
    boxes.push({ price, loot, probed:{}, opened:false });
  }
  if(rescueIdx >= 0) ST.dud = 0;   /* 转运已经排进池子，重新开始计 */
  return boxes;
}
function ensurePool(){
  if(!S.pools) S.pools = {};
  if(!S.pools[S.map]) S.pools[S.map] = rollPool();
  return S.pools[S.map];
}

/* ---- 侦查技能：只给线索，不改变概率、不告知年代/真伪/作者 ---- */
const PROBES = [
  { k:'xray',  n:'X光扫描',   ico:'xray',  base:15, d:'查看物品大致轮廓' },
  { k:'metal', n:'金属探测',  ico:'metal', base:12, d:'检测是否含金属材质' },
  { k:'shake', n:'摇晃听音',  ico:'shake', base:10, d:'判断实心/空心/细碎' },
  { k:'swap',  n:'置换刷新',  ico:'swap',  base:20, d:'随机替换为池内其他包裹' },
  { k:'smell', n:'气味辨识',  ico:'smell', base:10, d:'判断腐朽/油墨/木质/纸张' },
  { k:'weigh', n:'称重测算',  ico:'weigh', base:8,  d:'估算重量与东西大小' }
];
function probeCost(sk){
  const lv = (S.probeLv && S.probeLv[sk.k]) || 1;
  return Math.max(4, Math.round(sk.base * (1 - 0.25*(lv-1))));
}
function probeClue(sk, b){
  const L = b.loot, lv = (S.probeLv && S.probeLv[sk.k]) || 1;
  const fine = lv >= 2;
  const C = (L.cat && typeof L.cat === 'object') ? L.cat : L;   /* 修复：真品箱品类字段扁平存本体（L.cat 只是名字字符串），残次/仿品才挂完整品类对象 */
  switch(sk.k){
    case 'xray': {
      if(L.type === 'empty') return '轮廓：内部空荡，似乎只有填充物。';
      if(L.type === 'junk')  return '轮廓：不规则' + (fine ? '小件杂物' : '物品') + '。';
      if(L.type === 'paint') return '检测到纸本与颜料层，疑似画作或' + (fine ? '印刷品或卷轴' : '平面物') + '。';
      if(L.type === 'broken')return '轮廓：能分辨出' + C.shape + '，边缘影像' + (fine ? '有缺损阴影' : '模糊') + '。';
      if(L.type === 'fake')  return '轮廓：标准' + C.shape + '，但' + (fine ? '结构影像偏粗糙' : '质地存疑') + '。';
      return '轮廓：' + C.shape + (fine ? '，形态规整' : '') + '。';
    }
    case 'metal':
      if(L.type === 'empty') return '无任何金属反应。';
      if(L.type === 'junk')  return Math.random() < .5 ? '微弱金属反应。' : '无金属反应。';
      if(L.type === 'paint') return (fine ? '画框' : '边框处') + '检测到金属或含金属颜料。';
      if(L.type === 'broken')return C.metal ? '检测到金属，但信号杂乱，八成已经损坏。' : '无金属反应。';
      if(L.type === 'fake')  return C.metal ? '检测到金属，材质信号' + (fine ? '偏贱金属' : '一般') + '。' : '无金属反应。';
      return C.metal ? '检测到金属材质' + (fine ? '，信号饱满' : '') + '。' : '无金属反应。';
    case 'shake':
      if(L.type === 'empty') return '晃动无声，非常轻。';
      if(L.type === 'junk')  return '内部有细碎小件碰撞声。';
      if(L.type === 'paint') return '内部有轻微纸张摩擦声，物品较薄。';
      if(L.type === 'broken')return '细碎零件声，似乎有东西碎裂或松脱。';
      if(L.type === 'fake')  return '实心硬物声，但' + (fine ? '有轻微松脱感' : '手感一般') + '。';
      return C.sound;
    case 'smell':
      if(L.type === 'empty') return '只有纸箱的尘土味。';
      if(L.type === 'junk')  return Math.random() < .5 ? '淡淡旧物味。' : '尘土和陈旧气味。';
      if(L.type === 'paint') return '闻到旧纸、油墨和木质框气味，可能是老画或印刷装饰画。';
      if(L.type === 'broken')return '刺鼻霉味，内部可能腐朽或损坏。';
      if(L.type === 'fake')  return '新漆或化学味偏重，' + (fine ? '老味可能是做旧' : '存疑') + '。';
      return C.smell + (fine ? '，包浆气息自然' : '');
    case 'weigh': {
      if(L.type === 'empty') return '轻飘飘的，不到 0.2 公斤。';
      if(L.type === 'junk')  return '约 0.3–1kg，小件。';
      if(L.type === 'paint') return '约 0.5–2kg，薄而大件。';
      const w = { '圆片':[0.2,0.8], '小巧件':[0.1,0.5], '瓶罐':[0.5,2.5], '摆件':[1,4], '温润小件':[0.1,0.6], '方块硬物':[0.5,1.5], '圆盒':[0.5,3], '长条':[0.8,2.5], '不规则摆件':[0.5,5], '薄纸本':[0.2,0.8], '圆盘':[0.3,1.2], '轻质摆件':[0.2,1] };
      const rg = (w[C.shape] || [0.3,2]);
      return '约 ' + (fine ? rg[0] : rg[0]*0.7).toFixed(1) + '–' + (fine ? rg[1] : rg[1]*1.4).toFixed(1) + 'kg。';
    }
  }
  return '线索模糊。';
}
function probeBox(bi, k){
  const pool = ensurePool(), b = pool[bi];
  const sk = PROBES.find(x => x.k === k);
  if(!b || !sk || b.opened) return;
  const cost = probeCost(sk);
  if(k === 'swap'){
    if(S.money < cost){ say('资金不足，刷新需要 ' + money(cost)); return; }
    S.money -= cost; S.dayOther = (S.dayOther||0) - cost;
    const old = b.price;
    let nb, guard = 0;
    do { nb = rollPool()[int(0,8)]; guard++; } while(nb.price === old && guard < 20);
    pool[bi] = { price:nb.price, loot:nb.loot, probed:{}, opened:false };
    say('刷出来一个新包裹，' + money(nb.price) + '（-' + money(cost) + '）');
    sfx('click'); renderAll(); return;
  }
  if(S.money < cost){ say('资金不足，' + sk.n + '需要 ' + money(cost)); return; }
  S.money -= cost; S.dayOther = (S.dayOther||0) - cost;
  b.probed[k] = probeClue(sk, b);
  sfx('click'); renderAll();
}
function upgradeProbe(k){
  const sk = PROBES.find(x => x.k === k);
  const lv = (S.probeLv && S.probeLv[sk.k]) || 1;
  if(lv >= 3) return;
  const cost = probeUpCost(lv);
  if(S.money < cost){ say('升级需要 ' + money(cost)); return; }
  S.money -= cost;
  S.probeLv = S.probeLv || {}; S.probeLv[k] = lv + 1;
  say(sk.n + ' 升到 Lv.' + (lv+1) + '：消耗降低，线索更细' + (earlyStage() ? ' · 创业期半价' : ''));
  closeMask(); renderAll();
}
/* V3.3 节奏：前期（前 15 天且净资产<5万）升级半价，先跑起来再谈钱 */
function earlyStage(){ return S.day <= 15 && netWorth() < 50000; }
function probeUpCost(lv){ const base = lv === 1 ? 500 : 2000; return earlyStage() ? Math.round(base/2) : base; }
function talentUpCost(lv){ return earlyStage() ? Math.round(TALENT_LV_COST * lv / 2) : TALENT_LV_COST * lv; }

/* ---- 开箱：每日限额，概率与价格无关 ---- */
function openBox(bi){
  const pool = ensurePool(), b = pool[bi];
  if(!b || b.opened) return;
  if((S.boxUsed||0) >= boxCap()){ say('今日开箱已达上限（' + boxCap() + ' 个），完成对应成就可提升至 9 个'); return; }
  if(S.money < b.price){ say('资金不足，该包裹需要 ' + money(b.price)); return; }
  S.money -= b.price;
  if(b.price > 0) S.dayOther = (S.dayOther||0) - b.price;
  /* V4.21u 连热 / 连霉计数：真品记热，废纸与几块钱的破烂记霉 */
  { const ST = streakState(), L0 = b.loot || {}, pr = b.price || 0;
    const isTrue = L0.type === 'treasure' || L0.type === 'paint';
    if(isTrue && (L0.type === 'paint' || (L0.base || 0) >= pr * 0.40)){
      ST.hot = Math.min(10, (ST.hot || 0) + 1); ST.dud = 0;
    } else if(L0.type === 'empty' || L0.type === 'print' || L0.type === 'broken' || L0.type === 'fake'){
      ST.hot = 0; ST.dud = Math.min(8, (ST.dud || 0) + 2);
    } else if(L0.type === 'junk'){
      ST.hot = 0; ST.dud = Math.min(8, (ST.dud || 0) + 1);
    } else if(isTrue && (L0.base || 0) < pr * 0.22){
      ST.hot = 0; ST.dud = Math.min(8, (ST.dud || 0) + 2);    /* 开出真品却只值两成，按霉处理 */
    } else {
      ST.hot = 0; ST.dud = 0;
    }
    if(L0.pity) ST.dud = 0;                                   /* 这一箱已经吃过转运，清零重计 */
  }
  b.opened = true; S.boxUsed = (S.boxUsed||0) + 1;
  S.unboxCount = (S.unboxCount||0) + 1;   /* V3.9 修复：累计拆箱从未累加，导致成就/人才/地图解锁全部卡死 */
  S.didWork = true;
  const L = b.loot;
  const costTxt = b.price > 0 ? '成本 ' + money(b.price) : '今日免费';
  if(L.type === 'empty'){
    say('拆开包裹：空的！' + costTxt);
    sfx('bad');
    flash('开箱 · ' + costTxt, itemArt({a:'emptybox'}) +
      '<div class="big" style="color:#d98a76">空包裹</div><p class="sub center">除了填充泡沫什么都没有，快递单也泡过水。</p>' +
      '<button class="btn" onclick="closeMask()">认了</button>');
    renderAll(); return;
  }
  if(L.type === 'junk'){
    const gain = Math.round(L.base * sellMultJunk());
    S.money += gain; S.dayCourier = (S.dayCourier||0) + gain;
    say('拆出杂物【' + L.name + '】，卖 ' + money(gain) + ' · ' + costTxt);
    sfx('click');
    flash('开箱 · ' + costTxt, itemArt(L) +
      '<div class="big">普通杂物</div><div class="center" style="font-size:15px">' + L.name + '</div>' +
      '<p class="sub center" style="font-style:italic">「' + (DEX_STORY[L.name] || '没什么价值，但好歹能换口水钱。') + '」</p>' +
      '<div class="center sub">直接出售 +' + money(gain) + '</div>' +
      '<button class="btn" onclick="closeMask()">收下</button>');
    dexDiscover(L.name); commCheck(); achCheck(); renderAll(); return;
  }
  if(L.type === 'broken'){
    const gain = Math.round(fakeBaseOf(L.cat, 1, 0.15) * fixerMult());
    S.money += gain; S.dayCourier = (S.dayCourier||0) + gain;
    S.stats.bad = (S.stats.bad||0) + 1;
    say('拆出残次品【' + L.cat.items[0] + '】，勉强卖 ' + money(gain) + ' · ' + costTxt);
    sfx('bad');
    flash('开箱 · ' + costTxt, itemArt({a:L.cat.a, photo:L.cat.photo}) +
      '<div class="big" style="color:#d98a76">残次品</div><div class="center" style="font-size:15px">' + L.cat.items[0] + ' · 损坏</div>' +
      '<p class="sub center">运输途中磕了碰了，十有八九修不起来。</p>' +
      '<div class="center sub">残件出手 +' + money(gain) + '</div>' +
      '<button class="btn" onclick="closeMask()">认栽</button>');
    dexDiscover(L.cat.items[0] + ' · 残次'); commCheck(); achCheck(); renderAll(); return;
  }
  if(L.type === 'fake' || L.type === 'print'){
    const isPrint = L.type === 'print';
    const p = isPrint ? L.paint : null;
    const nm = isPrint ? p.name : (L.cat.items[0] + ' · 仿品');
    const base = isPrint ? p.v[0] : fakeBaseOf(L.cat, rollGrade(), 0.35);
    const gain = Math.round(base * sellMultJunk());
    S.money += gain; S.dayCourier = (S.dayCourier||0) + gain;
    say('拆出' + (isPrint ? '印刷复刻【' + nm + '】' : '仿品【' + nm + '】') + '，卖 ' + money(gain) + ' · ' + costTxt);
    sfx('click');
    flash('开箱 · ' + costTxt,
      (isPrint ? itemArt({a:'fan', photo:'scroll3'}) : itemArt({a:L.cat.a, photo:L.cat.photo})) +
      '<div class="big" style="color:#c89bd8">' + (isPrint ? '印刷复刻' : '仿品') + '</div>' +
      '<div class="center" style="font-size:15px">' + nm + '</div>' +
      (isPrint ? '<p class="sub center">落款印着「' + p.painter + '」，但油墨是新的。</p>'
               : '<p class="sub center">做工不差，可惜是新货做旧。</p>') +
      '<div class="center sub">直接出售 +' + money(gain) + '</div>' +
      '<button class="btn" onclick="closeMask()">收下</button>');
    dexDiscover(nm); commCheck(); achCheck(); renderAll(); return;
  }
  /* 真品藏品（含画类）→ 三向处置 */
  let name, base, art, gradeIdx, meta = '';
  if(L.type === 'paint'){
    const p = L.paint;
    gradeIdx = p.g[1];
    name = p.name + ' · ' + p.painter + (p.status === '真迹' ? ' 真迹' : ' · ' + p.status);
    base = Math.round(int(p.v[0], p.v[1]) * (L.ps || 1));
    if(L.cap && base > L.cap) base = Math.round(L.cap * rnd(0.55, 1) / 10) * 10;   /* 画类同样受本图封顶 */
    art = itemArt({a:'fan', photo:'scroll'});
    meta = '<div class="center sub">作者：' + p.painter + ' · 状态：' + p.status + '</div>';
  } else {
    gradeIdx = L.g;
    name = L.name + (L.era ? ' · ' + L.era : '');
    base = L.base;
    art = itemArt(L);
    meta = '<div class="center sub">' + L.cat + (L.era ? ' · ' + L.era + '版本' : ' · 军用部件') + '</div>';
  }
  const gd = GRADES[gradeIdx];
  dexDiscover(name);
  collectModal({ name, base, art, from:'包裹开箱', src:'courier',
    gradeTag:'<span style="color:' + gd.c + ';border-color:' + gd.c + '" class="tag">' + gd.n + '</span>', meta });
  commCheck(); achCheck(); renderAll();
}
function sellMultJunk(){ return 1; }

/* ---- 开箱展示弹窗兼容：collectModal 支持 gradeTag/meta 追加 ---- */
/* ---- 快递盲盒产出池（物品级，价值按新物价重算） ---- */
const COURIER_POOL = [
  { tier:'普通', p:0.70, items:[
    {n:'日用品套装', v:[10,16], a:'goods', photo:'goods'},
    {n:'旧书三本',   v:[3,8],   a:'books', photo:'books'},
    {n:'保温杯',     v:[8,15],  a:'cup', photo:'cup'},
    {n:'手机壳',     v:[2,6],   a:'phonecase', photo:'phonecase'},
    {n:'数据线',     v:[3,7],   a:'cable', photo:'cable'},
    {n:'折叠雨伞',   v:[6,14],  a:'umbrella', photo:'umbrella'},
    {n:'毛绒玩偶',   v:[8,18],  a:'plush', photo:'plush'},
    {n:'玻璃水杯',   v:[4,9],   a:'glasscup', photo:'glass'},
    {n:'洗发水套装', v:[9,17],  a:'shampoo', photo:'shampoo'},
    {n:'指甲剪套装', v:[3,7],   a:'nailkit', photo:'nailkit'} ]},
  { tier:'惊喜', p:0.20, items:[
    {n:'轻奢耳环',   v:[40,75],  a:'earrings', photo:'jewelry'},
    {n:'香水小样',   v:[28,55],  a:'perfume', photo:'perfume'},
    {n:'银饰手链',   v:[60,100], a:'bracelet', photo:'jewelry'},
    {n:'限量球鞋',   v:[50,95], a:'sneaker', photo:'sneaker'},
    {n:'蓝牙耳机',   v:[55,100], a:'earbuds', photo:'earbuds'},
    {n:'机械键盘',   v:[65,115], a:'keyboard', photo:'keyboard'},
    {n:'品牌墨镜',   v:[45,90], a:'sunglasses', photo:'sunglasses'} ]},
  { tier:'坑件', p:0.09, items:[
    {n:'空包裹',     v:[0,0], a:'emptybox'},
    {n:'裂屏充电宝', v:[0,2], a:'powerbank', photo:'powerbank'},
    {n:'坏鼠标',     v:[0,2], a:'mouse', photo:'mouse'},
    {n:'砖头一块',   v:[0,1], a:'brick', photo:'brick'},
    {n:'过期食品',   v:[0,1], a:'expiredfood', photo:'expiredfood'},
    {n:'破洞雨衣',   v:[0,2], a:'raincoat', photo:'raincoat'},
    {n:'碎瓷杯',     v:[0,1], a:'brokencup', photo:'brokencup'} ]},
  { tier:'稀有', p:0.01, items:[
    {n:'老银锁',   v:[160,280],  photo:'lock'},
    {n:'旧邮票册', v:[200,360],  photo:'stamps'},
    {n:'民国铜章', v:[240,400],  photo:'bronze'},
    {n:'手绘扇面', v:[280,480],  photo:'fan'},
    {n:'民国银元', v:[220,380],  photo:'coin'},
    /* V4.41 补漏：套装里的青花瓷瓶、翡翠镯、民国怀表等此前没有任何产出来源，永远集不齐；
       统一挂进稀有档（0.8%/件），让「青花雅集 / 翡翠良缘 / 墨宝春秋 / 光阴絮语」真正可完成 */
    {n:'青花瓷瓶',   v:[420,780],  photo:'vase'},
    {n:'绝版青花瓶', v:[600,1100], photo:'vase'},
    {n:'真品翡翠镯', v:[500,900],  photo:'jewelry'},
    {n:'出口翡翠料镯', v:[380,700], photo:'jade'},
    {n:'民国怀表',   v:[300,520],  photo:'watch'},
    {n:'定版怀表',   v:[320,560],  photo:'watch'},
    {n:'民国字画',   v:[350,620],  photo:'scroll'},
    {n:'工厂档案字画', v:[260,480], photo:'scroll'} ]},
];


/* ----  多地图：主线前三张（分支地图属后续版本） ---- */
const MAPS = {
  home: {
    name:'老旧社区快递站', acc:'#b8863c', desc:'市井老物件 · 风险极低', bannerKey:'courier',
    theme:{ gold:'#b8863c', gold2:'#e6e1d6', bg1:'#282118', bg2:'#1d1811',
            btn1:'#3a3226', btn2:'#2a241b', nav1:'#352d22', nav2:'#282118', chiprgb:'184,134,60' },
    need:null, fee:0, needUnbox:0, itemCap:8000, lootBoost:0.075, itemFloor:0.60, gradeBoost:0.10, bigBad:0.55, needPrev:0, prevName:'', aucScale:0.45, aucMin:8, aucMax:800, lotK:1.00,
    tiers:[
      { name:'小额仓', base:120,  est:[180,380],    fee:10 },
      { name:'杂物仓', base:400,  est:[500,1000],   fee:25 }
    ],
    aiBoost:0,
    flavors:{
      junk:[{n:'受潮纸箱',a:'dusty'},{n:'缺盖铁盒',a:'toolbox'},{n:'断腿木椅',a:'chair'}],
      goods:[{n:'老式台灯',a:'lamp'},{n:'胶片相机',a:'camera'},{n:'旧工具箱',a:'toolbox'},{n:'旧自行车',a:'bike'},{n:'掉漆柜子',a:'cabinet'}],
      treasure:[{n:'老银锁',photo:'lock'},{n:'旧邮票册',photo:'stamps'},{n:'民国铜章',photo:'bronze'},{n:'手绘扇面',photo:'fan'},{n:'青花小罐',photo:'vase'}]
    }
  },
};

/* ---- ：9 张递进地图 ---- */
MAPS.home.boxMult = 1;
Object.assign(MAPS, {
  area: {
    name:'盲盒区', acc:'#9a7ab8', desc:'仓储包裹 · 第一个付费地图', bannerKey:'auction',
    need:6000, fee:2500, needUnbox:10, needDay:3, itemCap:40000, lootBoost:0.100, itemFloor:0.60, gradeBoost:0.10, bigBad:0.62, needPrev:0, prevName:'', boxMult:1.6, aucScale:3, aucMin:30, aucMax:5000, lotK:0.85,
    tiers:[ { name:'货架仓', base:300, est:[400,900], fee:15 }, { name:'整托盘', base:900, est:[1200,2600], fee:35 } ],
    theme:{ gold:'#b8863c', gold2:'#e6e1d6', bg1:'#282118', bg2:'#1d1811', btn1:'#3a3226', btn2:'#2a241b', nav1:'#352d22', nav2:'#282118', chiprgb:'184,134,60', bannerFilter:'grayscale(.2) hue-rotate(40deg) brightness(.9)' }
  },
  cont: {
    name:'盲盒集装箱', acc:'#c06a3a', desc:'内陆集装箱 · 锈蚀 / 赃物风险', bannerKey:'auction',
    need:24000, fee:9000, needUnbox:28, needDay:7, itemCap:70000, lootBoost:0.085, itemFloor:0.58, gradeBoost:0.08, bigBad:0.68, needPrev:3, prevName:'盲盒区', boxMult:2.5, aucScale:15, aucMin:200, aucMax:30000, lotK:0.70,
    tiers:[ { name:'整柜', base:800, est:[1000,2600], fee:30 }, { name:'货柜车', base:2200, est:[3000,7000], fee:70 } ],
    theme:{ gold:'#8a7aa8', gold2:'#e6e1d6', bg1:'#282118', bg2:'#1d1811', btn1:'#3a3226', btn2:'#2a241b', nav1:'#352d22', nav2:'#282118', chiprgb:'138,122,168', bannerFilter:'grayscale(.15) sepia(.15) hue-rotate(-10deg) saturate(1.15) brightness(.85)' }
  },
  air: {
    name:'机场滞留行李拍卖场', acc:'#8fb8d8', desc:'高价值小件 · 空箱概率', bannerKey:'auction',
    need:60000, fee:22000, needUnbox:48, needDay:11, itemCap:150000, lootBoost:0.030, itemFloor:0.48, bigBad:0.80, needPrev:3, prevName:'盲盒集装箱', boxMult:4, aucScale:60, aucMin:800, aucMax:120000, lotK:0.55,
    tiers:[ { name:'行李批', base:2000, est:[2600,7000], fee:60 }, { name:'头等舱行李', base:6000, est:[8000,20000], fee:160 } ],
    theme:{ gold:'#b06a42', gold2:'#e6e1d6', bg1:'#282118', bg2:'#1d1811', btn1:'#3a3226', btn2:'#2a241b', nav1:'#352d22', nav2:'#282118', chiprgb:'176,106,66', bannerFilter:'grayscale(.35) brightness(.9) contrast(1.05)' }
  },
  customs: {
    name:'海关跨国集装箱码头', acc:'#6a8ab8', desc:'海运集装箱 · 环球古董', bannerKey:'auction',
    need:140000, fee:55000, needUnbox:80, needDay:18, itemCap:300000, lootBoost:0.020, itemFloor:0.48, bigBad:0.85, needPrev:3, prevName:'机场滞留行李拍卖场', boxMult:6, aucScale:230, aucMin:3000, aucMax:400000, lotK:0.45,
    tiers:[ { name:'扣留柜', base:5000, est:[6500,18000], fee:130 }, { name:'整船舱位', base:15000, est:[20000,55000], fee:380 } ],
    theme:{ gold:'#7fa0bc', gold2:'#e6e1d6', bg1:'#282118', bg2:'#1d1811', btn1:'#3a3226', btn2:'#2a241b', nav1:'#352d22', nav2:'#282118', chiprgb:'127,160,188', bannerFilter:'grayscale(.3) brightness(.85)' }
  },
  rich: {
    name:'滞留行李箱 · 富豪寄存', acc:'#d8a441', desc:'豪门私藏 · 高风险高回报', bannerKey:'auction',
    need:340000, fee:130000, needUnbox:100, needDay:22, itemCap:400000, lootBoost:0.020, itemFloor:0.46, needPrev:0, prevName:'', boxMult:8, aucScale:600, aucMin:8000, aucMax:600000, lotK:0.32,
    tiers:[ { name:'寄存批', base:12000, est:[16000,45000], fee:300 }, { name:'名流寄存', base:36000, est:[50000,140000], fee:900 } ],
    theme:{ gold:'#6a86aa', gold2:'#e6e1d6', bg1:'#282118', bg2:'#1d1811', btn1:'#3a3226', btn2:'#2a241b', nav1:'#352d22', nav2:'#282118', chiprgb:'106,134,170', bannerFilter:'sepia(.2) saturate(1.2) brightness(.9)' }
  },
  old: {
    name:'旧货仓库', acc:'#b89a5a', desc:'旧货箱 · 画类/古物概率更高', bannerKey:'auction',
    need:170000, fee:65000, needUnbox:60, needDay:14, itemCap:150000, lootBoost:0.030, itemFloor:0.46, needPrev:3, prevName:'机场滞留行李拍卖场', boxMult:5, paintBoost:1, aucScale:115, aucMin:1500, aucMax:200000, lotK:0.50,
    tiers:[ { name:'旧货垛', base:9000, est:[12000,32000], fee:230 }, { name:'阁楼旧藏', base:26000, est:[35000,95000], fee:650 } ],
    theme:{ gold:'#c09a52', gold2:'#e6e1d6', bg1:'#282118', bg2:'#1d1811', btn1:'#3a3226', btn2:'#2a241b', nav1:'#352d22', nav2:'#282118', chiprgb:'192,154,82', bannerFilter:'sepia(.25) brightness(.92)' }
  },
  sea: {
    name:'远洋货仓', acc:'#5a8a9a', desc:'远洋集装箱 · 大件/海水锈蚀', bannerKey:'auction',
    need:580000, fee:150000, needUnbox:130, needDay:28, itemCap:600000, lootBoost:0.020, itemFloor:0.46, bigBad:0.90, needPrev:4, prevName:'海关跨国集装箱码头', boxMult:10, aucScale:1500, aucMin:20000, aucMax:1200000, lotK:0.24,
    tiers:[ { name:'整舱', base:26000, est:[34000,95000], fee:650 }, { name:'巨轮货位', base:80000, est:[105000,280000], fee:2000 } ],
    theme:{ gold:'#a08a54', gold2:'#e6e1d6', bg1:'#282118', bg2:'#1d1811', btn1:'#3a3226', btn2:'#2a241b', nav1:'#352d22', nav2:'#282118', chiprgb:'160,138,84', bannerFilter:'grayscale(.25) hue-rotate(15deg) brightness(.85)' }
  },
  anti: {
    name:'古董寄存柜', acc:'#e0b860', desc:'终局地图 · 高价值古董', bannerKey:'auction',
    need:900000, fee:350000, needUnbox:170, needDay:34, itemCap:1000000, lootBoost:0.015, itemFloor:0.44, bigBad:0.92, needPrev:4, prevName:'远洋货仓', boxMult:15, aucScale:3000, aucMin:50000, aucMax:3000000, lotK:0.18,
    tiers:[ { name:'寄存柜群', base:80000, est:[105000,290000], fee:2000 }, { name:'保险库', base:240000, est:[320000,900000], fee:6000 } ],
    theme:{ gold:'#5a8494', gold2:'#e6e1d6', bg1:'#282118', bg2:'#1d1811', btn1:'#3a3226', btn2:'#2a241b', nav1:'#352d22', nav2:'#282118', chiprgb:'90,132,148', bannerFilter:'sepia(.3) saturate(1.25) brightness(.95)' }
  }
});
/* 9 张地图的解锁阶梯顺序（按净资产门槛递进） */
const MAP_ORDER = ['home','area','cont','air','customs','old','rich','sea','anti'];
/* 每张图的上一站：needPrev 的胜场按"上一站"算，旁支图不等于顺序里的前一张 */
const MAP_PREV = { home:null, area:null, cont:'area', air:'cont', customs:'air',
                   old:'air', rich:null, sea:'customs', anti:'sea' };

/* 旧货仓库：画类产出概率提升（ 特色） */
const _genBoxLoot0 = genBoxLoot;
/* V4.21t 修复：包装层吞掉了第三个参数 force，导致连霉保底箱从 V4.13 起全部失效 */
genBoxLoot = function(price, mk, force){
  const key = mk || S.map;
  const M = MAPS[key] || {};
  if(!force && key === 'old' && Math.random() < 0.3){
    return { type:'paint', paint:genPaint(), ps: boxPsOf(price), cap: M.itemCap || 0, big:(price||0) >= 2500 };
  }
  return _genBoxLoot0(price, mk, force);
};

/* ================= V4.1 开局运势（Roguelike 手气） =================
   每个新档随机一签，只在「前 25 天且净资产 < 15 万」生效：
   前期给便利，中后期把节奏交回经营与投资，不再白送。 */
const FORT_DAYS = 25, FORT_NW = 150000;
const FORTUNES = [
  { k:'lucky',  n:'顺风顺水', w:22, c:'#e8b84a', box: 0.06, auc: 0.015, cash:1.30, free:0,
    d:'开箱出真货的机会多 6%，起始资金也多三成' },
  { k:'sharp',  n:'偏门手气', w:26, c:'#c8965a', box:-0.04, auc: 0.05,  cash:1.00, free:0,
    d:'开箱手气一般，但拍卖鉴定更准，场上更占优势' },
  { k:'steady', n:'稳扎稳打', w:30, c:'#7fa08a', box: 0.02, auc: 0.00,  cash:1.05, free:0,
    d:'房租打七折，起始资金多 5%，开箱略赚' },
  { k:'jinx',   n:'霉运当头', w:22, c:'#c8503c', box:-0.07, auc:-0.02,  cash:0.75, free:0, extreme:1.8,
    d:'开箱吃亏，起始少四分之一；可一旦撞上大漏，就是惊天大漏' }
];
function fortuneDef(){
  const k = S && S.fortune && S.fortune.k;
  return FORTUNES.find(function(f){ return f.k === k; }) || null;
}
function fortuneName(){ const f = fortuneDef(); return f ? f.n : '平平淡淡'; }
function fortActive(){ return (S.day || 1) <= FORT_DAYS && netWorth() < FORT_NW; }
function fortMul(){ return (S.fortune && S.fortune.p) || 1; }
function fortBox(){ if(!fortActive()) return 0; const f = fortuneDef(); return f ? f.box * fortMul() : 0; }
function fortAuc(){ if(!fortActive()) return 0; const f = fortuneDef(); return f ? f.auc * fortMul() : 0; }
function rollFortune(){
  const tot = FORTUNES.reduce(function(a,f){ return a + f.w; }, 0);
  let r = Math.random() * tot;
  for(let i = 0; i < FORTUNES.length; i++){
    r -= FORTUNES[i].w;
    if(r <= 0) return { k:FORTUNES[i].k, p:rnd(0.85, 1.15) };
  }
  return { k:'steady', p:1 };
}

/* ----  开箱倍率：基数 = 实际成交价；亏损下限锁死 ---- */
const LOOT_V18 = [
  { p:0.75, mult:[0.2,2]  },   /* 小亏小赚 */
  { p:0.20, mult:[3,20]   },   /* 小惊喜 */
  { p:0.04, mult:[45,55]  },   /* 爆发 50 倍 */
  { p:0.01, mult:[90,100] }    /* 极限神话 100 倍 */
];

/* ----  局内战术技能 ---- */
const SKILLS = {
  rumor:{ name:'散播小道消息', cost:2, cls:'sk-rumor', desc:'75% 压住对手的出价（压低两成）；25% 被识破，反倒抬高一成五' },
  scout:{ name:'暗中打探情报', cost:1, cls:'sk-scout', desc:'看对手是什么路数、心里那口价在哪，未必准' },
  bluff:{ name:'虚张声势抬谣', cost:2, cls:'sk-bluff', desc:'放风说这箱有宝贝：对手抢得更凶，也更容易先撒手' },
  calm: { name:'冷静周旋', cost:1, cls:'sk-calm', desc:'自己估价的误差收窄到 ±10%' },
  chaos:{ name:'舆论搅局', cost:3, cls:'sk-chaos', desc:'把水搅浑：对手的出价忽高忽低，谁也摸不准' }
};

/* AI 出价上限系数（高阶地图更激进：加 MAPS.aiBoost）；act=每轮出手概率，避免玩家一加价就被全员顶一遍 */
const AI_TYPES = [
  { name:'激进老张', style:'激进', cap:[0.80,0.96], step:0.10, quit:0.08, act:0.78, c:'#c8503c' },
  { name:'保守李姐', style:'保守', cap:[0.66,0.78], step:0.05, quit:0.04, act:0.62, c:'#4a6a8a' },
  { name:'捡漏阿飞', style:'捡漏', cap:[0.52,0.64], step:0.12, quit:0.20, act:0.55, c:'#4f9a6a' },
  { name:'乱抬价王五', style:'乱抬价', cap:[0.92,1.12], step:0.16, quit:0.24, act:0.70, c:'#b88a3a' },
  { name:'富豪陈总', style:'富豪', cap:[0.95,1.18], step:0.07, quit:0.06, act:0.66, c:'#8a6ab8' }
];

/* 投资系统已升级为  独立子模块（见 renderInvest 区块） */

const TALENTS = {
  appraiser:{ name:'鉴宝老师傅', unlock:'达成成就【收集新手】· 旧物集收录 12 种', desc:'仓库给的线索更细，等级越高，你估得越准' },
  hunter:   { name:'寻宝猎手',   unlock:'达成成就【拆箱熟手】· 累计拆 25 个盲盒', desc:'开出惊喜以上的机会多 2%，每级再多 1%' },
  agent:    { name:'拍卖经纪人', unlock:'达成成就【落槌新手】· 赢下第一场拍卖',   desc:'对手出价压低一成，每级再多压 3%；每天多 2 点战术点' },
  /* 其余人才全部靠成就解锁，无抽卡无购买 */
  fixer:    { name:'修复大师', unlock:'达成成就【妙手回春】· 累计处理 12 件坑件/残次品', desc:'坑件残次修修补补再卖：变现 ×1.5，每级再 +0.2' },
  blacker:  { name:'黑市商人', unlock:'达成成就【暗盘交易】· 完成 3 单黑市委托', desc:'黑市与上门收购出价更高，黑市委托更频繁' }
};
const TALENT_LV_COST = 3000;   /* 人才升级：3000 / 6000，封顶 Lv.3 */

/*  人才羁绊：特定组合同阵触发小幅加成 */
const BONDS = [
  { k:'steady',  need:['appraiser','hunter'], n:'稳中求胜',   d:'老师傅+猎手同阵：拍卖残次概率 -3%' },
  { k:'friends', need:['appraiser','agent'],  n:'老友班底',   d:'老师傅+经纪人同阵：落槌鉴定价值 +5%' },
  { k:'pick',    need:['agent','hunter'],     n:'捡漏二人组', d:'经纪人带猎手：对手出价再压 5%' },
  { k:'shade',   need:['fixer','blacker'],    n:'黑白通吃',   d:'修复+黑市同阵：上门/黑市出价 +10%' }
];

/*  套装 Buff：同类藏品在博物馆集齐，自动生效全局加成 */
const SET_DEFS = [
  { k:'porcelain', n:'青花雅集', names:['青花小罐','青花瓷瓶','绝版青花瓶'],               b:1.2 },
  { k:'jade',      n:'翡翠良缘', names:['真品翡翠镯','出口翡翠料镯'], need:2,              b:1.2 },
  { k:'paint',     n:'墨宝春秋', names:['手绘扇面','民国字画','工厂档案字画'],             b:1.2 },
  { k:'time',      n:'光阴絮语', names:['民国怀表','定版怀表','民国铜章'],                 b:1.2 },
  { k:'paper',     n:'纸上千金', names:['旧邮票册','民国银元','老银锁'],                   b:1.2 },
  { k:'folk',      n:'民俗旧物', names:['旧工具箱','木雕摆件 · 近代','根雕 · 近代','黑胶唱片 · 近代'], b:1.15 },
  { k:'tech',      n:'声光时代', names:['蓝牙耳机','机械键盘','胶片相机','品牌墨镜','限量球鞋'], b:1.15 },
  /*  画作套装：按结果名前缀匹配 */
  { k:'pmod',    n:'近代书画集', prefix:['近代画家作品'],            need:3, b:1.2 },
  { k:'pshow',   n:'名家真迹录', prefix:['名家真迹'],                need:2, b:1.25 },
  { k:'pmaster', n:'大师藏品录', prefix:['大师真迹','早期大师作品'], need:1, b:1.4 },
  { k:'pfake',   n:'仿画鉴别册', prefix:['名家临摹作','印刷复刻名画'], need:2, b:1.15 }
];

/*  称号系统：白→蓝→紫→金→橙（隐藏绝版），一次佩戴一个 */
const TITLE_RAR = [
  { n:'普通', c:'#c8c0b0' }, { n:'稀有', c:'#8fa8a0' }, { n:'史诗', c:'#c8965a' },
  { n:'传奇', c:'#e8b84a' }, { n:'隐藏绝版', c:'#e88a3a' }
];
const TITLES = [
  { k:'courier_f',  n:'快递常客',   r:0, d:'累计拆 20 个快递盲盒',        buff:'每天能多开 1 个',                    cond:s=>s.unboxCount>=20 },
  { k:'dex10',      n:'识货新手',   r:1, d:'旧物集收录 10 种',            buff:'快递坑件概率 -2%',                   cond:s=>dexCount()>=10 },
  { k:'blindhand',  n:'盲盒老手',   r:1, d:'累计拆 60 个快递盲盒',        buff:'快递坑件概率再 -3%',                 cond:s=>s.unboxCount>=60 },
  { k:'eye',        n:'慧眼识珠',   r:1, d:'累计赢下 3 场拍卖',           buff:'拍卖残次概率 -3%',                   cond:s=>auctionWins()>=3 },
  { k:'streak3',    n:'触底反弹',   r:2, d:'连亏 2 场后翻本一场',         buff:'连败逆袭幅度更强，随连败数提升',   cond:s=>(s.stats&&s.stats.recover||0)>=1 },
  { k:'bargain',    n:'议价高手',   r:2, d:'3 次以估值 7 折以下捡漏成交', buff:'对手不太愿意往上抬价',      cond:s=>(s.stats&&s.stats.bargainWins||0)>=3 },
  { k:'goldhunter', n:'淘金客',     r:2, d:'开出 3 次爆发/神话',          buff:'出爆发、出神话的机会多三成',        cond:s=>(s.megaCount||0)>=3 },
  { k:'station',    n:'驿站大亨',   r:2, d:'快递站升到 Lv.3',             buff:'快递变现 +15%',                      cond:s=>s.lv>=3 },
  { k:'curator',    n:'博物馆馆长', r:3, d:'博物馆收藏 8 件',             buff:'门票收益 +15%',                      cond:s=>s.museum.length>=8 },
  { k:'gambler',    n:'赌徒之王',   r:3, d:'一趟开出 50 倍',              buff:'出极品的机会多一半，残次也多 4%',    cond:s=>(s.stats&&s.stats.bestMult||0)>=50 },
  { k:'setmaster',  n:'博物大藏家', r:3, d:'集齐 2 个藏品套装',           buff:'全部套装出售加成再 +5%',             cond:s=>setDoneCount()>=2 },
  { k:'god',        n:'仓库之神',   r:4, d:'开出一次神话级 · 隐藏绝版',  buff:'战术点多 1 点 · 看货更准',           cond:s=>(s.stats&&s.stats.myth||0)>=1 },
  { k:'omnibus',    n:'万物通鉴',   r:4, d:'旧物集收录全部品种 · 全收集',  buff:'全部藏品出售价 +8%',                 cond:s=>dexCount()>=dexGoal() },
  /* V4.40 岁月称号：陪店走过年头，靠分红吃饭 */
  { k:'y1',         n:'守店一年',   r:1, d:'陪快递站走过 365 天',         buff:'生日红包翻倍',                       cond:s=>s.day>=365 },
  { k:'y3',         n:'三年老仓',   r:2, d:'三个年头过去，店还在',        buff:'年度分红 +5%',                       cond:s=>s.day>=1095 },
  { k:'y5',         n:'五年守望',   r:4, d:'五个年头 · 隐藏绝版',         buff:'年度分红 +10%',                      cond:s=>s.day>=1825 },
  { k:'diver',      n:'吃息一族',   r:2, d:'累计领到 5 万股息',           buff:'港美股交易费 8 折',                  cond:s=>(s.divGot||0)>=50000 }
];

const COMM_POOL = [
  { k:'unbox',  n:'开箱热身', cur:()=>S.unboxCount,    need:[3,5], reward:[400,900] },
  { k:'donate', n:'馆藏扩充', cur:()=>S.museum.length, need:[2,3], reward:[600,1200] },
  { k:'auc',    n:'拍场练手', cur:()=>auctionWins(),   need:[1,2], reward:[800,1500] }
];

/* ================= 全局增益小工具 ================= */
function eq(k){ return S.title === k; }
function hasTalent(k){ return Array.isArray(S.team) && S.team.indexOf(k) >= 0; }
function hasBond(k){ const b = BONDS.find(x=>x.k===k); return !!b && b.need.every(hasTalent); }
function activeBonds(){ return BONDS.filter(b=>b.need.every(hasTalent)); }
function setDefOf(name){
  /* 注意：画类套装只有 prefix 没有 names，必须兜底空数组，否则 undefined.indexOf 直接炸穿出售链路 */
  return SET_DEFS.find(s=>(s.names||[]).indexOf(name)>=0) ||
         SET_DEFS.find(s=>s.prefix && (Array.isArray(s.prefix)?s.prefix:[s.prefix]).some(px=>name.indexOf(px)===0));
}
function setNeed(d){ return d.need || 3; }
function setCountOf(d){
  if(d.prefix){
    const px = Array.isArray(d.prefix) ? d.prefix : [d.prefix];
    return S.museum.filter(m => px.some(p => m.name.indexOf(p) === 0)).length;
  }
  return S.museum.filter(m=>(d.names||[]).indexOf(m.name)>=0).length;
}
function setDone(d){ return setCountOf(d) >= setNeed(d); }
function setDoneCount(){ return SET_DEFS.filter(setDone).length; }
function setBonusOf(name){
  const d = setDefOf(name); if(!d || !setDone(d)) return 1;
  return d.b + (eq('setmaster') ? 0.05 : 0);
}
function ptsCap(){ return eq('god') ? 6 : 5; }
function fixerMult(){ const lv = (S.talentLv && S.talentLv.fixer) || 1; return hasTalent('fixer') ? [1.5,1.7,1.9][lv-1] : 1; }
function checkTitles(){
  S.titles = S.titles || {};
  TITLES.forEach(function(t){
    if(!S.titles[t.k] && t.cond(S)){ S.titles[t.k] = true; say('获得称号【' + t.n + '】，去「我的」页佩戴'); sfx('rare'); }
  });
}

/* ================= V4.40 岁月系统：生日 / 年度分红 / 纪念册（错过即失）/ 生活事件 ================= */
function ageOf(){ return S.age || 22; }
/* 纪念册：一次性里程碑。截止日一过没达成，就永远错过——只有重开新档才有第二次机会 */
const MILESTONES = [
  { k:'nw30',   n:'首桶金',   dl:60,   d:'第 60 天前，净资产攒到 30 万', rw:20000,   cond:()=>netWorth() >= 300000 },
  { k:'nw100',  n:'少年得志', dl:120,  d:'第 120 天前，净资产破 100 万', rw:80000,   cond:()=>netWorth() >= 1000000 },
  { k:'tal4',   n:'满堂人才', dl:365,  d:'一周年前，收齐 4 名人才班底',  rw:50000,   cond:()=>Object.keys(S.unlockedTalents||{}).filter(k=>S.unlockedTalents[k]).length >= 4 },
  { k:'mus10',  n:'藏家之年', dl:365,  d:'一周年前，博物馆收藏 10 件',   rw:100000,  cond:()=>S.museum.length >= 10 },
  { k:'nw500',  n:'周年大考', dl:365,  d:'一周年时，净资产站上 500 万',  rw:300000,  cond:()=>netWorth() >= 5000000 },
  { k:'div10',  n:'吃息两年', dl:730,  d:'两周年前，累计股息 10 万',     rw:60000,   cond:()=>(S.divGot||0) >= 100000 },
  { k:'nw2000', n:'三年之约', dl:1095, d:'三周年时，净资产破 2000 万',   rw:2000000, cond:()=>netWorth() >= 20000000 },
  { k:'nw1e8',  n:'五年传奇', dl:1825, d:'五周年时，净资产过亿',         rw:8888888, cond:()=>netWorth() >= 100000000 }
];
function checkMilestones(){
  S.ms = S.ms || {}; S.msMiss = S.msMiss || {};
  MILESTONES.forEach(function(m){
    if(S.ms[m.k] || S.msMiss[m.k]) return;
    if(S.day <= m.dl && m.cond()){
      S.ms[m.k] = S.day;
      if(m.rw) S.money += m.rw;
      say('纪念达成【' + m.n + '】' + (m.rw ? '，奖励 ' + money(m.rw) : ''));
      sfx('rare');
    } else if(S.day > m.dl){
      S.msMiss[m.k] = true;
      say('错过了纪念【' + m.n + '】（' + m.d + '）——这一档只有重开新档才有了');
    }
  });
}
/* 纪念册弹窗：小院「偏房 · 纪念」进 */
function openAlbum(){
  S.ms = S.ms || {}; S.msMiss = S.msMiss || {};
  const yr = Math.floor((S.day - 1) / 365) + 1;
  let h = '<p class="sub center">年龄 ' + ageOf() + ' 岁 · 经营第 ' + yr + ' 个年头 · 纪念错过即失，只有新开一局才有第二次机会</p>';
  h += MILESTONES.map(function(m){
    const got = S.ms[m.k], miss = S.msMiss[m.k];
    const left = Math.max(0, m.dl - S.day);
    const st = got ? '<span class="tag y">第 ' + got + ' 天达成</span>'
      : miss ? '<span class="tag" style="color:#8a8272;border-color:#6a6255">已错过</span>'
      : '<span class="tag">还剩 ' + left + ' 天</span>';
    return '<div class="item"' + (miss ? ' style="opacity:.55"' : '') + '><span><b style="color:' +
      (got ? 'var(--gold2)' : (miss ? '#8a8272' : '#c8b88a')) + '">' + m.n + '</b>' +
      '<br><span class="sub">' + m.d + (m.rw ? ' · 赏 ' + money(m.rw) : '') + '</span></span>' + st + '</div>';
  }).join('');
  flash('纪念册', h + '<button class="btn ghost" onclick="closeMask()">合上</button>');
}
/* 生日与年度分红：每 365 天一次，生日当天结算 */
function divBonus(){ return (eq('y3') ? 0.05 : 0) + (eq('y5') ? 0.10 : 0); }
function birthday(){
  S.age = (S.age || 22) + 1;
  /* 年度分红：持有到分红日的股票按持股发息；港股红利最厚，绩差股没有 */
  const rows = [];
  Object.keys(S.hold || {}).forEach(function(code){
    const x = ALL_SEC.find(s => s.code === code), h = S.hold[code];
    if(!x || x.kind !== 'stock' || x.delist || !(x.div > 0) || !(h.shares > 0)) return;
    const got = Math.round(h.shares * x.price * x.div * (1 + divBonus()));
    if(got <= 0) return;
    S.money += got; S.divGot = (S.divGot || 0) + got;
    rows.push({ n:x.name, got:got, r:x.div });
  });
  const tot = rows.reduce((a,b)=>a+b.got, 0);
  /* 红包：年轻收家里的，立业之后轮到你给家里包 */
  let redHtml = '', redAmt = 0;
  if(S.age <= 27){ redAmt = eq('y1') ? 2576 : 1288; S.money += redAmt;
    redHtml = '<div class="item"><span>家里打来的生日红包' + (eq('y1') ? '（守店一年 · 翻倍）' : '') + '</span><b style="color:#7fbf95">+' + money(redAmt) + '</b></div>'; }
  else if(S.age >= 30){ redAmt = 1688; S.money = Math.max(0, S.money - redAmt);
    redHtml = '<div class="item"><span>给家里包的生日红包</span><b style="color:#d98a76">-' + money(redAmt) + '</b></div>'; }
  /* 独家片区的年度承包费，生日当天一起结 */
  let feeHtml = '';
  if(S.dist && S.dist.own && S.day > (S.dist.since || 0)){
    const fee = 60000;
    S.money = Math.max(0, S.money - fee);
    feeHtml = '<div class="item"><span>片区承包费 · 一年一交</span><b style="color:#d98a76">-' + money(fee) + '</b></div>';
  }
  flash('生日快乐 · ' + S.age + ' 岁',
    '<p class="center" style="font-size:15px;margin:2px 0 10px">今天是你 ' + S.age + ' 岁生日——接手快递站那天起，一年就这么过去了。</p>' +
    (tot > 0
      ? '<div class="item"><span>年度分红（持股发息' + (divBonus() ? ' · 称号加成 +' + Math.round(divBonus()*100) + '%' : '') + '）</span><b style="color:#7fbf95">+' + money(tot) + '</b></div>' +
        rows.map(function(r){ return '<div class="item" style="padding:5px 0"><span class="sub">' + r.n + ' · 股息 ' + (r.r*100).toFixed(1) + '%</span><b style="color:#7fbf95">+' + money(r.got) + '</b></div>'; }).join('')
      : '<p class="sub center">今年没有持仓分红——股票要拿满一年才领得到息。</p>') +
    redHtml + feeHtml +
    '<p class="sub center">许个愿：明年这个时候，想站在哪里？</p>' +
    '<button class="btn" onclick="closeMask()">吹蜡烛</button>');
  say(S.age + ' 岁生日' + (tot ? '，领年度分红 ' + money(tot) : '') +
    (redAmt ? (S.age <= 27 ? '，收红包 ' : '，给家里包了 ') + money(redAmt) : ''));
  checkTitles();   /* 守店一年等岁月称号，生日当天就该到手 */
  achCheck();
}
/* 年龄向生活事件：每类 90 天最多来一次，错过没有惩罚也没有奖励 */
const LIFE_EVENTS = [
  { k:'mom', minA:22, maxA:29, w:2, run:function(){
      say('妈妈来电：店里忙归忙，饭要吃，觉要睡。挂电话前，又说寄了箱吃的过来。'); } },
  { k:'classmate', minA:22, maxA:35, w:2, run:function(){
      say('老同学路过，在店里坐了一下午。临走留了句：最近「' + S.marketCat + '」的货走得不错。');
      S.marketForce = 1.25 + rnd(0, 0.3); } },
  { k:'blind', minA:26, w:3, run:function(){
      flash('有人介绍了个对象',
        '<p class="sub center" style="line-height:1.9">据说不油腻，约在周六。' +
        '可你这天本来就忙——去，还是不去？</p>' +
        '<button class="btn" onclick="lifeGo(\'blind_yes\')">去见见（花 ¥588）</button>' +
        '<button class="btn ghost" onclick="lifeGo(\'blind_no\')">改天吧，店里走不开</button>'); } },
  { k:'wed', minA:28, w:3, run:function(){
      flash('婚礼请柬',
        '<p class="sub center">老同学结婚，请你喝喜酒。红包怎么包？</p>' +
        '<button class="btn" onclick="lifeGo(\'wed_yes\')">去喝喜酒，随 ¥888</button>' +
        '<button class="btn ghost" onclick="lifeGo(\'wed_no\')">人不到，礼让人带到（¥600）</button>'); } },
  { k:'check', minA:30, w:2, run:function(){
      flash('社区体检通知',
        '<p class="sub center">社区医院提醒：这个年纪，该做次全面体检了。</p>' +
        '<button class="btn" onclick="lifeGo(\'check_yes\')">去查（¥380）</button>' +
        '<button class="btn ghost" onclick="lifeGo(\'check_no\')">最近没空，再等等</button>'); } }
];
function lifeGo(k){
  closeMask();
  if(k === 'blind_yes'){
    S.money = Math.max(0, S.money - 588);
    say(Math.random() < 0.5 ? '见面聊得还行，加了联系方式。成不成另说，至少这顿饭吃得值。'
                            : '见面聊了几句就散了。缘这东西，急不来。');
  } else if(k === 'blind_no'){
    say('你在店里拆了一晚上包裹。店是顾上了，人也没耽误——大概吧。');
  } else if(k === 'wed_yes'){
    S.money = Math.max(0, S.money - 888);
    say('喜酒喝到很晚。敬酒的时候对方说：一直记得你当年帮过忙。');
  } else if(k === 'wed_no'){
    S.money = Math.max(0, S.money - 600);
    say('礼到了人没到。席间有人问起你，说是开了家快递站，日子过得不错。');
  } else if(k === 'check_yes'){
    S.money = Math.max(0, S.money - 380);
    if(Math.random() < 0.85) say('体检结果：各项基本正常。医生嘱咐少熬夜、多喝水。');
    else { S.money = Math.max(0, S.money - 600); say('体检查出个小毛病，复查花了些钱。医生说，早发现是好事。'); }
  }
  renderAll(); saveGame();
}
/* ================= V4.41 支线：片区承包 / 老街改造 / 老周终局 =================
   这三条都是「选了就回不去」的：信息不全的时候做决定，过一百天才知道对错。 */
function distPay(){ return Math.min(900, 400 + (S.lv || 1) * 100); }      /* 独家片区每天落袋的派件费 */
function storyTick(){
  if(S.brokeLock) return;
  if(S.day % 365 === 0) return;          /* 生日那天不抢屏 */
  S.story = S.story || {};
  const d = S.day;

  /* ⓪ 主题展到点收展：先于其它支线，避免弹窗叠着 */
  if(exhCloseTick()) return;

  /* ① 片区承包：第 90 天，三年一签，这回有人跟你争 */
  if(!S.dist && !S.story.dist && d >= 90){
    S.story.dist = d;
    flash('片区要重新招投标',
      '<p class="sub" style="line-height:1.9">快递这片的承包权三年一签。通知贴出来那天，站长在门口抽烟，' +
      '说这回不止你一个人报名。</p>' +
      '<p class="sub" style="line-height:1.9">独家片区每天有派件费落袋（现在约 ' + money(distPay()) +
      '/天），代价是每年生日那天交 6 万承包费。报不上，这片往后谁爱接谁接。</p>' +
      '<button class="btn" onclick="distGo(1)">加价拿下（¥60,000）</button>' +
      '<button class="btn ghost" onclick="distGo(0)">不报了，钱留着周转</button>');
    return;
  }

  /* ② 老街改造：第 120 天，唯一能永久改动客流的事 */
  if(!S.street && !S.story.street && d >= 120){
    S.story.street = d;
    flash('老街要动一动了',
      '<p class="sub" style="line-height:1.9">街道办贴了张通知，说是「微更新」。方案有三个，' +
      '愿意牵头的那家能拿主导权——但施工这一个月，街上人得少一半。</p>' +
      '<p class="sub" style="line-height:1.9">牵头要出 8 万。做完之后整条街会不一样，租子也得跟着涨。</p>' +
      '<button class="btn" onclick="streetGo(\'lead\')">牵头（¥80,000）</button>' +
      '<button class="btn" onclick="streetGo(\'cash\')">领补偿搬走（+¥150,000）</button>' +
      '<button class="btn ghost" onclick="streetGo(\'none\')">不掺和，看他们弄</button>');
    return;
  }

  /* ③ 老周终局：认识他、有积怨或已经和解，过了一百天才轮到你做决定 */
  const R = (S.mods && S.mods.rival) || {};
  if(!S.zhou && !S.story.zhou && d >= 100 && R.met && !R.ending){
    S.story.zhou = d;
    flash('老周住院了',
      '<p class="sub" style="line-height:1.9">医院打来的电话，说老周在拍场晕过去了。他爱人说，' +
      '住院押金还差一些，店里这个月也快撑不下去。</p>' +
      '<p class="sub" style="line-height:1.9">你跟他斗了小半年。</p>' +
      '<button class="btn" onclick="zhouGo(\'help\')">垫三万医药费</button>' +
      '<button class="btn" onclick="zhouGo(\'buy\')">盘下他的店（¥120,000）</button>' +
      '<button class="btn ghost" onclick="zhouGo(\'raid\')">只收他的库房（¥40,000）</button>');
    return;
  }

  /* ④ 改造完工 / 施工中的人气，按天推进 */
  if(S.street && S.street.phase === 'work' && d >= S.street.end){
    S.street.phase = 'done';
    S.traffic = S.street.after;
    flash('老街完工了',
      '<p class="sub center" style="line-height:1.9">脚手架拆下来那天，整条街的招牌都换过了。' +
      '路灯亮起来的时候，有人在路口放了一串鞭。</p>' +
      '<p class="center" style="margin:8px 0">街区人气 <b>' + S.traffic.toFixed(2) + '×</b>　' +
      (S.street.rentUp ? '房租 <b>+20%</b>' : '房租不变') + '</p>' +
      '<p class="sub center">往后卖东西，价钱随人气走。</p>' +
      '<button class="btn" onclick="closeMask(); saveGame(); renderAll()">知道了</button>');
    saveGame(); renderAll();
  }
}
function distGo(take){
  closeMask();
  if(!take){
    S.story.distSkip = true;
    say('你没报名。一个月后新牌照挂上去，是个外区来的公司，卷帘门刷成了蓝色。');
  } else if(S.money < 60000){
    say('报名要交 6 万保证金，你手头的钱不够——这片就这么过去了。');
    S.story.distSkip = true;
  } else {
    S.money -= 60000;
    S.dist = { own:true, since:S.day };
    say('拿下了。独家片区每天派件费 ' + money(distPay()) + '，每年生日那天交 6 万承包费。');
    sfx('rare');
  }
  saveGame(); renderAll();
}
function streetGo(k){
  closeMask();
  if(k === 'lead'){
    if(S.money < 80000){ say('八万拿不出来——你站在通知前看了很久，最后没签字。'); S.street = { phase:'done', after:0.97, rentUp:false }; }
    else{
      S.money -= 80000;
      S.street = { phase:'work', end:S.day + 30, after:1.12, rentUp:true };
      S.traffic = 0.72;
      say('签了字。施工队下周进场，这一个月街上人得少一半。');
    }
  } else if(k === 'cash'){
    S.money += 150000;
    S.traffic = 0.94;
    S.street = { phase:'done', after:0.94, rentUp:false, left:true };
    say('补偿款到账 15 万。老街往后不是原来那条街了——你把招牌摘下来，搬去了三条街外。');
  } else {
    const up = Math.random() < 0.5;
    S.street = { phase:'work', end:S.day + 30, after: up ? 1.04 : 0.97, rentUp:false };
    say('你没掺和。施工队照样进场，只是你家门口那段排在最后。');
  }
  saveGame(); renderAll();
}
function zhouGo(k){
  closeMask();
  const R = (S.mods && S.mods.rival) || {};
  if(k === 'help'){
    if(S.money < 30000){ say('三万块你拿不出来。后来听说他儿子把车卖了。'); S.zhou = { k:'none' }; }
    else{
      S.money -= 30000;
      S.zhou = { k:'help' };
      S.traffic = Math.min(1.25, hood() + 0.03);
      say('你把押金垫了。老周出院那天，他爱人提了一篮鸡蛋站在店门口，什么也没说。');
      say('街上的人开始愿意把东西往你这儿送——街区人气 +0.03。');
    }
    R.peace = true; R.ending = 'help';
  } else if(k === 'buy'){
    if(S.money < 120000){ say('十二万盘不下来。他的店后来被一个做餐饮的租走了。'); S.zhou = { k:'none' }; }
    else{
      S.money -= 120000;
      S.zhou = { k:'buy' };
      S.traffic = Math.min(1.25, hood() + 0.05);
      const got = zhouLoot(3);
      S.store = S.store || [];
      got.forEach(function(it){ if(S.store.length < S.storeCap) S.store.push(it); else S.money += Math.round(it.base * 1.2); });
      say('店盘下来了。他的老客跟着过来，人气 +0.05；库房里剩下 ' + got.length + ' 件货，都归你。');
      sfx('rare');
    }
    R.ending = 'buy';
  } else {
    if(S.money < 40000){ say('四万也拿不出来。你在他店门口站了会儿，走了。'); S.zhou = { k:'none' }; }
    else{
      S.money -= 40000;
      S.zhou = { k:'raid' };
      S.traffic = Math.max(0.85, hood() - 0.05);
      const got = zhouLoot(3);
      S.store = S.store || [];
      got.forEach(function(it){ if(S.store.length < S.storeCap) S.store.push(it); else S.money += Math.round(it.base * 1.2); });
      say('库房清了，三件货装上车。钱是省下来了，街上有人背后说：这时候还去扒人家的底。');
      say('街区人气 -0.05。');
    }
    R.hard = true; R.ending = 'raid';
  }
  if(S.mods) S.mods.rival = R;
  saveGame(); renderAll();
}
/* 老周库房里的货：珍品池随机，按当前行情折一成 */
function zhouLoot(n){
  const pool = (COURIER_POOL.find(function(r){ return r.tier === '珍品' || r.tier === 'treasure'; }) || {}).items || [];
  const out = [];
  for(let i = 0; i < n; i++){
    const it = pool.length ? pick(pool) : { n:'旧木匣', v:[1200, 3000], a:'brick', photo:'wood' };
    const base = Math.round(rnd(it.v[0], it.v[1]) * 1.9);
    out.push({ name:it.n, base:base, art:it.a, map:'旧货街' });
  }
  return out;
}

function lifeTick(){
  if(S.brokeLock) return;
  S.lifeCD = S.lifeCD || {};
  const cands = LIFE_EVENTS.filter(function(e){
    return ageOf() >= e.minA && (!e.maxA || ageOf() <= e.maxA) && (S.lifeCD[e.k] || 0) <= S.day - 90;
  });
  if(!cands.length || Math.random() > 0.085) return;
  let sum = 0; cands.forEach(function(e){ sum += e.w; });
  let r = Math.random() * sum, ev = cands[0];
  for(const e of cands){ r -= e.w; if(r <= 0){ ev = e; break; } }
  S.lifeCD[ev.k] = S.day;
  ev.run();
}
function checkTalentUnlocks(){
  S.unlockedTalents = S.unlockedTalents || {};
  const A = S.ach || {};
  const RULES = [
    { k:'appraiser', ok:A.dex12,   msg:'成就解锁人才【鉴宝老师傅】：可在「我的」页上阵' },
    { k:'hunter',  ok:A.unbox25,  msg:'成就解锁人才【寻宝猎手】：可在「我的」页上阵' },
    { k:'agent',   ok:A.auc1,     msg:'成就解锁人才【拍卖经纪人】：可在「我的」页上阵' },
    { k:'fixer',   ok:(S.stats.bad||0) >= 12, msg:'成就达成【修复大师】：可在「我的」页上阵' },
    { k:'blacker', ok:(S.stats.black||0) >= 3, msg:'成就达成【黑市商人】：可在「我的」页上阵' }
  ];
  RULES.forEach(function(r){
    if(!S.unlockedTalents[r.k] && r.ok){ S.unlockedTalents[r.k] = true; say(r.msg); sfx('rare'); }
  });
}
function equipTitle(k){ S.title = (S.title === k) ? null : k; sfx('click'); closeMask(); renderAll(); }

/* ================= 工具 ================= */
const $ = s => document.querySelector(s);
const rnd = (a,b) => Math.random()*(b-a)+a;
const int = (a,b) => Math.floor(rnd(a,b+1));
const pick = a => a[Math.floor(Math.random()*a.length)];
function money(n){
  if(!isFinite(n)) n = 0;
  const neg = n < 0; n = Math.abs(Math.round(n));
  if(n < 1e4) return (neg?'-':'') + '¥' + n.toLocaleString('zh-CN');
  const U = [[1e16,'京'],[1e12,'兆'],[1e8,'亿'],[1e4,'万']];
  for(const [v,u] of U) if(n >= v) return (neg?'-':'') + '¥' + (n/v).toFixed(2) + u;
}
const clone = o => JSON.parse(JSON.stringify(o));

const IMG = {"home": "https://YOUR_CDN_DOMAIN/bbt/home.png","courier": "https://YOUR_CDN_DOMAIN/bbt/courier.png","auction": "https://YOUR_CDN_DOMAIN/bbt/auction.png","museum": "https://YOUR_CDN_DOMAIN/bbt/museum.png",
  "store": "https://YOUR_CDN_DOMAIN/bbt/store.png","hall": "https://YOUR_CDN_DOMAIN/bbt/hall.png","market": "https://YOUR_CDN_DOMAIN/bbt/market.png","harbor": "https://YOUR_CDN_DOMAIN/bbt/harbor.png","box1": "https://YOUR_CDN_DOMAIN/bbt/box1.png","box2": "https://YOUR_CDN_DOMAIN/bbt/box2.png","box3": "https://YOUR_CDN_DOMAIN/bbt/box3.png","kline": "https://YOUR_CDN_DOMAIN/bbt/kline.png","av1": "https://YOUR_CDN_DOMAIN/bbt/av1.png","av2": "https://YOUR_CDN_DOMAIN/bbt/av2.png","av3": "https://YOUR_CDN_DOMAIN/bbt/av3.png","av4": "https://YOUR_CDN_DOMAIN/bbt/av4.png","av5": "https://YOUR_CDN_DOMAIN/bbt/av5.png","av6": "https://YOUR_CDN_DOMAIN/bbt/av6.png","hs1": "https://YOUR_CDN_DOMAIN/bbt/hs1.png","hs2": "https://YOUR_CDN_DOMAIN/bbt/hs2.png","hs3": "https://YOUR_CDN_DOMAIN/bbt/hs3.png","stage": "https://YOUR_CDN_DOMAIN/bbt/stage.png","park": "https://YOUR_CDN_DOMAIN/bbt/park.png"};

/* ---- 内联 SVG 插画 ---- */
function iconMuseum(){
  return '<svg viewBox="0 0 100 100" class="illo">' +
    '<path d="M18 34 L50 18 L82 34" fill="none" stroke="#d8a441" stroke-width="3"/>' +
    '<rect x="22" y="36" width="56" height="34" fill="#241f18" stroke="#3a322a" stroke-width="2"/>' +
    '<rect x="30" y="42" width="16" height="20" rx="2" fill="none" stroke="#8fa8b0" stroke-width="1.5"/>' +
    '<rect x="54" y="42" width="16" height="20" rx="2" fill="none" stroke="#8fa8b0" stroke-width="1.5"/>' +
    '<rect x="26" y="72" width="48" height="4" fill="#3a322a"/></svg>';
}

function banner(key,title,sub){
  /* 插画跟随地图主题调色，营造换图氛围 */
  const t = MAPS[S.map] && MAPS[S.map].theme;
  const f = t && t.bannerFilter ? ' style="filter:' + t.bannerFilter + '"' : '';
  return '<div class="banner"><img src="'+IMG[key]+'" alt=""'+f+'><div class="cap"><b>'+title+'</b><span>'+sub+'</span></div></div>';
}

/* ================= 状态 ================= */
let S = {};
let shownMoney = null;
const SAVE_KEY = 'ckpm_v18_save';
const TABS = ['hall','market','ach','me','courier','auction','museum','store','invest'];
const SCENE_TABS = ['courier','auction','museum','store','invest'];  /* 从园区热区进入的二级场景 */
const SCENE_NAMES = { courier:'快递驿站', auction:'拍卖行', museum:'博物馆', store:'私人库房', invest:'交易所' };
const AUCTION_EVERY = 2;   /* 拍卖会每 2 天开一场（V4.1：胜场攒得更快，地图链不至于卡死） */
/* 3D 立体小人贴图（透明背景）：0 布衣学徒 / 1 绸缎掌柜 / 2 皮衣大亨，园区广场换装用 */
const CHARS = [
  "",
  "",
  ""
];
/* 女性版 3D 小人贴图：0 布衣学徒 / 1 绸缎掌柜 / 2 鎏金大亨（与男性版同档对应） */
const CHARS_F = [
  "",
  "",
  ""
];
const OUTFITS = [
  {n:'布衣学徒', need:0,     d:'初始造型 · 一身粗布，兜里揣着全部家当'},
  {n:'绸缎掌柜', need:10000, d:'净资产满 1 万解锁 · 掌柜长衫，折扇轻摇'},
  {n:'鎏金大亨', need:100000,d:'净资产满 10 万解锁 · 皮衣金链，雪茄叼嘴'}
];

function freshState(){
  return {
    v18:true, money:START_MONEY, day:1, lv:1, free:3, fortune:null, fortuneSeen:false,
    didWork:false, sound:true, talent:null,
    name:'无名仓主', repo:'老城西仓', av:0, outfit:0, gender:'m',
    map:'home', unlocked:{home:true}, winsByMap:{home:0,area:0,cont:0,air:0,customs:0,old:0,rich:0,sea:0,anti:0},
    unboxCount:0, museum:[], store:[], storeCap:6, dayCourier:0, dayAuction:0, dayOther:0,
    dex:{}, megaCount:0, ptsBank:3,
    streak:0, offers:[], auction:null, loot:null,
    market:1, marketCat:'杂项', marketForce:null,
    invest:[], ach:{}, brokeLock:false,
    /* 称号 / 人才扩展 / 套装 / 委托 / 机遇 */
    titles:{}, title:null, team:null, unlockedTalents:{}, talentLv:{},
    stats:{bad:0, black:0, recover:0, bargainWins:0, bestMult:0, myth:0, commDone:0},
    commission:null, freeRepo:false, discount:null,
    age:22, divGot:0, ms:{}, msMiss:{}, lifeCD:{},
    /* V4.41 街区与支线：traffic 是整条老街的人气系数（影响卖价），
       dist 片区承包、street 老街改造、zhou 老周终局、exh 主题展 */
    traffic:1, dist:null, street:null, zhou:null, exh:{}, exhPerm:0, story:{}, econ:'balanced',
    log:[]
  };
}

/* ================= V4.2 存档槽位（3 槽）+ 开局立契 ================= */
const SLOT_KEYS = ['ckpm_slot_1','ckpm_slot_2','ckpm_slot_3'];
const CUR_KEY  = 'ckpm_cur_slot';
let BOOT_SLOT = 0, BOOT_GENDER = 'm';

function curSlot(){
  try{ const v = parseInt(localStorage.getItem(CUR_KEY), 10); return (v >= 0 && v < 3) ? v : 0; }catch(e){ return 0; }
}
function readSlot(i){
  try{
    const t = localStorage.getItem(SLOT_KEYS[i]); if(!t) return null;
    const o = JSON.parse(t); return (o && o.v18) ? o : null;
  }catch(e){ return null; }
}
function writeSlot(i, data){
  try{ localStorage.setItem(SLOT_KEYS[i], JSON.stringify(data)); }catch(e){}
}
function slotWorth(o){
  if(!o) return 0;
  const mw = (o.museum || []).reduce(function(a,b){ return a + (b.value||0); }, 0);
  const sw = (o.store  || []).reduce(function(a,b){ return a + (b.base ||0); }, 0);
  return (o.money||0) + mw + sw;
}
/* 行情快照：股票/基金的价格与走势不在 S 里（是全局模块变量），必须单独存，
   否则重开页面价格会重新随机，持仓 100 万可能一夜之间"缩水"成 20 万 */
function secSnapshot(){
  return (typeof ALL_SEC !== 'undefined' ? ALL_SEC : []).map(function(x){
    return { c:x.code, p:x.price, b:(x.base0 == null ? x.price : x.base0), h:(x.hist || []).slice(-40),
             a:x.alpha, t:x.alphaT, o:x.dayOpen, hi:x.dayHi, lo:x.dayLo };   /* 基金经理超额、任期、当日开高低一并存档 */
  });
}
function secRestore(o){
  if(!o || !Array.isArray(o._sec) || typeof ALL_SEC === 'undefined') return;
  o._sec.forEach(function(r){
    const x = ALL_SEC.find(function(s){ return s.code === r.c; });
    if(!x) return;
    if(typeof r.p === 'number' && r.p > 0) x.price = r.p;
    if(typeof r.b === 'number' && r.b > 0) x.base0 = r.b;
    if(Array.isArray(r.h) && r.h.length) x.hist = r.h.slice();
    if(typeof r.a === 'number') x.alpha = r.a;
    if(typeof r.t === 'number') x.alphaT = r.t;
    if(typeof r.o === 'number' && r.o > 0) x.dayOpen = r.o;
    if(typeof r.hi === 'number' && r.hi > 0) x.dayHi = r.hi;
    if(typeof r.lo === 'number' && r.lo > 0) x.dayLo = r.lo;
  });
  delete o._sec;   /* 不留在存档里，避免层层套娃 */
}
function saveGame(){
  if(typeof S._slot !== 'number') S._slot = curSlot();
  const snap = Object.assign({}, S);
  snap._sec = secSnapshot();
  writeSlot(S._slot, snap);
}
function loadGame(){
  const o = readSlot(curSlot());
  if(o){ secRestore(o); return o; }
  /* 兼容 V4.1 及更早的单档：直接吞进当前槽 */
  try{
    const t = localStorage.getItem(SAVE_KEY);
    if(t){ const d = JSON.parse(t); if(d && d.v18){ writeSlot(curSlot(), d); localStorage.removeItem(SAVE_KEY); secRestore(d); return d; } }
  }catch(e){}
  return null;
}

function netWorth(){
  /* 持仓（股票/基金）与房产也要计入净资产，否则买完资产净资产反而变少、解锁条件永远卡住 */
  /* 藏品按可变现口径计：孤品买进时按「你付的钱」入账，别让「低价拍下」白送一笔净资产 */
  return S.money + S.museum.reduce((a,b)=>a+(b.nw != null ? b.nw : b.value),0) +
         S.store.reduce((a,b)=>a+(b.nw != null ? b.nw : b.base),0) + invHoldValue();
}

function newGame(opts){
  const o = opts || {};
  S = freshState();
  S._slot = (typeof o.slot === 'number') ? o.slot : curSlot();
  if(o.name)   S.name   = o.name;
  if(o.repo)   S.repo   = o.repo;
  if(o.gender){ S.gender = o.gender; S.av = (o.gender === 'f') ? 1 : 0; }
  S.fortune = rollFortune();                    /* V4.1：每个新档重新求签 */
  applyEconParam();                             /* V4.47：?econ=rich / ?econ=balanced 直接指定手感 */
  const _fd = FORTUNES.find(function(x){ return x.k === S.fortune.k; });
  if(_fd) S.money = Math.round(START_MONEY * _fd.cash);
  /* 新开一局：市场上不该留着上一局的退市、戴帽记录 */
  if(typeof ALL_SEC !== 'undefined') ALL_SEC.forEach(function(x){
    if(x.delist || x.st || x.halt){ relistStock(x, true); }
    x.fin = int(52, 92); x.risk = 0; x.fraud = 0; x.trLeft = 0; x.vs = 1; x.dayGap = 0;
  });
  rollMarket(true);
  uniqSync();     /* V4.44：孤品是否还在你手里，卖了/被偷了就回到市面 */
  rollOffers();
  say('继承了社区快递站，手里只剩 ' + money(S.money) + '。');
  say('每天有 1 个免费包裹，其余自己标价买——手气差也亏得慢，余额过低有补贴托底，攒够了去解锁城市仓储地图。');
  pickTalent();
  renderAll();
}

function resumeGame(){
  const sv = loadGame();
  if(!sv){ newGame(); return; }
  S = sv;
  applyEconParam();   /* V4.47：带 ?econ=rich 打开旧档，也照样切过去 */
  S.auction = null; S.loot = null; delete S._pending; delete S._quick;
  delete S._black; delete S._visitor;   /* 当日瞬态事件不跨页存活，防止死引用挡住上门收购 */
  if(!TALENTS[S.talent]) S.talent = null;  /* 旧档 talent 键失效时重选 */
  /* 旧档博物馆日票按新规则（估值 1/15）迁移重算 */
  S.museum.forEach(function(m){ m.ticket = Math.max(2, Math.round((m.value||0)/15)); });
  /* 旧档补齐新系统字段：图鉴 / 成就 / 大奖计数 / 上门收购流水 */
  S.dex = S.dex || {}; S.ach = S.ach || {};
  S.megaCount = S.megaCount || 0; S.dayOther = S.dayOther || 0;
  /* V4.1 旧档迁移：缺失运势就补一签（旧档不再弹窗，避免每次读档打扰） */
  if(!S.fortune || !FORTUNES.some(function(f){ return f.k === S.fortune.k; })){
    S.fortune = rollFortune(); S.fortuneSeen = true;
  }
  if(typeof S.ptsBank !== 'number') S.ptsBank = 3;  /* 旧档补战术点存量 */
  /*  旧档迁移：称号 / 人才双上阵 / 套装 / 委托 / 机遇 */
  S.titles = S.titles || {}; S.title = S.title || null;
  S.unlockedTalents = S.unlockedTalents || {};
  S.talentLv = S.talentLv || {};
  /* V3.6 人才解锁规则收紧：初始人才只保留已达成对应成就的（旧档一次性迁移） */
  if(!S.talV2){
    S.talV2 = true;
    const _A = S.ach || {};
    if(!_A.unbox25 && S.talent !== 'hunter') delete S.unlockedTalents.hunter;
    if(!_A.auc1    && S.talent !== 'agent')  delete S.unlockedTalents.agent;
    /* 团队里被收回的人才自动卸下，至少保留开局所选 */
    if(Array.isArray(S.team)){ S.team = S.team.filter(k => S.unlockedTalents[k] || k === S.talent); if(!S.team.length && S.talent) S.team = [S.talent]; }
  }
  S.stats = Object.assign({bad:0, black:0, recover:0, bargainWins:0, bestMult:0, myth:0, commDone:0}, S.stats || {});
  /* V4.13 旧档补齐：板块轮动与连霉保底 */
  if(!S.secRole || typeof S.regimeLeft !== 'number' || !S.regimeLeft) rollSecRegime(true);
  /* V4.14 旧档补齐：昨收基准（没有就用当前价，今日涨跌先归零，不凭空跳一下） */
  if(!S.secPrev || typeof S.secPrev !== 'object'){
    S.secPrev = {};
    if(typeof ALL_SEC !== 'undefined') ALL_SEC.forEach(function(x){
      S.secPrev[x.code] = x.price; x.dayOpen = x.price; x.dayHi = x.price; x.dayLo = x.price;
    });
  }
  if(!S.pity) S.pity = { miss:0 };
  /* V4.39 旧档补齐：股票财务健康度 / 流通盘 / 涨跌停 / T+1 锁定股数 */
  secInit();
  /* V4.17 旧档补齐：馆藏升级次数（老档一律视为还没用过） */
  (S.museum || []).forEach(function(m){ if(typeof m.swap !== 'number') m.swap = 0; });
  S.commission = S.commission || null; S.freeRepo = !!S.freeRepo;
  if(typeof S.discount !== 'number') S.discount = null;
  if(!Array.isArray(S.team)) S.team = S.talent ? [S.talent] : null;
  if(S.team){ S.team = S.team.filter(k => TALENTS[k]); if(!S.team.length) S.team = null; }
  /* 极旧档缺失的地图/基础字段兜底 */
  /* 旧版 3 图存档（city/port）迁移到 V3.2 九图键位，避免进度丢失 */
  const MAP_ALIAS = { city:'area', port:'cont' };
  if(MAP_ALIAS[S.map]) S.map = MAP_ALIAS[S.map];
  if(S.unlocked) Object.keys(MAP_ALIAS).forEach(function(k){ if(S.unlocked[k]){ S.unlocked[MAP_ALIAS[k]] = true; delete S.unlocked[k]; } });
  if(S.winsByMap) Object.keys(MAP_ALIAS).forEach(function(k){ if(typeof S.winsByMap[k] === 'number'){ const t = MAP_ALIAS[k]; S.winsByMap[t] = Math.max(S.winsByMap[t]||0, S.winsByMap[k]); delete S.winsByMap[k]; } });
  if(S.pools) Object.keys(MAP_ALIAS).forEach(function(k){ if(S.pools[k]){ S.pools[MAP_ALIAS[k]] = S.pools[k]; delete S.pools[k]; } });
  if(!MAPS[S.map]) S.map = 'home';
  if(!S.unlocked || !S.unlocked.home) S.unlocked = {home:true};
  if(!S.winsByMap) S.winsByMap = {home:0};
  MAP_ORDER.forEach(function(k){ if(typeof S.winsByMap[k] !== 'number') S.winsByMap[k] = 0; });
  if(typeof S.free !== 'number') S.free = 1;   /* 旧档字段兜底（已不再参与计价） */
  if(typeof S.boxUsed !== 'number') S.boxUsed = 0;
  S.probeLv = S.probeLv || {};
  S.pools = S.pools || {};
  Object.keys(S.pools).forEach(function(k){ if(!MAPS[k] || !Array.isArray(S.pools[k])) delete S.pools[k]; });
  if(!Array.isArray(S.offers)) S.offers = [];
  if(!Array.isArray(S.museum)) S.museum = [];
  if(!Array.isArray(S.store)) S.store = [];
  if(!Array.isArray(S.invest)) S.invest = [];
  if(!Array.isArray(S.log)) S.log = [];
  /* 清洗存量脏日志：旧版反复读档写进去的「已恢复存档」重复条目全部清掉，相邻重复也压成一条 */
  var _logRaw = S.log.length;
  S.log = S.log.filter(function(t){
    return !/^<b>(已恢复存档|接着上次)/.test(t);
  });
  S.log = S.log.filter(function(t, i){ return i === 0 || t !== S.log[i - 1]; });
  var _logCleaned = S.log.length !== _logRaw;   /* 清掉了脏条目就把干净日志写回存档 */
  if(typeof S.market !== 'number') S.market = 1;
  if(!S.marketCat) S.marketCat = '杂项';
  if(typeof S.storeCap !== 'number') S.storeCap = 6;
  /* 名片：旧档补头像与名字 */
  if(typeof S.name !== 'string' || !S.name) S.name = '无名仓主';
  if(typeof S.repo !== 'string' || !S.repo) S.repo = '老城西仓';
  if(typeof S._slot !== 'number') S._slot = curSlot();
  if(typeof S.av !== 'number') S.av = 0;
  if(typeof S.outfit !== 'number') S.outfit = 0;
  if(S.gender !== 'f') S.gender = 'm';
  /* 读档只在滚动条提示，不写进操作记录——反复读档不会把记录刷满同一句 */
  tickerShow('已恢复存档 · 第 ' + S.day + ' 天，现金 ' + money(S.money), false);
  if(!S.team) pickTalent();
  if(_logCleaned) saveGame();   /* 脏日志清掉后立刻落盘，别让旧数据一直躺在存档里 */
  renderAll();
  if(S._grandWin) setTimeout(tryGrandShow, 900);   /* 上次没来得及收的全收集大奖，进游戏后补上 */
}

function say(t, gold){
  S.log.unshift('<b>' + t + '</b>'); S.log = S.log.slice(0,40);
  tickerShow(t, gold || /稀有|成就|成交|拍得|解锁|爆发|神话|走出生|补贴|捡到/.test(t));
}
let tickerLockUntil = 0;   /* 大奖循环播报期间，普通消息不抢占弹幕 */
function tickerShow(t, gold, loop){
  const tk = document.getElementById('ticker'); if(!tk) return;
  if(Date.now() < tickerLockUntil && !loop) return;
  if(loop) tickerLockUntil = Date.now() + 30000;
  tk.innerHTML = '<span class="tmsg'+(gold ? ' gold' : '')+(loop ? ' loop mega' : '')+'">'+t+'</span>';
}
/* 超级大奖：循环滚动的恭喜播报 */
function tickerCelebrate(t){
  tickerShow(t, true, true);
}

/* 房租与开箱收益大体相抵，挂机不赚大钱，想翻身得去拍场 */
/* ================= V4.44 孤品：世上只有一件 =================
   普通拍品是「这一类东西」，孤品是「这一件东西」。
   全服只有一件：被你拍下就进你的库房或博物馆，拍场从此不再挂它；
   只有你自己把它卖了、或者馆里那件被人撬窗偷走，它才会重新流回市面。
   每转一手，市面上就多一个故事——下次再挂出来，起拍价跟着抬。 */
const UNIQUES = [
  { k:'mirror', n:'双鱼纹铜镜 · 汉', art:{a:'mirror'}, v:[400000,600000],
    story:'镜背两条鱼首尾相接，中间一道裂，用锡补过。补的人显然舍不得扔。',
    src:'汉 · 青铜' },
  { k:'watch', n:'铁路纪念怀表 · 编号 001', art:{a:'mirror'}, v:[550000,800000],
    story:'表盖内侧刻着「一九三六 · 津浦线通车」，001 号。发条还能走，就是每天慢四分钟。',
    src:'民国 · 铜镀镍' },
  { k:'ridge', n:'带铭文的脊兽 · 一只', art:{a:'brick'}, v:[800000,1200000],
    story:'同一批屋脊兽里只有这一只底座刻了字：「窑户王三，为母祈福」。其余的全是素面。',
    src:'明 · 琉璃' },
  { k:'slip', n:'战国木牍 · 一封家书', art:{a:'books'}, v:[1000000,1500000],
    story:'二十七枚木牍，字迹被水泡过一半。能认出的那句是：粟一石，勿念。',
    src:'战国 · 木' },
  { k:'river', n:'《寒江独钓》· 沈砚秋', art:{photo:'fan'}, v:[1600000,2200000],
    story:'沈砚秋一生只画过三张雪景，这是最后一张。画完第二年，他就瞎了。',
    src:'民国 · 绢本设色' },
  { k:'codex', n:'手抄《营造法式》残卷', art:{a:'books'}, v:[2000000,2800000],
    story:'抄本，不是刻本。抄的人把「材分八等」画成了图，墨线比正文还细。',
    src:'清 · 抄本' },
  { k:'censer', n:'錾金铜炉 · 内造款', art:{a:'rustpot'}, v:[2600000,3600000],
    story:'炉底四个字「内府制造」，錾得很深。香灰没清干净，还带着一点沉香味。',
    src:'清 · 铜鎏金' },
  { k:'beads', n:'翡翠朝珠 · 一百零八颗', art:{a:'jade'}, v:[3000000,4200000],
    story:'一百零八颗，一颗不少。当年被拆散卖过，后来有人一颗一颗又凑了回来。',
    src:'清 · 翡翠' },
  { k:'ding', n:'定窑白釉盘口瓶', art:{a:'vase'}, v:[3800000,5200000],
    story:'釉色像凝住的牛奶，瓶口有一道窑裂。定窑的窑裂，反而是它的身份证。',
    src:'北宋 · 定窑' },
  { k:'pine', n:'《万松图》长卷 · 云间老人', art:{photo:'fan'}, v:[5000000,7000000],
    story:'七米长，画了一万棵松。最后一棵是枯的，题跋只有两个字：画完了。',
    src:'明 · 纸本水墨' },

  /* ---- 传世档：到这一步就不是「一件古董」，是一段历史本身 ----
     只在后期、且身家真的到了那个数才可能挂上拍场。 */
  { k:'ding2', n:'商 · 青铜方鼎「子子孙孙永宝用」', art:{a:'rustpot'}, v:[100000000,130000000], legend:1,
    story:'出土时鼎腹里还封着一层土，清干净才发现内壁也铸了字。外面一遍，里面一遍，像怕人看不见。',
    src:'商晚期 · 青铜' },
  { k:'snow', n:'五代 · 《江山雪霁图》无款', art:{photo:'scroll'}, v:[120000000,160000000], legend:1,
    story:'无款，无印，只在左下角留了一枚收藏印，磨得只剩半个字。看绢的织法，是五代的东西。',
    src:'五代 · 绢本水墨' },
  { k:'blue', n:'元 · 至正青花双耳瓶', art:{a:'vase'}, v:[160000000,220000000], legend:1,
    story:'至正青花，全世界数得过来的就那么几件。这一件口沿磕过一块，修补的人没用泥，用了金。',
    src:'元 · 景德镇窑' },
  { k:'bell', n:'战国 · 错金银编钟 · 九件', art:{a:'rustpot'}, v:[200000000,280000000], legend:1,
    story:'九件一套，少了一件。缺的是最大的那口——据说当年被人抬走，当了煮饭的锅。',
    src:'战国 · 青铜错金银' }
];
const UNIQ_TIP = '孤品 · 世上仅此一件';
function uniqOf(k){ return UNIQUES.filter(function(u){ return u.k === k; })[0]; }
function uniqOfName(n){ return UNIQUES.filter(function(u){ return u.n === n; })[0]; }
function uniqState(k){
  S.uniq = S.uniq || {};
  if(!S.uniq[k]) S.uniq[k] = {};
  return S.uniq[k];
}
/* 现在在谁手里：博物馆 / 库房 / 都不在（= 在市面上流转） */
function uniqWhere(k){
  const u = uniqOf(k); if(!u) return null;
  if((S.museum || []).some(function(m){ return m.name === u.n; })) return 'museum';
  if((S.store || []).some(function(m){ return m.name === u.n; })) return 'store';
  return null;
}
/* 转过几手就抬高几成，最多 +60% */
function uniqMul(k){ return 1 + Math.min(0.6, (uniqState(k).fame || 0) * 0.12); }
function uniqEst(u){
  return Math.round((u.v[0] + (u.v[1] - u.v[0]) * 0.35) * uniqMul(u.k) / 10000) * 10000;
}
/* 能挂上拍场的：不在你手里、也没被别的藏家收走 */
function uniqPool(){
  return UNIQUES.filter(function(u){
    const m = uniqState(u.k);
    return !m.gone && !uniqWhere(u.k);
  });
}
/* 孤品直售按估值九折：行里认这件，但不会让你拍下转身就套利 */
function uniqCashOf(o){
  const est = (o && o.base) || 0;
  let v = est * 0.9;
  const u = uniqOfName(o && o.name);
  if(u){
    const m = uniqState(u.k);
    /* 行里最多按你当初付的价加一成收——拍下转身就卖的套利，路到这里为止 */
    if(m.paid > 0) v = Math.min(v, m.paid * 1.10);
  }
  return Math.round(v / 100) * 100;
}
/* 记进净资产的口径：孤品按「你实际花的钱」算，低价拍下来不等于凭空多一笔身家 */
function uniqCostOf(k, est){
  const m = uniqState(k);
  if(m.paid > 0) return m.paid;
  return Math.round((est || 0) * 0.9 / 100) * 100;
}
/* 传世档起拍压到四成：一亿的东西没人会拿五成半现钱上桌 */
function uniqBaseRatio(u){ return (u && u.legend) ? 0.40 : 0.55; }
function uniqOffer(u){
  const est = uniqEst(u), st = uniqState(u.k);
  st.seen = st.seen || S.day;
  return {
    name:u.n, base:est, art:itemArt(u.art), paint:null, uniq:u.k, est:est, used:false,
    legend:!!u.legend,
    gtag:u.legend
      ? '<span class="tag y" style="letter-spacing:1px">传世孤品</span>'
      : '<span class="tag y">' + UNIQ_TIP + '</span>',
    tier:{ name:u.n, base:Math.max(1000, Math.round(est * uniqBaseRatio(u) / 1000) * 1000), est:[est, est] }
  };
}
/* 每日校准：东西从你手里消失了（卖了 / 被偷 / 被泡了），就记一次转手，回到市面 */
function uniqSync(){
  UNIQUES.forEach(function(u){
    const m = uniqState(u.k);
    if(m.gone) return;
    const here = !!uniqWhere(u.k);
    if(m.inhand && !here){ m.fame = (m.fame || 0) + 1; m.back = S.day; }
    m.inhand = here;
    if(m.hold && S.day - m.hold > 1) m.hold = 0;
  });
}
/* 明确丢了一件孤品：记转手、记失窃，之后它会重新出现在拍场上 */
function uniqLose(name, why){
  const u = uniqOfName(name); if(!u) return;
  const m = uniqState(u.k);
  m.fame = (m.fame || 0) + 1; m.back = S.day; m.hold = 0;
  if(why === 'stolen') m.stolen = S.day;
}
/* 孤品名录：博物馆页那张表 */
function uniqCardHTML(){
  const mine = UNIQUES.filter(function(u){ return uniqWhere(u.k); }).length;
  const legendN = UNIQUES.filter(function(u){ return u.legend; }).length;
  const rows = UNIQUES.slice().sort(function(a,b){ return (b.legend?1:0) - (a.legend?1:0); }).map(function(u){
    const m = uniqState(u.k), w = uniqWhere(u.k);
    let st, c = '#a89b84', note = '';
    if(w === 'museum'){
      const it = (S.museum || []).filter(function(x){ return x.name === u.n; })[0] || {};
      st = '馆藏'; c = '#d8b45c'; note = '日票 +' + money(uniqTicketOf(it.value || uniqEst(u)));
    } else if(w === 'store'){
      st = '库房'; c = '#d8b45c'; note = '估值 ' + money(uniqEst(u));
    } else if(m.gone){
      st = '被收走'; c = '#6f665a'; note = '第 ' + m.gone + ' 天，某位藏家拍下后再没露面';
    } else if(m.stolen){
      st = '失窃'; c = '#c8543f'; note = '第 ' + m.stolen + ' 天失窃 · 坊间或有流转';
    } else if(m.seen){
      st = '流转在外'; c = '#9a8f7c'; note = '第 ' + m.seen + ' 天曾挂上拍场 · 估值 ' + money(uniqEst(u));
    } else {
      st = '未现世'; c = '#7d7466'; note = '还没人见过它';
    }
    return '<div class="item"><span><b style="color:' + (w ? '#e8dcc0' : '#c2b8a4') + '">' + u.n + '</b>' +
      (u.legend ? ' <span class="tag y" style="font-size:10px">传世</span>' : '') +
      '<br><span class="sub">' + u.src + ' · ' + u.story + '</span></span>' +
      '<span class="sub" style="text-align:right;color:' + c + ';min-width:76px">' + st +
      '<br><span style="font-size:10px">' + note + '</span></span></div>';
  }).join('');
  return '<div class="card"><h3>孤品名录 <span class="tag ' + (mine ? 'y' : '') + '">' + mine + ' / ' + UNIQUES.length + ' 件在手</span></h3>' +
    '<p class="sub" style="margin:0 0 6px;line-height:1.8">世上只有一件。拍下来就是你的，拍场从此不再挂它；' +
    '只有你把它卖了、或者馆里那件被人撬窗偷走，它才会重新流回市面——而且每转一手，价钱就抬一档。</p>' +
    '<p class="sub" style="margin:0 0 8px;line-height:1.8;color:#b8a882">其中 ' + legendN +
    ' 件是<b>传世档</b>：估值上亿，只在走到后半程、身家过了一亿（够收山）之后，行里才肯拿给你看。</p>' +
    rows + '</div>';
}
/* 孤品门票封顶：镇馆之宝能带人流，但不该变成印钞机 */
function uniqTicketOf(v){ return Math.min(8000, Math.max(2, Math.round((v || 0) / 15))); }   /* 孤品门票封顶 */

/* ================= V4.41 博物馆主题展 =================
   跟「套装」不是一个东西：套装看的是你手上有什么，展看的是你馆里摆着什么。
   主动办展要花布展费、占 30 天，期间门票涨，闭展后永久加一点。 */
const EXHIBITS = [
  { k:'luggage', n:'一九九八年的行李', fee:8000,  boost:1.6, perm:0.03,
    need:['旧书三本','保温杯','折叠雨伞','毛绒玩偶'],
    tip:'一个要去南方打工的人，把家当打包寄回老家。包裹在站里放了二十年，收件人没来取。',
    story:'布展那天下了雨。你在展签最后写了一句：他一直没来取。第二天有人在留言本上写，"我哥那年也是这么走的"。' },
  { k:'factory', n:'厂里的最后一批', fee:12000, boost:1.65, perm:0.04,
    need:['老式台灯','旧工具箱','旧自行车','掉漆柜子'],
    tip:'国营厂改制，车间主任把最后几样东西托人寄走。收件地址是一片现在已经拆掉的宿舍区。',
    story:'来了个头发花白的老人，在展柜前站了很久。他说那台灯的开关是他亲手装的，型号他还记得。走的时候他没留名字。' },
  { k:'family', n:'一桌人的体面', fee:20000, boost:1.7, perm:0.05,
    need:['银元 · 清代','玉佩 · 近代','铜香炉 · 近代','瓷盘 · 清代'],
    tip:'老宅分家，四房各拿一件。东西后来陆续流到市面上，隔了几十年，又凑回一个柜子里。',
    story:'开展第三天，来了兄弟俩，站在柜子两头，谁也不说话。临走时年长的那个问：这几件，卖不卖？你说不卖。他点点头，说那就好。' },
  { k:'left', n:'没人要的东西', fee:30000, boost:1.8, perm:0.06,
    need:['老银锁','民国铜章','手绘扇面','青花小罐'],
    tip:'一个老太太把老伴留下的东西全卖了。她说，孩子们都不要，放着也是放着。',
    story:'闭展那天她来了一趟，隔着玻璃看了一圈，说摆得比在家里好看。走前问门票多少钱，你说不用。她说那不行，掏了张皱巴巴的十块。' }
];
function exhOf(k){ return EXHIBITS.find(function(e){ return e.k === k; }); }
function exhRun(){
  if(!S.exh || !S.exh.run) return null;
  const e = exhOf(S.exh.run.k);
  if(!e) return null;
  if(S.day > S.exh.run.until){ return null; }
  return { def:e, until:S.exh.run.until, left:Math.max(0, S.exh.run.until - S.day + 1) };
}
/* 馆里有没有这件（按名字精确匹配，年代也算名字的一部分） */
function museumHas(name){
  return (S.museum || []).some(function(m){ return m.name === name; });
}
function exhReady(e){
  return e.need.every(function(n){ return museumHas(n); });
}
function exhDone(e){ return !!(S.exh && S.exh.done && S.exh.done[e.k]); }
/* 街区人气：老街改造、老周的事都会改这个数 */
function hood(){
  const v = (typeof S.traffic === 'number' && S.traffic > 0) ? S.traffic : 1;
  return Math.max(0.85, Math.min(1.25, v));   /* V4.42 收敛：支线只调味，不改写主线收益 */
}

function rent(){
  const base = [0,35,55,75][S.lv];
  return Math.round(base * (fortActive() && fortuneDef() && fortuneDef().k === 'steady' ? 0.7 : 1) *
                     (S.street && S.street.rentUp ? 1.2 : 1));
}
/* 日票只认一条规则：估值 ÷15（≈6.7%/天），任何存量旧值一律无效；馆长称号 +15% */
/* ===== V4.47 双经济模式 =====
   同一份代码、同一份存档，两种手感随时切：
   平衡版：按估值降序，第 n 件的门票贡献 ×0.9^(n-1)，单件封顶 8000——数字每天在涨，但涨得越来越慢；
   爽感版：每件都按估值 1/15 全额结算，馆越大日进越多，没有递减（孤品仍封 8000，防 2 亿变印钞机）。 */
const ECON_MODES = {
  balanced: { k:'balanced', n:'平衡版', tag:'门票边际递减',
    d:'馆里按估值排序，第一件最值钱，之后每多一件，门票贡献打九折；单件封顶 8000。数字每天都在涨，但涨得越来越慢——中后期还得靠眼光和交易挣钱。' },
  rich:     { k:'rich',     n:'爽感版', tag:'门票线性暴涨',
    d:'每件馆藏都按估值的 1/15 天天结算，馆越大日进越多，不设递减。数字涨得最猛，适合躺着数钱；代价是二三十天之后钱就不再是约束。' }
};
function econMode(){ return (S && ECON_MODES[S.econ]) ? S.econ : 'balanced'; }
function econDef(){ return ECON_MODES[econMode()]; }
function applyEconParam(){
  if(typeof location === 'undefined' || !S) return;
  const q = (location.search || '') + '#' + (location.hash || '');
  const m = /econ=(balanced|rich)/.exec(q);
  if(!m) return;
  /* 同一条链接只强制一次：否则玩家在游戏内切回平衡版，一刷新又被 URL 拽回爽感版 */
  const tag = m[1] + '|' + q;
  if(S._econFrom === tag) return;
  S._econFrom = tag;
  S.econ = m[1];
}
function setEcon(m){
  if(!ECON_MODES[m] || econMode() === m) return;
  S.econ = m; saveGame(); renderAll();
  say('经济模式切到「' + ECON_MODES[m].n + '」· ' + ECON_MODES[m].tag + ' · 当前每日门票 ' + money(ticketPay()));
}
function museumTicketOf(value, name){
  const t = Math.max(2, Math.round((value || 0) / 15));
  if(econMode() === 'rich')
    return (name && uniqOfName(name)) ? Math.min(8000, t) : t;   /* 爽感版保持 V4.44 原样：只封孤品 */
  return Math.min(8000, t);                                      /* 平衡版：普通藏品单件也封顶 */
}
/* 每件藏品的真实门票贡献（平衡版按估值降序递减），返回 {原索引: 金额} */
function museumTicketRows(){
  const list = (S.museum || []).map(function(m, i){ return { m:m, i:i, v:m.value || 0 }; })
    .sort(function(a, b){ return b.v - a.v || a.i - b.i; });
  const out = {}, rich = econMode() === 'rich';
  for(let r = 0; r < list.length; r++){
    const t = museumTicketOf(list[r].v, list[r].m.name);
    out[list[r].i] = Math.round(rich ? t : t * Math.pow(0.9, r));
  }
  return out;
}
function ticketPay(){
  const list = (S.museum || []).slice().sort(function(a, b){ return (b.value || 0) - (a.value || 0); });
  const rich = econMode() === 'rich';
  let raw = 0;
  for(let i = 0; i < list.length; i++){
    const t = museumTicketOf(list[i].value, list[i].name);
    raw += rich ? t : t * Math.pow(0.9, i);
  }
  const run = exhRun();
  return Math.round(raw * (eq('curator') ? 1.15 : 1) * (1 + (S.exhPerm || 0)) * (run ? run.def.boost : 1));
}
function museumHasSame(name){ return S.museum.some(m => m.name === name); }
/* 馆藏同款规则：一件同名只收一件；但允许用「更值钱的同款」升级一次（每件仅一次，不返现金）。
   返回 new=可新收 / swap=可替换 / low=馆里那件更贵 / used=替换机会已用掉 */
function museumCheck(it){
  const m = S.museum.find(function(x){ return x.name === it.name; });
  if(!m) return { st:'new' };
  if((m.swap || 0) >= 1) return { st:'used', m:m };
  if((it.base || 0) <= (m.value || 0)) return { st:'low', m:m };
  return { st:'swap', m:m };
}

/* ================= 音效（WebAudio 合成） ================= */
let AC = null;
function ac(){
  if(!AC){ const C = window.AudioContext || window.webkitAudioContext; if(C) AC = new C(); }
  return AC;
}
function tone(f, d, type, vol, when){
  if(!S.sound) return;
  const c = ac(); if(!c) return;
  const t = c.currentTime + (when || 0);
  const o = c.createOscillator(), g = c.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol || 0.06, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(c.destination);
  o.start(t); o.stop(t + d + 0.03);
}
function sfx(kind){
  if(kind === 'click') tone(560, 0.05, 'square', 0.035);
  else if(kind === 'bid'){ tone(420, 0.07, 'triangle', 0.05); tone(640, 0.08, 'triangle', 0.04, 0.05); }
  else if(kind === 'receive'){ tone(880, 0.06, 'sine', 0.04); tone(1180, 0.08, 'sine', 0.035, 0.05); }
  else if(kind === 'win'){ [523,659,784].forEach((f,i)=>tone(f, 0.18, 'sine', 0.06, i*0.08)); }
  else if(kind === 'lose'){ tone(230, 0.22, 'sawtooth', 0.04); tone(150, 0.28, 'sine', 0.045, 0.09); }
  else if(kind === 'rare'){ [784,988,1175,1568].forEach((f,i)=>tone(f, 0.24, 'triangle', 0.055, i*0.075)); }
}
document.addEventListener('click', e => { if(e.target.closest('button')) sfx('click'); }, true);

/* ================= 金币滚动 ================= */
function renderMoney(){
  const el = $('#h-money'), to = S.money;
  if(shownMoney === null || Math.abs(shownMoney - to) < 1){ shownMoney = to; el.textContent = money(to); return; }
  const from = shownMoney, t0 = performance.now(), dur = 340;
  shownMoney = to;
  const step = now => {
    const k = Math.min(1, (now - t0) / dur);
    el.textContent = money(from + (to - from) * (1 - Math.pow(1 - k, 3)));
    if(k < 1) requestAnimationFrame(step); else el.textContent = money(to);
  };
  requestAnimationFrame(step);
}

/* ================= 庆祝粒子 ================= */
function celebrate(){
  const c = $('#fx'), ctx = c.getContext('2d');
  c.width = window.innerWidth; c.height = window.innerHeight;
  const cols = ['#d8b45c','#e6e1d6','#fff3d0','#c8452c','#9fd8c8'];
  const P = [];
  for(let i=0;i<90;i++) P.push({
    x: window.innerWidth/2 + (Math.random()-0.5)*140, y: window.innerHeight*0.4,
    vx: (Math.random()-0.5)*10, vy: -Math.random()*11 - 3,
    s: 3 + Math.random()*5, r: Math.random()*6, c: cols[i % cols.length]
  });
  let f = 0;
  const tick = () => {
    ctx.clearRect(0, 0, c.width, c.height); f++;
    for(const p of P){
      p.vy += 0.36; p.x += p.vx; p.y += p.vy; p.r += 0.12;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.globalAlpha = Math.max(0, 1 - f/75); ctx.fillStyle = p.c;
      ctx.fillRect(-p.s/2, -p.s/2, p.s, p.s*1.7); ctx.restore();
    }
    if(f < 80) requestAnimationFrame(tick); else ctx.clearRect(0, 0, c.width, c.height);
  };
  tick();
}

/* ================= 市场波动 ================= */
const CATS = ['瓷器','字画','杂项','首饰','家具'];
function rollMarket(first){
  S.market = S.marketForce || rnd(0.6, 1.8);
  S.marketForce = null;
  S.marketCat = pick(CATS);
  if(!S.marketHist) S.marketHist = [];
  S.marketHist.push(+S.market.toFixed(3));
  if(S.marketHist.length > 60) S.marketHist = S.marketHist.slice(-60);
  if(!first) say('市场刷新：' + S.marketCat + ' ' + marketWord() + ' · 行情 ×' + S.market.toFixed(2));
}
function marketWord(){ return S.market >= 1.3 ? '牛市' : (S.market <= 0.9 ? '熊市' : '平盘'); }
function sellPrice(base){ return Math.round(base * S.market * 1.6 * (eq('omnibus') ? 1.08 : 1) * hood()); }   /* V3.9 爽感调优：出售收益 ×1.6，让每次开箱都有实感；V4.21p 全收集称号再 +8% */
/* V4.18 PRD 第 15 章：名画直接出售会折价（5.5 折），更适合送拍卖；门票与馆藏价值不受影响 */
const PAINT_DIRECT = 0.55;
function isPaintObj(o){
  return !!(o && (o.paint || (typeof o.name === 'string' && o.name.indexOf('《') >= 0)));
}
function sellVal(o, bonus){
  /* V4.44 孤品：行里认这件，但只按估值九折收——拍下转身就卖套不出利 */
  if(o && uniqOfName(o.name)) return uniqCashOf(o);
  return Math.round(sellPrice(o.base) * (bonus == null ? 1 : bonus) * (isPaintObj(o) ? PAINT_DIRECT : 1));
}

/* ================= 旧物集图鉴（全物品收集） ================= */
const DEX_LIST = (function(){
  const seen = {}, out = [];
  const add = function(n, cat, a, photo){
    if(!n || seen[n]) return;
    seen[n] = true;
    out.push({ n:n, a:a, photo:photo, cat:cat });
  };
  /* ===== V4.48 图鉴重建：只收真正能拿到的东西 =====
     旧版把快递包裹里的日用品、地图场景文字也塞了进来，还硬造了「· 仿品」这种
     永远不会生成的名字（实际生成的是「· 现代仿」），结果 210 条里有 80 条永远打不开钩，
     全收集大奖成了不可达的摆设。现在严格按掉落规则生成：
     器物 × 5 个时代 + 军品部件 + 72 幅画 + 残次 + 杂物 + 组装整机。 */
  ITEM_CATS.forEach(function(c){
    if(c.paint) return;
    c.items.forEach(function(n){
      if(c.noEra) add(n, '军品', c.a, c.photo);
      else ERAS.forEach(function(e){ add(n + ' · ' + e.n, '真品', c.a, c.photo); });
    });
    if(c.items[0]) add(c.items[0] + ' · 残次', '残次', c.a, c.photo);
  });
  const PPRE = ['不知名习作','普通装饰画','印刷复刻名画','名家临摹作','佚名老画','近代画家作品','名家真迹','早期大师作品','大师真迹'];
  PAINT_TITLES.forEach(function(t, ti){
    PPRE.forEach(function(pre, pi){
      add(pre + ' 《' + t + '》', '画', 'fan', ['scroll','scroll2','scroll3'][(ti + pi) % 3]);
    });
  });
  JUNKS.forEach(function(j){ add(j.n, '坑件', j.a, j.photo); });
  /* 组装整机：只有凑齐一套部件才会在游戏里出现 */
  PART_SETS.forEach(function(s){ add(s.out, '军品', 'toolbox', 'weapon'); });
  return out;
})();
/* 画类收录名带「 · 画家 · 状态」后缀，归一化到图鉴键 */
function dexKeyOf(n){ return (n && n.indexOf('《') >= 0) ? n.split(' · ')[0] : n; }
const DEX_CLASS = { '坑件':'t0','残次':'t0','仿品':'t0','普通':'t1','惊喜':'t2','珍品':'t2','真品':'t2','稀有':'t3','画':'t3','军品':'t3' };
/* 每件旧物的来历（点开档案看故事） */
const DEX_STORY = {
  '日用品套装':'洗衣液、牙膏、毛巾码得整整齐齐，像是谁搬家时最后打包的一箱。',
  '旧书三本':'扉页写着同一个名字，最后一本的页边全是铅笔批注。',
  '保温杯':'杯底贴着一张褪色贴纸，写着『多喝热水』。',
  '手机壳':'壳背面有指甲油蹭过的痕迹，原主人大概很爱换手机。',
  '数据线':'三根缠成一团，解开发现每根接口都不一样。',
  '折叠雨伞':'伞骨有一处手工缝补，针脚很密。',
  '毛绒玩偶':'耳朵被洗得发白，脖子上还系着半截红绳。',
  '玻璃水杯':'杯壁印着某家咖啡馆的名字，杯口有一道细磕。',
  '洗发水套装':'未拆封，保质期标签被人用记号笔圈了出来。',
  '指甲剪套装':'皮套磨得发亮，里面少了一把小剪刀。',
  '轻奢耳环':'一只在盒里，另一只用纸巾包着，看来戴过一次就收起来了。',
  '香水小样':'瓶身贴着便签『她喜欢的味道』，字迹很轻。',
  '银饰手链':'扣环松了，链子上挂着一枚小小的铃铛。',
  '限量球鞋':'鞋盒压瘪了，鞋还是新的，吊牌没剪。',
  '蓝牙耳机':'充电盒里刻着两个字母，配对名还叫『我的耳机』。',
  '机械键盘':'键帽油亮，空格键上有一道很深的磨痕。',
  '品牌墨镜':'镜腿内侧贴着一家海边酒店的标签。',
  '空包裹':'拆开只有一层气泡膜，和一张写着『谢谢惠顾』的纸条。',
  '裂屏充电宝':'屏幕裂成蛛网，插上还能亮一下。',
  '坏鼠标':'左键失灵，右键却异常灵敏。',
  '砖头一块':'真的是砖头，还带着半截水泥。',
  '过期食品':'保质期停在两年前，包装袋鼓得像气球。',
  '破洞雨衣':'洞在肩膀位置，像是被什么钩破的。',
  '碎瓷杯':'杯子碎成三瓣，底下那瓣还能看出手写的『福』。',
  '老银锁':'锁身刻着『长命百岁』，锁孔里还塞着一点红绳。',
  '旧邮票册':'册页泛黄，几张邮票被小心地压在玻璃纸下。',
  '民国铜章':'边缘磨圆了，背面刻着一个已经看不清的番号。',
  '手绘扇面':'扇骨断了一根，画上的山水却还完整。',
  '民国银元':'边齿清晰，被人摩挲得发亮，像是压了很多年箱底。',
  '受潮纸箱':'箱子软塌塌的，一抬底就掉渣，里面隐约有东西。',
  '缺盖铁盒':'铁盒锈了一圈，盒底垫着 1998 年的报纸。',
  '断腿木椅':'三条腿还立着，第四条被整齐地放在座位上。',
  '老式台灯':'灯罩上有一圈烟熏的黄，开关还是拉绳的。',
  '胶片相机':'过片扳手卡住了，取景窗里还能看见一点光。',
  '旧工具箱':'工具少了大半，剩一把螺丝刀和半卷电工胶布。',
  '旧自行车':'车铃还能响，链条锈得推不动。',
  '掉漆柜子':'柜门内侧贴满贴纸，最上面一张是小学的奖状。',
  '民俗木雕':'雕的是个小人，脸被摸得光滑发亮。',
  '老缝纫机':'踏板还能转，针板上卡着一小段红线。',
  '黑胶唱机':'唱针没了，转盘转起来有轻微的摩擦声。',
  '旧打字机':'色带干了，键位上还卡着一张没打完的纸。',
  '落地穿衣镜':'镜面有一道斜裂，照人分成两半。',
  '锈铁锅':'锅底结着一层黑垢，锅沿崩了个口。',
  '裂屏电视':'通电还能亮，屏幕上一条竖线从这头走到那头。',
  '青花小罐':'罐口有一道旧磕，青花发色沉，底款被磨掉了一半。',
  '真品翡翠镯':'镯子冰凉，内侧有一道天然棉絮。',
  '民国怀表':'表盖弹开，指针停在三点十七分。',
  '民国字画':'画轴开裂，落款处一方小印还算清楚。',
  '青花瓷瓶':'瓶身缠枝莲纹，瓶底有一圈旧修补的痕迹。',
  '海水锈蚀件':'铁件表面结满白色盐霜，一碰就掉锈渣。',
  '扣押封条箱':'箱口的封条断了半截，日期停在三年前。',
  '废样机壳':'只有壳没有芯，螺丝孔里还留着出厂标签。',
  '绝版样机':'外壳是未量产的配色，背面贴着『样机 勿售』。',
  '厂货台灯':'灯臂能折三折，底座刻着出厂编号。',
  '样品工具柜':'抽屉里还留着半盒没拆封的钻头。',
  '试制自行车':'车架上焊着试验用的加强片，漆只上了一半。',
  '绝版青花瓶':'瓶型是没投产的那一版，釉面有一处窑变。',
  '工厂档案字画':'画背贴着工厂档案室的标签，编号还在。',
  '出口翡翠料镯':'镯料厚实，内圈留着开料时的记号。',
  '定版怀表':'表壳背面刻着『定版 001』，机芯干净得像新的。'
};
/* 开箱时的情景描写 */
const PACK_SCENES = [  '包裹边角有咖啡渍，寄件人栏只写了个「勿压」。',
  '胶带缠了三圈，最外面那圈是反着缠的。',
  '单子上的电话是空号，包裹在站里躺了两个月。',
  '箱子被雨淋过，一角软塌塌地陷下去。',
  '打包的人很仔细，四个角都垫了旧报纸。',
  '箱子上贴着三张转寄单，最早那张已经看不清地址。',
  '摇一摇，里面有什么东西轻轻滚了一下。',
  '胶带底下压着一张小票，日期是去年冬天。'
];
const AUCTION_SCENES = [
  '卷帘门拉起来，灰尘在光柱里翻滚。',
  '仓库里一股樟脑和旧木头混在一起的味道。',
  '灯管闪了两下才亮，纸箱摞到齐腰高。',
  '地上有拖拽的痕迹，上一位买家翻得很急。',
  '角落里漏着风，纸箱上的标签被吹得翘起来。'
];
/* 场景横幅的日常描写：按天轮换，让每天画面不一样 */
const SCENE_SUBS = {
  courier:['黄昏 · 无人认领的包裹堆到了门口','天刚亮 · 第一批件还没卸完','午后 · 风扇转着，纸箱上有只苍蝇','落雨 · 门口的箱子得往里挪挪'],
  auction:['卷帘门半开 · 里面飘出旧木头味','灯还没全亮 · 人影在箱子间晃','开市日 · 门口停着几辆外地牌照的车','散场后 · 地上落着一层纸屑'],
  museum:['玻璃柜擦得很亮 · 今天还没来客人','午后斜阳照进厅里 · 展签晒得发黄','有学生在展柜前站了很久','闭馆前 · 值夜的老头打着手电巡了一圈']
};
function sceneSub(k){ const a = SCENE_SUBS[k]; return a ? a[(S.day - 1) % a.length] : ''; }
function dexCount(){ return DEX_LIST.filter(function(x){ return S.dex && S.dex[x.n]; }).length; }
/* 全收集目标跟着图鉴总品种数走：扩池不再让目标卡在 100 */
function dexGoal(){ return DEX_LIST.length; }
function dexRw(){ return Math.round(88888 * dexGoal() / 100 / 5000) * 5000; }   /* 目标扩了，大奖等比放大 */
function dexDiscover(n){
  n = dexKeyOf(n);
  if(!S.dex) S.dex = {};
  if(S.dex[n]) return false;
  S.dex[n] = S.day;
  say('旧物集收录【' + n + '】（' + dexCount() + '/' + DEX_LIST.length + '）');
  return true;
}
function findDexItem(n){
  let hit = null;
  const scan = function(it){ if(!hit && it && it.n === n) hit = it; };
  COURIER_POOL.forEach(function(r){ r.items.forEach(scan); });
  Object.keys(MAPS).forEach(function(k){ const fl = MAPS[k].flavors || MAPS.home.flavors; ['junk','goods','treasure'].forEach(function(f){ fl[f].forEach(scan); }); });
  return hit;
}
function dexSource(n){
  let src = null;
  COURIER_POOL.forEach(function(r){ if(r.items.some(function(it){ return it.n === n; })) src = '快递盲盒 · ' + r.tier; });
  if(src === '未收录') src = '包裹开箱 · V3.2';
  if(!src) Object.keys(MAPS).forEach(function(k){
    const fl2 = MAPS[k].flavors || MAPS.home.flavors;
    if(fl2.treasure.some(function(it){ return it.n === n; })) src = MAPS[k].name;
  });
  return src || '来历不明';
}
function openDexItem(n){
  const got = S.dex && S.dex[n];
  if(!got) return;
  const d = DEX_LIST.filter(function(x){ return x.n === n; })[0];
  if(!d) return;
  const ref = findDexItem(n);
  const tagCls = { '稀有':'y','珍品':'b','惊喜':'p','坑件':'r','残次':'r','普通':'' }[d.cat] || '';
  const day = typeof got === 'number' ? ('第 ' + got + ' 天') : '早期收录';
  flash('旧物档案',
    '<div class="center">' + itemArt(d) + '</div>' +
    '<div class="center" style="margin-top:2px"><span class="tag ' + tagCls + '">' + d.cat + '</span></div>' +
    '<div class="center" style="font-size:16px;font-weight:700;margin:8px 0 2px;color:#e6e1d6">' + n + '</div>' +
    '<p class="sub" style="text-align:center;line-height:1.9;color:#c2b8a4;margin:8px 4px">「' +
      (DEX_STORY[n] || '来历不明，静静躺在箱子底部。') + '」</p>' +
    (ref && ref.v ? '<div class="item"><span>参考价值</span><span class="sub">' + money(ref.v[0]) + '–' + money(ref.v[1]) + '</span></div>'
                  : '<div class="item"><span>产地来源</span><span class="sub">' + dexSource(n) + ' · 价值随成交价浮动</span></div>') +
    '<div class="item"><span>收录时间</span><span class="sub">' + day + '</span></div>' +
    '<button class="btn ghost" onclick="closeMask()" style="margin-top:10px">收好</button>');
}

/* ================= 成就（收集 + 经营 + 收藏全品类） ================= */
/* V4.18 金彩产出途径（PRD 第 18 章：金色=随机事件+高难度成就，彩色=终极成就） */
function giftScale(){
  return BOX_TIERS[poolTier()][8] / 1888;   /* 跟随包裹物价档：身家越高，奖励越值钱 */
}
function genGiftLoot(g){
  const cats = BASE_CATS.filter(function(c){ return !c.paint; });
  const cat = pick(cats);
  const era = weightedPick([{n:'民国',mult:1.1,p:0.3},{n:'清代',mult:2.0,p:0.45},{n:'明以前',mult:3.2,p:0.25}]);
  let base = Math.round(rnd(GRADES[g].v[0], GRADES[g].v[1]) * era.mult * giftScale() / 10) * 10;
  base = Math.max(50, base);
  return { name:pick(cat.items) + (cat.noEra ? '' : ' · ' + era.n), base:base, art:itemArt({a:cat.a, photo:cat.photo}), g:g };
}
function grantGift(g, why){
  const it = genGiftLoot(g);
  dexDiscover(it.name);
  if(S.store.length >= S.storeCap){
    const cash = Math.max(100, sellPrice(it.base));
    S.money += cash;
    say(why + '：【' + it.name + '】（' + GRADES[g].n + '）库房已满，折现 ' + money(cash));
  } else {
    S.store.push({ name:it.name, base:it.base, art:it.art, map:MAPS[S.map].name, gift:1 });
    say(why + '：获得' + GRADES[g].n + '藏品【' + it.name + '】，已入库房');
  }
  sfx('rare');
}

/* V4.21p 全收集大奖：收满 100 种不是弹一行成就，而是发一份镇馆的家底
   —— 奖金 + 彩色传说藏品 + 隐藏称号，用木框告示牌单独开一场；若当时正开着别的弹层，先排队等它关掉 */
function grandPrize(d, rw){
  const it = genGiftLoot(7);
  dexDiscover(it.name);
  let cash = 0, placed = false;
  if(S.store.length >= S.storeCap){
    cash = Math.max(100, sellPrice(it.base));
    S.money += cash;
  } else {
    S.store.push({ name:it.name, base:it.base, art:it.art, map:MAPS[S.map].name, gift:1 });
    placed = true;
  }
  S._grandWin = { rw:rw||0, name:it.name, art:it.art, base:it.base, cash:cash, placed:placed };
  say('全收集达成：旧物集收录 ' + dexCount() + ' 种，大奖已发放');
  tickerCelebrate('恭喜！旧物集 ' + dexGoal() + ' 种全收集 · 大奖 ' + money(rw||0) + ' 与彩色传说藏品【' + it.name + '】已入账！');
  sfx('rare');
  setTimeout(tryGrandShow, 600);
}
function tryGrandShow(){
  const g = S._grandWin;
  if(!g) return;
  const mask = $('#mask');
  if(!mask || !mask.classList.contains('hide')) return;   /* 有弹层开着，等它关掉再上 */
  S._grandWin = null;
  celebrate();
  flash('旧物集 · 全收集大奖',
    '<div class="notice gp">' +
      '<div class="gp-hd"><div class="gp-seal">全<br>收</div>' +
        '<div class="gp-ttl">图鉴封卷 · 万物通鉴<small>旧物集 ' + dexCount() + ' / ' + dexGoal() + ' 种收录达成</small></div></div>' +
      '<p style="margin:0 0 8px;line-height:1.85">从第一个潮湿的纸箱，到收齐的最后一件旧物。你把一间破驿站，收成了一座小博物馆。</p>' +
      '<div class="item"><span>大奖奖金</span><b style="color:#9a4030">' + money(g.rw) + '</b></div>' +
      '<div class="gp-loot">' + g.art +
        '<div><div class="gn">' + g.name + '</div><div class="gv">彩色传说 · 估值 ' + money(g.base) + '</div></div></div>' +
      '<p class="sub" style="margin:6px 0 0;font-size:11px">' +
        (g.placed ? '已存入私人库房' : '库房已满，已折现 ' + money(g.cash)) +
        ' · 另解锁隐藏称号「万物通鉴」· 全部藏品售价 +8%</p>' +
      '<button class="btn" onclick="closeMask()">收下这份家底</button>' +
    '</div>');
}
const ACH_DEFS = [
  { k:'first10k', n:'第一桶金',   d:'现金满 ¥1 万',          rw:2000 },
  { k:'unbox25',  n:'拆箱熟手',   d:'累计拆 25 个盲盒',      rw:300 },
  { k:'unbox100', n:'手气测试员', d:'累计拆 100 个盲盒',     rw:1500 },
  { k:'net100k',  n:'十万身家',   d:'净资产满 ¥10 万',       rw:10000 },
  { k:'net1m',    n:'百万预备军', d:'净资产满 ¥100 万',      rw:20000, gift:6 },
  { k:'net100m',  n:'亿级身家',   d:'净资产满 ¥1 亿',        rw:500000, gift:7 },
  { k:'dex12',    n:'收集新手',   d:'旧物集收录 12 种',      rw:400 },
  { k:'dex25',    n:'见多识广',   d:'旧物集收录 25 种',      rw:1200 },
  { k:'dexAll',   n:'万物通鉴',   d:'旧物集收录全部品种 · 全收集大奖', rw:0, grand:1 },   /* 奖金按 dexRw() 动态发 */
  { k:'mus3',     n:'小有馆藏',   d:'博物馆收藏 3 件',       rw:300 },
  { k:'mus8',     n:'名誉馆长',   d:'博物馆收藏 8 件',       rw:2000 },
  { k:'auc1',     n:'落槌新手',   d:'赢下第一场拍卖',        rw:200 },
  { k:'auc10',    n:'拍卖行常客', d:'累计赢 10 场拍卖',      rw:2500, gift:6 },
  { k:'mega1',    n:'见证奇迹',   d:'开出爆发/神话级',       rw:1000 },
  { k:'mega5',    n:'欧皇附体',   d:'开出 5 次爆发/神话',    rw:6000, gift:6 },
  { k:'tk300',    n:'门庭若市',   d:'日票收益 ≥ ¥300',      rw:800 },
  { k:'tk1000',   n:'文化输出',   d:'日票收益 ≥ ¥1,000',    rw:5000, gift:6 },
  { k:'store5',   n:'囤货商人',   d:'库房同时囤 5 件',       rw:200 }
];
function auctionWins(){ return Object.keys(S.winsByMap||{}).reduce(function(a,k){ return a + S.winsByMap[k]; }, 0); }
function achCheck(){
  const A = S.ach = S.ach || {};
  const cond = {
    first10k: S.money >= 10000,
    unbox25:  S.unboxCount >= 25,
    unbox100: S.unboxCount >= 100,
    net100k:  netWorth() >= 100000,
    net1m:    netWorth() >= 1000000,
    net100m:  netWorth() >= 100000000,
    dex12:    dexCount() >= 12,
    dex25:    dexCount() >= 25,
    dexAll:   dexCount() >= dexGoal(),
    mus3:     S.museum.length >= 3,
    mus8:     S.museum.length >= 8,
    auc1:     auctionWins() >= 1,
    auc10:    auctionWins() >= 10,
    mega1:    (S.megaCount||0) >= 1,
    mega5:    (S.megaCount||0) >= 5,
    tk300:    ticketPay() >= 300,
    tk1000:   ticketPay() >= 1000,
    store5:   S.store.length >= 5
  };
  ACH_DEFS.forEach(function(d){
    if(!A[d.k] && cond[d.k]){
      A[d.k] = true;
      const rw = d.grand ? dexRw() : (d.rw || 0);   /* 全收集大奖按图鉴总品种数动态结算 */
      if(rw) S.money += rw;
      if(d.gift) grantGift(d.gift, '成就【' + d.n + '】达成');   /* V4.18：高难度成就奖励金彩藏品 */
      if(d.grand) grandPrize(d, rw);                          /* V4.21p：全收集大奖走专属仪式 */
      say('成就达成【' + d.n + '】' + (rw ? '，奖励 ' + money(rw) : ''));
      sfx('rare');
    }
  });
  checkTalentUnlocks();
  checkTitles();
  checkMilestones();
}





/* 藏品三向处理：直接出售 / 私人库房 / 捐赠博物馆 */
function collectModal(o){
  const uq = o.uniq ? uniqOf(o.uniq) : uniqOfName(o.name);
  const tp = uq ? uniqCashOf(o) : sellPrice(o.base);
  const tk = uq ? uniqTicketOf(o.base) : museumTicketOf(o.base, o.name);
  const full = S.store.length >= S.storeCap;
  const mck = museumCheck(o);
  S._pending = o;
  flash('藏品三选一 · ' + (o.from || '开箱'),
    o.art +
    '<div class="center">' + (o.gradeTag || '<span class="tag y">' + o.name + '</span>') + '</div>' +
    '<div class="center" style="font-size:15px;margin-top:4px"><b>' + o.name + '</b></div>' +
    (o.meta || '') +
    '<p class="sub" style="text-align:center;font-style:italic;color:#a89b84;margin:6px 4px 2px">「' +
      ((uq && uq.story) || DEX_STORY[o.name] || '来历不明，但摸着有年头。') + '」</p>' +
    (uq
      ? '<div class="center sub" style="margin-top:4px;color:#d8b45c">' +
          (uq.legend ? '传世 · 世上仅此一件 · 估 ' : '孤品 · 世上仅此一件 · 估 ') + money(o.base) + '</div>' +
        '<p class="sub" style="text-align:center;margin:2px 4px 0">留进库房或馆里，它是你一个人的；当场出手，它就重新流回市面。</p>'
      : '<div class="center sub" style="margin-top:4px">基准价值 ' + money(o.base) + ' · 今日行情 ×' + S.market.toFixed(2) + '</div>') +
    '<button class="btn" onclick="collectSell()">直接出售 +' + money(tp) + (uq ? ' · 估值九折' : ' · 随行情波动') + '</button>' +
    '<button class="btn ghost" onclick="collectStore()" '+(full?'disabled':'')+'>' +
      (full ? '库房已满 · ' + S.storeCap + ' 格' : '存入私人库房 · 点亮图鉴，可囤货等牛市') + '</button>' +
    '<button class="btn ghost" onclick="collectDonate()" '+((mck.st==='low'||mck.st==='used')?'disabled':'')+'>' +
      (mck.st === 'new'  ? '捐赠博物馆（日票 +' + money(tk) + '，永久）'
       : mck.st === 'swap' ? '升级馆藏（日票 ' + money(museumTicketOf(mck.m.value, mck.m.name)) + ' → ' + money(tk) + '，每件限一次）'
       : mck.st === 'low'  ? '馆里那件同款更值钱（' + money(mck.m.value) + '）'
       : '馆里同款已用过唯一的替换机会') + '</button>' +
    (full ? '<p class="sub center" style="margin-top:6px">库房满了：可以当场出售，或先去库房处理一件</p>' : ''), {noClose:true});
}
/* 拍卖开箱走完三选一后必须清场，否则拍卖行残留一个已结束的假场子，点啥都没反应 */
function auctionCleanup(){
  if(S.auction && S.auction.done){ S.auction = null; }
}
function collectSell(){
  if(!S._pending){ closeMask(); return; }
  const o = S._pending;
  const v = sellVal(o, setBonusOf(o.name) * (o.src === 'courier' && eq('station') ? 1.15 : 1));
  const uq0 = uniqOfName(o.name);
  if(uq0){ const um = uniqState(uq0.k); um.fame = (um.fame || 0) + 1; um.back = S.day; um.hold = 0; }
  S.money += v;
  if(o.src === 'courier') S.dayCourier = (S.dayCourier || 0) + v;
  if(o.src === 'auction') S.dayAuction = (S.dayAuction || 0) + v;
  say('出售【' + o.name + '】，到手 ' + money(v) + (isPaintObj(o) ? ' · 名画直售折价，下次试试拍卖' : '') + (setBonusOf(o.name) > 1 ? ' · 套装加成 ×' + setBonusOf(o.name).toFixed(2) : ''));
  auctionCleanup();
  S._pending = null; closeMask(); renderAll();
}
function collectStore(){
  const o = S._pending;
  const uqs = uniqOfName(o.name);
  if(uqs){ const um = uniqState(uqs.k); um.hold = 0; um.inhand = true; }
  S.store.push({ name:o.name, base:o.base, art:o.art, map:MAPS[S.map].name, uniq:!!uqs,
                 nw: uqs ? uniqCostOf(uqs.k, o.base) : null });
  say('【' + o.name + '】存入库房（' + S.store.length + '/' + S.storeCap + '）');
  auctionCleanup();
  S._pending = null; closeMask(); renderAll();
}
/* ===== V4.48 军品组装 =====
   一套四件，库房和博物馆里的都算进度；组装时馆里那几件会被取回（日票相应下降）。
   整机估值 = 四件部件估值之和 × mul，属于"收集奖励"，卖价仍按行情走。 */
function partSetState(set){
  const rows = [];
  (set.parts || []).forEach(function(name){
    const st = [], mu = [];
    (S.store || []).forEach(function(it){ if(it.name === name) st.push(it); });
    (S.museum || []).forEach(function(it){ if(it.name === name) mu.push(it); });
    rows.push({ name:name, st:st, mu:mu, got:st.length + mu.length });
  });
  const have = rows.filter(function(r){ return r.got > 0; }).length;
  return { set:set, rows:rows, have:have, need:set.parts.length,
           ready:have >= set.parts.length, short:set.parts.length - have };
}
function synthSet(k){
  const set = PART_SETS.filter(function(s){ return s.k === k; })[0];
  if(!set) return;
  const st = partSetState(set);
  if(!st.ready){ say('还差 ' + st.short + ' 件部件，凑齐才能组装'); return; }
  const killS = [], killM = [];
  let sum = 0, fromM = 0;
  st.rows.forEach(function(r){
    if(r.st.length){ killS.push(r.st[0]); sum += (r.st[0].base || 0); }
    else { killM.push(r.mu[0]); sum += (r.mu[0].value || r.mu[0].base || 0); fromM++; }
  });
  S.store = (S.store || []).filter(function(it){ return killS.indexOf(it) < 0; });
  S.museum = (S.museum || []).filter(function(it){ return killM.indexOf(it) < 0; });
  const val = Math.max(1000, Math.round(sum * set.mul / 10) * 10);
  dexDiscover(set.out);
  collectModal({
    name:set.out, base:val, from:'军品组装',
    art:itemArt({ a:'toolbox', photo:'weapon' }),
    gradeTag:'<span class="tag y">整机</span>',
    meta:'<div class="center sub" style="margin-top:4px">四件部件合计 ' + money(sum) + ' · 组装溢价 ×' + set.mul +
         (fromM ? ' · 其中 ' + fromM + ' 件取自馆藏，日票已相应下降' : '') + '</div>' +
         '<p class="sub" style="text-align:center;font-style:italic;color:#a89b84;margin:6px 4px 2px">「' + (set.story || '') + '」</p>'
  });
  say('组装完成：【' + set.out + '】估值 ' + money(val));
}
function synthCardHTML(){
  const list = PART_SETS.map(partSetState).filter(function(s){ return s.have > 0; });
  if(!list.length) return '';
  let h = '<div class="card"><h3>军品组装 <span class="tag">部件凑整机</span></h3>' +
          '<p class="sub" style="margin:0 0 8px">后期仓库里的军品是拆开卖的：四件凑齐能拼成整机，估值按部件之和再乘 3~3.4 倍。</p>';
  list.forEach(function(s){
    h += '<div style="padding:8px 0;border-top:1px solid rgba(200,180,140,.14)">' +
      '<div class="row" style="justify-content:space-between;align-items:center"><b>' + s.set.n + '</b>' +
      '<span class="sub">' + s.have + ' / ' + s.need + '</span></div>' +
      s.rows.map(function(r){
        return '<div class="sub" style="padding:2px 0;' + (r.got ? '' : 'opacity:.42') + '">' +
          (r.got ? '✓ ' : '· ') + r.name +
          '<span style="float:right;opacity:.7">' + (r.got ? (r.st.length ? '库房' : '馆藏') : '未获得') + '</span></div>';
      }).join('') +
      '<button class="btn' + (s.ready ? '' : ' ghost') + '" style="margin-top:6px" onclick="synthSet(\'' + s.set.k + '\')" ' +
        (s.ready ? '' : 'disabled') + '>' +
        (s.ready ? '组装成「' + s.set.out + '」' : '还差 ' + s.short + ' 件') + '</button></div>';
  });
  return h + '</div>';
}
/* 套装集齐只播报一次 */
function setCheckAnnounce(name){
  const d = setDefOf(name); if(!d || !setDone(d)) return null;
  S._setAnnounced = S._setAnnounced || {};
  if(!S._setAnnounced[d.k]){ S._setAnnounced[d.k] = true; return d; }
  return null;
}
function collectDonate(){
  const o = S._pending; if(!o) { closeMask(); return; }
  const ck = museumCheck(o);
  if(ck.st === 'swap'){
    /* 同款但更值钱：升级馆藏，替换不返现金（换钱那是「出售」的事） */
    const oldT = museumTicketOf(ck.m.value, ck.m.name);
    ck.m.value = o.base; ck.m.ticket = museumTicketOf(o.base, o.name); ck.m.art = o.art || ck.m.art; ck.m.swap = 1;
    say('馆藏升级：【' + o.name + '】换成估值 ' + money(o.base) + ' 的那件，日票 ' + money(oldT) + ' → ' + money(ck.m.ticket) + ' · 不返现');
    auctionCleanup(); S._pending = null; closeMask(); renderAll();
    return;
  }
  if(ck.st === 'low' || ck.st === 'used'){
    /* 收不了：给变现出口，别让玩家白丢一件东西 */
    const v = sellVal(o, setBonusOf(o.name));
    say('博物馆已有同款【' + o.name + '】（' + (ck.st==='used' ? '且已用过替换机会' : '估值更高 ' + money(ck.m.value)) + '），这件不再收藏');
    flash('馆里已有同款',
      '<div class="center" style="margin:4px 0"><b>' + o.name + '</b></div>' +
      '<p class="sub center">馆藏那件估值 ' + money(ck.m.value) + '，' +
        (ck.st === 'used' ? '已经用过唯一的升级机会。' : '比这件更值钱，没必要换。') + '</p>' +
      '<p class="sub center">这件可以当场变现。</p>' +
      '<button class="btn" onclick="collectSell()">直接出售 +' + money(v) + '</button>' +
      '<button class="btn ghost" onclick="collectStore()" '+(S.store.length>=S.storeCap?'disabled':'')+'>' +
        (S.store.length>=S.storeCap?'库房已满':'存入私人库房') + '</button>', {noClose:true});
    return;
  }
  const uqd = uniqOfName(o.name);
  const tk = uqd ? uniqTicketOf(o.base) : museumTicketOf(o.base, o.name);
  if(uqd){ const um = uniqState(uqd.k); um.hold = 0; um.inhand = true; }
  S.museum.push({ name:o.name, value:o.base, ticket:tk, art:o.art, swap:0, uniq:!!uqd,
                  nw: uqd ? uniqCostOf(uqd.k, o.base) : null });
  say('【' + o.name + '】捐赠博物馆，日票 +' + money(tk));
  const sd = setCheckAnnounce(o.name);
  if(sd) say('套装【' + sd.n + '】集齐！对应藏品出售价 ×' + sd.b + ' 永久生效');
  commCheck();
  auctionCleanup();
  S._pending = null; closeMask(); renderAll();
}

function upgrade(){
  const cost = S.lv === 1 ? 320 : 1000;
  if(S.money < cost || S.lv >= 3) return;
  S.money -= cost; S.lv++;
  say('快递站升到 Lv.'+S.lv+'：稀有率 +0.5%（房租升到 ' + money(rent()) + '/天）');
  renderAll();
}

/* ================= 地图 ================= */
/* V4.21 风格统一：地图 accent 只作用于装饰变量 --acc（进度条/站点描边等局部），
   主按钮与全局强调色固定为朱印红 --gold，不再随地图漂移；
   稀有度颜色（tag.b/.p/.y/.k、金光特效）为固定色，不受主题影响 */
function setTheme(){
  const m = MAPS[S.map], t = m.theme;
  const r = document.documentElement.style;
  r.setProperty('--acc', m.acc);
  if(t){
    /* 只允许主题覆盖场景底色类变量，禁止覆盖 --gold/--gold2（全局强调色锁定朱印红） */
    Object.keys(t).forEach(k => { if(k !== 'gold' && k !== 'gold2') r.setProperty('--' + k, t[k]); });
  }
}
function canUnlock(k){
  const m = MAPS[k];
  return netWorth() >= m.need && S.money >= m.fee &&
         (S.day || 1) >= (m.needDay || 0) &&
         S.unboxCount >= m.needUnbox && (S.winsByMap[prevKey(k)]||0) >= m.needPrev;
}
function prevKey(k){
  return MAP_PREV[k] || 'home';
}
function unlockMap(k){
  const m = MAPS[k];
  if(S.brokeLock && k !== 'home') return;
  if(S.unlocked[k] || !canUnlock(k)) return;
  S.money -= m.fee;
  S.unlocked[k] = true;
  say('解锁新地图【' + m.name + '】！花费 ' + money(m.fee));
  flash('新地图解锁', '<div class="big" style="color:'+m.acc+'">'+m.name+'</div>' +
    '<p class="sub center">'+m.desc+'</p>' +
    '<button class="btn" onclick="switchMap(\''+k+'\');closeMask()">立即前往</button>');
  renderAll();
}
function switchMap(k){
  if(!S.unlocked[k] || S.auction) return;
  if(S.brokeLock && k !== 'home'){ say('保底期：高阶地图临时锁定'); return; }
  S.map = k; setTheme();
  rollOffers();
  say('前往【' + MAPS[k].name + '】' + (isAuctionDay() ? '，货源已按新地图刷新' : ''));
  renderAll();
}

/* ---- 地图卡片（可点击切换 / 解锁） ---- */
function mapIconSvg(k){
  const s = '<svg viewBox="0 0 48 48" style="width:26px;height:26px;display:block">';
  if(k === 'city') return s +
    '<rect x="9" y="18" width="12" height="24" fill="#5b8fb0" stroke="#1c2e3a" stroke-width="2"/>' +
    '<rect x="25" y="10" width="14" height="32" fill="#3e6d8e" stroke="#1c2e3a" stroke-width="2"/>' +
    '<rect x="28" y="14" width="3" height="3" fill="#bfe0f0"/><rect x="33" y="14" width="3" height="3" fill="#bfe0f0"/>' +
    '<rect x="28" y="21" width="3" height="3" fill="#bfe0f0"/><rect x="33" y="28" width="3" height="3" fill="#bfe0f0"/></svg>';
  if(k === 'port') return s +
    '<path d="M6 32 L42 32 L36 41 L12 41 Z" fill="#8a6543" stroke="#2e2519" stroke-width="2"/>' +
    '<rect x="12" y="24" width="10" height="8" fill="#c06a3a" stroke="#2e2519" stroke-width="1.5"/>' +
    '<rect x="24" y="24" width="10" height="8" fill="#d8a441" stroke="#2e2519" stroke-width="1.5"/>' +
    '<rect x="19" y="13" width="4" height="11" fill="#57514a"/>' +
    '<path d="M23 13 L34 17 L23 21 Z" fill="#c9c2b4"/></svg>';
  return s +
    '<path d="M8 22 L24 9 L40 22" fill="none" stroke="#e8d8b0" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="13" y="22" width="22" height="16" rx="2" fill="#a67c52" stroke="#2e2519" stroke-width="2"/>' +
    '<rect x="21" y="28" width="6" height="10" fill="#5a4a33"/></svg>';
}
function mapCondText(k){
  const m = MAPS[k], parts = [];
  if(m.need) parts.push('净资产 ' + money(m.need) + '（现 ' + money(netWorth()) + '）');
  if(m.needDay) parts.push('第 ' + m.needDay + ' 天（现第 ' + (S.day||1) + ' 天）');
  if(m.needUnbox) parts.push('拆箱 ' + m.needUnbox + ' 次（现 ' + S.unboxCount + '）');
  if(m.needPrev) parts.push(m.prevName + ' 胜 ' + m.needPrev + ' 场（现 ' + (S.winsByMap[prevKey(k)]||0) + '）');
  return parts.join(' · ');
}
function mapProgress(k){
  const m = MAPS[k], ps = [];
  if(m.need) ps.push(Math.min(1, netWorth()/m.need));
  if(m.needDay) ps.push(Math.min(1, (S.day||1)/m.needDay));
  if(m.needUnbox) ps.push(Math.min(1, S.unboxCount/m.needUnbox));
  if(m.needPrev) ps.push(Math.min(1, (S.winsByMap[prevKey(k)]||0)/m.needPrev));
  return ps.length ? ps.reduce(function(a,b){return a+b;},0)/ps.length : 1;
}
const STN_SHORT = { home:'快递站', area:'盲盒区', cont:'集装箱', air:'机场', customs:'海关码头', rich:'富豪寄存', old:'旧货仓', sea:'远洋货仓', anti:'古董街' };
const MAP_ART = {
  map:'data:image/jpeg;base64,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',
  stn:{
    home:{ pos:[8,55.6], img:'data:image/jpeg;base64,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' },
    area:{ pos:[20,38.9], img:'data:image/jpeg;base64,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' },
    cont:{ pos:[32,47.8], img:'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAwICQsJCAwLCgsODQwOEh4UEhEREiUbHBYeLCcuLisnKyoxN0Y7MTRCNCorPVM+QkhKTk9OLztWXFVMW0ZNTkv/2wBDAQ0ODhIQEiQUFCRLMisyS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0v/wAARCAEsASwDASIAAhEBAxEB/8QAGwAAAgMBAQEAAAAAAAAAAAAAAAECAwQFBgf/xAA4EAACAgEDAgUCBAUEAgIDAAABAgADEQQSITFBBRMiUXFhgRQykaEjQrHR8AZSweEV8SQzQ2Jy/8QAGAEBAQEBAQAAAAAAAAAAAAAAAAECAwT/xAAdEQEBAQADAQEBAQAAAAAAAAAAARECITESQVED/9oADAMBAAIRAxEAPwD5xCKEinCEIBCEIBCEJAQhCUEIhHmEEIQgEMwhAcIswgEIQgEIYMIBCEIUQhCAQhCAQihCHCKEKZhCEAhCEAhCGIQo4oQpxRwgEIRQHCEIBCLMcIIozFAIQxHAQkpHvJD6wFADMkFyeJYK8dTAr2wxiSJA6dZA8jOYDBgREB9YwAYEYSxlxiV94BgwjwY8QqEIzgdIhzAIRkYEO0IUIQhRCEIDhFHAIo4jCCEMQhRCEIDhCKARxQEIcIwBnmJjzxAfURdICSC5PPSBEmNVycZxLVUe0Rr2kwIbMHA/WTC8Q7+0kByBmFCKRLChIJEe3GIN1wO0gotXB6RKvGDLjXlgCeTGybRjHwYFBU5xGOvWWld3PeVMDnGPvAH9X2lYHqlyDPXp9JA4EomAMRMmQQMQ3DPSTPIHEIy55x7SQAEk6qDkY+RDjECLDIgBk4MiCTxJc8gwERjEUkRkSMKIQhAIQhAcRjjhEYQhCiOKOARRxYzCGIDg8xjrBsgZxxAZAP0ix7RCwqeVBB5lijceCM9YEAO8trHv3jROeRJlMk4OIFbNtIwM5jrJMtFK+X6jyOhzIV15fBPpkVY9angGBrFeOM+5ljLkcdZLyz3594EdoPXrEVKmWBGb8olq14Tc+BjuTgSaslqmurec46RtVlSeCuZordT6FUksSAQcdOv35nOa2yvU6gAnG85HTv7SbrV45Fu0DgAyLVqMHGTBNSBjeAPiWb0f8pHMrKkqWOP3lTVHPQkD2m41nnGciQFTBtxP2lRiAw3fEbOQpXrma7KlI3HrmY2UrYcnBBgRzgcmRfgY6Rb9zEbQQsmQykbwAZUQ6Yk+AZAD1HP6Sy1MbfeAsjHqkOZMKGyM8+0HAA4gQMUbDEUKIQgIDhCEIUIQhThCEAgIdJLgjjrAjJNwoB6dfiSZFUDnJkACz4Iz3JhC2ndhgTnpiTpwHXnqcCWbSX46gYxANtwwHqU4gaNp3dMYkhWW4QfJkdReG2Cv0seuZo0beYjEjaQeeeD9ZloCocADPElZo1VQQxBPMvrdDb5ZJznGccTT5QKc+rJ9pNJGGqjODycHOZTZf5V3lMnUdZ1a0COF2Hae05/iaf8Az68DHpHH3k1qRXVa1hG0ALkZ7nv/AGmlKcpuclgyV5PX+bmV00gNWSecj+pmumkYWxgwGxCVz9RMcq9HHiaVAaxMr/vPwAZxNQQb7mcFssfUBx1npbQd6sjDcTYAOgE8/c1n4nUFe9jbg3XrHBP9Yy2oMjByuOg+IthCrjP26SduCwJQjjqPiNcgKFsGc8qZ1eddofNu1ddXmYGe54InRtqJs4HSYvCkLeJ1ggA7TyPgzrXN5jEICFHPHUyUcrU14s2nt7dpUTtXG3kdCR2m26py444PJldmlbjqQeplRz7altwVXae5HQyN9eTkdev2m6yg0qScAYzMy1m05bvyJdTFPAVTxnvJkh8HgkSy+pUVV75zItXtPwO0Cjd6uAJFs55iQ7jntmWOo27iYMVk8YzIwJGeIY4lBCEIBHFHCFCEIDhCAhTUZMGYL6TyfpJ8IhY9pUW3MCF9UCWQVOGwfrxNFQ2oB1PvMrIwKs3AB7TTp7AVZnPfGcdIF9KLyTncZKuslmRVBOcg46SDDcAaySO3aa6UYFGI7YJ95kYFqZnC2MABkcTXpW8tygU4cY595fp9GWvBIHJx9ZpXQbGe2wEYO5ieMD6RqyKqqfSegxzOhp7CduBn6ic/VvTqEemhyxbngdf+pX4Pc41KVV5KYGQeQZmtTp6HTUi+zAwO5PcTlePlf/KoFJ2ipf6zuorqdqqBkYJ95wf9RfwvEK9wx/CBP05mY0zaUCy3HJCOF+evM1eY2VKqX9KAY7ervOVo7Tp3LhdxZh1OOZt09r27WB2qSqZx+Y55x8SWOk5dNWpudGyqEjL7uPykmcbUqDq9QRYQRawHbqe4nRe3z7G/imxs53Dnb6upA4x8zlauxl1l2eD5hLL0xLxjPPlpOGIGCpU/r0kCBgZU9esF27cYJ5+e3SPcvZjnIxjtzOjk0+HXUaXW122M3lpnOOozxOoPE9PazGmpiDySx6f5mcSyssSpILZ4ImjRF67QHA8sjnj45kpro/iLbHK+WqjgH75/tOcviVuj1N1eBYgsPDDpzO4iKuyzKhTySO/5uZ57VqTqbwQc+Y3J+Znj6W/xsGo0+tUqW8uzPAbpAUAKQBnjO7PE5jVjsO07vhtCt4fXgHJU/rmbSdubbWWYcEj6yYQKRu6zbbpipJxyB0mS7Cc2HA7ARo5tu1N3GBnPEj5q9CPT7yV9iXsRsckDPpMoNTcAcAdjKixq61G5WzmRJBEGIJ7cDrI/EpohCEAjhFAIQhAckBEvMkVO08wGyllODgyvbtKruyc5gytgAHGfeX1j/d37+8IrSoZ9XAJ5EmlYLbSQOO/AP95avNbADczNtH/EBpmZzjlu/EirtJUTW2GBycZHWdjR0LUo3epSMc84nNo0rqoOSPnidSk1aSp7dQ20E8H3MzVjaulrQPe5HlqQSSe0zeJOGXNyEekGqgnBYHgO/sPYdTHZqvKrWy4A3ceRpzyK89Gf3PcCZ9FodT4r4hdTvY5x59rtu2jvz7mZaVaDwq3xF7BUxqqXJd1HXj8o7SH+nKc6nRZGAdynJ6nJxO6vjWg8PezS0U2haT5eOPV2M87pLzp6zZp2VLwxKg9uRzzLpj3CaZVZQSN7c7c8n7Tyn+r6b6vE0O5VSysBCfp1B79Zy/ENTqbLBqrLnNwbhwcEYEb6vV60KNVdZaEZSgc5x789pJP1b/Cqo3KVYkA8/wAJep4zyfmWaauohKzSxJyVNjF8HPYdJfp206bA1hsBPDLnsRgGaF8w6lTRVncrbix28Z6yai2qnUNSjh3VbEKsFGF45Az+s4euVk8S1AJ2jziCFyc89s8z02jbXCnyfOApPrKovXJ9z7gTjXlNR4lqHKk7nIXvjn3knqfjmMDYieaituBJwMHj/wBStgqKMb14zjOf6zb5fFYPXY8qurFgPHq2dB0nVmKqHWtld2VgOdoGDidRLFWqu4jCOv5W5xOY1Jwu5sjaD0+vSa9VqBYiVBl2qoH7QsbdNrGW7ZhWQHA+nWYrdOzamxcj1MSrY4MenYMCisCR2x1/SaUZg+MEtbyrHpnvMeVucbXPw6l1ZTux0nq/CNID4Zp7COCv/Jnkx4hYuVsAccnJ649sz0Gh/wBQ6I+HU6O0WVFDhmxkftz3l5biceqfi9bo6bCMHqAeZx9R5ajbZ6jx2nX1Hk6m4Gm5LEHGVP8Ax1nP1elevOwjGeM9ZYlc3FQVynQcA+0z1oNu4g4zjM23aZqwfNcY6kAc/wDUrTaFsL5UcAZ9veaZZgoYkMu0/WQYAHrkSdzmx81jC9PqZXtKjJlQjCGIQohHCAoQhAkvWWpzKVlqepfaQWekNuIHzIeYW/KvzIWIWII9QXtNVdRrwWwuffnEAAZsGsc54+vGJt0ZZB5bIWzg4xnMjogq6lfMACgnYO06i1eZlq9xX2HaSrEeNhckbB/N7Tn62/T2JbhBba+Ajt0RMDoPfOZ19XWPwFiishBy2O4B5/aecvpaq3UConFDHarDGR2/aSKvU3PQ4qUb0U2En/8AHjqT7k8frPZeBaR/DvD9OjW5a07zx1ZhnH1nn/DR5Ph9Wkallt1tyMzYzuXrPTojgjqoQnBB5meSx5zxisN4zrSBzvnG0qO1zjcvlbid3+f5zOp45qlbxDU/h7CzNZ1UH25GZytPuY76EdwAc+2T3+nSJOlt8WatCu3LEHPSRUMMlRkHqP1/7l9ubmVXyHXnA5zz0zIqrqfRt3Z4B/4l/Dl216ZrltzTQqFlIG5sYGQM/wDEvVXa8JWXpwG3ADJYZHH9ZlQs5HmXqmVbARevTj9ZMrW11Fbs5YICgQnk56TFZbKKEKCxrHLbDtDtwGzwuPvgTDfcH8WtsUkb2bgjkfM2eHpQ6l9m24buW5w2SR+w6zi6zaniF6V7RWrEoQODz/SWGf1fWAVqH5vS+R04wZRWoCsTyAhAxGtzLVSEdWOG3ccgcx2Psr3BCAV/4m2VTj0gL7DOe3Mp2YbdleT1mmpLNRXhFycAE9usT6ZqWIsWsYPUmVYek8pLcMxCtnp9p09M1JpQCtvNU4R8cDnpOdQNloOVUdyR8dJu0rK1RXzSWbOFHT3xMcnfhXDarc1hPGAc/Oesseodh0Igm1ksU8nnGJdVRuf1Z2kgcTTnjIUYA7eAJ6xNJTT4fpmO5iqKwz7mcO7TW15QphQMn956K0N/4+gNYpC1r0HIHHMlSRxdVp2ZrLLM56lf7TnOTY6ZBAc9M8dZ3NVbUHdLLLGI6jsw+0xJp9NuAfcxycAdpqVmuWgU9B0/aRY8fWdG/TrSdiKQh6ZnNuxW5UHcf6SorcYkY2JPWIShwhCAoQhAYklfacyAllah32k4z0gbdPYthGcBgOeOJor0ovs37txX1BfeZtLV5RJOCfib67fKANaD1dfeZF1ddNdqqKSXbnJOP0Et1Wt1Ol8tqq1O47Tknr2GJq/EI9KksN4HX3leoY3PpFIz6y3zgSKxFvErN1V7rQGDNhiFDDHIH1+k56+Yb2QBs2IQeR6sf+v2no9Tfpm0V2ne1d6oSFP5s44+J53UEVa7y13ZrAJ3c8nG7GPmJ2rp6LWa66+nySjvo04LBQFHTv8Aaei8A1mo19Bt1WzO4hdq7enXM4/+kr6qNbbprKy1l4AU9QMAk5/QTX4jqdV4brL005XY1wtORnO4f3Bmb/FigItQRejVX3JnOB1PX7Gc1tTVp31CKqgs37Ef3hqb7bdVbYTgO+8qvABOAZmfehckZLgHLE8cH2+Iayr7MgqVQZ2nd9ORiQ1QOn8thhXVsgnoPmYrHtrtTb3QA5GT1knsstViRwuOQM95cZ9TXVICrh61VtwyvOCR0lun1yknGC7ZVmFbHaD15+mOsnXneSu1AFbP8MYH0PueZZT+ISwUuWIJY4GMLz1zj5mbjc43VemazfsWm+sfznGARnOTk/H2mLX2v+O1ACkjdwVxwPb4nWGmvs01d38U1glHIbgnrjP+dZxtepGttIGQ1hyFzgjPSJ6cuPRUu1VSt5DAAtj+GSeR8+0K70sdUsbamMBcMM/3MhSrr5TAsSd2ecZiL27Riw525Pzmbc8dvTrVpqN2QFZt2Mj7CGsqGoqGpGxQwGPT05xOPYbypzyucZI46Zmu7U2aPTUULhq2r8wHHv1/Qy4eLtPXW9oGVwBz3mikFFRNwyGySOM/4Zh0WoyT6XZ+Tnd7DP3zN1Sszk+S5YMg5sI/MPb6TNWcnLSh2ts8tlJJOcGdbRaY1uC2QQAMZHOJBiqMgr0tas1jKcZYkDuPnMw+IXOdNRcDttDk4UEBePf7mTd6PzXfqoK767XZ0fk5H7S96xbXXWAVCgYx7Ty1fiuurBHnuVGeGP0mpfH9dX6SyuF49SD2msT6dK/QhLPMO47uSe8pU1q1jgjHfcORMln+o73BLU17+obHT95pC+bpVZwFaxQzfJg98ZLbw4OxQV6c9ZytSjmzjnE6j6cjIUYz1nOut3MdvAHGZYjKYQMJpBHCEBQhCAYl+nqZ2BAGPr2lQGZs0VjIQCwRCcHjrCL1qxxtALn5zNFSuDtZPTnrFeKy1AfhAxB5+k06ZdKR1rzkd85mbWsaNJWhLgKCwPGOeseq1NGi1tZtYZrqbAAySxxgYjZvKo1ltDAYrBUr0B6TzYsbeCxbfn8zDIkna3ps1d34rUPeCoJVQ4Hb/riPxBhqrhfSNrsgyM9tuCfjiaNNqn8mhSteCclig/SX2ML63pBGHU7sL0J6fpxJpjL4Fql0fiNFrkuN24464wROlq6croNQgfOoQb2bJyeoyfvPKpqGVcFRvU7eRnGf7TvV6zb4e623klLENFYBwMZ3fHaWwlbToSyPnK7eoweeky6uh6hucY4AAI//AFM9Do9TVqdLUa9SoGMMrHLH+/EyeIopwu3AAyCOe0w6/WvNXp/FQkcYz88mWKqogcgbCw4M6T6EAq71sygYG3GOvvKNQDblGQKinHHvNb0xnaFCapWXale5gx69RJN5z6lBVsDerIPPf3/T9466nbyw99mCG4x1wBx/ntJFbnvTZaFxn1DkEZHEw7RfSurSk1C8CphuKIO/X9Zx9SPO8UsbGUNhIyMZ+R2nUqqtYHbezVgsDgcHHOJzNZcB4hqLBjD2HGzkRPS5JFJrBFGDn0t26dZWqlGUnBPl557cyxCc1KvXDZ5+YIQVTv8Awz9p0crUbhdYPUeN3Gfj+k33eH3aj8MWK1otQGXMtq0Xn0qGuStScqXP0nVo0mpcouptrNaqPygY+nMMVwDo7NNbgEuBk5A+k7GlY6ipLMYbza89ccCS1LltU1W0BVGAVHPSW01eSqVqCAzjPPsJnl2RnsRq7aN9e4m6wYPYkcf59JzfEKAmj0yHad1jkn34XE7Tgkq3fcT0nL8SqFwoAIXDPn6dJnjO2r5jkvXiw9xyZJk68Z9R5+06q6I6UFnberqQMdAc98ymzTsj5dSVySV/LkTrrnjmvV6sHjgce3E7lN4dK6xz6FXGO+JhGjvcB93GOcjAltKKrqXvKAJnhgOZKs6U+JV202eYoYKOh6ic18tknqeZ17WRr1/jvaNhzubM5+uK1ttQD3z2lhWJhgSMGJMWZpk4o4QpQhCA5bp13OMn055MrUZM26cLWpz3Eg01X+fbUpXAB4M6VZ27lLD86nJ4wBORpj5lqoAOO/t9Zfp7HWqxw55Y8dsTNajraqu59NqRSu+woFC/Tvx9p5PzAA5yBuOMHM9Je71eEauwuqXFcKAwzjIHHOehnmQ6EoCMYGI4pXQN1TadNzKCuer/ANJrr1VdqV11tW7qMn1ZxxOLVSrNlxuHYS1qxW++tfKtT1Ljv9CIvFZybdTQbNQ6V2WKGJbb2Eeh1Nmk1xZG4PJBJ2sPaRRvOC2qSpdccHlj19xGtCtYbBv7j1Y/b9pPztc7bDr60VDdc6mwH1Enp9B1na8H1tWv0qUG3zLFY8Y7Y6TyAs829rLLPUzbd5HQT0H+jWdfEzWeVes9D7cg/wCe8WZDdrtWaVnGxMoV6gdJg1OlKadQ6esvzkdJ6Cyk177HJZSf5f8AqcLX3jzApHc4AYen5mYrmrRWHw9R9IbI9xjgyIqRnrD7nfBxtPeaLr1Q5Kk/7mGOZlOtrrc7mdc9in5ge8uVfpfplr8sOLbVZRvxu4bnpONqanbxHULsOMsQB9OuQJ0VvRtMSPL2NgHB5A+P3mTNa+J2uxKgWHJ7bc9fiSelus7M11a1bDkE9ODidurwfzdMlmmYfkI2k8ynRkJqGJVdrElFHtOzpCcuVrIBXAI7zTO9s1eksFQGqOa1IK45JPvOhrKWbT+bwK6kLdcZwOJp8Oaz8KhYFyeGBEz+L6xFralhgZDWDHI54HznH7SWrmuJrtbYAMHZfawCYOAvvmT1Oseqh7mK714UqSFJPA/vMZqt1HirOpBpQ+WQ38vvj49/rL9Utms1tVBT+FUN1vbDY4GPjiRV2s8Quq0K2ecQ4ULkDG4++PfvLx4tp2ThKTYAMsWxk/pOT4jrKl1qKU/h05LAj+YxnU6W3T2tWEavBzhBwe2eI/EdP8fQUfetWSfViwYzMut1mktLVlh5hHQnJ/aefp1KVsVZCc4GDxj9o3ssXU5C7nbklZvGddik06lFKVHAbHI68GQWvYHwoHHJwPaRos0qaQV77N4J3A9j9I18gEgbSc4AYdf1gQt/jahgjg+gZwc45mPxDYhCEZf39poNn8VicLlBkjgdZTqx5qr+XPvnkSxK5x+YpO2s1nBIOZDM0ycIo4CjihCpqcdIwpyTnH3kBAhiPzGBqQ+SxcNliPT9Jp09xNW1GKk9cE5P6TmbN9g4dsD3mmhbArEqyLjndJSNptYqWDEggowAzv8AnM5XlkAkggZ4BHSaarinpKL9T3M6I0g/DsUKNvwRjPqGefiTcXNcjegYgZCN0Gekve0YHIsbvk5JkPIwwZiOecEdZqsoBpQnp1OBHSMiW2rs8ur0jgA5P2l9Ots84Dya7DjhWUkCaKdOjmisWudx6LkjPx3mo0MtdNTeZWck/kAyP6+8mtY49SstzqEBAzkA9DOt4NqEqssL22Vs64BUEgj2J6/+pXXpCHYE7STnODk8zoaKi3TEfxqK8gt6lB9Pt0PcxaSOvfTTUwQa16iWABfOG49yf6TBf4f5bkahnTIzkgg8ze/iIa1wy6e4kjbhT0+8hbeWcE1lARghFx39zOe1ucY52p0ezGxyyNxnAyeJCjTacV25VgVPUt/YT1ddddyVqpurYkerG4A/U9JIaUVOwNlBbrg5X7+0fVM4vIPStRYUbSXPqZlLcfTOBmUUaD1lVt2NXniwkjjnGMcz1mrPlFibdOq4zjIOMTP6rbG/iOK3/K1aYP6xLSxw00IptGoN7As25y42r9cCdhNXXQnkoyucg7hzjuPntHbpVsQG+8IR+Xep3cfeYbk0unUefeLN3Q4AA/XpNbKnjZTedPSo8wgZzOR4jqBvsZn3+S2Tk/ntP5fsOs06x7XVX0abtijjIIz2Oc/H6Ccy1b1/DJZpj5dQJfoxYnuc9f8A3J7V8jVoqT4f4fbqL7jbufcMNkN3AHtnr9hI+HWPR4fdrL2y1jFwD15PH3PP6THdqKtXqKtLgrXn1Fjt2j/1H4zqhYyVVoFXIbCHjA6Z+0uam45tTPZczPQt1hYtsOeZtLLVpnT8OKfxHBYMSODnGMfXrMdbNVf5gvsoGeu0kftN1+puq0Wzz1styQ7AAYHb2OZqsxg1FTU2YqZWJIJPPcZkK1KMCxzk7cA45kVH8TcgdnQck9J0LKx5en3HllZ8dOSZfEXa6sJV5lRyzNlmBz9v+5zqn32nzX6EHlZv17VFENYwSvqGcc9BOdWxZyQMkDjB5k4+Ly9Tes22Ng89Tj+sgytxht2O2Zm24zsJ54J95NFfqDkfWbZSsTb16yqTcnuTIQCEIQghCEKkgycSagbxnpIA46R7gDwDzCNAPGFB59uJPgo4y+Auee0pVgqFjyB3kLNQvGw8HiTF1YVC2AlwBnGevE64ZKaQQzEsvpU8j/MzhhlZhgjnp7TYzBtMVrBzj1Z7Y9pLFlWuoTT1WBfWw7Hg8/8AYkqrFsArsIB7MRjH2lCVu9ILJYQp9OBwCRzz8CJkswPM2kEZ4JJH1zIOvTVp66gb72Tp0HB+k2pp9JqKwzapFVeOMc4+J56i21gECG5xyFVSSB/aWpY7MK7E8t84AB6SWNSvUV6fQpV5yWq1fJYg9MSXk12oroVRdvpOwMPnmcHU230aK1bcAW4AyOSJpe86PS0ocg7QCpHGDyDMXi1r0FdzVMp3VOD1KkLx8S3/AMrpGYZt8tlGdtnpJHuJ5VbQ+FbUGpe4U4Mvpueo7qSgVRj24+esnyv09EPEktUqLCVYZBOcGYm1eosYkVquTgbnzx78TFTrvPYVuv4gFs7K1wcc+wmv8HvVSml1lWSRjYpPyeekfKaZ1PlE+b+TqW4GZj1moA04/C4TBLYDEhuMniF2gtYlmOppYk8EBQP6zBqvD7TRtL2uQRux0OOPbrLJDaoTxjT3BPxVVlbA8MM4HvyO82rcrqvla0Orf7gLMftmcjydVp8qAzqOi2DIP1ld4S2tazml62PNYyAT7H2m8jO13XqAYn8LXbkZ8ylypOB8StNUuwBtVqKfpamRj5P95zUOsor/AINosdep3EsQR7Seu8Q1FXl6dCu0qH3KMnn5mcXW7eWJtarSalMH83oyPfuJzbH8PLuq0A2Z/wDrDE59+QZiFira9rk2l1KkYPJ+0pALszqgD9eRkzc4s2t6uS+FzSBxgvnnP1lzrYayjgAvznbgA+/3majSstfnXLkg5BY88kDM16zb5aj+J6jwQeuPY/4IMUDSKOQxxzwRyfriPUb7Dn/6124y4/pKGYqrg3soH8ud5kq9XYzoig4+pyYw38UEuFK2KWOPSq8mZrDYWK7NgHvwRidC7eDhUwzdTjBMztV6Qr2MmP5feajKnLBAGUhf9yjEtFrAjPPHcSXlliCztwO54lNjbSQpz9YEXOTIw6wlBCEIBCEIQR/1iEcBlSU2sOCfeaKUQVgBQWHuehlIO4jM0KK0wWJ+BCqa6FZ8bSSW4xLUXDZC8Z7mWK6KdyA8HOSJW9hKkn1Enntx9JAWahQCocgkjG3jHzI1sHsGFO49GzgtIBk5DVjjv05jHk/mTeD2UccRg1Nea7AHs3EAYwef2jQ2O4ZQoH/9TOAyjetHPQHHAk7bSRssyucHIOBnHWTFatfrC9NemP8AKc56H7/p+8vNo1NNeDgqu3Jxzjv+84zowYv5iuAeTk8S4M6VhWXy06k92+8liytbnA2hUY7uSX6DvxLVVFr38lh/Lxt+8yJWxU+WwVM565+80ozNZxeS3O5inGcdMYjDXU0NjIFTAQdPSeDOlVqdQCPLtbcOoPT4nGr1IFCqXzjgg9ZZqNUr1+Wpb5zM41r1Qu060ksErsxnJyQDOXe2rdGKXi4H1YVgM474xPN/iW8wou99gwRniaF1+oVlwUPGCGPMfKat1eodkZLhtYD+bpkSnT6igVbbMNZuygUYz8mRv1Vt9Rrd9o/2gk/vIqoDIVVVAGCF7n6y4u1K1GuJAq2qrbsFBk/fOcDn9Znfwm28IbLCzH0gFsTd5q7lY449+0zO9nnM5uJqAxtA/sImmQ6PCnStgtlbEjGRz/hlYqJ9KGtdvGRjt1xLj4rW2mapwLCRzuzM1jU21gacPUMDdXWQASOcmWazc/D37Q6WO7LnLM5A4yD78SweVYot0lxCp6j3Cjt/TvMVzg1OjV1j69SeZX5QVkNfp3fzK3PX2EYaqtwbbWPpBYnGZCqzJ/hsd+MnB/pLrNIzWF/MBLHPPBzE1Lj1lUbjuJtlH8XYVIbOexJzLKSr4LH1D6zKcsew+gEmhw3T5+kC3V2kttHA6mZpc7oeQOZTmQEIQlBCBhAIQhAcIoQhgkS1LMDjn6e0qhAvsJsUAcH5kUrZPUTuPaQDYkxbxiBLaHOTx/xJAGs5yoGMfMiHypwOZWybjznMmKuRXPRyo7bTiSWtWzvbB9zKlJT0qeJHGST1P1jDW9NPQnLK1uDwVPeDIoB9BbPJ3ckfErTVWBFRsHtmaHcNWOeB9ZFVOjgB2QBf5SBIixuxP36SJ1LMoUnCjnA7zO7HcSCMHkiVG0M6oyh1BPPIlfn2bhjcMD5Ey+a3Azke0ktpDZzj4jDW+vcVYjbhjzg9ZIMR0I/SZarAGIHAPOc85l4YKhLmRdX+bTtzamcDAOZA6zTqdtVYUL3HeZrXrspO0sW+JlYbAD/NGGt2s1RtT+AwrAHI6E/3mVdVdZuUAcjnmZw7e+OI0zkDH6S4mrFV2YqASW9pq0+k9WLlbGPeZ6QUcOSygdxL313UhOc9zFEgFrsclcY4APSPzlU/kwO7TC9xbqxPzGbDgAncAOB7Rhqdl4tYAghf6fWRtfPfdzj6yo8RSi4lExjnMrc44EhFCCEIQohCEAhCOERjhCAQhCFGYQhAcIQhDBxJhsCViECwODxiSYgdGlMcGrRaAOctIh8/MhAj2g1ME+8YwevWVgkRj5hTfriHETHJiBhEhnseJd5wIx0lGYoVMtySGx9JIEMMnjHErhmEHAMmH+xlcRgWl8iJmUrK8mEKeYRRQiRMUUIBCEIUQjigEcUcAhFHAUIQhBCEJFEIQlBCEIBHEIQhwihCpE8RZhCAZhmKEIcBFHKCEUcgcIoQHmKGYQEYQhCiEIQghCEKIQhAcIoQCEIQCOKOAoQxCAQhCAQhCAQhCAQhCEEIQhRCEIBCEIBHFCEEcUeYBFHFAcDFCAQhCAQhCFEIQgEIQgEITpabw6qzw1rrLCmocM1CZADBcbv+viEc2E61XhmmZKWd7s26XzAtaF23EkcAdhjmW6vwehfEqtPW16JbYE9VRAHpzwxPMK4kc7t3hOko0FrsuoNiBjuO3jgEE4OMc/fM4MIIQhAIQihRmOEIBCKEII4QgEIo4BCEIUQhCAQh2igOEUcIIQigOEUIU4QigOEUIDhFCEEcUIU+076jxGltM4q0wrFSKlbYYOoye46nknpPPy4am8DAusA27cbj09oR2npvFlY1GmTFIGnTy9QyYJORyBnof2ltz3NrPPOmVLa/VltUxUcMoOMfScH8XqM58+zPX8x/zsIxrNUCCNRaCCT+c9T1hXXufVjw+zTWaSpk8ob9lh3KVAwcfQdu+ZwZadTeQoN1hC/l9R45zIMzOxZ2LMxySepMD//Z' },
    air:{ pos:[43,50], img:'data:image/jpeg;base64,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' },
    customs:{ pos:[53,27.7], img:'data:image/jpeg;base64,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' },
    rich:{ pos:[64,44.4], img:'data:image/jpeg;base64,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' },
    old:{ pos:[73,50], img:'data:image/jpeg;base64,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' },
    sea:{ pos:[80,35.5], img:'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAwICQsJCAwLCgsODQwOEh4UEhEREiUbHBYeLCcuLisnKyoxN0Y7MTRCNCorPVM+QkhKTk9OLztWXFVMW0ZNTkv/2wBDAQ0ODhIQEiQUFCRLMisyS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0v/wAARCAEsASwDASIAAhEBAxEB/8QAGwAAAgMBAQEAAAAAAAAAAAAAAwQBAgUGAAf/xAA8EAACAgEDAgUCBAYBAgYCAwABAgMRAAQSITFBBRMiUWFxgRQykaEGI0KxwdFSFeEkM2KC8PE0ckNTk//EABcBAQEBAQAAAAAAAAAAAAAAAAEAAgP/xAAfEQEBAQADAQEBAQEBAAAAAAAAARECEiExQVFxMmH/2gAMAwEAAhEDEQA/APmznc5OVz2ezQSM9eSBxkZJIOTvyuSBeCeLHIJySKyKySLywytZIxSRlqvIAy6jIIUc1hRGfjI2Xl0J6HAqFLOTsI7DDhCKNZBVi3OSCo1kqBWFMYJrPCIngdRgg/gZKoOp6++MbAOo5GeVN19MEoLNWeB75agTZy4Su2Tt9sQXlXcOBi7Ib6nNBlAGLS0tnElOmSMqTZ9skZJN85DNRy23I23klN1+2eJyStHPbckreRl6rIbJIz2RnsknrkgZAwgySBl+cp3ywJrIFzk5GexIgyDVZ4Z5jWCR3y6jKKbOEUgvWSW8u8rtpq+cYjv7ZNBmF9BkizLRzwWzQw8kVVf2yBHVEHrklUi98MEA6DJRD3xnZS/XBfC5AI6ZAG0842qKo+R3988IFkYXxZ5yQcZBHOFEA44N47o9CHfbxWaR0XagcNWsXyAg3Fee2VKheQOTmrNpiTR6YodI++lNV7jM6CXlXlo4GY8dOnXrmjFpC5O/jj98bXTC0LVuHf3yiZreH+Xp/Od9vNUReKbdpu6zqZtOJ9MYwSPY1mPP4YY1Z3kFiqCjritZsi2PTgJIvSSegzVMaqNqjn6YtPAXQg8jNDWIy0TQ4yQCOxxtdI12el4x5alKI6fGJZovJAIx8Q0KrBvGFPOS0oVsXkVWFKk4GS723klHbnIq+uTs5y3GRUK8ZS8KemDYc5J4HLg8YMdMsDklu+WW6yo65YDJAkUc8BeXkAJFDtkqO2SSkbOKH1z0kO0dbbGGYKBQ7YENuajkg1XbkhWR7K9cu44OP6KNdVDbimHQ5AqgJHHXCLExB98LJpWRrWyPgZ6C/LPye+C0JULGgDjU+jKQRsAbPbH9DGl1tFjvjUqgEoR0w0sqGC0BIyzR1YOaAiVF4xWUqGCtxuOGrA/KG3/GXjjkbjZSnpeGgjAaqJrpmpDoWlRGVlKmrOZtJTRq6BiASeBdcZroj0C67fvntNoh1MforjnvhmAkcRKeR1rsMpWKzdQ8STBb9RyKIAHHOGOgA1Ej7eD0vIaFjIqgEgDn4xUFg04dRQ/75HllZdo5N47ptOIkoknjphY4lU7lHOBoSihVcViGv0RDmYdD170c2PLDV2yJYQYyhDEMKOOsxy5AaWiBxlZUVVrNc+EVbF+B7DkjMvUxAvQ3GiRz35y0lUjBsVgZgqC+K+Ma8sjATxeoc2DmpVhcqxG4DgjAJE0jWc0hGoSj1HbKMyR0lcnFaQ1SrDEWqz0GZrKwaz3za1cZaBqF2MzlXebCN+mJgHlMeSMoYzjU1xsFI6i8qPy8DIleQazzCzlpBTXWUaybySvTjLKLGVA5y6dxikxj1YwsTOLVbwMY5x7TasaeMoYUezdsD/vM1M90qj2yUFWcPq0IP1xUPXXFCk7sqi+ocgc9TnhdX2yVPzkl9hdq3cfTNJdqIFTiu2IaceZJxjo9DleoPTDRYaEgNKetYKVFVDxxfFZTcRIB1OOaPTy6iQMw9CnAYL4dG3pJNj6ZqS6H8Q4cS7OKI23+mB8P00rTOFrYtde2a0enbcLoDrmbSw2jK7lvdtJWwOuBXSs8oBRnA5NC69s6KXwtZpSysyORyRyD9sJpdEulVlVizMfUx6/AzneTcjCVbk2woSfYe+bWjiMUCoSCx5Y9rONfhl6hQPehjKaYKOBeZtakLgACgeRgtMhjVtyVR64y8LBiR0GSoY8MO3TKcsZsZ8km+fbGt9rrJSJkclm/THVgAPpAF5XYQ9ZvsxioQKBzhEHqrCJAWHXCrD6fnLTgQ6EDLAEgWOuXEJUAZdVJPA6YwYCwAr3I5+MQn8MinbcSytfJXvmhqpo4wA37d8XXVLZ9JA980mXq/Co9v/h5CrqB6W5B+cyRoKb+dIVa+QvIzqWAKkgg3mXqIUnZlaxXNjJVgqL2g2rDseuQNNuldmJPtjOq05h1LEq2xuQTzf3zyGrzTNKyoIoyD7cDEHV5YyLKgmuO4zS1ALm+tYsIWDHoVOOmEfw4V9oFrkSR7CWHTNFojXp64JlW6JFHI6zdiyOTXbKPGoWh2x6dUvbGOB1PvmfqXI9I6YkHgnLovUnPRpxuOEJAB98Qoo5vCoSRf+MonPGMpGzKCOn1wpD1jAsq+wwCoOpF43qFEsauB6gOnuMXCELuIrJIY+jaB1yvl0vzh4o95A7nphF07M5AHTvglNOPKUlhV83jAeyFCjpd5EYJGw9MbiijSFyBbEcE8nBIhiLSIoRndmAAXqfp851EHg8UKHh2JN2W5A9uMF/Cv4LVTys+nEOr05Ho3kpRHUX3650zpHIAxav85zvLK11Z2k0flptRAq++NxxqoNRgY0kDABkPHxl1UVxmbdXwnH6rKD1D3whVboij3OWjjKuzEem+oy8wAPU/bOda4/PQQNrUBwcYWJjXGSI7QA9csGdeDz7ZmtSo8rkisoYWjLMVtfcdsZjN89zjAhEsVOODmpRYzPKpwawqwqR0xoaRt1E8e+WGkr+s7ves1rOFlhAusuIhjHlFe9n6YNrCk1yMlhPVBgAF4PvkImyNnkYkAWcNIpb5y0kYkgaMcEjGBj6tG1TKVTYFJo3yR85UxgrTDNF42UUVIrviOpJ3haoe5zpK5WX9LBCu4qeG9zg5PTzQr5w6ruT2HbF3AL7STQ7YgPVaVdUiBgQw5DKemIS+GGOJm3M7ryO36DN2NVApTz7EYF9Nul5JrLTI51F3g8UBwb655NM0iM0XqdWop04zVm8MlRiYypUknniv95MGlOljCA2wO4mu+OnCUXhe5x5zAgj8qWP3xXxjRpCsbxx0BYYqvAHzm6FYkMebyuv0sWp0rJM7RrwbBrpmtDkXRVSxmdPtuyoIx9gLkTzBIgNBx/V84hMN4sVwa474mKAjbSjKUT2wkaG6yyxk2R2yIcSnftI65qQbEjALBfqt4hYU85raPRwtp0eYks43V0oYUs/8o29COMmKLzDTe+GmQyFpAK3dsrp5GBpU5GCNQ6NVJI643FCQPyDnrk6SFna6q80UiKrhUwpNLNJqD5aEgD7Y3ptM6P69oWs1li/4ryeOmMafRebJbrQqqwtJHwKCWKZpmXa0j0bHVR0/3nUwSEMoPPzgdPp0Ura8DjH2jUEbVF5zvrUo0RK2AASx9P1xcB1kZXNEY3AnqHxycltOA5kPO7CTFfQYkIHuRzRF55lAViVF3djtjcWnu+2S2nG7px7HAYSon8oyVjLVfHvzjsWijRr5PwTxnpV0+mQGbkt06kn6YWa1PC4Q9sdh3bQGOTHGhp4juUjg3hVjrk5mStKEZ5Rfzh6z28Dj+2awaVZTZJGD23YPQ4d+STWCAYnpjEF5J6FbHxnnTYtgV7YyAcV1MqMtKSSp59scF8Lspaw3N98yfEwfLZRyQau+M0jq4w20t0PXEZqdwCN47DNRzrOi8wqAbJB65cQWQW5PWrx5IQjVVA87cPFpw8benbuplPfN6xgEcO1eRzlioXjqcIyyRj8rE+9dMvBp9w3OGHPT3yaJFSx+/AGKPPHTFjTex65tztHp42dlHtwKJzAMe+QkDmySD1+uSXjkCsFK+lhmX42Ge1L/AMofvmoIinNZHimibV6el/P7dMQ4l4FZuG2+9HrgnhImVVAqqvHZvDNXFLTREH5yh08gm2Mu1tpNNxi0SaIpJtJG7uMkjygR74fUQyBEfyyL7++BW5Tzii3lM8hAOPxapooY4ysZ2LV5HkbUJyvkNL6k2gdMKjEw2cAHJ8P0zszSNfPSsdDRqqsw3N++FTURjaNp9PxkloGMaMWFBRdkYlH4hqpCEMzgA2SFFn4+mEknn1IeNVCxnpxzWLpAVZVVh1omssZtdT4bKk2kgllZEeTir6t7DNWKPbwBxnFBVQ2w3IAd19/fO78Lif8AA6bzGDP5a7iDYPHvmb4Z6hYS1Ag1d45EiiwSRff2wOs1MelSwBJIeiXWJarxPzIWVEKhrBBH7Zhr4HrvEZJJisLskAqlU0W6+q+vtxjvg/iyFXj1kxvcNrP1Nmq4Hv8A3zmZZmkcqD6Rw1e+MaH0/wAo9/yk+99MaJfXeL+3xl6vMnwrVKml8prOz8oH/HGW1jsp8sbe1nk5h0NTTJp4y79B2HU5gtO+on8xqLVz7D4GGmBc+pyeO5ykULKHpDwL5GGqm9BqWikWIhRGxPPsfrmorfe+mYscW5hfX39sbglaEgEkp0r/AFlBrSHORtwH4sf0rz88ZaHUb+HpT+2aOiFQcgJlxlhliJatT6f+PN/4zM1rmLbsHLDqe2b0p2xswAJAJrOd8a1Bg0kmpdd+xdwUNtH6npmoxyJJGSOas9B7Y5p9HtosbONaHRiSJZNjeXIgZfcgi+cdEAQAA0PbGsziR/CKSOSDhERVpVBAAoY35ffjKyFEFkgAdScy3hRuDRHOTIY4l3SMqgmrY1lH1oBP8s7e1dT9sztSJtXbFQVA4XsuLPwGeZtVOzBm8sH0i+2BKeW4bcewK+4x2PTlKsC8WnXkqOc1Gb/RCFK+mj9Mglq9I/XJTTycNZ6YDXag+H6YzyoWFgAdCTkdeOlV2ZnFscV8R0CNGpVfUp65XT+PRNIsepj8p2/KUtgfrxYzTlZdrFmCqOpOOYtc7qYB5TWt8VmB5MkJsx+kXnV61o5QvlvuAuxyB9czZ4wQbqsYWG+9wQCvI7c45pUkWBQV6DDxRJuuuT1OXdthoUOPbIL66BVnYKdxUcgcf/Dh9KqL6KF/uclVMryS1tZjZU9sHFp5xMWC8ddvv98hqRCw3BAK9j3wEsDOCVr4AzRjjZztdWC9z/o5bVQqYyqAqzDsemWrxzpkkjk8uSwFPq4ze0XjWri0qQwSRhFFLuSyB7XeZmqVVkG4AqOXZefqT+uNQaJY18yE2rgELhV8b8Otg1OmdkQqwoMhHINf/OczZ2cllPS6o+2KeH68RNIpiZhKw3U1EVmjCdPKot9s78BGBHPt84YvS8BjERjsgk2DVY4kYFKLA7HuMA2jkklVlG1UHA7k++aMen3xkMDvHfM0QxpZDE/mOBtJIO05qQyCUbAKbtfvmVp43RNrDk/pjEa7eboHt7Zh1la6aUBAD1JyxjK0CMRTfKwLlmI4BPbH4ZSy7Je3Q5HVDpizGmoH4yfww30H9XUj4xoLSk9hzeZ/n6ca8zK1tLph5Z5Iaix/xjiwfyH3c0RlhHtzKh8W1UsaszQoWF8IT/c5mReM69fE9VcsbqDsVWBrj2APBymDZHVKGHQkVhg7dxx75x03jGqnnffqHhVFAqNtq3Z5xTxzXypoDJBrJQwZekxJonnNSLtHbwM0jTrIyspchV7haGY3jEWp1Mmo00cTnS+WEK7hTN1u+vQ5y/hPi0+p1+n894lljfzFn21uIWqYAe2dKNTK+9n1ETtwx2I7VdDsPjC+GZRvCfE2Gi1Ebwys2i2QhFG7cQtcHvyD16Y9pdXFroINQljeDwQRRoWOfbOcm0cd6iOWd/5sm/b5LWWon9as18Yv4f47oYIdPBp9dK8emDbQmlYkWDzz2574h10rv2FDFpEZuSbrFvAtXqdWs7SJJ5O7fG8kRQtfwe2aTL6Sas5JntpzRaiL+cou5WCrRB7Y5KXkUjbVDBwQkEMRziMV8jclng4H8GCT3x06iEPsL83V1xkyuiKzEgBepOWrCM5TR6R55b2xLdDqfjOJ8d8RTxLVpKEISNNiA8+omyf7D7ZseN+JTatm0w4gLepa5odBmIdMHdyE2gdGJ6fH/fNRi0m0W+MN5jArYv2ObCeIM+ijjnI3IPz/APL6j3zE1TBS0cVbW7e3zjLRMY4je4GunOaEaRmXYxuwOtdcTKTSAnbS4UExvTpzXHuMIrB77ke5wIemgJP165aVHV6Xp9MagTcu5QB9cZjXzUDBPg/XCtR4adZNRI0nLE3jSxJtbjD6iAlBsUF16E+2BRZY1CsoN8cZKwNIPMZlF0OnHGA1MZjYvXSgwA/fNmGE7VB65GohAVq/q7YazjD0OnPnyMFG2RdpVlssO+M6nThdMzJGNsSjhVAsXWaWgiREdXHDcX8ZdtMfLZHQ7Ol3+mZt9ak8cfJp5opgY4wNx7+2eOpd0EJH8xWFEcV850r+E+bILKnntwQMTl0caamWPmg1AnrmtGPQ6glxalS35SzAgn2zQSywHGCSCJWiTbuVWsgnHk0ySqDDaUa5N5imcR9NDG8QZSWbobvr9MIdOrsQwBB6gjKw6aaFn9fB7jgZ6EFUG5aANgNzmWjsMKqAB0+cIfLiAMjql92YC/1wULOg9VFff2GY/jet0uuGk8hjKEdmNRk1a/Iya/PAfE/GJY/Epo9PrtkK7QNjLXTnn65kSauMeKFz50plhYb1b8x9+K6cfvloXrUTgQu4EoPpj56dOemC1M0qeK6eQROR5bLsFAryK746z+vafT6xpY/PikkgRKTfR29MzvF9Zp9dp49PokCTrONyBdrCrzo21OoAB/DqABwDIM4KOZ08TR4wwPmlvSf/AFf7rNcdZrrfAtNLHBI2v0skkpPpLAMar3wf8Q67QmI6RoGjkUozXGNpF+4zYM2rlQMml4J7uBecn/EG8+Jy7oDuCLZU3XHes5cZOXLa3beMzAxNptHPFJG42MCBR3KP9YzrJr1UMyGWJkT0sAV/q9857WlN8TKO9stUema3hOoeYSGRXkCheQbIH09s73yOX12EXj0n/R/MlRJpfKO5i1FjRF8DMXw6bTxl9PqFkF0yKQCoJABY9zVcHnr2xJ50OgZI5Qhsjbu6er27fTJ8xhqTJKu91jVlcLW31d8xJY6XlLj6XDrdI0w08cqh9vpQgqSBxxfXGGC1zxnB6TXySePad5ZEliSZVDEAFe939Tncq6S2UdXrg7TdYn/A3aNbN4s8rOKQVz1wko3Sm+w4AwEwZEG3p/UchpaeOxtU8DriU2le95awOSD2xuOFpZwEchQLOV1MMzblawg6gd8dZYeqC2wWwqcg374u2mZ0IjB2sfbtm62gWSE10Y2a5wJ0ZjO1X46/XLWcYMPhG6Rvy9Be7t98JLp5tJamNnjH5WUWPm/bOgWE9CBx1+cR1m6bUeU35At17nNSnGasYmTcEYtyMmKDyqJHLnpj4Xy4wvfoCO+QY5BVg4oAwkUEYgV0xnT6saaPypYGcg2GU1YwqxFh7Vnn07SGwjZmr1sbeDfXKhFbg9RhJuKPQdznlCj59smkxpWRNCWkQ8gfGEQ2cKKPByQEQVBtK37YzsWRCrDg+2SoW8IqgXXfM0xT8GixN5Y9RHUm8Qm0SySenh263msueSFA+7vgWJ+DMaMCCCo5s9sb0atEtELR9XT3zQkgWRgbod/nLfh0IoDp0yAZXeaHTJeDcQB0wyQ1XPTI1c66XSyzsLEaliLq8MIXksEe+lHOOj8QK6SIJFqAKFOFH+c03/iqHdqBvDCmCJsJbtV1wOp79s50+JIsCqIzuUA7r9j2H+8zy46Zy6+Ig1sqTaj0TyPvB9YQUCvxlNfM0Op00xhcSsGOzzeOCv8Af2zn9V4zq9LrdRuYPuNBWHBXoCK+O+Dfx2XUiINGVMQItH5a/wDlY5zrONxztm110Or1DyLUK0BfMnUe+cWHZdcshSxvJ4ax1vNVPH2BPlxFLrgqG6CvjC+H+MeF+HKrDTRyznfvSdSF55FH7d+lnH5Bxk10cPiUyhIfIYyMBwXUVXJ/tmF41NK3ikrrpyDsQHaQexwmt8c02u0UaDTKsoF7oiD6iCBdUcSbXGVvMkj7IhPPqaq7j4zjx4Xhdjty5TnGb4tNv8kbGVlu9wrtjfg0kkYkARWBIsA0enHPti/izCQxOtimK9RQNVWNeCCXyZmjYUGCkMnx752vvFx/5vi6puWVgWA8y9nBvnHvLRZLhKqfLtlK1uo/OKRQxFJOU/ECQ8XXN5oywuZLkjVl8n8yt0F/TMb7jdkzVpGD+ItKyMj70o/mA6e2a/hfiZ0viWqYCOTcFXdurpmcI445HkWY2rIQHPXp8XkrIfxM2pIKMV4I5H5bAP6Ywf4+gNCpN7ecC8G61P5cZiYvGrNVsoJ+4y20ZNYXjiRFAAqhgXEYc2Ca7jGZId3RjXteUMIUVt4yTNli3zM3bov0wbaZm5/q6A+2aJhDNlzH09smcZEumZBwSb45zOl8NO9plYtJ0UE9Lzo5Ix0GCMNYxYSTSgaWOORQWXvky6cOgUCucablu9DI4xGEhpe/a+mVMdHhq+MePTjBmFmNhWIPsMDhASsQS7Em+5yVnrhrHHGCPqFgcjKmJ5VKkqvH1xxmmItS7Fqc1fGHEjEcsf1zKOjnVx5Mq9O9jK+dP5hjZ1LL1pjkNrXWYBq3n9cYXUKBy5I9rzHgknLEhOa64dtTPHyLFd64zNwytUTIcIsnvur4zKh1rEgyiQA83v7/ADh/xSM1qWr6k4Hs0llH/rOGWSv+WZAntvSxb3o4eNpJFJVW465KcmoJeOvX3z2oii1eneCYbkkWiAazPR2FAlgfnHIyT1OWtSuF8b8Hl0OobkkcHfzTgcbqH75lNEVkDMpDsAeD26DPp2r0kOvgMMw+VauVPuM4D+KYdT4QvnHapjYKAp/MD0IvtwePjKVnlx/jj/4h0xjnjkBJDemye3b/ADmfA230UfVwSM7LV6dPGfB5pEH8+qZe6sOg/YZyenj3SIvAHW868LsxztxZGkChe3bjpnpUqXcQCSKP1xt3jRvLO5Av53Vd1E9B98VeU7/KKLvBr3zQ9+qFlffxZrixhID3VyD3I7HKogjYB6DdxeXVXjt1VSCehPTEaKd0q+VIxrmiD3++NaD8Xp0VEZ0ErHdujJHQVimmhLV6GBHc9CM2NFpleJDQL2Dw3b2zF8bl/oUcrmizRh2fcSQRzfaxjr6p9S6GR4wyLQpq/X7jPaTTtP6C7BlsEhsci0MyLW6R3PIN9cMPfS/42WaRJXSOyf0oXzz8HLw6omQpZZZOvqFDg8/pmpodJFqoPKkQh0vnCDRpFL/5QO4hV44Jyw66vwYj/pmmo8FLHPa8ZkJHf98U0/l6bTrEjofJULQNc56OWVmAZjZHA4GYb0VpT/zOVacgcsf1ysranadkCXXuCcSlM/8A/JEIj13FRkLpltWvIDkn23ZT8Wf+QH3OZqOm+gXZ26BUH+8r+MUseQoHdmA59scZ2tJtaSa3n7YJ5y3UscRbWQ2W8wWPYHKrrkYkbgB2vEae80nu33yDKePU32xUzHbaspynmyV0W8jp1piB3/XJRpGWxfP/AKsz/NlsGheFGpkr1EE/OBlIyThDe6h2W8C+r8t1Ye3OB12mnEzu6OiknavNAfXEzCTRpv8AGbYtp9PEZfMJP5el4tPqTJqDIFINcknFF077iW3Yb8NIzrsJ57Vk51oReISKgLoxFdn/ANjCw6+RyA8JKDmiTz+2Kf8ATtb5dGOT6bcnTaDVqbdXBJqwDmfD60E1UkkUiLEofs5B4+KN5aLW6wgxyy7wR+UgFT9uOf8AeKwKSxT8RZ6ggYwsJU2X38/8LH98MMtOQzaeR9s7PAD0ohv78/3xiooWAjmEi9QQv/fEnjQsCYtljop4P0BvCCMQKu/zEJ5ANdMK3GkFjKqRMVa+RtNHGdOrkmyTXse2ZUW3zgI97n2oXj0CtIHArj00aFn2zPrcaG/yd28cbuD0FHAa/Sw+JwNE6KWCkpfsRX2u/t1wp2NGI5HLndye9j4wM5n08LOmxfc8H4HH3yacAmhk8K1DESPLHIfXv4bcOCPtnN/h1i1moTbYikav7j9jne63d/1F0mWpJ28wWlcjg/eu+cvr4Nmv1aqNzM4AJ+gx48vcc+XDZsc56lcyKdrK3vyx64xoNI8rNI4tixqsb/BMysxiYSBuFAsC/n7Zt/wt4HLqtYyTs0KoC7cBqHf78527RnrWXL4UF8lwQQ/Y9a7nPR6O5102wvK77VUDlvas7zxrwZNQsTaLaVCqjKxrgf1fJykvhq+H+G3oh5uqU357IA4XuB7cd/rh2PSOUGmMcLJNDIki2ChXnBS6SHSi+Vdl3AZtaPS6id1UwyNtY2aICd+/TrjTeFjXFLQsKIAv/eXZdWN4ZErt5mwA9zfP6Z0mm/lgNtsdvjBR+Hy6VlihjUov9R7/ADWNJqo4k9ajeeoGG2qSQMiNHeZFa2447HJRmloR7lIayQpAw8OpQ0tgtVhRgNZAZlLCSRAeoB4yOon18MVDcxaroe/fnpgG8bgSRCrVXWzyDif/AEKJFLmWaXab2IACb9zRxbxDQilEawaSOgP5gIez7sf8VjkGtiTxqNVN6gkEiuSaxNtaurl3rIAD3otmO2h0ERbztY823btECbrP1JrDPN4SrCPTpJ+U8z319wBjkZvJt7DIBesX092NH/6wWog0saEtIrvfKoeTiOnhjdLVY+P6gDQ/U5DQgiw4N9Blg7DldGUPocH23Cv7YJIhyVKgfLDJg0UsittJ9I7Dp8n2yscCSj+XIsh91kH97wxe0bzvLJXePthVnXnn98Vm0bxANuB+jg4KBW3GwwB6kih++DUaiyiwS3HsMv6pPUiuw9wMUjAStrXhk1MsY2xzSKvsrUP7ZNweSYrGyq1Kw5APBxAFVosep6ZSeQRxlmPAFnEtRqD5AMPrJ7g5MfWkaJtCPiwCP3wOpnnmYR76N/QD54xXSvKR1okWcZk3MF9N13PXIWDJG0SgiYlyfzHqT9euXLSSyhZZmLL7kmv1yE053hmIoVwe+Myxr5YJPXi8yMAaPTBudqm/zDGEj2cxuwU9dpxMQIQT5m3ntXH1ywk1JUpDrWrvTH/eZ2mSGZNQBGFUSSn5H+ctA+8hgu6qWnAavtimnbXQ27Dz+LDByp/75eLxrVJS/hpBzXBa/wBxl63MaDJOdz6crp5FJKMum37T92/x3zL1Gq8dbUSqNSWU0FV4QG+arkZqaTxsiOmkMZv8jIW/cY9F4vGAWmHAHLKrf6w2xvyuf1XjGr0Zj/GeZGdtHfCLNf8Au7jn64zov4p08krKVdYESoyfU7m+hHQf2yniM+n1DqfN1Go3da0sL7B/7lGc1r9LGxZXfUA7rA/DqqV7gBhzm5lZvnx3E2u0vimk2xPFJOT6N1BwQeB9Oo++ceum1Wu8YnCxGRQymyOaIof5/TFfCdO/4k/gjqJ5V5//ABS6gjn3I7YbxX+K9bBNMoEcErgeYPwrxu/yQxPv8f4y6emc/HSnR6LRpHE0wVtts0ZBDnqAL6V0vLjxfSaHSM0e2MOLNt6mANE3XQX0z5ofFdZNSOzPEeGQmgRhRLAPzQypGDe0ak/2zp0c7zdzrv4iGmiM2lC6lOSdp6NxQI6myR0zPP8AG2nkWXdBq4HZSE3jcrV245++cumr0qvSaZv/APQnLzGNZVqI7K/5k19scGuu8I/iSYxP+M3uWO0AKNoHHXtXU888Y7rPEY2VXg1EcTqBVJQPPz3GcCszq9hEo9C4K3980h50qFxEKUAUjXfv2ww62If4pMErrqTJKoJAMe3t+n64HX/xJLrto06RotVukYFq+nTMmLSszEStJGBz/wCWM0YtAG0okUTOW4BBF171ktAHietJEsbtGq8BRSg/+2saOq1fiAVQqmQd/MIFfQV/nFisnIVyVB5sf6wkUeo3ld5bd2ojM6kfhtWC5kjfjoY5b+vU5YaXUyUGjeS//wCx+o/U5oQeGFyPMG1qu+cZ/AyogAksA9yctrNwrpkSBAr7Fof8srPptO580uo5Bu+2SNNIFk3jcxP5gLxWXSTTMQVQi+VqyTiPFdRqdHvoyuwJ9Xl+3t7YpqdZNJEqwRLp0BLMFJdmNdye3xWXXw0zELtaNunHI/TLTaZ9Kdje3VgccalInWarWp5THZCGBYC/UR04PGEEKk7ggL3d9DePRwR+WSSSewVbGDTRSqN7EhW5F5FeOV447ZtxwsTs43MemQkIEdtzQxY6nZarko2Y5Bs5OE85BmWmoaQBUF5552jO1ks/BzOts7Vat553Vz0JAT2+ue0czR72VevO1uBfvgRP+J1JkcKjfA/vlopfMDgcntmg3tFNFOh8s+kKC3Fc9/7YwaI9J56VmHopDp5lcqvsbPGbcWr0kabiZHH1AAH1wZoaCaFwvqIssb6Vl5VldglsC3QAEs30GZuv/iPydRs0mlMpP5BODtI7H5/tjUv8U6lNITqtWNTqnNCKMCNVFcHgXRPckHjpzl6sn61R4NrE06mWFmWz6FO5h9R84aHSjQalVPpZaJA9iLqv8Zm+A+N+KSTK2reWTSsaeViAEahQvgAfHJzq4PENHr/MTdFMg4IC/v75m2tTjPxOh02n1BeVVIjulSuB/v8Axi2r04gLFmUANtodT36fT3zWgljCegbFHRQOn2zI8R0HmQySaBy8+69ljoe3P65iNWeF32DlLJ+BkLqAW2+WST23Wc5qfUTLPIr8Opok/Hzky+dGibht8xQy7hRYHoR75vq43k6clWX1aElRzyf94lrJdM8Xlqgj68lEP/3mMsrh1sttr1Vz+2aJbSNp12t665LE0T9OuGYZz1narxLUqn4USI0Kmwiemj/7CCMwdbEhZyBMS45UEn9S1n986OWcMCqxaXrYHlkgj63xmbNK5FCCFyP6lRh9jyM6Ri3/ANY6y6h4hH/NCX+UlSD+2GPg8xbnyEvkltQlD98eGnldPMRkUV0WQD9ibwC/iLKmRl46spA/tjq2/pZITBIVMOml9/TuB+4OHJjq30xXjrG/T9cch0BDlnkDkigAzLX7Yw0UEdb42+qyWMtXoMG1gAkkpUdAJFJH6nGJSVQqZdQp7fy8vEmnDAiIm+OReOwtAp9MZHvxmbTGMu57BmmsdOTjEIDIFk1G4XyrMc3oYI3BoqnwbH9hlBoZIQxhamb24P65nWsY5SAyUrA37AnNWGKZ4fOXzKPO8tQP0s4fSpOOBLIpvruONPpxJRnkd66bm6YapNZ8cjsvLsPqRjEW1l5Z2+gxiDw4TOxhQsE6ljx9OcY/Dfh0US1DGK3M4sD9Ov0wtanH+h6bRBw+0UCCSSKA4yIZNBDUSSI7P/Uh4Ujtu7HnpfNGumLfxL4zJpEhi8PARNQCxk23fNEf/OnGcVrZTCVREtVA3k8fAF+/XNQ3Jcjtov8Ap8mplii1kUk4Nst2Qbrr9cjUxK6FqDqpoleR+ozghrH07xzRvskUkgsdxo9j74+fF49UGlXzIdUSCaI8vpRA7135s5rB9dB5cV+llvKyAFQnG3475lafxqcEIkrKVHFqDzgP+raxWO0p1okJhiwbxHUtAfKgQ2DRZunyMzp9ShjI2kPu5XvltX4hqpxtlc7RyRiSSK0lDmjzjhwxBqjEShQqx7++PRtGUBkjLse+ZsjA8hqy0M8KxgSRs7e95YSrKNP5iyNuO4gbR1ODhcqeLAPviaz+rvQ4HOSXrv8AbNMtptQyxgrtJPuLxKfUzlreVxZHQ0B7cYs07mIrXUVYNYvG7nbDYK3xfbFmxo+tgXfknqx5Oevy1LDmQiwBhNKoCFTyfY9sI0KhgasHg/GFrlL6vuknVFYlgH3Rxs3pU12+eM6nQTxeEhyEm1DyKp5YIFIXsO/J+OMwNFogrKzOGVRwK9xhtVro38ubzCZYXMcoPUpxRrvXT7DMX10ldD/EfjWp03hOkk0rsjTsyOwHQbel+/XpXTMv+GvG10WqMU8kxhkAChRvIYkV811vrgdZOdbpE0krBk2ltO59NP2HHUMLHPeucy441LLyQp5NcGv95SeNXl6+i6zwbRa7UrNKjQmv5gTgSfPuDhPHvDtT4hBWmeHyUQVG3po82br249s4zwbxSbSTSNNqJJA6FCWcm66H1dxmtov4neFI1dVlVyd269xHt7frhla2UvH4Z4j5CldKzKxq0Icj6gHjJMaRgB/zA0VI5v2rNTTywyhtV4Xqg7RepoSAroDzzzyAMT1UqzagTayFHn2gbtxjdh25HBH65fWLxwAUUNIFsdMTEQ30YxR5v2x7+WzlUeZFN2CFcr/Y/rhFh0UbD/xTbwOQ8R/xlmM9dILpnYVHwSOKJ4xnT+C6iZbY1/8AsScdWPRIbGrthwdiEEj71keYANyPIRZ4EnOTU4/1QeFyQRNvWNx0I3D+2XXQrENzacx3xuKgAffFy28+lWK9wB0xhdKXioM1XQUnthqyLxyxDgbWoe9ZVNRAL86MKOg223+cN+BjD2LorR5wD+HObKuQydPY/XIwUazSBjTnjvsOMx6uNltASvvtOZMMEjNXkXx1ws5lhjtkdTfFnAnG18amlBYt2A64IauY23KN0GwC/wBbsZnTPIF9Xps+piLIyF1KxpZZi3cn/WK2tPRa3Uwldsg08Qbc5fofe+puvbEvEvEo5maPThmCtu8xzVn6Zmz+IsyncQi3QBF2PfnEJpi3Vmp+Cb5OakVvmGJJQ7GQsGY9SO2ZfiBRJDJM4tloe1Y3DFTKUJAJ4UDvkeN6K4UQlQ98hTe0/J/1eLOMMh5mtxtT+ke4yxmMXpRe2e3MlR7DxhwnFyAfTFrUaebcbl6/XC+o/karN9cH+GUuGAIHteXJ2gheuOM3l/ApySKYc++VifYOAMjUMRGbPI6YtFLdXljUp4t0ocnPeYR8Yo09H0jLxyq4ssqG6onAlJdiTSeWSybvSSKNZRjzx1yZGAUoVpgf3yIhusnNIRWO03+2CC7ul2TxhEbYCDzk8HlQBgDcUxj4Jtxx9cM8zKykbWHcNma7EOGvkZdptwA3EZM3i1ZdZJNEFjcqw6AcX8XiZnkB80yFiOti7y0W7YVUgqeovBLE+6QhGcA1urLFDWl1YePymFR3wpPQnuD2/tnjLLHOwdj5g9+L+2BELqlKLN43BpXaFvMIa+zc3XTIjQTtzsbaW6r2OEjRvLYgbSOOOf1GKwxMHSkZQT0qwMei1LLIROlKWG4rwSveh9MFiKk07qdzIbBBUkUffHX1UjsGkRZGfliBTH/F/bLy6Qxad54WXV6cH/zYTuC+1jqv3yumiLJvVh9LwWDwo8gNI5F16RdfpjUE0CRumpgkdjXO/aR/nF4oZb9SsDfBRgCMJ5Wyz6762cCvI2mPqgnkon8sqVX3BN5MbKvUsGPdemUQSWC4ABNVjBhQJRQ8mzXbJHNKY6JaQ/TZ1/Q44vI9FsB3VTmdp3WH8u4X1s1j0XiLxqamej0DID/nMteLuXT8yMPqtYRFkdCY0J+TwP3xXV+NKsB8zUJFx1K1/k5y+v8AF31Tny5XcKRTNfT75Zq8dFqNS8blVkWlHO0XRHzlVkTXRIWNG/SffOfGok2WZCTXTtjGg8ShUxxsKKHLAf1pEUbDyC4J5Pt9czJZCrX5KXXF463iaPJbaZDHd0XYn/GUP8R6iAhUSHaBSqE4X73eag8/WP4hNq6CyoY1I4BFEj781iYkKWzt16A4fUztIxIUk9dzGyT7nERJHHIdRqVMqJzsRqv75pZDkeok3rvX0kdBjQfcAGHBGZ342JgHCbQ3QXdffCHVbV5I6XkrBtRDGego++JSmKIEsfymiO+An1szKwjYccg1zmZFIVvd+a+WxkZ6tzerREobFcVivmgKaPTFo5ZFPo5U3/8AeTQRetseuJnHAdQ5ZupwKkjPSyW3ByFPvk0ufrkBq7/tkE8VlLwSZHaWRnc2zEkn3OFhICt3NYE9M8DRxVEYrV83kpRPUjKn1n5y6pQ5xZUc+rIo9R1GSwH3yAebOBPaTWbmVdQqFf8AkVP+Mdkg6S6LULY/pD8/bMTfkh2cgDLE2Vc6Y7pAxv3Fi8bTbII2MkcZkvaWerrt8ffMqFFjQBjfc4SR1YAVd4YNaZ8zT/ypwRwCCOjA+x74GaWRyyhgy7RyTzi0OolhVQZJNq/lG8kAe1Yb8YJIGQygqTyKFn/OR054fKNJqxJpNW0co6bT197HfN+DxKeaQeYNGA3VmjCj9azkX2u1VYrNTQfiJoiU2ybewcbgPcjrmapXW/jtIIqaRLrpHErAn9B/fM2XVwNJyAP/ANRX7Zh6nVvENkgZGHHqUg4hFrQ89b9xrn2wkW2uq86OgAt89+c8daaoKpr3J5zCj1cdm5KF8V3xtXBNggiuwwwadGpfbchs/GA1mqk8mklCEkAEg/4xczMLG0EHvXTBO/mcc7e2ODSssAYh2ZX78NZ++V37L44PbDMm265xOS1kuxXsRxji04sgcWTWA1beWQyAC+/tgxrgRXkwEj/0f98FJMZD6q47AAY5F6b0+oedgGIodhhJ5FjNlgB9cz9OKcEEi8D4jEXmskkKOhx8jOW17XTu7eWQQh5Bv8wxMnaRRoe2DVq4v6ZG8d8nSTBjIS3BIGE88UeWN8cnFWkFcYLcciaOqAsBcmJQ4vb1xVACecOJtikdx0xQoHljrgpZaU1+Y4N5Cwo8e+DPOSeAyw4yFyxyT13hYdHqJ1LQwu6g0SB3wOaGh1UsMG2OWRBuJpWIGSZvXJYUcr3y3UZJG6jk+Ycoc9klw15ViScgHLA5JHbCRS7O2DOQMkZacvxjMPIzOB5xuCQishYcXkG89SKDuOURjfxlJ3F/GQNQyBef2yrTMp9NG+xF4ouoscYRSepwWDedM0LRNK5VjypYkfploIFCXx2vBKbwqsO+B03J5TRKnHHesJo9QEBTpXQnviQK/pnmYEHgZYLdaTymUUOLFi8Wl1fl2l84CLU7IXLfmAoZlyTtI5Zu/fLFI1H8Q2pywyglBjLXd98yXO4ZeKZkTrY9ssODyzqjegWTgFd92+/VgySeT1Oe3G+MTh+GYlQSRY9snUTluh5Aq8SRjdnCmQV0yWANwcGThX9WUr3xSrDjK4RuRlKyL15N5FZOQeOTnic0dL4dFJ4a00kpTUOGaBLADKtbv+30yTPAyazWi8O0xSEu81y6XzAsaF23EkcAdhXOF1fhMC+JRQRNOiyyBPVEQB6b4YnnJMMjDIQFHDH6Zsy+FaWHQyOyagyoGO47eOAQTRqufveZcM7wptUgWb6A4EmRxkA5eQBZGUdAayGFZBVh7ZXLryM8cUpnssADlgAB0yOh57LH6ZGQeAwqqyqCOb54yI1DXfYZO476+2SHEu1RfXBG5W44HvhURQRxf1wwA8smumWgvHF0BOEdihG1bFZN9clT0wQYmPsbwgkJNUcsyjg1l6GSUBOWs5Ci2yarLVgMoYnjgYs9VQxrUWF6npiRNnnCF6+M8gs854CzhFA9sUhhffKjCMB7dsHkkk0MqWOWIG0H3z20GsUoGrPXeeYUc8MksBlSKOXGeIs8+2CV4z2WCijkXWKVOb6jxGFtM4i0wjESKkbUwdRZ7jqeSemYJwo1M4FCaQDaFrcentkmy8M4kjE+mSoQNOnl6hkok2OQL6H9sNK0razzzplSWP1W2qYqOGUGq+MxDqJ9u/z5bsf1H4y/4jUKoYamYHcf6z364FqSSaoeHvp5NLEy+UN+yQ7lKgUa+B273mUienkc4TzZVVP5sh2gbbY8d80dBpF1kTTTPIXLmyD1yT//2Q==' },
    anti:{ pos:[93,52.2], img:'data:image/jpeg;base64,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' }
  }
};
function mapCardsHtml(){
  const opened = MAP_ORDER.filter(function(k){ return S.unlocked[k]; }).length;
  return '<div class="sub" style="margin-bottom:8px">已解锁 <b style="color:var(--cash)">' + opened + '</b> / ' + MAP_ORDER.length + ' 站 · 左右滑动长卷，点站点看详情</div>' +
    '<div class="lmap"><div class="lmap-inner">' +
    '<img class="lmap-bg" draggable="false" src="' + MAP_ART.map + '" alt="">' +
    MAP_ORDER.map(function(k, idx){
      const m = MAPS[k];
      const here = k === S.map, un = S.unlocked[k];
      const locked = S.brokeLock && k !== 'home' && !here;
      const can = !un && !locked && canUnlock(k);
      const cls = 'stn' + (here ? ' here' : '') + (un && !here ? ' un' : '') +
                  (can ? ' can' : '') + ((!un && !can) ? ' lock' : '');
      return '<div class="' + cls + '" style="left:' + MAP_ART.stn[k].pos[0] + '%;top:' + MAP_ART.stn[k].pos[1] + '%" onclick="stnTap(\'' + k + '\')">' +
        (here ? '<i class="stn-pin"></i>' : '') +
        '<img class="stn-pic" draggable="false" src="' + MAP_ART.stn[k].img + '" alt="">' +
        '<span class="stn-name">' + (idx + 1) + '·' + (STN_SHORT[k] || m.name) + '</span></div>';
    }).join('') +
    '</div></div>';
}
function mapCondItems(k){
  const m = MAPS[k], items = [];
  if(m.need) items.push({ label:'净资产达到 ' + money(m.need), cur:'现有 ' + money(netWorth()), p:Math.min(1, netWorth()/m.need) });
  if(m.needDay) items.push({ label:'经营到第 ' + m.needDay + ' 天', cur:'现在第 ' + (S.day||1) + ' 天', p:Math.min(1, (S.day||1)/m.needDay) });
  if(m.needUnbox) items.push({ label:'累计拆箱 ' + m.needUnbox + ' 次', cur:'已拆 ' + S.unboxCount + ' 次', p:Math.min(1, S.unboxCount/m.needUnbox) });
  if(m.needPrev) items.push({ label:'在【' + m.prevName + '】赢拍卖 ' + m.needPrev + ' 场', cur:'已赢 ' + (S.winsByMap[prevKey(k)]||0) + ' 场', p:Math.min(1, (S.winsByMap[prevKey(k)]||0)/m.needPrev) });
  return items;
}
function stnTap(k){
  const m = MAPS[k];
  const here = k === S.map, un = S.unlocked[k];
  const locked = S.brokeLock && k !== 'home' && !here;
  const can = !un && !locked && canUnlock(k);
  const badge = here ? '<span class="tag y">当前所在</span>'
    : un ? '<span class="tag g">已解锁</span>'
    : locked ? '<span class="tag r">保底期锁定</span>'
    : can ? '<span class="tag y">可解锁</span>' : '<span class="tag">未解锁</span>';
  let conds = '';
  if(!un && !locked){
    const items = mapCondItems(k);
    conds = items.length
      ? '<div class="stn-conds">' + items.map(function(c){
          return '<div class="stn-cond"><div class="sc-l"><span>' + c.label + '</span><span class="sc-cur">' + c.cur + '</span></div>' +
            '<div class="mpbar" style="--mc:' + m.acc + '"><i style="width:' + Math.round(c.p*100) + '%"></i></div></div>';
        }).join('') + '</div>'
      : '<p class="sub">条件已齐，随时可以解锁。</p>';
  }
  let act;
  if(here) act = '<button class="btn ghost" disabled>就在这里经营</button>';
  else if(un) act = '<button class="btn" onclick="closeMask();tapMap(\'' + k + '\')">前往经营</button>';
  else if(locked) act = '<button class="btn ghost" disabled>现金回到 ¥1,000 后解除锁定</button>';
  else if(can) act = '<button class="btn" onclick="unlockMap(\'' + k + '\')">支付 ' + money(m.fee) + ' 解锁并前往</button>';
  else act = '<button class="btn ghost" disabled>条件未达成</button>';
  flash(m.name, badge +
    '<img class="stn-hero" src="' + MAP_ART.stn[k].img + '" alt="">' +
    '<p class="sub">' + m.desc + '</p>' +
    '<p class="sub">拍卖货源 ' + money(m.aucMin) + ' ~ ' + money(m.aucMax) + ' · 解锁费 ' + (m.fee ? money(m.fee) : '免费') + '</p>' +
    conds + act +
    '<div class="mask-foot"><button class="btn ghost" onclick="closeMask()" style="margin-top:0">关闭</button></div>');
}

const MAP_BG = { home:'courier', area:'hall', cont:'harbor', air:'stage', customs:'harbor',
                 old:'market', rich:'stage', sea:'harbor', anti:'museum' };
function mapBg(k){
  return IMG[MAP_BG[k] || 'courier'];
}
function tapMap(k){
  if(k === S.map) return;
  if(S.unlocked[k]){
    if(S.auction){ say('还在拍，等这锤落下再换地图'); return; }
    switchMap(k);
    if(!$('#mask').classList.contains('hide')) openMapPicker();
    return;
  }
  if(S.brokeLock && k !== 'home'){ say('保底期：高阶地图临时锁定'); return; }
  if(canUnlock(k)) unlockMap(k);
  else say('【' + MAPS[k].name + '】条件未达成：' + mapCondText(k));
}
function openMapPicker(){
  flash('选择地图 · 当前在 ' + MAPS[S.map].name, mapCardsHtml() +
    '<div class="mask-foot"><button class="btn ghost" onclick="closeMask()" style="margin-top:0">关闭</button></div>');
}

/* ================= 拍卖 ================= */
function isAuctionDay(){ return (S.day - 1) % AUCTION_EVERY === 0; }
function daysToAuction(){ return (AUCTION_EVERY - ((S.day - 1) % AUCTION_EVERY)) % AUCTION_EVERY; }

function auctionLot(){
  /* 12 件拍品从 V3.2 藏品体系生成：真品/画/杂物混合，估值=基准×市场 */
  const _am = MAPS[S.map] || MAPS.home;
  const _q = AUCTION_Q[S.map] || 0;    /* 场子越硬，杂件越少、品级越高 */
  const r = Math.random() * (1 - _q * 0.5);
  let name, base, art, gtag, paint = null;
  if(r < 0.22){
    const p = genPaint();
    name = p.name + ' · ' + p.painter;
    base = int(p.v[0], p.v[1]);
    art = itemArt({a:'fan', photo:'scroll'});
    paint = p;
    gtag = '<span class="tag y">' + p.status + '</span>';
  } else if(r < 0.82){
    const cat = pick(BASE_CATS);
    const era = weightedPick(ERAS);
    let g = rollGrade();
    if(_q && Math.random() < _q * 0.55) g = Math.min(5, g + 1);   /* 好场子偶尔高一级成色（V4.18：封顶红色，金彩只走事件/成就） */
    name = pick(cat.items) + (cat.noEra ? '' : ' · ' + era.n);
    base = Math.max(30, Math.round(rnd(GRADES[g].v[0], GRADES[g].v[1]) * era.mult / 10) * 10);
    art = itemArt({a:cat.a, photo: cat.paint ? pick(['scroll','scroll2','scroll3']) : cat.photo});
    gtag = '<span style="color:' + GRADES[g].c + '" class="tag">' + GRADES[g].n + '</span>';
  } else {
    const j = pick(JUNKS);
    name = j.n + ' · 杂件';
    base = int(20, 120);
    art = itemArt({a:j.a, photo:j.photo});
    gtag = '<span class="tag">杂件</span>';
  }
  /* 地图分层：同样的老物件，在快递站是地摊价，在古董街就是拍卖价 */
  base = base * (_am.aucScale || 1) * (0.7 + S.market*0.3);
  base = Math.max(_am.aucMin || 20, Math.min(_am.aucMax || 1e12, base));
  base = Math.max(10, Math.round(base / 10) * 10);
  return { name, base, art, gtag, paint, est:base, used:false,
           tier:{ name, base:Math.max(10, Math.round(base*0.25/10)*10), est:[base, base] } };
}
/* V4.17 压轴件按地图分级：前面的场子只出小件，越往后越可能撞上「得压上全部身家」的孤品。
   档位一律不对外标注——图录只给估值，值不值得举牌自己判断。 */
const BIG_PUSH = { home:0, area:0, cont:0.02, air:0.10, old:0.16, customs:0.26, rich:0.36, sea:0.46, anti:0.58 };
/* 各图拍品档次：0=地摊杂件多，1=几乎全是真品/字画。越贵的东西越配得上越高的起拍价 */
const AUCTION_Q = { home:0, area:0.06, cont:0.14, air:0.24, old:0.30, customs:0.38, rich:0.48, sea:0.56, anti:0.66 };
const BIG_TIERS = [
  { k:'light', est:[0.14, 0.34], cap:[0.72, 0.98], wallet:0.55 },
  { k:'mid',   est:[0.34, 0.62], cap:[0.75, 1.02], wallet:0.80 },
  { k:'top',   est:[0.62, 0.88], cap:[0.78, 1.06], wallet:0.95 },
  { k:'allin', est:[0.86, 1.04], cap:[0.96, 1.02], wallet:0.99 }
];
function bigTierOf(k){
  return BIG_TIERS.find(function(t){ return t.k === k; }) || BIG_TIERS[0];
}
function rollBigTier(){
  const push = BIG_PUSH[S.map] || 0;   /* 越往后的地图，大货与恶战越多 */
  const r = Math.random();
  if(r < push * 0.34)  return bigTierOf('allin');   /* 只有后段场子才可能：必须压上全部身家 */
  if(r < push)         return bigTierOf('top');
  if(r < push + 0.36)  return bigTierOf('mid');
  return bigTierOf('light');
}
function bigAuctionAvail(){
  return MAP_ORDER.indexOf(S.map) >= 2 && !S.brokeLock && S.day >= 6;
}
function bigLot(){
  /* 估值上百万的东西不会是一把纽扣：重掷到像样的真品/字画为止 */
  let lot = auctionLot();
  for(let i = 0; i < 6 && /杂件/.test(lot.name); i++) lot = auctionLot();
  const cash = Math.max(2000, S.money);
  const nw = Math.max(cash, netWorth());
  const bt = rollBigTier();
  /* 净资产只做「别把钱全压在拍卖上」的兜底，不压住档位本身 */
  const est = Math.max(1200, Math.round(Math.min(cash * rnd(bt.est[0], bt.est[1]), nw * 0.88) / 100) * 100);
  lot.est = est;
  lot.base = est;
  lot.big = true;
  lot.bigTier = bt.k;
  /* 图录只给物名与估值，藏起年代/真伪/是不是大拍——落槌才见真章 */
  lot.gtag = '<span class="tag" style="color:#e8b84a;border-color:#e8b84a">图录存疑</span>';
  lot.tier = { name: lot.name, base: Math.max(50, Math.round(est * 0.35 / 10) * 10), est:[est, est] };
  return lot;
}
/* 压轴专属倍率：期望约 1.14 倍，尾部极厚——大头留给你赌，不白送 */
function rollBigMult(){
  const r = Math.random();
  if(r < 0.66)  return rnd(0.06, 0.60);   /* 六成半：见底 */
  if(r < 0.89)  return rnd(1.20, 1.90);   /* 两成三：小赚 */
  if(r < 0.98)  return rnd(2.30, 3.80);   /* 近一成：翻倍 */
  if(r < 0.997) return rnd(5, 8);         /* 千分之十七：大漏 */
  return rnd(15, 25);                     /* 千分之三：传世 */
}

function rollOffers(){
  if(!isAuctionDay()){ S.offers = []; return; }
  /* 名画专场：名家真迹录套装解锁后，拍卖日 35% 概率专场，全场书画 */
  const pshowDef = SET_DEFS.find(s=>s.k==='pshow');
  const special = pshowDef && setDone(pshowDef) && Math.random() < 0.35;
  S.auctionSpecial = special;
  S.offers = [];
  const bigIdx = bigAuctionAvail() ? 11 : -1;   /* 每场最后一件是压轴大拍 */
  const usedCat = {}, usedNm = {};   /* V4.21n 同场去重：同名物品与同图品类尽量不重复 */
  for(let i = 0; i < 12; i++){
    let lot = (i === bigIdx) ? bigLot() : auctionLot();
    if(i !== bigIdx && !lot.paint){
      const catKey = (lot.tier.name||'').split(' · ')[0];
      for(let t = 0; t < 8 && (usedNm[lot.tier.name] || (usedCat[catKey] && Math.random() < 0.75)); t++){
        lot = auctionLot();
      }
    }
    usedNm[lot.tier.name] = 1;
    usedCat[(lot.tier.name||'').split(' · ')[0]] = 1;
    if(special){
      /* 专场只刷书画：画名不重复，三种画卷轮换着用 */
      let p = genPaint();
      for(let t = 0; t < 6 && usedNm[p.name + ' · ' + p.painter]; t++) p = genPaint();
      const am = MAPS[S.map] || MAPS.home;
      lot.name = p.name + ' · ' + p.painter;
      /* 名画同样要过地图分层：专场的画在古董街也是几十万起，不该掉回地摊价 */
      let pb = int(p.v[0], p.v[1]) * (am.aucScale || 1) * (0.7 + S.market*0.3);
      pb = Math.max(am.aucMin || 20, Math.min(am.aucMax || 1e12, pb));
      lot.base = Math.max(10, Math.round(pb/10)*10);
      lot.art = itemArt({a:'fan', photo:['scroll','scroll2','scroll3'][i % 3]});
      lot.paint = p;
      lot.gtag = '<span class="tag y">' + p.status + '</span>';
      lot.tier = { name:lot.name, base:Math.max(20, Math.round(lot.base*0.25/10)*10), est:[lot.base, lot.base] };
    }
    S.offers.push(lot);
  }
  /* V4.44 孤品：中后期的大场才有资格挂上来，一场最多一件，位置在压轴前 */
  /* V4.45 传世档更苛刻：得走到后半程的场子、且身家真的过了那道线，行里才肯把这东西拿出来 */
  let putU = false;
  if(MAP_ORDER.indexOf(S.map) >= 4 && S.day >= 150 && netWorth() >= 100000000 && Math.random() < 0.08){
    const lp = uniqPool().filter(function(u){ return u.legend; });
    if(lp.length){ S.offers[9] = uniqOffer(pick(lp)); putU = true; }
  }
  if(!putU && MAP_ORDER.indexOf(S.map) >= 2 && S.day >= 20 && Math.random() < 0.16){
    /* 传世档只走上面那条线，别让它混进普通孤品的 16% 池子 */
    const pool = uniqPool().filter(function(u){ return !u.legend; });
    if(pool.length){
      const u = pick(pool);
      S.offers[9] = uniqOffer(u);
    }
  }
}

function startAuction(offer){
  if(!isAuctionDay() || offer.used) return;
  const t = offer.tier;
  /* 拍卖无保证金，落槌才付成交价； 机遇限时折扣仍生效 */
  const disc = (S.discount || 1) * (offer.trap ? 0.5 : 1);
  const base = Math.max(10, Math.round(t.base * disc));
  if(S.money < base){ say('资金不足，这件拍品起拍价为 ' + money(base)); return; }
  offer.used = true;
  S.didWork = true;
  const m = MAPS[S.map];
  const agLv = (S.talentLv && S.talentLv.agent) || 1;
  const capMult = (hasTalent('agent') ? [0.9,0.87,0.84][agLv-1] : 1) *
                  (eq('bargain') ? 0.93 : 1) * (hasBond('pick') ? 0.95 : 1);
  const ais = AI_TYPES.map((a, ai) => {
    /* 每个 AI 有自己的一杆秤：按各自估值误差出价，可能看走眼，不等于真实价值 */
    const aiEst = offer.est * (offer.big ? rnd(0.82, 1.08) : rnd(0.70, 1.12));
    /* m.aiBoost 只有部分地图定义过，缺省必须兜底 0——否则 1+undefined = NaN */
    const capRaw = aiEst * rnd(a.cap[0],a.cap[1]) * capMult * (1 + (m.aiBoost || 0));
    let cap = capRaw;
    if(offer.big){
      const bt = bigTierOf(offer.bigTier);
      cap = Math.min(aiEst * rnd(bt.cap[0], bt.cap[1]), S.money * bt.wallet, S.money * 0.985);
    }
    cap = Math.max(cap, Math.min(base * 1.05, S.money * 0.985));   /* 起拍价总得有人接 */
    return {
      name:a.name, style:a.style, c:a.c, est:aiEst,
      img:IMG['av' + ((ai % 6) + 1)],
      cap: cap, step:a.step, quit:a.quit, act:a.act, bluffed:false,
      exitAt: 99, guard:false
    };
  });
  /* V4.21s 淘汰赛排位：按心理价从低到高，最穷的两个第 1 轮收手、第三穷第 2 轮、
     第四穷第 3 轮，钱最多的那个留到最后跟你单挑 */
  const rank = ais.map(function(a,i){ return i; }).sort(function(x,y){ return ais[x].cap - ais[y].cap; });
  [1,1,2,3,99].forEach(function(at, pos){ ais[rank[pos]].exitAt = at; });
  /* 心理价托底：早退的也得跟到图录估值的五成半，留到最后的那个得敢跟到 1.15 倍——
     否则一加价全场顶不动，价格纹丝不动，拍卖就成了走过场 */
  const floors = offer.legend ? [0.58, 0.64, 0.74, 0.84, 0.98] : [0.55, 0.55, 0.75, 0.95, 1.15];
  floors.forEach(function(fl, pos){
    if(offer.big) return;   /* 压轴件按档位定心理价，不再额外托底 */
    ais[rank[pos]].cap = Math.max(ais[rank[pos]].cap, offer.est * fl);
  });

  S.auction = {
    map:S.map, tier:t, est:offer.est, price:base, leader:'none', fee:0, trap:!!offer.trap, hot:!!offer.hot, big:!!offer.big,
    art:offer.art, gtag:offer.gtag, paint:offer.paint, uniq:offer.uniq || null, legend:!!offer.legend,
    passed: ais.map(function(){ return false; }), out: ais.map(function(){ return false; }),
    usedSkills:{},
    ais: ais,
    round:0, phase:'open', duelCalls:0,
    done:false, busy:false, reveal:false, accurate:false
  };
  if(offer.legend) say('传世：【' + offer.tier.name + '】· 图录估值 ' + money(offer.est) + '，起拍 ' + money(base) + '。行里说，这件东西上一次露面，是三十年前。');
  else if(offer.uniq) say('孤品：【' + offer.tier.name + '】· 世上仅此一件，图录估值 ' + money(offer.est) + '，起拍 ' + money(base) + '。');
  else if(offer.big) say('这件标的比别的大一圈：图录估值 ' + money(offer.est) + '，起拍 ' + money(base) + '。');
  say((offer.trap ? '传闻【' + t.name + '】是做局的局中局，便宜有诈，也可能真是漏儿。' : '进入【' + t.name + '】竞拍') +
    ' · 落槌才付款 · 战术点 ' + (S.ptsBank||0) + '/' + ptsCap());
  switchTab('auction'); renderAll();
  setTimeout(openRound, 420);
}

function minInc(est){ return Math.max(10, Math.round(est*0.05)); }

function useSkill(k){
  const A = S.auction; if(!A || A.done || A.busy) return;
  const sk = SKILLS[k];
  if(A.usedSkills[k]){ say('本局已用过【' + sk.name + '】'); return; }
  if((S.ptsBank||0) < sk.cost){ say('战术点不够了（还剩 ' + (S.ptsBank||0) + ' 点），每天打烊 +1，攒够了再用'); sfx('click'); return; }
  S.ptsBank -= sk.cost; A.usedSkills[k] = true;
  if(k === 'scout'){ A.reveal = true; say('打探一圈：谁心里那口价你都摸到了——不过那只是他自己的盘算，未必准。'); }
  else if(k === 'calm'){ A.accurate = true; say('冷静周旋：这一场你估得准，误差就在一成上下。'); }
  else if(k === 'rumor'){
    if(Math.random() < 0.75){ A.ais.forEach(a=>a.cap*=0.8); say('话递到了，几个人的价码都往下缩了一截。'); }
    else { A.ais.forEach(a=>a.cap*=1.15); say('话传岔了，反倒有人抬得更凶。'); sfx('lose'); }
  }
  else if(k === 'bluff'){
    A.ais.forEach(a => { a.cap *= rnd(1.0,1.08); a.quit = Math.min(0.55, a.quit + 0.12); a.bluffed = true; });
    say('虚张声势：你摆出势在必得的架势——对手出价更凶，但也更容易被吓退。'); sfx('bid');
  }
  else if(k === 'chaos'){
    A.ais.forEach(a=>a.cap*=rnd(0.7,1.3));
    say('舆论搅局：真假消息满天飞，谁心里那口价都开始晃。'); sfx('bid');
  }
  renderAll();
}

/* 全押只在「标的够大」时开放：估值超过现金三成，普通小件没必要押上全部家当 */
function bigBidOpen(){
  const A = S.auction;
  return !!(A && A.est >= S.money * 0.3);
}
function allIn(){
  const A = S.auction; if(!A || A.done || A.busy) return;
  if(!bigBidOpen()){ say('这件标的太小，没必要押上全部现金'); return; }
  if(S.money <= A.price){ say('钱不够全押（现在 ' + money(A.price) + '）'); return; }
  A.price = S.money; A.leader = 'player';
  say('你把全部现金 ' + money(S.money) + ' 押了上去——要么翻倍，要么从头再来。');
  sfx('bid'); if(navigator.vibrate) navigator.vibrate(20);
  renderAll();
  setTimeout(aiRound, 420);
}

function playerBid(amount){
  const A = S.auction; if(!A || A.done || A.busy) return;
  const target = amount || A.price + minInc(A.est);
  if(target > S.money){ say('资金不足，无法加价到 ' + money(target)); return; }
  if(target <= A.price) return;
  A.price = target; A.leader = 'player';
  sfx('bid'); if(navigator.vibrate) navigator.vibrate(8);
  renderAll();
  setTimeout(aiRound, 420);
}

function playerPass(){
  const A = S.auction; if(!A || A.done || A.busy) return;
  if(A.leader === 'none'){ endAuction('none'); return; }
  if(A.leader === 'player'){
    const alive = A.ais.some(function(a,i){ return !A.out[i]; });
    if(!alive){ winAuction(); return; }
    say('你按住不加价，看对手还跟不跟');
    waitRound(); return;
  }
  endAuction('ai');
}

/* V4.21s 开场：拍卖师起拍后先有两三位熟客抢一轮，场子热起来再交到你手上 */
function openRound(){
  const A = S.auction; if(!A || A.done) return;
  A.busy = true; A._busyAt = Date.now();
  const idxs = A.ais.map(function(a,i){ return i; });
  for(let i = idxs.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i+1)); const tmp = idxs[i]; idxs[i] = idxs[j]; idxs[j] = tmp; }
  const cast = idxs.slice(0, 2 + (Math.random() < 0.45 ? 1 : 0));
  let k = 0;
  const step = function(){
    if(!S.auction || S.auction !== A || A.done) return;
    if(k >= cast.length){ A.busy = false; A.phase = 'run'; renderAll(); return; }
    const i = cast[k++], ai = A.ais[i];
    const need = A.price + Math.max(minInc(A.est), Math.round(A.price * rnd(0.03, 0.07)));
    if(need <= ai.cap){
      A.price = need; A.leader = i;
      say(ai.name + ' 举牌 ' + money(need));
      tone(320 + i*60, 0.06, 'square', 0.025);
      renderAll();
      setTimeout(step, 520);
    } else setTimeout(step, 140);
  };
  step();
}

/* V4.21s 淘汰赛：玩家每举一次牌，场上活着的对手依次表态加价，到期的当场收手。
   第 1 轮走 2 个、第 2 轮 1 个、第 3 轮 1 个，最后剩一个心理价最高的跟你单挑，
   单挑第一口必跟、第二口必退——有拉扯，但绝不无限咬。 */
function aiRound(){
  const A = S.auction; if(!A || A.done) return;
  A.busy = true; A._busyAt = Date.now();
  A.round = (A.round || 0) + 1;
  renderAll();

  const order = A.ais.map(function(a,i){ return i; }).filter(function(i){ return !A.out[i]; });
  const solo = order.length <= 1;
  let k = 0, anyBid = false;

  const closeRound = function(){
    if(!S.auction || S.auction !== A || A.done) return;
    const gone = [];
    A.ais.forEach(function(ai, i){
      if(A.out[i]) return;
      if(solo && i === A.leader) return;
      if(ai.exitAt <= A.round){ A.out[i] = true; A.passed[i] = true; gone.push(ai.name); }
    });
    const aliveN = A.ais.filter(function(a,i){ return !A.out[i]; }).length;
    A.dead = anyBid ? 0 : (A.dead || 0) + 1;   /* 连续没人跟价就快落槌，别让玩家干等 */
    if(gone.length) say(gone.join('、') + ' 相继收手，场上还剩 ' + aliveN + ' 人');
    if(aliveN <= 1) A.phase = 'duel';
    A.busy = false;
    afterAI();
  };

  const next = function(){
    try{
      if(!S.auction || S.auction !== A || A.done) return;
      if(k >= order.length){ closeRound(); return; }
      const i = order[k++], ai = A.ais[i];
      if(A.out[i]){ setTimeout(next, 120); return; }

      /* 单挑：第一口必跟（这就叫拉扯一回），第二口必退——钱压上去就是你的 */
      if(solo){
        if((A.duelCalls || 0) >= 1){
          A.out[i] = true; A.passed[i] = true;
          say(ai.name + ' 摇手：不要了，归你');
          tone(220, 0.11, 'sine', 0.02);
          setTimeout(next, 340); return;
        }
      }
      /* 本轮该收手的先不叫价，把场子让给还要抢的人 */
      else if(ai.exitAt <= A.round){ setTimeout(next, 140); return; }
      else if(Math.random() > (ai.act == null ? 0.7 : ai.act)){ setTimeout(next, 150); return; }

      const stepR = rnd(0.035, 0.075) + (A.round - 1) * 0.010;
      let need = A.price + Math.max(minInc(A.est), Math.round(A.price * stepR), Math.round(ai.step * A.est * 0.6));
      if(need > S.money * 0.99){                              /* 你把全部现金压上去，谁都跟不动 */
        A.out[i] = true; A.passed[i] = true;
        say(ai.name + ' 摊手：钱不够了');
        tone(220, 0.1, 'sine', 0.02);
        setTimeout(next, 320); return;
      }
      /* 顶到自己的心理价就封口：最多出到这儿，再多不要——但人还在场，轮次到了才走 */
      const ceiling = ai.guard ? ai.cap * 1.10 : ai.cap;
      const bid = Math.min(need, Math.round(ceiling));
      if(bid <= A.price){
        setTimeout(next, 180); return;
      }
      need = bid;
      A.price = need; A.leader = i; anyBid = true;
      if(solo){ A.duelCalls = (A.duelCalls || 0) + 1; ai.guard = true; }
      say(ai.name + (solo ? ' 咬着不放，再加到 ' : ' 加到 ') + money(need));
      tone(300 + i*70, 0.07, 'square', 0.03);
      renderAll();
      setTimeout(next, 500);
    } catch(e){
      /* AI 回合异常：解锁回合，交还玩家操作，不让拍卖卡死 */
      A.busy = false; A._busyAt = 0;
      say('拍卖回合异常，已恢复');
      renderAll();
    }
  };
  next();
}

/* 「按住不加价」：把场子交给对手表态——没人再跟就落槌，有人跟就得接着出 */
function waitRound(){
  const A = S.auction; if(!A || A.done) return;
  A.busy = true; A._busyAt = Date.now();
  const order = A.ais.map(function(a,i){ return i; }).filter(function(i){ return !A.out[i]; });
  let k = 0, any = false;
  const step = function(){
    if(!S.auction || S.auction !== A || A.done) return;
    if(k >= order.length){
      A.busy = false;
      if(any){ renderAll(); return; }
      /* 没人再加：两轮空转就落槌；还没走满三轮的继续问价，给对手留话 */
      A.dead = (A.dead || 0) + 1;
      if((A.round || 0) < 3 && (A.dead || 0) < 2){ aiRound(); return; }
      winAuction(); return;
    }
    const i = order[k++], ai = A.ais[i];
    if(Math.random() > (ai.act == null ? 0.7 : ai.act) * 0.85){ setTimeout(step, 150); return; }
    let need = A.price + Math.max(minInc(A.est), Math.round(A.price * rnd(0.03, 0.06)));
    if(need > S.money * 0.99){ A.out[i] = true; A.passed[i] = true; setTimeout(step, 260); return; }
    need = Math.min(need, Math.round(ai.cap));
    if(need <= A.price){ setTimeout(step, 180); return; }
    A.price = need; A.leader = i; any = true; A.dead = 0;
    say(ai.name + ' 加价到 ' + money(need));
    tone(300 + i*70, 0.06, 'square', 0.028);
    renderAll();
    setTimeout(step, 480);
  };
  step();
}

/* 手机切后台/锁屏会冻结定时器，AI 回合可能永久挂起——每秒心跳自愈 */
setInterval(function(){
  const A = S.auction;
  if(A && A.busy && !A.done && Date.now() - (A._busyAt || 0) > 7000){
    A.busy = false; A._busyAt = 0;
    say('等待超时，本回合自动跳过');
    renderAll();
  }
}, 1000);

function afterAI(){
  const A = S.auction; if(!A || A.done) return;
  A.busy = false;
  /* V4.21s：只有场上彻底没人了才自动落槌——你是最高价也得多撑一轮，不允许加两手就白送 */
  const alive = A.ais.some(function(a,i){ return !A.out[i]; });
  const stalled = A.leader === 'player' && (A.dead || 0) >= 2;   /* 连着两轮没人跟，落槌 */
  if(!alive || stalled){
    if(A.leader === 'player'){ winAuction(); return; }
    if(A.leader === 'none'){ endAuction('none'); return; }
    endAuction('ai'); return;
  }
  if(A.leader === 'none'){ endAuction('none'); return; }
  renderAll();
}

function winAuction(){
  const A = S.auction;
  if(!A || A.done) return;
  A.done = true;
  try {
    S.money -= A.price;
    S.dayAuction = (S.dayAuction || 0) - A.price;
    S.winsByMap[A.map] = (S.winsByMap[A.map]||0) + 1;
    if(A.price <= A.est * 0.7){ S.stats.bargainWins = (S.stats.bargainWins||0) + 1; }  /* 议价高手称号进度 */
    if(A.uniq){ const um = uniqState(A.uniq); um.hold = S.day; um.win = (um.win || 0) + 1; um.day = S.day; um.paid = A.price; }
    say('落槌：【' + A.tier.name + '】' + money(A.price) + ' 成交，专家当场鉴定…');
    sfx('win');
    renderAll();
  } catch(e){}
  setTimeout(function(){
    try { revealLot(); }
    catch(e){
      /* 鉴定异常兜底：退回成交价，结束本场，不让拍卖卡死 */
      S.money += A.price;
      S.dayAuction = (S.dayAuction || 0) + A.price;
      S.auction = null; closeMask();
      say('这单出了岔子，钱退给你了 ' + money(A.price));
      renderAll();
    }
  }, 340);
}

/*  收益区间：图录估值 ≠ 真实价值，落槌鉴定才揭晓——
   75% 拍品值 0.2–2 倍估值 / 20% 值 3–20 倍 / 4% 约 50 倍 / 1% 极限 100 倍 */
/* 地图收敛：越贵的场子越不会「十块钱捡出国宝」——百万级拍品没人会看走眼 100 倍。
   k=1 保持原样（地摊），k 越小倍数越向 1 靠拢 */
function mapLotK(){
  const m = MAPS[S.map];
  return (m && m.lotK != null) ? m.lotK : 1;
}
function rollLotMult(forPlayer){
  let r = Math.random();
  if(forPlayer && (S.streak||0) >= 2){
    const b = 0.25 + 0.1*Math.min(S.streak,5);   /* 连败逆袭：高档鉴定结果概率前移 */
    r = Math.min(0.9999, r + b*0.3);             /* V4.1 修正：原来写成 r - b*0.3，越连败越差，逆袭形同虚设 */
  }
  if(forPlayer && fortActive()) r = Math.min(0.9999, Math.max(0, r + fortAuc()));
  let t3 = 0.99;
  const _f = fortuneDef();
  if(forPlayer && fortActive() && _f && _f.extreme) t3 = 1 - (1 - t3) * _f.extreme;   /* 霉运签：神话档位扩大 */
  if(r < 0.75) return rnd(0.2, 2);
  if(r < 0.95) return rnd(3, 20);
  if(r < t3) return rnd(40, 60);
  return rnd(70, 100);
}

/* 落槌后鉴定揭晓：拍的就是这件拍品本身，价值浮动来自「看走眼/捡漏」 */
function revealLot(){
  const A = S.auction;
  const _lm = rollLotMult(true);
  /* 孤品是「这一件东西」，不是赌货：真实价值就按图录价算，抢高了才亏 */
  const mult = A.uniq ? 1 : (A.big ? rollBigMult() : (1 + (_lm - 1) * mapLotK()));
  /* 老友班底：老师傅掌眼 + 经纪人谈价，鉴定出的真实价值更体面 */
  const value = Math.max(5, Math.round(A.est * mult * (hasBond('friends') ? 1.05 : 1)));
  const profit = value - A.price;
  const prevStreak = S.streak || 0;
  let kind, tag;
  if(A.legend){ kind = '传世孤品'; tag = 'y'; }
  else if(A.uniq){ kind = '孤品'; tag = 'y'; }
  else if(mult < 0.5){ kind = '看走眼'; tag = 'r'; }
  else if(mult < 2.5){ kind = '名副其实'; tag = ''; }
  else if(mult < 25){ kind = '捡漏珍品'; tag = 'b'; }
  else if(mult < 60){ kind = '惊天漏儿'; tag = 'p'; }
  else { kind = '传奇真迹'; tag = 'y'; }
  if(mult < 0.5) S.stats.bad = (S.stats.bad||0) + 1;
  if(mult >= 25) S.stats.myth = (S.stats.myth||0) + 1;
  if(mult > (S.stats.bestMult||0)) S.stats.bestMult = mult;
  if(mult >= 25) S.megaCount = (S.megaCount || 0) + 1;
  if(profit < 0) S.streak = prevStreak + 1;
  else {
    if(prevStreak >= 2){ S.stats.recover = (S.stats.recover||0) + 1; say('触底反弹：连亏 ' + prevStreak + ' 场后终于翻本！'); }
    S.streak = 0;
  }
  dexDiscover(A.tier.name);
  if(mult >= 25){ sfx('rare'); celebrate(); }
  else if(profit >= 0) sfx('win');
  else sfx('lose');
  if(mult >= 25 || value >= 3000){
    tickerCelebrate('恭喜！拍下的【' + A.tier.name + '】鉴定为' + kind + '，价值 ' + money(value) + '，血赚 ' + money(Math.max(0, profit)) + '！');
  }
  say('鉴定：【' + A.tier.name + '】' + kind + '，真实价值 ' + money(value));
  const intro = '<p class="sub" style="font-style:italic;color:#8c8578;text-align:center;margin:0 0 4px">' +
      (A.legend ? '拍卖师把话筒凑近了些：各位，这不是一件古董，是一段历史。全世界，只有这一件。' :
       A.uniq ? '拍卖师把话筒凑近了些：各位，这件东西，全世界只有这一件。' :
       mult < 0.5 ? '专家摇头：这东西不对劲，图录把它捧太高了。' :
       mult >= 25 ? '全场哗然——这是真家伙！图录定价的人该被开除。' :
       '专家仔细端详，给出了结论。') + '</p>' +
    '<div class="center"><span class="tag '+tag+'">'+kind+(A.uniq ? '' : ' ×'+mult.toFixed(1))+'</span></div>' +
    '<div class="price">'+money(value)+'<small>真实价值 · 成交价 '+money(A.price)+' · 盈亏 '+(profit>=0?'+':'-')+money(Math.abs(profit))+'</small></div>';
  if(A.uniq || mult >= 2.5){
    /* 珍品 / 孤品：三向处置 */
    collectModal({ name:A.tier.name, base:value, art:A.art, from:A.legend ? '传世孤品落槌' : (A.uniq ? '孤品落槌' : '拍卖落槌'), src:'auction', paint:A.paint, uniq:A.uniq,
      gradeTag:(A.uniq ? '<span class="tag y">' + (A.legend ? '传世 · 世上仅此一件' : '孤品 · 世上仅此一件') + '</span>'
                     : '<span class="tag '+tag+'">'+kind+' ×'+mult.toFixed(1)+'</span>'), meta:'' });
    const box = $('#mask-box');
    box.innerHTML = intro + box.innerHTML;
  } else {
    /* 看走眼/平价货：只能直接出手变现 */
    const v = Math.round(sellPrice(value) * fixerMult());
    flash('鉴定结果', (A.art || '') +
      '<div class="center" style="margin-top:4px"><b style="color:#e6e1d6">' + A.tier.name + '</b> ' + (A.gtag || '') + '</div>' +
      intro +
      '<div class="center sub">行货直接出手：到手 ' + money(v) + ' · 行情 ×' + S.market.toFixed(2) + (fixerMult()>1 ? ' · 修复大师 ×' + fixerMult().toFixed(1) : '') + '</div>' +
      '<button class="btn" onclick="quickSell()">变现 ' + money(v) + '</button>', {noClose:true});
    S._quick = v;
  }
  commCheck();
  achCheck();
  renderAll();
}

function quickSell(){
  if(S._quick == null){ closeMask(); return; }
  S.money += S._quick; say('变现 ' + money(S._quick));
  S.dayAuction = (S.dayAuction || 0) + S._quick;
  S._quick = null; S.auction = null;
  closeMask(); renderAll();
}

/* AI 拍下后揭晓它的下场：同一件拍品、同一套鉴定逻辑 */
function endAuction(who){
  const A = S.auction; if(!A) return;
  A.done = true;
  if(who === 'none'){
    S.auction = null;
    say('无人出价，' + A.tier.name + ' 流拍。');
    flash('流拍', '<p class="sub center">这件拍品没人举牌，拍卖师落了槌。<br>好在没付钱，转身去下一件。</p>' +
      '<button class="btn" onclick="closeMask();switchTab(\'auction\')">返回拍卖行</button>');
    renderAll(); return;
  }
  const ai = A.ais[A.leader];
  const _lm2 = rollLotMult(false);
  const mult = A.big ? rollBigMult() : (1 + (_lm2 - 1) * mapLotK());
  const value = Math.max(5, Math.round(A.est * mult));
  const profit = value - A.price;
  S.auction = null;
  if(A.uniq){
    const um = uniqState(A.uniq);
    um.gone = S.day; um.hold = 0; um.buyer = ai.name;
    tickerCelebrate((A.legend ? '传世之物易主：【' : '孤品易主：【') + A.tier.name + '】被' + ai.name + '以 ' + money(A.price) + ' 收走，此生多半再难见到。');
  }
  say(ai.name + ' 以 ' + money(A.price) + ' 拍下【' + A.tier.name + '】，鉴定' + (profit >= 0 ? '赚了' : '亏了'));
  sfx(profit >= 0 ? 'lose' : 'win');
  flash(ai.name + ' 拍下了',
    (A.art || '') +
    '<div class="center"><span class="tag">'+A.tier.name+'</span>' +
      (A.uniq ? ' <span class="tag y">' + (A.legend ? '传世易主' : '孤品易主') + '</span>' : '') + '</div>' +
    '<div class="price">'+money(value)+'<small>鉴定价值 · 成交价 '+money(A.price)+' · '+
      (profit>=0 ? '他赚了 ' : '他亏了 ') + money(Math.abs(profit))+'</small></div>' +
    '<p class="sub center">'+(A.uniq
      ? (A.legend ? '传世之物易主。这类东西一进别人的库房，外面就再没有第二件。' : '孤品易主。拍场从此不再挂它——除非哪天它自己流回来。')
      : (profit >= 0 ? '他赌对了，这件东西没白抢。' : '他看走眼了，这件东西砸手里了。'))+'</p>' +
    '<button class="btn" onclick="closeMask();switchTab(\'auction\')">收起</button>');
  renderAll();
}

/* ================= 天赋 ================= */
function pickTalent(){
  flash('开局三选一',
    '<div class="center sub" style="margin-bottom:8px">选一位<b style="color:var(--gold2)">默认上阵</b>——' +
    '其余人才<b style="color:var(--gold2)">靠成就逐步解锁</b>（寻宝猎手：拆 25 个盲盒；拍卖经纪人：赢一场拍卖；' +
    '修复大师、黑市商人：处理坑件 / 黑市成交）。解锁进度在「我的」页可见，上阵位共 2 个。</div>' +
    Object.keys(TALENTS).filter(k => ['appraiser','hunter','agent'].indexOf(k) >= 0).map(k =>
      '<div class="card" style="margin:8px 0;cursor:pointer" onclick="chooseTalent(\''+k+'\')">' +
      '<h3>'+TALENTS[k].name+'</h3><p style="margin:0">'+TALENTS[k].desc+'</p></div>').join('')
  , {noClose:true});
}
function chooseTalent(k){
  S.team = [k]; S.talent = k;
  S.unlockedTalents = S.unlockedTalents || {};
  S.unlockedTalents[k] = true;   /* 只解锁所选 1 人，其余靠成就 */
  say('选择人才：' + TALENTS[k].name + ' · 其余的要靠成就解锁，在「我的」里能翻到');
  closeMask(); renderAll();
  if(!S.fortuneSeen) setTimeout(showFortune, 340);   /* 选完人才再亮开运签 */
}

/* V4.1 开运签：把「这局手气」摆在明面上，重开可重掷 */
function showFortune(){
  const f = FORTUNES.find(function(x){ return x.k === (S.fortune && S.fortune.k); }) || FORTUNES[2];
  S.fortuneSeen = true;
  flash('开运签',
    '<div class="center" style="font-size:32px;letter-spacing:4px;margin:8px 0 2px;color:' + f.c + '">「' + f.n + '」</div>' +
    '<p class="sub center" style="line-height:1.8;margin:6px 4px">' + f.d + '</p>' +
    '<p class="sub center" style="margin-top:10px">这签只在前 <b>' + FORT_DAYS + ' 天</b>、<b>净资产不到 ' + money(FORT_NW) + '</b> 的时候管用。' +
      '先把第一桶金赚出来，往后靠眼光、生意和钱生钱，没人再白送你运气。</p>' +
    '<p class="sub center" style="color:#8a7a56">重新开局，再抽一次</p>' +
    '<button class="btn" onclick="closeMask();renderAll()">接下这签</button>');
}

/* ---- 名片：改名 + 形象定制 ---- */
function renameAsk(){
  const cur = (S.name||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
  flash('名片 · 改名与形象',
    '<p class="sub" style="margin:0 0 6px">最多 8 个字，留空保持原名</p>' +
    '<input class="inp" id="name-input" maxlength="8" placeholder="无名仓主" value="' + cur + '"/>' +
    '<p class="sub" style="margin:10px 0 6px">形象定制：</p>' +
    '<div class="row" style="gap:8px">' +
      '<button class="btn ghost" style="flex:1" onclick="setGender(S.gender===\'f\'?\'m\':\'f\')">换成' + (S.gender==='f'?'男生':'女生') + '版</button>' +
      '<button class="btn ghost" style="flex:1" onclick="openWardrobe()">造型间 · 换装</button>' +
    '</div>' +
    '<button class="btn" style="margin-top:10px" onclick="renameGo()">确定</button>' +
    '<button class="btn ghost" onclick="closeMask()">取消</button>');
  setTimeout(function(){
    const inp = document.getElementById('name-input');
    if(inp){ inp.focus(); inp.onkeydown = function(e){ if(e.key === 'Enter') renameGo(); }; }
  }, 60);
}
function renameGo(){
  const inp = document.getElementById('name-input');
  const v = inp ? inp.value.trim().slice(0, 8) : '';
  if(v){ S.name = v; say('改名为「' + v + '」'); sfx('click'); }
  closeMask(); renderAll();
}

/* ================= 我的（人才班底 · 称号 · 委托 · 机遇 · 档案） ================= */
/* 园区场景热区：坐标按园区图上各建筑实际位置（图内百分比，layoutPark 换算成像素） */
const PARK_HOTS = [
  { k:'courier', x:24, y:23, n:'快递驿站',  s:()=>'拆包裹 · 今日 '+(S.boxUsed||0)+'/'+boxCap() },
  { k:'auction', x:74, y:24, n:'拍卖行',    s:()=>isAuctionDay()?'今日开市':'休市中' },
  { k:'museum',  x:14, y:50, n:'博物馆',    s:()=>'日票 '+money(ticketPay())+'/天' },
  { k:'invest',  x:84, y:56, n:'交易所',    s:()=>investUnlocked()?'股票·基金·房产':'未解锁 · 6 图 · 净资产 15 万', lock:()=>!investUnlocked() },
  { k:'store',   x:41, y:79, n:'私人库房',  s:()=>S.store.length+'/'+S.storeCap+' 件囤货' }
];
const PARK_DESC = {
  courier:'自己的快递驿站，每天到货 9 个包裹，拆开见真章。',
  auction:'古董拍卖行，看准了就举牌，和信息不对称斗智斗勇。',
  museum:'捐出藏品换日票收入，集齐套装还有永久出售加成。',
  store:'囤货等牛市的地方，卖出价每天随行情刷新。',
  invest:'股票、基金与房产，让钱生钱——也能让钱蒸发。'
};
function parkTap(k){
  const h = PARK_HOTS.find(x=>x.k===k);
  if(h.lock && h.lock()){ say('【'+h.n+'】' + h.s()); return; }
  flash(h.n, '<p class="sub center">'+PARK_DESC[k]+'</p>' +
    '<div class="center sub">状态：'+h.s()+'</div>' +
    '<button class="btn" onclick="closeMask();switchTab(\'' + k + '\')">走进去 ›</button>' +
    '<button class="btn ghost" onclick="closeMask()">先在园区逛逛</button>');
}
function renderHall(){
  const el = $('#scene-hall'); if(!el) return;
  const chars = (S.gender === 'f' ? CHARS_F : CHARS);
  el.innerHTML =
    '<div class="park-strip"><span>行情 ×' + S.market.toFixed(2) + ' · ' + S.marketCat + '</span>' +
      '<span>包裹 ' + (S.boxUsed||0) + '/' + boxCap() + '</span>' +
      '<span>' + (isAuctionDay() ? '拍卖开市' : '拍卖 ' + daysToAuction() + ' 天后') + '</span>' +
      '<span style="color:#d8b45c">净资产 ' + money(netWorth()) + '</span></div>' +
    '<div class="park-wrap" id="park-wrap">' +
      '<img id="park-img" class="park-img" src="' + IMG.park + '" alt="" onload="layoutPark()">' +
      '<div class="park-title">古玩仓储园区<i>' + MAPS[S.map].name + ' · 第 ' + S.day + ' 天</i></div>' +
      PARK_HOTS.map(function(h){
        const lock = h.lock && h.lock();
        return '<div id="hot-' + h.k + '" class="hot' + (lock?' lock':'') + '" onclick="parkTap(\'' + h.k + '\')">' +
          '<b>' + h.n + '</b><span>' + h.s() + '</span>' + (lock ? '<em>未解锁</em>' : '') + '</div>';
      }).join('') +
      '<div id="park-me" class="park-me" onclick="openWardrobe()" title="点击换装">' +
        '<i>' + (S.name || '无名仓主') + '</i>' +
        '<img src="' + chars[(S.outfit||0) % chars.length] + '" alt="">' +
        '<div class="me-shadow"></div>' +
      '</div>' +
    '</div>' +
    '<p class="sub center" style="margin:0">点建筑进入 · 点小人换装</p>';
}
/* 按 object-fit:cover 的实际缩放把热区/小人钉到图上正确的建筑位置 */
function layoutPark(){
  const wrap = document.getElementById('park-wrap'), img = document.getElementById('park-img');
  if(!wrap || !img || !img.naturalWidth || wrap.classList.contains('hide')) return;
  const c = wrap.getBoundingClientRect();
  if(c.width < 10) return;
  const s = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight);
  const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
  const ox = (c.width - dw) / 2, oy = (c.height - dh) / 2;
  const put = function(el, x, y, halfW){
    let px = ox + x / 100 * dw, py = oy + y / 100 * dh;
    px = Math.max(halfW + 2, Math.min(c.width - halfW - 2, px));
    el.style.left = px + 'px'; el.style.top = py + 'px';
  };
  PARK_HOTS.forEach(function(h){
    const e = document.getElementById('hot-' + h.k);
    if(e) put(e, h.x, h.y, 46);
  });
  /* 小人：以"脚底"锚定在中院空地(44,57)，静态站立不浮动 */
  const me = document.getElementById('park-me');
  if(me){
    const mh = me.offsetHeight || 124;
    let px = ox + 44 / 100 * dw;
    px = Math.max(60, Math.min(c.width - 60, px));
    let py = oy + 57 / 100 * dh - mh;   /* 名片顶 = 脚底锚点 - 整体高度 */
    py = Math.max(2, Math.min(c.height - mh - 8, py));
    me.style.left = px + 'px'; me.style.top = py + 'px';
  }
}
window.addEventListener('resize', layoutPark);
/* 换装：点园区小人弹出，可切性别；高净资产造型需达标才能穿 */
function openWardrobe(){
  const nw = netWorth();
  const chars = S.gender === 'f' ? CHARS_F : CHARS;
  flash('换装 · 造型间',
    '<div class="row" style="margin-bottom:8px">' +
      '<button class="skbtn' + (S.gender !== 'f' ? ' probing' : '') + '" onclick="setGender(\'m\')">♂ 男生版</button>' +
      '<button class="skbtn' + (S.gender === 'f' ? ' probing' : '') + '" onclick="setGender(\'f\')">♀ 女生版</button>' +
    '</div>' +
    OUTFITS.map(function(o, i){
      const locked = nw < o.need;
      return '<div class="item' + ((S.outfit||0)===i ? '" style="border-color:#d8b45c' : '') + '">' +
        '<span style="display:flex;align-items:center;gap:10px">' +
          '<img src="' + chars[i] + '" style="height:78px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))">' +
          '<span><b>' + o.n + '</b>' + ((S.outfit||0)===i ? ' <span class="tag y">穿着中</span>' : '') +
          '<br><span class="sub">' + (locked ? '' + o.d : o.d) + '</span></span></span>' +
        (locked ? '<span class="sub">差 ' + money(o.need - nw) + '</span>'
                : ((S.outfit||0)===i ? '<span class="sub">穿着中</span>'
                                     : '<button class="skbtn" style="min-width:70px" onclick="setOutfit(' + i + ')">换上</button>')) +
      '</div>';
    }).join('') +
    '<button class="btn ghost" onclick="closeMask()">关上衣柜</button>');
}
function setGender(g){
  if(S.gender === g) return;
  S.gender = g;
  sfx('click');
  say(g === 'f' ? '切换为女生版造型' : '切换为男生版造型');
  renderAll(); openWardrobe();
}
function setOutfit(i){
  const o = OUTFITS[i];
  if(!o) return;
  if(netWorth() < o.need){ say('「' + o.n + '」还没解锁：净资产需满 ' + money(o.need)); return; }  /* 防穿透 */
  S.outfit = i;
  sfx('click');
  closeMask();
  say('换上了「' + o.n + '」造型');
  renderAll();
}
function boxIco(price, i){
  /* 参考图3质感：纸箱 → 铜封木箱 → 鎏金宝箱 三档，随标价升档；
     V4.18：同一档内按位置做明度/色温差 + 高价箱打封条角标，消灭复制粘贴感 */
  const key = (typeof price !== 'number' || price <= 0) ? 'box1'
            : (price < 1000 ? 'box1' : (price < 2500 ? 'box2' : 'box3'));
  const v = (i == null ? 0 : i) % 3;
  const f = ['saturate(.9) brightness(.92)', '', 'saturate(1.08) brightness(1.07) contrast(1.03)'][v];
  const seal = (typeof price === 'number' && price >= 2500) ? '<i class="boxseal"></i>' : '';
  return '<img src="' + IMG[key] + '" style="filter:' + f + '" alt="">' + seal;
}
function TITLE_NAME(){
  const tt = S.title ? TITLES.find(t=>t.k===S.title) : null;
  return tt ? '「'+tt.n+'」' : '未佩戴称号';
}
function openAch(){
  /* 成就独立成一级栏目页，旧入口统一跳页（不再弹层，杜绝"退不出"） */
  switchTab('ach');
}

function renderMe(){
  const el = $('#scene-me'); if(!el) return;
  const team = S.team || [];
  const bonds = activeBonds();
  const c = S.commission;
  const chars = S.gender === 'f' ? CHARS_F : CHARS;
  /* 名片：园区小人形象（点击换装）+ 称号 */
  const ttNow = S.title ? TITLES.find(t=>t.k===S.title) : null;
  const card = '<div class="me-card">' +
    '<img class="mc-bg" src="' + IMG.museum + '" alt=""><div class="mc-shade"></div>' +
    '<div class="mc-body">' +
      '<span style="position:relative;display:inline-block">' +        '<img class="mc-av" src="' + getAvatars()[(S.outfit||0) % 3] + '" onclick="openWardrobe()" title="点击换装">' +        '<i class="av-edit" onclick="openWardrobe()">换装</i>' +      '</span>' +
      '<span class="mc-info">' +
        '<b>' + (S.name||'无名仓主') + '</b>' +
        '<span class="tag" style="margin-left:6px">' + esc(S.repo||'老城西仓') + '</span>' +
        '<div class="sub">' + (ttNow ? '<span style="color:'+TITLE_RAR[ttNow.r].c+'">「'+ttNow.n+'」</span>' : '尚无称号') + ' · ' + ageOf() + ' 岁 · 第 ' + S.day + ' 天</div>' +
        '<div class="sub">' + MAPS[S.map].name + ' · 净资产 ' + money(netWorth()) + '</div>' +
        '<div class="sub">手气 <span style="color:' + (fortuneDef() ? fortuneDef().c : '#c8b88a') + '">「' + fortuneName() + '」</span>' +
          (fortActive() ? ' · 剩 ' + Math.max(0, FORT_DAYS - S.day + 1) + ' 天' : ' · 已过期') + '</div>' +
      '</span>' +
      '<button class="btn ghost" style="flex:none;width:auto;padding:8px 16px;margin-top:0" onclick="renameAsk()">改名</button>' +
    '</div>' +
  '</div>';
  /* 人才解锁进度映射：与 checkTalentUnlocks 的规则一一对应 */
  const tp = function(k){
    const st = S.stats || {};
    if(k === 'appraiser') return [dexCount(), 12];
    if(k === 'hunter')  return [S.unboxCount, 25];
    if(k === 'agent')   return [auctionWins(), 1];
    if(k === 'fixer')   return [st.bad||0, 12];
    if(k === 'blacker') return [st.black||0, 3];
    return [0, 1];
  };
  /* 人才班底：不再占页面一整卡，抽成函数供小院「正屋 · 人才」弹窗使用 */
  function talCardHTML(){
  let tal = '<div class="card" style="text-align:left"><p class="sub center" style="margin:0 0 8px">上阵 '+team.length+'/2 · 最多两人，羁绊共享</p>';
  team.forEach(function(k){
    const t = TALENTS[k], lv = (S.talentLv && S.talentLv[k]) || 1;
    const upCost = talentUpCost(lv);
    tal += '<div class="item"><span><b>'+t.name+'</b> <span class="tag">Lv.'+lv+'</span><br><span class="sub">'+t.desc+'</span></span>' +
      '<span class="row" style="gap:4px">' +
      (lv < 3 ? '<button class="btn ghost" onclick="upgradeTalent(\''+k+'\')" '+(S.money<upCost?'disabled':'')+'>升级 '+money(upCost)+'</button>'
              : '<span class="tag y">满级</span>') +
      (team.length > 1 ? '<button class="btn ghost" onclick="toggleTalent(\''+k+'\')">卸下</button>' : '') +
      '</span></div>';
  });
  Object.keys(TALENTS).forEach(function(k){
    if(team.indexOf(k) >= 0) return;
    const t = TALENTS[k];
    const unlocked = !!S.unlockedTalents[k];
    if(!unlocked){
      const pr = tp(k);
      const pct = Math.min(100, Math.round(pr[0]/pr[1]*100));
      tal += '<div class="item"><span><b style="color:#8a7a56">'+t.name+'</b><br><span class="sub">'+t.unlock+'</span></span>' +
        '<span style="min-width:88px;text-align:right"><span class="sub">'+Math.min(pr[0],pr[1])+' / '+pr[1]+'</span>' +
        '<div class="pbar" style="margin-top:3px"><i style="width:'+pct+'%"></i></div></span></div>';
      return;
    }
    tal += '<div class="item"><span><b>'+t.name+'</b> <span class="tag b">班底</span><br><span class="sub">'+t.desc+'</span></span>' +
      (team.length < 2 ? '<button class="btn" onclick="toggleTalent(\''+k+'\')">上阵</button>' : '<span class="sub">阵容已满</span>') + '</div>';
  });
  if(bonds.length) tal += '<p class="sub" style="margin-top:6px;color:#7fbf95">羁绊生效：' + bonds.map(b=>b.n+'（'+b.d+'）').join('；') + '</p>';
  tal += '</div>';
  return tal;
  }
  window.__talCard = talCardHTML;   /* 人才弹窗从这里取最新内容 */

  /* 称号卡 → 成就页顶部；限时委托/机遇动态 → 行情页「今日动态」 */

  const st = S.stats || {};
  const sg = function(v, l){ return '<div class="sg"><b>'+v+'</b><span>'+l+'</span></div>'; };
  const stat = '<div class="card sec"><div class="sec-h"><b>经营档案</b></div>' +
    '<div class="sec-b"><div class="statgrid">' +
      sg(S.unboxCount, '累计拆箱') + sg(auctionWins(), '拍卖胜场') +
      sg('×'+(st.bestMult||0).toFixed(1), '单场最高倍率') +
      sg((st.commDone||0), '完成委托') + sg((st.bad||0), '处理坑件') + sg((st.black||0), '黑市成交') +
    '</div></div>' +
    '</div>';
  /* 操作记录：最近动态倒序（恢复自 V3.6 删除的版本，安家「我的」页底部） */
  const logs = (S.log || []).slice(0, 14);
  const logCard = '<div class="card"><h3>操作记录 <span class="tag">'+(S.log || []).length+' 条</span></h3>' +
    (logs.length
      ? logs.map(function(l){ return '<div class="item"><span>'+l+'</span></div>'; }).join('')
      : '<p class="sub center">还没有动态</p>') +
    '</div>';

  /* V4.1 资产结构：钱到底压在哪儿，一眼看清（现金空转 / 库房囤货 / 博物馆门票 / 投资持仓） */
  const nwv = Math.max(1, netWorth());
  const holdV = (typeof invHoldValue === 'function') ? invHoldValue() : 0;
  const storeV = (S.store || []).reduce(function(a,b){ return a + (b.base||0); }, 0);
  const musV = (S.museum || []).reduce(function(a,b){ return a + (b.value||0); }, 0);
  const cashV = Math.max(0, S.money);
  const segs = [
    { n:'现金',   v:cashV,  c:'#d8b45c' },
    { n:'库房',   v:storeV, c:'#8fb8d8' },
    { n:'博物馆', v:musV,   c:'#c09a6a' },
    { n:'投资',   v:holdV,  c:'#5a9a6a' }
  ];
  const asset = '<div class="card sec"><div class="sec-h"><b>资产结构</b></div><div class="sec-b">' +
    '<div style="display:flex;height:12px;border-radius:6px;overflow:hidden;background:#1a1612;margin:2px 0 10px">' +
      segs.map(function(x){ return '<i style="display:block;width:' + (x.v/nwv*100).toFixed(1) + '%;background:' + x.c + '"></i>'; }).join('') +
    '</div>' +
    '<div class="row" style="flex-wrap:wrap;gap:6px 14px">' +
      segs.map(function(x){ return '<span class="sub"><b style="color:' + x.c + '">■</b> ' + x.n + ' ' + money(x.v) + ' · ' + Math.round(x.v/nwv*100) + '%</span>'; }).join('') +
    '</div>' +
  '</div></div>';

  const _fd = fortuneDef();
  const fortuneCard = '<div class="card"><h3><span style="display:flex;align-items:center;gap:7px">手气</span> <span class="tag" style="color:' + (_fd ? _fd.c : '#c8b88a') + ';border-color:' + (_fd ? _fd.c : '#5a5142') + '">' +
      (fortuneName()) + '</span></h3>' +
    '<p class="sub">' + (_fd ? _fd.d : '没有特殊手气，全凭本事。') + '</p>' +
    '<p class="sub">' + (fortActive()
      ? '生效中 · 还剩 <b style="color:var(--gold2)">' + Math.max(0, FORT_DAYS - S.day + 1) + '</b> 天，净资产到 ' + money(FORT_NW) + ' 就没了'
      : '已经没了 · 只在前 ' + FORT_DAYS + ' 天、净资产不到 ' + money(FORT_NW) + ' 的时候管用') + '</p></div>';

  /* 版块顺序：名片 → 手气 → 资产结构 → 经营档案 → 人才班底 → 操作记录 */
  /* 小院：家园就是一张画。账房和手册从画上的门进去 */
  const sn = seasonOf(S.day);
  const home = '<div class="card" style="padding:0;overflow:hidden;margin-bottom:14px">' +
    '<div class="home-scene">' +
      '<img src="' + IMG.home + '" alt="">' +
      '<div class="hs-cap"><b>' + esc(S.repo || '老城西仓') + ' · 小院</b>' +
        '<span>' + sn.n + ' · 第 ' + S.day + ' 天</span></div>' +
      '<div class="hs-doors">' +
        '<button onclick="__rival.manual()">屋里 · 翻手册</button>' +
        '<button onclick="openTalentPanel()">正屋 · 人才</button>' +
        '<button onclick="openLedgerPanel()">门楣 · 账房</button>' +
        '<button onclick="openAlbum()">偏房 · 纪念</button>' +
      '</div>' +
    '</div></div>';

  /* V4.47 经济模式：一局里随时可切，两种手感共用同一份存档 */
  const em = econDef();
  const econCard = '<div class="card sec"><div class="sec-h"><b>经济模式</b><span class="tag ' + (econMode() === 'rich' ? 'y' : '') + '">' + em.n + '</span></div>' +
    '<div class="sec-b"><p class="sub" style="line-height:1.85;margin:0 0 6px">' + em.d + '</p>' +
    '<p class="sub">当前馆藏 <b>' + S.museum.length + '</b> 件 · 每天门票 <b style="color:#d8b45c">' + money(ticketPay()) + '</b></p>' +
    '<div class="row" style="gap:8px;margin-top:8px">' +
      '<button class="btn' + (econMode() === 'balanced' ? '' : ' ghost') + '" onclick="setEcon(\'balanced\')">平衡版</button>' +
      '<button class="btn' + (econMode() === 'rich' ? '' : ' ghost') + '" onclick="setEcon(\'rich\')">爽感版</button>' +
    '</div></div></div>';

  el.innerHTML = card + home + fortuneCard + asset + econCard + stat + logCard;
}
/* 人才班底弹窗：小院「正屋 · 人才」进入；上阵/升级后原地刷新 */
function openTalentPanel(){
  window.__talentPanelOpen = true;
  flash('人才班底', '<div id="talent-body">' + (window.__talCard ? window.__talCard() : '') + '</div>' +
    '<button class="btn ghost" style="margin-top:10px" onclick="closeMask()">收好</button>');
}
function refreshTalentPanel(){
  if(!window.__talentPanelOpen) return;
  var b = document.getElementById('talent-body');
  if(b && window.__talCard) b.innerHTML = window.__talCard();
}
function openTitles(){
  const rows = TITLES.map(function(t){
    const own = S.titles && S.titles[t.k];
    const rar = TITLE_RAR[t.r];
    const on = S.title === t.k;
    return '<div class="item" style="cursor:'+(own?'pointer':'default')+'" onclick="'+(own?'equipTitle(\''+t.k+'\')':'')+'">' +
      '<span><b style="color:'+(own?rar.c:'#6b6152')+'">「'+t.n+'」</b> <span class="tag" style="border-color:'+rar.c+';color:'+rar.c+'">'+rar.n+'</span>' +
      '<br><span class="sub">'+(own ? t.buff : ''+t.d)+'</span></span>' +
      '<span class="tag '+(on?'y':'')+'">'+(on?'已佩戴':(own?'点击佩戴':'未解锁'))+'</span></div>';
  }).join('');
  flash('称号图鉴', '<p class="sub center">一次佩戴一个</p>' + rows +
    '<button class="btn ghost" onclick="closeMask()">收好</button>');
}
function toggleTalent(k){
  if(!TALENTS[k]) return;
  S.team = S.team || [];
  const i = S.team.indexOf(k);
  if(i >= 0){
    if(S.team.length <= 1){ say('至少保留一名人才上阵'); return; }
    S.team.splice(i,1); say(TALENTS[k].name + ' 卸下，羁绊重新结算');
  } else {
    if(S.team.length >= 2){ say('同时最多上阵 2 名人才'); return; }
    S.team.push(k);
    const bondHit = activeBonds().some(b => b.need.indexOf(k) >= 0);  /* 上阵后真正成活的羁绊才播报 */
    say(TALENTS[k].name + ' 上阵！' + (bondHit ? '触发羁绊！' : ''));
  }
  sfx('click'); renderAll(); refreshTalentPanel();
}
function upgradeTalent(k){
  if(!TALENTS[k] || (S.team||[]).indexOf(k) < 0) return;
  const lv = (S.talentLv && S.talentLv[k]) || 1;
  if(lv >= 3) return;
  const cost = talentUpCost(lv);
  if(S.money < cost) return;
  S.money -= cost;
  S.talentLv = S.talentLv || {}; S.talentLv[k] = lv + 1;
  say(TALENTS[k].name + ' 升到 Lv.' + (lv+1) + '，花费 ' + money(cost));
  sfx('receive'); renderAll(); refreshTalentPanel();
}

/* ================= 库房 ================= */
function expandStore(){
  const cost = (window.CFG && CFG.store && CFG.store.cost) ? CFG.store.cost(S.storeCap) : 2000 * Math.pow(2, S.storeCap - 6);
  if(S.money < cost) return;
  S.money -= cost; S.storeCap += ((window.CFG && CFG.store && CFG.store.step) || 1);
  say('库房扩容到 ' + S.storeCap + ' 格，花费 ' + money(cost));
  renderAll();
}
function sellStore(i){
  const it = S.store[i]; if(!it) return;
  const v = sellVal(it, setBonusOf(it.name));
  S.money += v; S.store.splice(i,1);
  say('出售库房藏品【' + it.name + '】，到手 ' + money(v) + (isPaintObj(it) ? ' · 名画直售 5.5 折' : '') + (setBonusOf(it.name) > 1 ? ' · 套装加成 ×' + setBonusOf(it.name).toFixed(2) : ''));
  renderAll();
}
function donateStore(i){
  const it = S.store[i]; if(!it) return;
  const ck = museumCheck(it);
  if(ck.st === 'low'){
    say('馆里那件【' + it.name + '】估值更高（' + money(ck.m.value) + '），不必换成更便宜的'); return;
  }
  if(ck.st === 'used'){
    say('【' + it.name + '】在馆里已经升级过一次，博物馆每件只收一件'); return;
  }
  if(ck.st === 'swap'){
    const oldT = museumTicketOf(ck.m.value, ck.m.name), newT = museumTicketOf(it.base, it.name);
    flash('升级馆藏 · ' + it.name,
      '<div class="center" style="margin:4px 0"><b>' + it.name + '</b></div>' +
      '<p class="sub center">馆里那件：估值 ' + money(ck.m.value) + ' · 日票 ' + money(oldT) + '</p>' +
      '<p class="sub center">库里这件：估值 <b>' + money(it.base) + '</b> · 日票 ' + money(newT) + '</p>' +
      '<p class="sub center">日票 +' + money(newT - oldT) + ' · <b>不返现金</b>' +
        '这件的升级机会用掉就没了。</p>' +
      '<button class="btn" onclick="donateSwap(' + i + ')">确认替换</button>' +
      '<button class="btn ghost" onclick="closeMask()">再想想</button>');
    return;
  }
  const tk = museumTicketOf(it.base, it.name);
  S.museum.push({ name:it.name, value:it.base, ticket:tk, art:it.art, swap:0, uniq:!!uniqOfName(it.name),
                  nw: it.nw != null ? it.nw : (uniqOfName(it.name) ? uniqCostOf(uniqOfName(it.name).k, it.base) : null) });
  S.store.splice(i,1);
  say('【' + it.name + '】捐赠博物馆，日票 +' + money(tk));
  const sd = setCheckAnnounce(it.name);
  if(sd) say('套装【' + sd.n + '】集齐！对应藏品出售价 ×' + sd.b + ' 永久生效');
  commCheck();
  renderAll();
}
function donateSwap(i){
  const it = S.store[i]; if(!it) return;
  const m = S.museum.find(function(x){ return x.name === it.name; });
  if(!m) return;
  const oldT = museumTicketOf(m.value, m.name);
  m.value = it.base; m.ticket = museumTicketOf(it.base, it.name); m.art = it.art || m.art; m.swap = 1;
  S.store.splice(i,1);
  say('馆藏升级：【' + it.name + '】日票 ' + money(oldT) + ' → ' + money(m.ticket) + ' · 不返现，替换机会已用');
  commCheck();
  closeMask(); renderAll();
}
function sellToVisitor(){
  const v = S._visitor;
  if(!v || !S.store[v.i] || S.store[v.i].name !== v.name){ S._visitor = null; closeMask(); return; }
  const it = S.store[v.i];
  const offer = Math.max(v.offer, sellVal(it));  /* 行情暴涨时按更高价成交，玩家不吃亏（名画仍折价） */
  S.money += offer;
  S.dayOther = (S.dayOther || 0) + offer;
  S.store.splice(v.i, 1);
  say('买家上门收走【' + it.name + '】，到手 ' + money(offer));
  S._visitor = null;
  closeMask(); renderAll();
}

/* ================= 股票基金 ================= */
/* =================  投资子模块（独立子游戏：股票/基金/房产） ================= */
const SECTORS = [
  { k:'net',  n:'数字互联', vol:0.12, st:'高波动 · 暴涨暴跌' },
  { k:'cons', n:'民生消费', vol:0.04, st:'波动平缓 · 长期偏稳' },
  { k:'ener', n:'能源材料', vol:0.08, st:'周期轮动 · 阶段大涨' },
  { k:'tech', n:'高新科创', vol:0.12, st:'利好爆发 · 利空回撤' },
  { k:'bio',  n:'医药生物', vol:0.08, st:'中等波动 · 事件驱动' },
  { k:'tour', n:'文旅服务', vol:0.06, st:'中等波动 · 季节明显' },
  { k:'hk',   n:'港股红利', vol:0.045, st:'低波动 · 年度分红厚' },
  { k:'us',   n:'美股科技', vol:0.13, st:'高波动 · 长牛成长' }
];
/* 40 只虚构股票（程序化原创名）+ 24 只虚构基金 */
const SEC_WORDS = {
  net:['云际','数联','星流','码上','极光'], cons:['家悦','味邦','安居','乐买','鲜达'],
  ener:['磐石','地火','风原','潮光','储能'], tech:['量子','芯程','智衍','天工','界外'],
  bio:['济世','百草','歧黄','青囊','康源'], tour:['山水','行迹','宿集','漫游','揽胜'],
  hk:['恒运','南湾','银港','灯岛','维港'], us:['云帆','跃迁','矩阵','星弦','霓虹']
};
/* 海外板块的底子：港股是收息蓝筹（不暴雷、股息 5%~7.8%），美股高价成长（几乎不发息） */
const SEC_META = {
  hk:{ jp:0,    pmin:4,  pmax:30,  div:[0.048, 0.078] },
  us:{ jp:0.10, pmin:40, pmax:260, div:[0.003, 0.008] }
};
const STOCK_SUF = ['科技','集团','股份','控股','新材'];
/* 三类基金各有真实性格（V4.13d）：
   指数增强贴板块、稳健配置带债性（熊市抗跌牛市跑输）、成长精选高仓位靠经理 alpha */
const FUND_KINDS = [
  { suf:'指数增强', ftype:'idx', beta:0.88, volMul:0.72, alpha:[-0.00005, 0.00025],
    d:'紧贴板块，跟涨跟跌，费率低' },
  { suf:'稳健配置', ftype:'bal', beta:0.40, volMul:0.38, alpha:[-0.00005, 0.00020],
    d:'半仓股票半仓债，熊市抗跌、牛市跑输' },
  { suf:'成长精选', ftype:'gro', beta:1.30, volMul:1.05, alpha:[-0.00085, 0.00065],
    d:'高仓位进攻，经理水平决定超额' }
];
/* 每只票的底子不一样：约两成是财务本就吃紧的绩差股，退市只会从这一档里出。
   fin = 财务健康度（隐藏，60 以上是正常公司，40 以下会一路恶化）；
   mv = 流通盘（决定大额买卖的冲击成本，小盘股一千万就能砸出坑）。 */
function buildStocks(){
  const all = [];
  SECTORS.forEach(function(sec, si){
    const m = SEC_META[sec.k] || {};
    SEC_WORDS[sec.k].forEach(function(w, i){
      const junk = Math.random() < (m.jp == null ? 0.22 : m.jp);
      const pr = m.pmin ? rnd(m.pmin, m.pmax) : (junk ? rnd(3.2, 9) : rnd(8, 80));
      /* 股息：港股红利全发，消费板块六成发，其余两成意思一下；绩差股不发 */
      let div = 0;
      if(!junk){
        if(m.div) div = rnd(m.div[0], m.div[1]);
        else if(sec.k === 'cons' && Math.random() < 0.6) div = rnd(0.014, 0.032);
        else if(Math.random() < 0.18) div = rnd(0.008, 0.02);
      }
      all.push({ code:sec.k + i, name:w + STOCK_SUF[i], sec:sec.k, kind:'stock',
                 price: pr, vol:sec.vol*rnd(0.85,1.2), hist:[], div:div,
                 fin: junk ? int(26, 42) : int(52, 92),
                 fin0: junk ? int(28, 42) : int(58, 90),
                 mv: junk ? rnd(1.1e8, 4.5e8) : rnd(3e8, 2.6e9),
                 lim:0.10, st:false, halt:false, delist:false, risk:0, tr:0, trLeft:0, vs:1 });
    });
    FUND_KINDS.forEach(function(fd, i){
      all.push({ code:sec.k + 'F' + i, name:sec.n + fd.suf, sec:sec.k, kind:'fund',
                 ftype:fd.ftype, beta:fd.beta, vol:sec.vol*fd.volMul,
                 alpha:rnd(fd.alpha[0], fd.alpha[1]), alphaT:int(45,80),
                 price:rnd(1.1,3.6), hist:[] });
    });
  });
  return all;
}
const ALL_SEC = buildStocks();
/* 旧档补齐：早期版本的股票没有财务/流通盘/涨跌停这些字段，读档后统一补一次，
   不给默认值会让老玩家的票在第一天就变成「跌停不掉价」的怪东西。 */
function secInit(){
  ALL_SEC.forEach(function(x){
    if(x.kind !== 'stock') return;
    if(typeof x.fin !== 'number') x.fin = Math.random() < 0.22 ? int(26, 42) : int(52, 92);
    if(typeof x.fin0 !== 'number') x.fin0 = Math.max(20, Math.min(92, Math.round(x.fin)));
    if(typeof x.mv !== 'number') x.mv = rnd(3e8, 2.4e9);
    if(typeof x.lim !== 'number') x.lim = x.st ? 0.05 : 0.10;
    if(typeof x.vs !== 'number') x.vs = 1;
    if(typeof x.tr !== 'number') x.tr = 0;
    if(typeof x.trLeft !== 'number') x.trLeft = 0;
    if(typeof x.risk !== 'number') x.risk = 0;
    x.st = !!x.st; x.halt = !!x.halt; x.delist = !!x.delist;
    if(typeof x.dayGap !== 'number') x.dayGap = 0;
    if(typeof x.fraud !== 'number') x.fraud = 0;
    if(!(x.price > 0)) x.price = rnd(8, 40);
    /* V4.40 旧档补股息：港股/美股按板块底子补，主板按原规则重摇 */
    if(typeof x.div !== 'number'){
      const m = SEC_META[x.sec] || {};
      x.div = (m.div && !x.junkLike) ? rnd(m.div[0], m.div[1])
            : (x.sec === 'cons' && Math.random() < 0.6 ? rnd(0.014, 0.032)
            : (Math.random() < 0.18 ? rnd(0.008, 0.02) : 0));
    }
  });
  /* V4.40 岁月字段：老档按天数推年龄，新档从 22 岁接手 */
  if(typeof S.age !== 'number') S.age = 22 + Math.floor(Math.max(0, (S.day || 1) - 1) / 365);
  if(typeof S.divGot !== 'number') S.divGot = 0;
  if(typeof S.traffic !== 'number' || !(S.traffic > 0)) S.traffic = 1;
  if(!S.story) S.story = {};
  if(!S.exh) S.exh = {};
  if(typeof S.exhPerm !== 'number') S.exhPerm = 0;
  if(!S.uniq) S.uniq = {};   /* V4.44 孤品状态 */
  S.ms = S.ms || {}; S.msMiss = S.msMiss || {}; S.lifeCD = S.lifeCD || {};
  Object.keys(S.hold || {}).forEach(function(c){
    const h = S.hold[c];
    if(h && typeof h.t1 !== 'number') h.t1 = 0;
    /* 旧档没有持有天数：按长期持有算，不给老玩家补一笔短期赎回费 */
    const xx = ALL_SEC.find(function(s){ return s.code === c; });
    if(h && xx && xx.kind === 'fund' && typeof h.fd !== 'number' && h.shares > 0) h.fd = 400;
  });
  refreshFinAvg();
}
/* 全场财务分均值：趋势项的零点，保证「财务好坏」这一项不制造系统性单边行情 */
function refreshFinAvg(){
  let fs = 0, fn = 0;
  ALL_SEC.forEach(function(x){ if(x.kind === 'stock' && !x.delist){ fs += (x.fin || 60); fn++; } });
  S.finAvg = fn ? fs / fn : 64;
}
/* 利好/利空新闻（全部原创虚构，） */
const NEWS_UP = [
  '政策补贴落地：{s}板块获专项扶持','头部企业年报超预期，{s}板块集体走高',
  '{s}板块技术突破，订单排到下半年','海外市场打开，{s}板块出口数据亮眼',
  '机构上调{s}板块评级至「增持」','旺季来临，{s}板块需求端走强',
  '{s}板块龙头获大额融资，产能扩张','上游原材料降价，{s}板块成本端改善',
  '行业展会催化，{s}板块热度攀升','国企改革方案出炉，{s}板块迎重估',
  '{s}板块回购潮涌现','新品发布在即，{s}板块预期升温',
  '汇率利好出口，{s}板块受益','消费券发放，{s}板块终端销量反弹',
  '基建投资加码，{s}板块需求托底',' {s}板块龙头并购重组获批',
  '行业 standards 出台利好龙头，{s}板块集中度提升','免税额度放宽，{s}板块客流增长',
  '{s}板块获外资持续增持','天气利好生产，{s}板块供给稳定'
];
const NEWS_DOWN = [
  '监管趋严：{s}板块整改预期发酵','龙头暴雷：{s}板块信任危机蔓延',
  '需求疲软，{s}板块库存高企','原材料涨价，{s}板块毛利承压',
  '海外订单撤回，{s}板块出口遇冷','机构集体下调{s}板块评级',
  '{s}板块价格战开启，全行业内卷','应收账款暴雷，{s}板块现金流告急',
  '环保督察进驻，{s}板块限产停产','专利纠纷判决不利，{s}板块承压',
  '高管减持潮，{s}板块信心受挫','渠道库存警报，{s}板块旺季不旺',
  '汇率波动侵蚀利润，{s}板块出海受挫','安全事故追问，{s}板块停业整顿',
  '补贴退坡，{s}板块需求透支','数据泄露事件，{s}板块合规成本激增',
  '物流受阻，{s}板块交付延期','极端天气，{s}板块产能受损',
  '税收政策调整，{s}板块利润挤压','竞品技术颠覆，{s}板块估值逻辑动摇'
];
const BLACK_SWANS = [
  { n:'全球流动性紧缩', m:-0.09 }, { n:'大宗商品闪崩', m:-0.07 },
  { n:'主权债务风波', m:-0.08 }, { n:'超级黑天鹅：跨国信用违约', m:-0.12 },
  { n:'技术革命突破', m:0.08 }, { n:'超预期财政刺激', m:0.09 },
  { n:'和平红利释放', m:0.07 }, { n:'消费信心指数爆表', m:0.06 }
];
function investUnlocked(){
  /* V4.1：交易所提前到「6 图 + 15 万净资产」，让中后期有真正的资金池，而不是攒到最后才开 */
  const n = Object.keys(S.unlocked || {}).filter(function(k){ return MAPS[k]; }).length;
  return n >= 6 && netWorth() >= 150000 && !S.brokeLock;
}
/* V4.40 海外通：港通 100 万、美通 500 万——先在主板把本金滚起来，再谈出海 */
function unlockHK(){ return investUnlocked() && netWorth() >= 1000000; }
function unlockUS(){ return investUnlocked() && netWorth() >= 5000000; }
function secLocked(x){
  return x.kind === 'stock' && ((x.sec === 'hk' && !unlockHK()) || (x.sec === 'us' && !unlockUS()));
}
/* ---- 板块轮动（V4.13）：约一个月换一次主线，主线领涨、退潮板块阴跌 ----
   轮动是「结构性」的：指数可能横着走，但钱在板块之间搬家。 */
const ROLE_META = {
  main:{ n:'主线', c:'#e05a4a' }, hot:{ n:'升温', c:'#d05a3c' },
  flat:{ n:'跟随', c:'#8a8478' }, cold:{ n:'退潮', c:'#4a9a68' }
};
function rollSecRegime(first){
  const ph = S.mktPhase || { type:'side' };
  const bull = ph.type === 'bull', bear = ph.type === 'bear';
  const wt = {};
  SECTORS.forEach(function(s){
    let x = 1;
    if(bull) x = (s.k === 'tech' || s.k === 'net') ? 2.8 : (s.k === 'cons' ? 0.5 : 1);
    if(bear) x = (s.k === 'cons' || s.k === 'ener' || s.k === 'bio') ? 2.4 : ((s.k === 'tech' || s.k === 'net') ? 0.65 : 1);
    if(S.lastCold && S.lastCold.indexOf(s.k) >= 0) x *= 1.4;   /* 上一轮的退潮板块容易接棒 */
    wt[s.k] = x;
  });
  const take = function(exclude){
    /* 港股红利/美股科技不参与 A 股式轮动：它们走自己的长牛节奏 */
    const pool = SECTORS.filter(s => exclude.indexOf(s.k) < 0 && s.k !== 'hk' && s.k !== 'us');
    let sum = 0; pool.forEach(s => sum += wt[s.k]);
    let r = Math.random() * sum;
    for(const s of pool){ r -= wt[s.k]; if(r <= 0) return s.k; }
    return pool[0].k;
  };
  const main = take([]);
  const hotA = take([main]), hotB = take([main, hotA]);
  const coldA = take([main, hotA, hotB]), coldB = take([main, hotA, hotB, coldA]);
  S.secRole = {};
  SECTORS.forEach(function(s){ S.secRole[s.k] = 'flat'; });
  S.secRole[main] = 'main'; S.secRole[hotA] = 'hot'; S.secRole[hotB] = 'hot';
  S.secRole[coldA] = 'cold'; S.secRole[coldB] = 'cold';
  S.lastCold = [coldA, coldB];
  S.regimeMain = main;
  S.regimeLeft = regimeSpan();   /* 长度故意不规则，别让玩家摸到节奏 */
  if(!first) say('资金轮动：' + SECTORS.find(s=>s.k===main).n + ' 板块放量，' +
    SECTORS.find(s=>s.k===coldA).n + ' / ' + SECTORS.find(s=>s.k===coldB).n + ' 持续失血');
}
/* 主线寿命：多数一个月上下，偶尔半个月就熄火，也有拖成两个月的慢牛主线 */
function regimeSpan(){
  const r = Math.random();
  if(r < 0.18) return int(12, 20);   /* 短命主线：半个月就熄火 */
  if(r < 0.78) return int(20, 34);   /* 常规：一个月上下 */
  return int(40, 62);                /* 偶尔拖成两个月 */
}
/* 单只标的的每日趋势项：主线/升温为正，退潮为负，再叠加牛熊相位 */
function secDrift(sec){
  const ph = S.mktPhase || { type:'side' };
  const role = (S.secRole && S.secRole[sec.k]) || 'flat';
  let d = 0;
  if(sec.k === 'hk') d += 0.0006;        /* 港股红利：低波动慢牛，靠分红吃饭 */
  else if(sec.k === 'us') d += 0.0016;   /* 美股科技：波动大，长期向上 */
  if(role === 'main') d += 0.0048;
  else if(role === 'hot') d += 0.0022;
  else if(role === 'cold') d -= 0.0034;
  if(ph.type === 'bull') d += sec.vol * 0.06;
  else if(ph.type === 'bear') d -= sec.vol * 0.085;
  return d;
}
function secBias(sec){ return secDrift(sec); }
/* 板块动能：近 n 日已实现的平均涨幅（只反映走过的行情，不预告下一步） */
function secMom(sec, n){
  n = n || 5;
  let s = 0, c = 0;
  ALL_SEC.forEach(function(x){
    if(x.sec !== sec.k || x.kind !== 'stock') return;
    const h = x.hist || [];
    if(h.length < 2) return;
    const base = h[Math.max(0, h.length - 1 - n)];
    if(base > 0){ s += x.price / base - 1; c++; }
  });
  return c ? s / c : 0;
}
function secMood(m){
  if(m >= 0.06) return { n:'领涨', c:'#e05a4a' };
  if(m >= 0.02) return { n:'走强', c:'#d05a3c' };
  if(m > -0.02) return { n:'横盘', c:'#8a8478' };
  if(m > -0.06) return { n:'走弱', c:'#6a9a78' };
  return { n:'领跌', c:'#4a9a68' };
}
function rollMarketDay(){
  /* 市场相位推进（牛市 20-40 天 / 震荡 14-26 / 熊市 14-30） */
  let ph = S.mktPhase, fresh = false;
  if(!ph || ph.left <= 0){
    const r = Math.random();
    /* 相位长度同样不规则：牛市能拖两个月，熊市可能阴跌很久，震荡有时两周就结束 */
    const span = function(a,b,c,d){ return Math.random() < 0.25 ? int(c,d) : int(a,b); };
    ph = r < 0.32 ? { type:'bull', left:span(18,32,36,58) }
       : (r < 0.76 ? { type:'side', left:span(12,24,28,42) } : { type:'bear', left:span(14,28,32,52) });
    fresh = true;
  }
  ph.left--;
  S.mktPhase = ph;
  if(fresh) say('市场切换：' + (ph.type==='bull' ? '牛市开启，资金做多' : ph.type==='bear' ? '熊市来临，注意控制仓位' : '进入震荡市，方向不明'));
  /* 板块轮动周期 */
  if(!S.secRole) rollSecRegime(true);
  else {
    S.regimeLeft = (S.regimeLeft || 0) - 1;
    if(S.regimeLeft <= 0){
      /* 到点也不一定准时换：28% 概率再拖 3~10 天，让节奏不可预测 */
      if(Math.random() < 0.28) S.regimeLeft = int(3, 10);
      else rollSecRegime(false);
    }
  }
  /* 板块事件：45% 概率一条新闻，主线板块更容易出利好 */
  S.news = null;
  if(Math.random() < 0.45){
    const sec = pick(SECTORS);
    const role = (S.secRole && S.secRole[sec.k]) || 'flat';
    let pu = ph.type === 'bull' ? 0.62 : (ph.type === 'bear' ? 0.34 : 0.5);
    if(role === 'main') pu += 0.14; if(role === 'cold') pu -= 0.16;
    const up = Math.random() < pu;
    const tpl = pick(up ? NEWS_UP : NEWS_DOWN).replace('{s}', sec.n);
    const mag = rnd(0.03, 0.08) * (up ? 1 : -1) * (0.6 + sec.vol*5);
    S.news = { sec:sec.k, txt:tpl, mag, up };
    newsFeedPush({ txt:tpl, up:up, sec:sec.k, tag:(up ? '利好' : '利空') });
  }
  /* 剧烈异动：单板块单日 ±6%~16%，主线更易拉升、退潮更易闪崩 */
  S.bigMove = null;
  if(Math.random() < 0.045){
    const sec = pick(SECTORS);
    const role = (S.secRole && S.secRole[sec.k]) || 'flat';
    const up = Math.random() < (role === 'main' ? 0.70 : (role === 'cold' ? 0.28 : 0.5));
    const mag = rnd(0.06, 0.16) * (up ? 1 : -1);
    S.bigMove = { sec:sec.k, mag:mag, up:up };
    ALL_SEC.forEach(function(x){ if(x.sec === sec.k) x.price = Math.max(0.3, x.price * (1 + mag)); });
    say('' + sec.n + '板块' + (up ? '直线拉升' : '闪崩') + ' ' + (mag>0?'+':'') + Math.round(mag*100) + '%');
    newsFeedPush({ txt:sec.n + '板块' + (up ? '盘中直线拉升' : '放量闪崩') + '，' + (up ? '买盘蜂拥' : '抛压极重'),
      up:up, sec:sec.k, tag:'异动' });
  }
  /* 黑天鹅（全局小概率） */
  S.swan = null;
  if(Math.random() < 0.03){
    const sw = pick(BLACK_SWANS);
    S.swan = sw;
    ALL_SEC.forEach(x => { x.price *= (1 + sw.m * rnd(0.6,1.2)); });
    say('出了大事【' + sw.n + '】：全市场跟着' + (sw.m>0?'涨':'跌') + ' ' + Math.abs(Math.round(sw.m*100)) + '%');
    newsFeedPush({ txt:sw.n + '——' + (sw.m > 0 ? '避险情绪消散，资金回涌' : '恐慌蔓延，资金夺路而逃'),
      up:sw.m > 0, tag:'黑天鹅' });
  }
  /* 行情波动：噪声 + 板块趋势 + 新闻冲击；基准随趋势漂移，牛熊才留得住 */
  ALL_SEC.forEach(function(x){
    const sec = SECTORS.find(s => s.k === x.sec) || { vol:0.05, k:x.sec };
    const d = secDrift(sec);
    const beta = (x.beta == null ? 1 : x.beta);
    let chg = rnd(-x.vol, x.vol) + d * beta * rnd(0.85,1.15);
    if(x.kind === 'fund'){
      chg += (x.alpha || 0);                                  /* 基金经理超额：有正有负 */
      if(x.ftype === 'bal') chg += (ph.type === 'bear' ? 0.0011 : (ph.type === 'bull' ? -0.0006 : 0));  /* 股债跷跷板 */
      /* 经理状态会变：45~80 天重抽一次 alpha，避免某只基金永久躺赢 */
      x.alphaT = (x.alphaT || 0) - 1;
      if(x.alphaT <= 0){
        const fk = FUND_KINDS.find(k => k.ftype === x.ftype) || FUND_KINDS[2];
        x.alpha = rnd(fk.alpha[0], fk.alpha[1]);
        x.alphaT = int(45, 80);
      }
    }
    if(S.news && S.news.sec === x.sec) chg += S.news.mag * (x.kind==='fund' ? 0.6 : 1);
    if(x.base0 == null) x.base0 = x.price;
    x.base0 = x.base0 * (1 + d * 0.15);   /* 基准只跟一小截，避免与当日涨幅重复计入把趋势放大 */
    if(x.kind === 'fund'){
      /* 基金净值日更：一天就这一个价，收盘算完直接生效 */
      x.price = Math.max(0.3, x.price * (1 + chg) + (x.base0 - x.price) * 0.010);
      x.hist = x.hist || [];
      x.hist.push(x.price);
      if(x.hist.length > 40) x.hist.shift();
    } else {
      /* 股票：新闻类冲击折成「开盘缺口」，开盘一次性到账；
         剩下的涨跌交给盘中 12 个盘口一跳一跳走，日内也要有趋势。 */
      const shock = (S.news && S.news.sec === x.sec) ? S.news.mag : 0;
      x.dayGap = Math.max(-0.09, Math.min(0.09, shock * rnd(0.6, 1.05)));
    }
  });
  /* 房产市价 */
  S.estMkt = S.estMkt || {};
  /* 房价：日均小幅波动（±0.4%），并向基准价缓慢回归——不再一天涨跌 3% 变成印钞机 */
  ESTATE_TYPES.forEach(function(e){
    const cur = S.estMkt[e.k] || 1;
    const drift = rnd(-0.004, 0.005) + (1 - cur) * 0.012;
    S.estMkt[e.k] = Math.min(1.55, Math.max(0.68, cur * (1 + drift)));
  });
}
/* ---- 房产（ 七类） ---- */
const ESTATE_TYPES = [
  { k:'flat',  n:'单间公寓', cost:80000,    rent:[60,90],    vacP:0.08, d:'低价入门 · 租金低 · 空置率极低' },
  { k:'two',   n:'两居室',   cost:200000,   rent:[150,220],  vacP:0.1, d:'中等价位 · 租金稳定' },
  { k:'shop',  n:'临街老店', cost:500000,   rent:[420,650],  vacP:0.18, d:'地段溢价 · 事件触发多' },
  { k:'mall',  n:'商铺',     cost:800000,   rent:[700,1100], vacP:0.22, d:'高租金 · 空置风险较高' },
  { k:'off',   n:'写字楼',   cost:1500000,  rent:[1300,2000],vacP:0.15, d:'高价高租 · 维修成本高' },
  { k:'fact',  n:'厂房',     cost:300000,   rent:[200,350],  vacP:0.34, d:'超低价 · 长期空置风险' },
  { k:'villa', n:'度假别墅', cost:3000000,  rent:[2600,4200],vacP:0.12, d:'顶级房产 · 租金极高 · 维修昂贵' }
];
function estateHold(){ return S.estate || (S.estate = []); }
function buyEstate(k){
  const e = ESTATE_TYPES.find(x => x.k === k);
  const mkt = Math.round(e.cost * (S.estMkt[e.k] || 1));
  const tax = Math.round(mkt * 0.03);   /* 契税 + 中介：现实里买进就先剥一层，短线倒手必亏 */
  const total = mkt + tax;
  if(S.money < total){ say('资金不足，' + e.n + ' 市价 ' + money(mkt) + '，税费 ' + money(tax)); return; }
  S.money -= total;
  estateHold().push({ k, cost:total, day:S.day, vac:false });
  say('购入' + e.n + '，成交 ' + money(mkt) + ' + 税费 ' + money(tax) + ' · 卖出另收 5% 手续费');
  sfx('receive'); closeMask(); renderAll();
}
function sellEstate(i){
  const h = estateHold()[i]; if(!h) return;
  const e = ESTATE_TYPES.find(x => x.k === h.k);
  const mkt = Math.round(e.cost * (S.estMkt[h.k] || 1));
  const get = Math.round(mkt * 0.95);   /* 变现偏慢：5% 手续费 */
  const pf = get - h.cost;
  S.money += get;
  estateHold().splice(i, 1);
  say('出售' + e.n + '，到手 ' + money(get) + '（' + (pf>=0?'盈利 +':'亏损 -') + money(Math.abs(pf)) + '，含 5% 变现手续费）');
  closeMask(); renderAll();
}
/* 每日租金结算（settleInvests 由打烊调用） */
function settleInvests(){
  let html = '';
  let totalRent = 0;
  estateHold().forEach(function(h, i){
    const e = ESTATE_TYPES.find(x => x.k === h.k);
    if(Math.random() < e.vacP && !h.vac){
      h.vac = true;
      say('' + e.n + ' 租客退租，本月空置，明日重新招租');
    } else if(h.vac && Math.random() < 0.6){
      h.vac = false; say('' + e.n + ' 重新租出去了。');
    }
    if(Math.random() < 0.02){   /* 维修按现实频率：约每 50 天一次，费用约为房价 0.4–1.2% */
      const rep = Math.round(e.cost * rnd(0.004, 0.012) / 10) * 10;
      S.money -= rep; S.dayOther = (S.dayOther||0) - rep;
      say('' + e.n + ' 维修，花费 ' + money(rep));
      html += '<div class="item"><span>' + e.n + ' 维修</span><span class="sub">-' + money(rep) + '</span></div>';
      return;
    }
    if(!h.vac){
      const r = Math.round(int(e.rent[0], e.rent[1]) * (S.estMkt[h.k] || 1));   /* 租金随房价走 */
      totalRent += r;
    }
  });
  if(totalRent > 0){
    S.money += totalRent;
    S.dayOther = (S.dayOther||0) + totalRent;
    say('房产租金入账 +' + money(totalRent));
    html = '<div class="item"><span>房产租金</span><span class="sub">+' + money(totalRent) + '</span></div>' + html;
  }
  return html ? '<div class="card"><h3>房产收益</h3>' + html + '</div>' : '';
}
/* ---- 交易（V4.14）：股票实时价、随时买卖可做 T；基金净值日更、每日 1 次申赎 ---- */
const INV_FUND_OPS = 1;
function fundOpLeft(){
  const used = (S.invOpDay === S.day) ? (S.invOpUsed || 0) : 0;
  return Math.max(0, INV_FUND_OPS - used);
}
function useFundOp(){
  if(S.invOpDay !== S.day){ S.invOpDay = S.day; S.invOpUsed = 0; }
  S.invOpUsed = (S.invOpUsed || 0) + 1;
}
function invOpLeft(){ return fundOpLeft(); }   /* 兼容旧引用 */
function holdSharesOf(code){ const h = (S.hold||{})[code]; return h && h.shares ? h.shares : 0; }
function holdValueOf(code){ const x = ALL_SEC.find(s => s.code === code); return x ? holdSharesOf(code) * x.price : 0; }
function fmtSh(v){ return v >= 100 ? String(Math.round(v)) : v.toFixed(2); }

/* ---- 交易成本（V4.42 分市场计价）----
   现实里下单是要付钱的，游戏里也一样，只是得让人看得见。按市场分别计价：
   A 股：佣金万 2.5（每笔最低 5 元，买卖都收）+ 过户费万 0.1（双向）+ 卖出印花税千 0.5
   港股：佣金同上（最低 5 元）+ 印花税千 0.1（双向）+ 联交所交易费万 0.565 + 交易征费万 0.27 + 结算费万 0.2（2~100 元）
   美股：零佣金 + 卖出 SEC 费万 0.278 + 每股 0.000166 美元的 TAF（单笔上限 8.3 美元，按 ¥60 折）
   场外基金：申购费 0.08%~0.15%（债性最低），赎回费按持有期阶梯，持不满 7 天收 1.5% 惩罚性赎回费
   除此之外还有冲击滑点，它只压成交价、不算进手续费。 */
const FEE_PLAN = {
  a:  { comm:0.00025, min:5, trans:0.00001, stamp:0.000500,  fee:0 },
  hk: { comm:0.00025, min:5, trans:0.00020, stamp:0.001000,  fee:0.000835 },
  us: { comm:0,       min:0, trans:0,       stamp:0.0000278, fee:0 }
};
/* 基金费率：d 是持有天数上限，r 是对应赎回费率（超出最后一档收 0） */
const FUND_PLAN = {
  idx:{ buy:0.0012, d:[7,365,730], r:[0.015,0.005,0.0025,0] },
  bal:{ buy:0.0008, d:[7,30],      r:[0.015,0.001,0] },
  gro:{ buy:0.0015, d:[7,365,730], r:[0.015,0.005,0.0025,0] }
};
function pctStr(v){ return (v * 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '') + '%'; }
/* 费用明细要看到分：money() 四舍五入到整元，几毛钱的过户费会显示成 ¥0 */
function money2(n){
  if(!isFinite(n)) n = 0;
  n = Math.round(n * 100) / 100;
  if(Math.abs(n) < 0.01) n = 0;
  return '¥' + n.toLocaleString('zh-CN', { minimumFractionDigits:0, maximumFractionDigits:2 });
}
function feeBrief(q){
  return (q.parts || []).map(function(p){ return p.n + ' ' + money2(p.v); }).join('、');
}
/* 基金持有天数：按份额加权，长期底仓不会因为一次小额补仓被整仓按短期罚 */
function fundDaysOf(code){
  const h = (S.hold || {})[code];
  return h && typeof h.fd === 'number' ? h.fd : 365;
}
function fundSellRate(ftype, d){
  const p = FUND_PLAN[ftype] || FUND_PLAN.gro;
  for(let i = 0; i < p.d.length; i++) if(d < p.d[i]) return p.r[i];
  return p.r[p.r.length - 1];
}
/* 统一算费：返回 {fee, parts}，parts 直接摊给玩家看，不藏 */
function feeOf(x, act, gross, sh){
  const buy = act === 'buy', parts = [];
  let fee = 0;
  if(x.kind === 'fund'){
    const p = FUND_PLAN[x.ftype] || FUND_PLAN.gro;
    if(buy){
      fee = Math.max(1, gross * p.buy);
      parts.push({ n:'申购费 ' + pctStr(p.buy), v:fee });
    } else {
      const d = fundDaysOf(x.code), r = fundSellRate(x.ftype, d);
      fee = r > 0 ? Math.max(1, gross * r) : 0;
      if(fee > 0) parts.push({ n:'赎回费 ' + pctStr(r) + '（持有 ' + Math.floor(d) + ' 天）', v:fee });
    }
    return { fee:fee, parts:parts };
  }
  const mkt = x.sec === 'hk' ? 'hk' : (x.sec === 'us' ? 'us' : 'a'), pl = FEE_PLAN[mkt];
  const disc = eq('diver') ? 0.8 : 1;      /* 吃息一族：港美股交易费 8 折 */
  if(mkt === 'us'){
    if(!buy){
      const secFee = gross * pl.stamp, taf = Math.min(60, sh * 0.000166);
      fee = secFee + taf;
      if(secFee >= 0.01) parts.push({ n:'SEC 费 0.00278%', v:secFee });
      if(taf >= 0.01) parts.push({ n:'TAF 每股 0.000166 美元', v:taf });
    }
    return { fee:fee, parts:parts };
  }
  const comm = Math.max(pl.min, gross * pl.comm) * disc;
  parts.push({ n:'佣金' + (gross * pl.comm < pl.min ? '（最低 ' + pl.min + ' 元）' : ' 万 2.5'), v:comm });
  if(pl.trans > 0){
    const tf = Math.max(mkt === 'hk' ? 2 : 0.01, Math.min(mkt === 'hk' ? 100 : 1e9, gross * pl.trans));
    fee += tf; parts.push({ n:mkt === 'hk' ? '结算费 万 0.2' : '过户费 万 0.1', v:tf });
  }
  if(mkt === 'hk'){
    const sf = gross * pl.stamp, xf = gross * pl.fee;
    fee += sf + xf;
    parts.push({ n:'印花税 0.1%（双向）', v:sf });
    parts.push({ n:'交易费 + 征费 万 0.835', v:xf });
  } else if(!buy){
    const sf = gross * pl.stamp;
    fee += sf; parts.push({ n:'印花税 0.05%（仅卖出）', v:sf });
  }
  fee += comm;
  return { fee:fee, parts:parts };
}
/* 基金赎回费还要多久降档：给一句人话提示 */
function fundFeeHint(x){
  if(x.kind !== 'fund') return '';
  const d = fundDaysOf(x.code), r = fundSellRate(x.ftype, d), p = FUND_PLAN[x.ftype] || FUND_PLAN.gro;
  if(r <= 0) return '已过最短持有期，赎回不再收费。';
  for(let i = 0; i < p.d.length; i++){
    if(d < p.d[i]) return '持有 ' + Math.floor(d) + ' 天，赎回费 ' + pctStr(r) + '；满 ' + p.d[i] + ' 天降到 ' + pctStr(p.r[i + 1]) + '。';
  }
  return '';
}
/* 下单页那句解释：不同市场收的费不一样，别让玩家以为「怎么莫名其妙少了钱」 */
function feeLineOf(x, act){
  const buy = act === 'buy';
  if(x.kind === 'fund'){
    const p = FUND_PLAN[x.ftype] || FUND_PLAN.gro;
    return buy ? '按今日净值成交，申购费 ' + pctStr(p.buy) + '，净值每日日终才更新。'
               : '按今日净值赎回。' + (fundFeeHint(x) || '赎回费已免。');
  }
  if(x.sec === 'hk')
    return (buy ? '按实时价买入' : '按实时价卖出') + '：佣金万 2.5（最低 5 元）+ 印花税 0.1% + 交易费/征费/结算费，' +
           '港股一来一回约 0.46%。' + (buy ? ' T+1，今天买的明天才卖得掉。' : '');
  if(x.sec === 'us')
    return (buy ? '零佣金买入' : '零佣金卖出，只收 SEC 费与 TAF，合计约 0.003%') + '，另有冲击滑点。' + (buy ? ' T+1。' : '');
  return (buy ? '按实时价买入：佣金万 2.5（最低 5 元）+ 过户费万 0.1。' : '按实时价卖出：佣金万 2.5（最低 5 元）+ 过户费 + 印花税 0.05%。') +
         (buy ? ' 今天买的，明天才能卖（T+1）。' : ' 成交后现金立即到账。');
}
/* 费率表：把所有收费项一次讲清楚，写明「哪几类收、收多少」 */
function feeSheet(){
  const row = function(a, b, c){
    return '<div class="fee-row"><b>' + a + '</b><span>' + b + '</span><i>' + c + '</i></div>';
  };
  flash('交易费率明细',
    '<div class="fee-table">' +
      '<div class="fee-head"><b>标的</b><span>收什么</span><i>单边成本</i></div>' +
      row('A 股', '佣金万 2.5（最低 5 元）+ 过户费万 0.1；卖出另收印花税 0.05%', '买 0.03%<br>卖 0.08%') +
      row('港股', '佣金万 2.5（最低 5 元）+ 印花税 0.1%（双向）+ 交易费万 0.565 + 征费万 0.27 + 结算费万 0.2', '约 0.23%') +
      row('美股', '零佣金；卖出收 SEC 费 0.00278% + TAF 每股 0.000166 美元', '≈0.003%') +
      row('股票基金', '申购 0.15%；赎回 <7 天 1.5%，7 天~1 年 0.5%，1~2 年 0.25%，2 年以上免', '申 0.15%<br>赎 0~1.5%') +
      row('指数增强', '申购 0.12%；赎回阶梯同上', '申 0.12%') +
      row('稳健配置', '申购 0.08%；赎回 <7 天 1.5%，7~30 天 0.1%，30 天以上免', '申 0.08%') +
      '<div class="sub" style="margin-top:10px;line-height:1.9;text-align:left">' +
        '· 除了明面上的费，还有<b>冲击滑点</b>：盘子越小、单子越大，成交价越差（上限 0.6%），它压在成交价里，不单列。<br>' +
        '· <b>基金赎回费按份额加权持有天数算</b>：长期底仓不会因为一次小额补仓被整仓按短期罚。<br>' +
        '· 吃息一族称号：港美股交易费 8 折。<br>' +
        '· 高频来回做 T 光成本就吃掉大半利润，这是有意为之——现实里也这样。' +
      '</div>' +
    '</div>' +
    '<button class="btn" onclick="closeMask()">知道了</button>');
}
function holdSellable(code){
  const h = (S.hold || {})[code];
  if(!h || !h.shares) return 0;
  return Math.max(0, h.shares - (h.t1 || 0));
}
/* 冲击成本：盘子越小、单子越大，成交价越差；基金按净值成交，没有滑点 */
function slipOf(x, amt){
  if(x.kind === 'fund') return 0;
  const mv = x.mv > 0 ? x.mv : 6e8;
  return Math.min(0.006, 0.0004 + amt / mv * 0.45);
}
function tradeQuote(x, act, amt){
  const buy = act === 'buy', isFund = x.kind === 'fund';
  const slip = slipOf(x, amt);
  const px = isFund ? x.price : (buy ? x.price * (1 + slip) : x.price * (1 - slip));
  if(buy){
    const sh0 = amt / px;
    const f = feeOf(x, act, amt, sh0);
    return { px:px, slip:slip, fee:f.fee, parts:f.parts, sh:Math.max(0, (amt - f.fee) / px), pay:amt, get:0 };
  }
  const avail = isFund ? holdSharesOf(x.code) : holdSellable(x.code);
  let sh = amt / px;
  if(sh > avail) sh = avail;
  const gross = sh * px;
  const f = feeOf(x, act, gross, sh);
  return { px:px, slip:slip, fee:f.fee, parts:f.parts, sh:sh, pay:0, get:Math.max(0, gross - f.fee) };
}
function tradeMaxAmt(x, act){
  if(act === 'buy') return Math.floor(S.money);
  if(x.kind === 'fund') return Math.floor(holdValueOf(x.code));
  return Math.floor(holdSellable(x.code) * x.price);
}
/* 交易弹窗：金额自己填，下方实时算「能买多少股 / 手续费 / 成交后现金」 */
function tradeSec(code, act, pct){
  const x = ALL_SEC.find(s => s.code === code); if(!x) return;
  if(x.delist){ say(x.name + ' 已经退市摘牌，不能再交易'); return; }
  if(x.halt){ say(x.name + ' 停牌中，等复牌才能买卖'); return; }
  if(secLocked(x)){ say(x.sec === 'hk' ? '港通没开：净资产到 100 万才能买港股红利' : '美通没开：净资产到 500 万才能买美股科技'); return; }
  const isFund = x.kind === 'fund';
  if(isFund && fundOpLeft() <= 0){ say('基金每日只能申赎 1 次，净值日终更新，明天再来'); return; }
  if(!isFund && isClosed()){ say('今日已收盘，明天开盘再来'); return; }
  const isBuy = act === 'buy';
  const maxAmt = tradeMaxAmt(x, act);
  if(maxAmt < 100){
    if(isBuy) say('钱不够，至少 ¥100');
    else if(!isFund && holdSharesOf(code) > 0) say('这些股今天是买的，T+1 要等明天才能卖');
    else say(isFund ? '没有可赎回的份额' : '没有可卖出的持仓');
    return;
  }
  let amt = Math.round(maxAmt * (pct || 0.25));
  if(amt < 100) amt = Math.min(maxAmt, 100);
  const warn = isBuy && amt > S.money * 0.3;
  const sec = SECTORS.find(s => s.k === x.sec) || { n:'' };
  flash((isBuy ? '买入' : '卖出') + ' · ' + x.name,
    '<div class="price">' + x.price.toFixed(2) + '<small>现价 · ' + sec.n + '</small></div>' +
    '<div class="tr-wrap">' +
      '<div class="tr-kv"><span>' + (isBuy ? '可用现金' : (isFund ? '持仓市值' : '可卖市值')) + '</span><b>' + money(maxAmt) + '</b></div>' +
      '<div class="tr-inline"><span>¥</span><input id="tr-amt" type="number" inputmode="decimal" step="100" value="' + amt +
        '" oninput="tradePreview(\'' + code + '\',\'' + act + '\')"></div>' +
      '<div class="tr-quick">' +
        [['¼', 0.25], ['半', 0.5], ['全', 1]].map(function(q){
          return '<button onclick="tradeSetAmt(\'' + code + '\',\'' + act + '\',' + q[1] + ')">' + q[0] + '</button>';
        }).join('') +
      '</div>' +
      '<div class="tr-prev" id="tr-prev"></div>' +
    '</div>' +
    (warn ? '<p class="center"><span class="risk">投入超过现金 30%</span></p>' : '') +
    '<p class="sub center">' + feeLineOf(x, act) +
      (isBuy && x.div > 0 ? ' 持有到分红日（每 365 天生日当天）按 ' + (x.div * 100).toFixed(1) + '% 发息。' : '') +
      '</p>' +
    '<p class="center"><span style="color:#c8a24a;border-bottom:1px dashed rgba(200,162,74,.45);cursor:pointer" onclick="feeSheet()">各类标的收费明细 ›</span></p>' +
    '<button class="btn" onclick="tradeGoAmt(\'' + code + '\',\'' + act + '\')">确认' + (isBuy ? '买入' : '卖出') + '</button>' +
    '<button class="btn ghost" onclick="closeMask()">再想想</button>');
  tradePreview(code, act);
}
function tradeSetAmt(code, act, k){
  const x = ALL_SEC.find(s => s.code === code); if(!x) return;
  const max = tradeMaxAmt(x, act);
  const inp = document.getElementById('tr-amt');
  if(inp){ inp.value = Math.max(1, Math.round(max * k)); tradePreview(code, act); }
}
function tradePreview(code, act){
  const x = ALL_SEC.find(s => s.code === code); if(!x) return;
  const inp = document.getElementById('tr-amt'), el = document.getElementById('tr-prev');
  if(!inp || !el) return;
  const isBuy = act === 'buy';
  const max = tradeMaxAmt(x, act);
  let amt = Math.round(Number(inp.value) || 0);
  if(!(amt > 0)) amt = 0;
  if(amt > max) amt = max;
  const q = tradeQuote(x, act, amt);
  const after = isBuy ? S.money - q.pay : S.money + q.get;
  const slipTxt = q.slip > 0 ? '　滑点 ' + (q.slip * 100).toFixed(2) + '%' : '';
  const feeRows = q.parts && q.parts.length
    ? q.parts.map(function(p){
        return '<div class="tf-row"><span>' + p.n + '</span><b>' + money2(p.v) + '</b></div>';
      }).join('') +
      (q.parts.length > 1 ? '<div class="tf-row tf-sum"><span>费用合计</span><b>' + money2(q.fee) + '</b></div>' : '')
    : '<div class="tf-row"><span>手续费</span><b>无</b></div>';
  el.innerHTML =
    '成交价 <b>' + q.px.toFixed(2) + '</b>' + slipTxt + '　' + (isBuy ? '可买' : '卖出') +
      ' <b>' + fmtSh(q.sh) + '</b> 股' +
      (amt >= max ? '　<span style="color:#c8a24a">已到上限</span>' : '') +
    '<div class="tf">' + feeRows + '</div>' +
    (isBuy ? '成交后现金 <b>' + money(Math.max(0, after)) + '</b>'
           : '到账 <b>' + money(q.get) + '</b>　成交后现金 <b>' + money(after) + '</b>');
}
function tradeGoAmt(code, act){
  const inp = document.getElementById('tr-amt');
  const amt = Math.round(Number(inp && inp.value) || 0);
  if(!(amt > 0)){ say('金额不能为零'); return; }
  tradeGo(code, act, 0, amt);
}
/* absAmt：弹窗里填的绝对金额；不传则按 pct 比例算（旧调用点仍可用） */
function tradeGo(code, act, pct, absAmt){
  const x = ALL_SEC.find(s => s.code === code); if(!x) return;
  if(x.delist || x.halt){ say(x.name + ' 现在不能交易'); closeMask(); return; }
  if(secLocked(x)){ say(x.sec === 'hk' ? '港通没开：净资产到 100 万才能买港股红利' : '美通没开：净资产到 500 万才能买美股科技'); closeMask(); return; }
  const isFund = x.kind === 'fund';
  if(isFund && fundOpLeft() <= 0){ say('基金每日只能申赎 1 次，净值日终更新，明天再来'); return; }
  if(!isFund && isClosed()){ say('今日已收盘，明天开盘再来'); closeMask(); return; }
  S.hold = S.hold || {};
  if(act === 'buy'){
    const cash = S.money;
    const amt = Math.min(Math.round(absAmt > 0 ? absAmt : cash * pct), Math.floor(cash));
    if(amt < 100 || cash < amt){ say('钱不够，至少 ¥100'); closeMask(); return; }
    const q = tradeQuote(x, act, amt);
    if(!(q.sh > 0)){ say('金额太小，扣完手续费买不到一股'); closeMask(); return; }
    const h = S.hold[code] = S.hold[code] || { shares:0, cost:0, t1:0 };
    const oldSh = h.shares;
    /* 基金持有天数按份额加权：新钱从 0 天起算，老底仓不会被一次补仓拖成短期 */
    if(isFund) h.fd = oldSh > 0 ? (h.fd || 0) * oldSh / (oldSh + q.sh) : 0;
    /* 成本含手续费：这钱是真花出去的，浮盈浮亏要按含费成本算 */
    h.cost = (h.cost * oldSh + amt) / (oldSh + q.sh);
    /* db = 当日收益基准：新买的份额从买入价起算，买入动作本身不制造「今日涨跌」 */
    h.db = (oldSh > 0 && h.db != null) ? (h.db * oldSh + x.price * q.sh) / (oldSh + q.sh) : x.price;
    h.shares += q.sh;
    h.t1 = (h.t1 || 0) + q.sh;                 /* 今天买的，锁到明天 */
    S.money -= amt;
    say('买入 ' + x.name + ' ' + fmtSh(q.sh) + (isFund ? ' 份' : ' 股') + '，' + money(amt) +
      (q.fee > 0 ? '（' + feeBrief(q) + '，合计 ' + money2(q.fee) + '）' : '（零费用）') +
      '，现金 ' + money(cash) + ' → ' + money(S.money));
  } else {
    const h = S.hold[code];
    if(!h || !h.shares){ closeMask(); return; }
    const avail = isFund ? h.shares : holdSellable(code);
    if(!(avail > 0)){ say('这些股今天是买的，T+1 要等明天才能卖'); closeMask(); return; }
    const want = Math.round(absAmt > 0 ? absAmt : h.shares * x.price * pct);
    const q = tradeQuote(x, act, Math.min(want, Math.floor(avail * x.price)));
    if(!(q.sh > 0)){ closeMask(); return; }
    const pf = q.get - h.cost * q.sh;
    const cash = S.money;
    h.shares -= q.sh;
    if(h.shares < 0.0001){ delete S.hold[code]; }
    S.money += q.get;
    say('卖出 ' + x.name + ' ' + fmtSh(q.sh) + (isFund ? ' 份' : ' 股') + '，到账 ' + money(q.get) +
      (q.fee > 0 ? '（' + feeBrief(q) + '，合计 ' + money2(q.fee) + '）' : '（零费用）') +
      '，' + (pf >= 0 ? '盈利 +' : '亏损 -') + money(Math.abs(pf)) + '，现金 ' + money(cash) + ' → ' + money(S.money));
  }
  if(isFund) useFundOp();
  closeMask(); renderAll();
}
/* ---- K线（参考图1：简易蜡烛图，30 日） ---- */
function drawKline(cv, hist, up, down){
  if(!cv) return;
  const ctx = cv.getContext('2d');
  const W = cv.width = cv.clientWidth * 2, H = cv.height = 320;
  ctx.scale(1,1);
  ctx.clearRect(0,0,W,H);
  const data = hist && hist.length > 1 ? hist.slice(-30) : [1, 1.02];
  let max = Math.max.apply(null, data), min = Math.min.apply(null, data);
  if(max - min < 1e-6){ const mid = max || 1; max = mid * 1.05; min = mid * 0.95; }  /* 全平数据兜底：撑开±5%视觉区间 */
  const rg = (max - min) || 1;
  const pad = 24;
  const cw = Math.min((W - pad*2) / data.length, 26);   /* 蜡烛宽度封顶：数据点少时不再画出巨块 */
  const x0 = W - pad - cw * data.length;                 /* 最新数据靠右，历史留白居左 */
  const dec = rg < 0.5 ? 2 : 1;                          /* 小波动区间刻度用两位小数，避免重复 */
  ctx.strokeStyle = 'rgba(255,255,255,.08)';
  ctx.font = '18px sans-serif';
  for(let i=0;i<=4;i++){
    const y = pad + (H-pad*2) * i/4;
    ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W-pad, y); ctx.stroke();
    ctx.fillStyle = '#6a6458';
    ctx.fillText((max - rg*i/4).toFixed(dec), 2, y+6);
  }
  data.forEach(function(p, i){
    const prev = i ? data[i-1] : p;
    const x = x0 + cw*i + cw/2;
    const y = pad + (H-pad*2) * (1-(p-min)/rg);
    const yp = pad + (H-pad*2) * (1-(prev-min)/rg);
    const c = p >= prev ? '#c8543f' : '#5d8a6b';   /* 中国习惯：涨红跌绿 */
    ctx.strokeStyle = c; ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(x, Math.min(y,yp)); ctx.lineTo(x, Math.max(y,yp)); ctx.stroke();
    const bw = Math.min(Math.max(4, cw*0.55), 14);
    ctx.fillRect(x-bw/2, Math.min(y,yp), bw, Math.max(3, Math.abs(y-yp)));
  });
}
/* ---- 投资页渲染（独立子模块界面，参考图1） ---- */
let INV_TAB = 'stock', INV_SEL = null;
/* ---- 今日看板：涨跌家数、板块当日涨跌、涨跌幅榜 —— 一眼看清今天盘面 */
function secDayChg(k){
  const arr = ALL_SEC.filter(function(x){ return x.sec === k && x.kind === 'stock' && !x.delist; });
  if(!arr.length) return 0;
  let sum = 0;
  arr.forEach(function(x){ const p0 = secPrevOf(x); sum += p0 > 0 ? (x.price/p0 - 1) : 0; });
  return sum / arr.length * 100;
}
function boardData(){
  const stocks = ALL_SEC.filter(function(x){ return x.kind === 'stock' && !x.delist; });
  let up = 0, dn = 0, flat = 0, sum = 0;
  const rows = stocks.map(function(x){
    const p0 = secPrevOf(x), c = p0 > 0 ? (x.price/p0 - 1) * 100 : 0;
    sum += c;
    if(c > 0.05) up++; else if(c < -0.05) dn++; else flat++;
    return { n:x.name, code:x.code, c:c };
  });
  rows.sort(function(a,b){ return b.c - a.c; });
  const secs = SECTORS.map(function(k){ return { n:k.n, c:secDayChg(k.k) }; }).sort(function(a,b){ return b.c - a.c; });
  return { idx: stocks.length ? sum/stocks.length : 0, up:up, dn:dn, flat:flat,
           top:rows.slice(0,2), bot:rows.slice(-2).reverse(), secTop:secs[0], secBot:secs[secs.length-1] };
}
function boardHTML(d){
  const col = function(v){ return v >= 0 ? '#e05a4a' : '#4a9a68'; };
  const sg = function(v, fix){ return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(fix == null ? 2 : fix) + '%'; };
  const row = function(label, arr){
    return '<div class="bd-row">' + arr.map(function(x){
      return '<span class="bd-it" onclick="INV_PICK=\'' + x.code + '\'; tradeSec(\'' + x.code + '\',\'buy\',0.25)">' +
        x.n + ' <b style="color:' + col(x.c) + '">' + sg(x.c) + '</b></span>';
    }).join('') + '</div>';
  };
  return '<div class="card"><div class="row" style="justify-content:space-between;align-items:baseline;margin-bottom:8px">' +
      '<h3 style="margin:0">今日看板</h3>' +
      '<span class="tag" style="color:' + col(d.idx) + ';border-color:' + col(d.idx) + '">大盘 ' + sg(d.idx) + '</span></div>' +
    '<div class="bd-num"><span><b style="color:#e05a4a">' + d.up + '</b>上涨</span>' +
      '<span><b style="color:#4a9a68">' + d.dn + '</b>下跌</span>' +
      '<span><b>' + d.flat + '</b>平盘</span></div>' +
    '<div class="bd-sec">领涨 <b>' + d.secTop.n + '</b> <span style="color:' + col(d.secTop.c) + '">' + sg(d.secTop.c, 1) + '</span>' +
      '　领跌 <b>' + d.secBot.n + '</b> <span style="color:' + col(d.secBot.c) + '">' + sg(d.secBot.c, 1) + '</span></div>' +
    row('涨', d.top) + row('跌', d.bot) + '</div>';
}
function updateBoard(){
  const el = document.getElementById('board-slot');
  if(!el) return;
  el.innerHTML = boardHTML(boardData());
}

function renderInvest(){
  const el = $('#scene-invest'); if(!el) return;
  const ph = S.mktPhase || { type:'side' };
  const phN = ph.type === 'bull' ? '牛市' : (ph.type === 'bear' ? '熊市' : '震荡市');
  const phC = ph.type === 'bull' ? '#c8543f' : (ph.type === 'bear' ? '#5d8a6b' : '#c8b88a');
  const totHold = invHoldValue();
  const dayChg = holdDayChg();   /* 按「昨收价 × 持仓」加权，只反映价格变动；买卖本身不算涨跌 */
  const sp = sessPhase();
  const hotList = SECTORS.map(function(s){ return { n:s.n, m:secMom(s, 5) }; }).sort(function(a,b){ return b.m - a.m; });
  /* 当日开高低兜底：新开局或旧存档没有这两项时按开盘价补齐，避免列表显示「高 — 低 —」 */
  ALL_SEC.forEach(function(x){
    if(x.kind !== 'stock') return;
    if(!(x.dayHi > 0)) x.dayHi = x.dayOpen || x.price;
    if(!(x.dayLo > 0)) x.dayLo = x.dayHi;
  });
  let html =
    '<div class="disclaim">免责提示：本模块所有标的、行情、新闻均为程序算法虚构生成，仅游戏娱乐模拟，不对应现实证券市场，不构成任何现实投资建议。</div>' +
    '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center">' +
      '<div><span class="sub">持仓总市值</span><div class="money" style="font-size:22px" id="hold-val">' + money(totHold) + '</div></div>' +
      '<div style="text-align:right"><span class="sub">今日 <span id="day-chg" style="color:' + (dayChg>=0?'#c8543f':'#5d8a6b') + '">' + (dayChg>=0?'+':'') + dayChg.toFixed(2) + '%</span></span>' +
      '<div><span class="tag" style="color:' + phC + ';border-color:' + phC + '">' + phN + '</span></div></div>' +
    '</div>' +
    '<canvas id="kline" style="width:100%;height:160px;margin-top:8px;background:#241e16;border-radius:8px"></canvas>' +
    '<div class="sub center">虚构指数走势 · 涨红跌绿 · 每 10 秒跳动</div>' +
    '<div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--line)">' +
      '<div class="sub" style="margin-bottom:6px">板块热度 · 近 5 日累计涨幅</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
        hotList.map(function(x){
          const cc = x.m >= 0 ? '#e05a4a' : '#4a9a68';
          return '<span class="tag" style="color:' + cc + ';border-color:rgba(255,255,255,.14)">' + x.n + ' ' +
            (x.m >= 0 ? '+' : '') + (x.m * 100).toFixed(1) + '%</span>';
        }).join('') +
      '</div>' +
    '</div></div>' +
    '<div id="board-slot">' + boardHTML(boardData()) + '</div>' +
    '<div class="card"><h3>消息面 <span class="tag" style="font-size:10px">盘中也会更新</span></h3>' +
      '<div id="newsfeed">' +
        ((S.newsFeed && S.newsFeed.length) ? '' : '<p class="sub">今天还没有消息。快讯随时蹦，砸到谁头上谁动。</p>') +
      '</div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="row" style="margin-bottom:8px">' +
        [['stock','股票'],['fund','基金'],['estate','房产']].map(t =>
          '<button class="skbtn' + (INV_TAB===t[0] ? ' probing' : '') + '" onclick="INV_TAB=\'' + t[0] + '\'; INV_SEL=null; renderAll()">' + t[1] + '</button>').join('') +
      '</div>' +
      '<div class="mktline">' +
        (INV_TAB === 'estate'
          ? '<span class="mdot off"></span><b>日租结算</b>'
          : (INV_TAB === 'fund'
            ? '<span class="mdot off"></span><b>日终净值</b>'
            : '<span class="mdot' + (sp.k === 'closed' ? ' off' : '') + '" id="mkt-dot"></span><b id="mkt-ph">' + sp.n + '</b>')) +
        '<span class="mday" id="mkt-day">第 ' + S.day + ' 个交易日' +
          (INV_TAB === 'stock' ? (sp.k === 'closed' ? ' · 已封盘' : ' · 剩 ' + sp.left + ' 盘') : '') + '</span></div>' +
      '<p class="sub" id="mkt-sub" style="margin:0 0 6px">' + (INV_TAB === 'estate'
        ? '随时买卖 · 收益 = 日租 + 涨跌'
        : (INV_TAB === 'fund'
          ? '每日一次申赎 · 净值日终更新 · 今日剩 ' + fundOpLeft() + ' 次'
          : (sp.k === 'closed'
            ? '今日已收盘 · 回园区打烊，进下一个交易日'
            : '实时价每 10 秒跳动 · 一天 ' + TICKS_PER_DAY + ' 个盘口，走完即收盘'))) + '</p>' +
      '<p class="sub" style="margin:-2px 0 8px"><span style="color:#c8a24a;border-bottom:1px dashed rgba(200,162,74,.45);cursor:pointer" onclick="feeSheet()">费率表：A股 / 港股 / 美股 / 基金各收什么 ›</span></p>';
  if(INV_TAB !== 'estate'){
    const kind = INV_TAB;
    const list = ALL_SEC.filter(x => x.kind === kind && (!INV_SEL || INV_SEL === x.sec || true));
    /* 退市风险单独拎出来先说：真出事之前，盘面上必须有这一行 */
    if(kind === 'stock'){
      const risk = ALL_SEC.filter(x => x.kind === 'stock' && x.st && !x.delist);
      if(risk.length){
        html += '<div style="background:rgba(200,84,63,.08);border:1px solid rgba(200,84,63,.3);border-radius:6px;padding:8px 10px;margin:6px 0 4px">' +
          '<div style="color:#e05a4a;font-size:12px;font-weight:600;margin-bottom:4px">退市风险提示</div>' +
          '<div class="sub" style="line-height:1.8">' + risk.map(function(x){
            return '*ST ' + x.name + ' · ' + x.price.toFixed(2) + ' 元' +
              (x.halt ? ' · 停牌核查中' : (x.risk ? ' · 已连续 ' + x.risk + ' 日收盘低于面值' : ''));
          }).join('<br>') + '</div>' +
          '<div class="sub" style="margin-top:5px;color:#c8a24a">戴帽之后涨跌幅只有 5%；收盘价连续 3 日低于 1 元会被停牌、终止上市，清算只按最后价格的 12% 兑付。</div></div>';
      }
    }
    html += SECTORS.map(function(sec){
      const items = ALL_SEC.filter(x => x.kind === kind && x.sec === sec.k);
      if(!items.length) return '';
      const mm = secMom(sec, 5), mo = secMood(mm);
      const secLock = (sec.k === 'hk' && !unlockHK()) || (sec.k === 'us' && !unlockUS());
      return '<div class="item" style="border-bottom:1px solid var(--line);padding:7px 0"><b style="color:var(--gold2)">' + sec.n + '</b> ' +
        '<span class="tag" style="color:' + mo.c + ';border-color:' + mo.c + ';font-size:11px">' + mo.n + '</span> ' +
        (secLock ? '<span class="tag" style="color:#c8a24a;border-color:#c8a24a;font-size:11px">未解锁 · 净资产 ' +
          (sec.k === 'hk' ? '100 万开港通' : '500 万开美通') + '</span>' : '') + ' ' +
        '<span class="sub">' + sec.st + ' · 近5日 <span style="color:' + (mm>=0?'#e05a4a':'#4a9a68') + '">' +
          (mm>=0?'+':'') + (mm*100).toFixed(1) + '%</span></span></div>' +
        items.map(function(x){
          const hist = x.hist || [];
          /* 今日涨跌统一用「昨收价」比，日内跳动也是同一条基准，方向不会和结算打架 */
          const p0 = secPrevOf(x);
          const chg = (p0 > 0 && !x.delist) ? (x.price/p0 - 1) * 100 : 0;
          const h = (S.hold || {})[x.code];
          const cc = chg >= 0 ? '#e05a4a' : '#4a9a68';
          const fk = x.kind === 'fund' ? (FUND_KINDS.find(function(k){ return k.ftype === x.ftype; }) || null) : null;
          const d30 = (fk && hist.length > 1) ? (x.price / hist[0] - 1) * 100 : 0;
          const held = h && h.shares ? Math.round(h.shares*x.price) : 0;
          const closedNow = x.kind === 'stock' && sp.k === 'closed';
          const frozen = closedNow || x.halt || x.delist || secLocked(x);   /* 收盘/停牌/退市/海外未通：按钮一律置灰 */
          const hpl = (h && h.shares) ? (x.price/h.cost - 1) * 100 : 0;
          const nm = (x.st ? '*ST ' : '') + x.name;
          const flag = x.delist
            ? ' <span class="tag" style="font-size:10px;padding:0 4px;color:#8a8272;border-color:#6a6255">已退市</span>'
            : (x.halt
              ? ' <span class="tag" style="font-size:10px;padding:0 4px;color:#c8a24a;border-color:#c8a24a">停牌</span>'
              : (x.st ? ' <span class="tag" style="font-size:10px;padding:0 4px;color:#e05a4a;border-color:#e05a4a">退市风险</span>' : ''));
          const lockTxt = (h && h.t1 > 0 && x.kind === 'stock')
            ? ' <span class="tag" style="font-size:10px;padding:0 4px;color:#c8a24a;border-color:#7a6a45">锁 ' + fmtSh(h.t1) + ' 股</span>' : '';
          return '<div class="item"><span><b' + (x.delist ? ' style="color:#8a8272;text-decoration:line-through"' : '') + '>' + nm + '</b>' + flag +
            (fk ? ' <span class="tag" style="font-size:10.5px;padding:0 4px">' + fk.suf.slice(0,2) + '</span>' : '') +
            (held ? ' <span class="tag y" data-hold="' + x.code + '">持仓 ' + money(held) + '</span>' : '') + lockTxt +
            '<br><span class="sub"><span data-px="' + x.code + '">' + (x.delist ? '—' : (x.halt ? '停牌' : x.price.toFixed(2))) + '</span> · ' + sec.n +
              (held && !x.delist ? ' · 成本 ' + h.cost.toFixed(2) + ' <span style="color:' + (hpl>=0?'#e05a4a':'#4a9a68') + '" data-hpl="' + x.code + '">(' +
                (hpl>=0?'+':'') + hpl.toFixed(1) + '%)</span>' : '') +
              (fk ? ' · 近30日 <span style="color:' + (d30>=0?'#e05a4a':'#4a9a68') + '">' +
                (d30>=0?'+':'') + d30.toFixed(1) + '%</span>' : '') +
              (x.kind === 'stock' && !x.delist ? ' · <span data-hl="' + x.code + '">' + hlTxt(x) + '</span>' : '') +
              (x.div > 0 ? ' · 股息 ' + (x.div*100).toFixed(1) + '%' : '') +
            '</span></span>' +
            '<span style="text-align:right"><b style="color:' + (x.delist ? '#8a8272' : cc) + '" data-chg="' + x.code + '">' +
              (x.delist ? '退市' : ((chg>=0?'+':'') + chg.toFixed(2) + '%')) + '</b><br>' +
            '<span class="row" style="gap:4px;justify-content:flex-end;margin-top:3px">' +
            '<button class="skbtn" ' + (frozen ? 'disabled' : '') + ' onclick="INV_PICK=\'' + x.code + '\'; tradeSec(\'' + x.code + '\',\'buy\',0.25)">买入</button>' +
            (held ? ' <button class="skbtn" ' + (frozen ? 'disabled' : '') + ' onclick="tradeSec(\'' + x.code + '\',\'sell\',0.5)">卖出</button>' : '') +
            '</span></span></div>';
        }).join('');
    }).join('');
  } else {
    html += '<div class="item"><span><b>持有房产</b></span><span class="sub">' + estateHold().length + ' 套</span></div>' +
      ESTATE_TYPES.map(function(e){
        const mkt = Math.round(e.cost * (S.estMkt[e.k] || 1));
        const mine = estateHold().map((h,i) => ({h, i})).filter(x => x.h.k === e.k);
        const hsK = { flat:'hs1', two:'hs1', fact:'hs1', shop:'hs2', mall:'hs2', off:'hs2', villa:'hs3' }[e.k] || 'hs1';
        return '<div class="item" style="gap:10px"><img class="hs-ico" src="' + IMG[hsK] + '" alt="">' +
          '<span style="flex:1;min-width:0"><b>' + e.n + '</b> <span class="sub">' + e.d + '</span><br>' +
          '<span class="sub">市价 ' + money(mkt) + ' · 日租 ' + money(e.rent[0]) + '–' + money(e.rent[1]) + ' · 空置率 ' + Math.round(e.vacP*100) + '%</span></span>' +
          '<span class="row" style="gap:4px">' +
          (mine.length ? '<button class="skbtn" onclick="sellEstate(' + mine[0].i + ')">卖出</button>' : '') +
          '<button class="skbtn" onclick="buyConfirmEstate(\'' + e.k + '\')">买</button></span></div>';
      }).join('');
  }
  html += '</div>' +
    (S.bigMove ? '<div class="card"><h3>' + (S.bigMove.up ? '板块异动' : '板块闪崩') + '</h3><p>' +
      SECTORS.find(s=>s.k===S.bigMove.sec).n + ' 单日' + (S.bigMove.up ? '大涨' : '大跌') + ' ' +
      (S.bigMove.mag>0?'+':'') + Math.round(S.bigMove.mag*100) + '%，该板块个股同步异动。</p></div>' : '') +
    (S.news ? '<div class="card"><h3>' + (S.news.up ? '利好' : '利空') + '</h3><p>' + S.news.txt +
      '（' + SECTORS.find(s=>s.k===S.news.sec).n + ' ' + (S.news.mag>0?'+':'') + Math.round(S.news.mag*100) + '% 级别波动）</p></div>' : '') +
    '<div class="card notice"><h3>资产路线参考</h3>' +
      '<p class="sub">稳健 · 房产｜博弈 · 股票基金｜均衡 · 各半</p></div>';
  el.innerHTML = html;
  paintNews();
  drawKline(document.getElementById('kline'), secIndexHist(), 1, 1);
}
function secIndexHist(){
  const n = 30, out = [];
  for(let i = 0; i < n; i++) out.push(100);
  /* 用所有股票历史合成一个指数感 */
  const len = Math.max.apply(null, ALL_SEC.map(x => (x.hist||[]).length).concat([2]));
  for(let i = 0; i < Math.min(len, n); i++){
    let s = 0, c = 0;
    ALL_SEC.forEach(x => { const h = x.hist||[]; if(h.length >= i+1){ s += h[h.length-i-1]; c++; } });
    out[n - Math.min(len,n) + i] = c ? s/c : 100;
  }
  return out;
}
function invHoldValue(){
  let v = 0;
  const hold = S.hold || {};
  Object.keys(hold).forEach(function(code){
    const x = ALL_SEC.find(s => s.code === code);
    if(x && !x.delist && hold[code].shares) v += hold[code].shares * x.price;
  });
  estateHold().forEach(function(h){
    const e = ESTATE_TYPES.find(x => x.k === h.k);
    v += e.cost * (S.estMkt[e.k] || 1);
  });
  return Math.round(v);
}
/* ---- 实时行情（V4.14）：股票盘中每 5 秒跳一次，基金只在日终更新净值 ---- */
function secPrevOf(x){
  const p = (S.secPrev && S.secPrev[x.code]);
  if(typeof p === 'number' && p > 0) return p;
  const h = x.hist || [];
  return h.length > 1 ? h[h.length-2] : x.price;
}
/* 今日涨跌：按「昨收价 × 持仓」加权，只反映价格变动——买入/卖出不会制造假涨幅 */
function holdDayChg(){
  let pv = 0, cv = 0;
  const hold = S.hold || {};
  Object.keys(hold).forEach(function(code){
    const x = ALL_SEC.find(s => s.code === code), h = hold[code];
    if(!x || x.delist || !h || !h.shares) return;
    const p0 = (typeof h.db === 'number' && h.db > 0) ? h.db : secPrevOf(x);
    pv += h.shares * p0; cv += h.shares * x.price;
  });
  return pv > 0 ? (cv/pv - 1) * 100 : 0;
}
let _tickTimer = null, _tickSaveAt = 0, _flashAt = 0;
/* ---- 消息面：最近 10 条快讯，盘中也会蹦 ---- */
function newsFeedPush(e){
  S.newsFeed = (S.newsFeed || []).slice(0, 9);
  e.d = S.day;
  S.newsFeed.unshift(e);
  paintNews();
}
function paintNews(){
  const el = document.getElementById('newsfeed');
  if(!el || !S.newsFeed || !S.newsFeed.length) return;
  el.innerHTML = S.newsFeed.map(function(x){
    const c = x.up ? '#e05a4a' : '#4a9a68';
    const tagC = x.tag === '异动' || x.tag === '黑天鹅' ? '#c8a24a' : c;
    return '<div class="newsrow"><span class="ntag" style="color:' + tagC + ';border-color:' + tagC + '">' + x.tag + '</span>' +
      '<span class="ntxt">' + x.txt + '</span>' +
      '<span class="nd">第' + x.d + '日</span></div>';
  }).join('');
}
const FLASH_POOL = [
  { t:'快讯：{s}板块盘口突然放量', u:0.55 },
  { t:'传闻：{s}板块有大资金进场扫货', u:0.62 },
  { t:'快讯：{s}板块被紧急约谈', u:0.35 },
  { t:'快讯：{s}板块龙头取消发布会', u:0.40 },
  { t:'传闻：{s}板块将纳入指数样本', u:0.62 },
  { t:'快讯：{s}板块现货价格跳水', u:0.38 },
  { t:'快讯：{s}板块获北向资金净买入', u:0.60 },
  { t:'快讯：{s}板块大宗交易折价成交', u:0.42 }
];
/* 小院场景卡 */
(function(){
  const st = document.createElement('style');
  st.textContent =
    '.home-scene{position:relative;line-height:0}' +
    '.home-scene img{width:100%;display:block}' +
    '.hs-cap{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:center;' +
      'padding:9px 12px;line-height:1.4;background:linear-gradient(180deg,rgba(20,15,9,.72),transparent);color:#f0e8d6}' +
    '.hs-cap b{font-size:13px;letter-spacing:1px;font-weight:600}' +
    '.hs-cap span{font-size:10.5px;color:#cdbf9f;letter-spacing:1px}' +
    '.hs-doors{position:absolute;left:0;right:0;bottom:0;display:flex;gap:6px;padding:26px 10px 10px;' +
      'background:linear-gradient(0deg,rgba(20,15,9,.78),transparent)}' +
    '.hs-doors button{flex:1;padding:9px 0;border:1px solid rgba(210,180,120,.5);background:rgba(20,15,9,.55);' +
      'color:#ead9b5;font:400 11.5px/1 -apple-system,"PingFang SC",sans-serif;letter-spacing:1px;cursor:pointer}' +
    '.hs-doors button:active{background:rgba(120,90,40,.5)}';
  document.head.appendChild(st);
})();

/* 消息流行样式 */
(function(){
  const st = document.createElement('style');
  st.textContent =
    '.skbtn[disabled]{opacity:.3;pointer-events:none}' +
    '.tr-wrap{margin:12px 0 4px;text-align:left}' +
    '.tr-kv{display:flex;justify-content:space-between;font-size:11.5px;color:var(--dim,#8a8272);margin-bottom:6px}' +
    '.tr-kv b{color:#e8dcc0;font-weight:600}' +
    '.tr-inline{display:flex;align-items:center;gap:7px;border:1px solid var(--line);border-radius:6px;' +
      'padding:7px 11px;background:rgba(0,0,0,.22)}' +
    '.tr-inline span{color:#8a8272;font-size:14px}' +
    '.tr-inline input{flex:1;min-width:0;width:100%;background:none;border:none;color:#f2ead8;' +
      'font-size:18px;font-family:inherit;outline:none;text-align:right;letter-spacing:.5px}' +
    '.tr-quick{display:flex;gap:6px;margin-top:7px}' +
    '.tr-quick button{flex:1;padding:6px 0;border:1px solid var(--line);background:none;color:#c8b88a;' +
      'font-size:11.5px;border-radius:5px;font-family:inherit;cursor:pointer}' +
    '.tr-quick button:active{background:rgba(200,160,90,.16)}' +
    '.tr-prev{font-size:11.5px;color:var(--dim,#8a8272);line-height:1.9;margin-top:8px;min-height:21px}' +
    '.tf{margin:5px 0 4px;padding:5px 8px;background:rgba(255,255,255,.03);border-radius:6px;border:1px solid var(--line)}' +
    '.tf-row{display:flex;justify-content:space-between;gap:10px;font-size:11px;line-height:1.85;color:#9e947f}' +
    '.tf-row b{color:#d8cbaa;font-weight:600;font-variant-numeric:tabular-nums}' +
    '.tf-sum{border-top:1px dashed var(--line);margin-top:3px;padding-top:3px}' +
    '.tf-sum b{color:#e8dcc0}' +
    '.fee-table{text-align:left;margin:2px 0 10px}' +
    '.fee-head,.fee-row{display:flex;gap:8px;padding:6px 0;border-bottom:1px solid var(--line);font-size:11px;line-height:1.7}' +
    '.fee-head{color:#8a8272;font-size:10.5px;letter-spacing:.04em}' +
    '.fee-head b,.fee-row b{flex:0 0 62px;color:#e8dcc0;font-weight:600}' +
    '.fee-head span,.fee-row span{flex:1;color:#b9ae99}' +
    '.fee-head i,.fee-row i{flex:0 0 62px;text-align:right;font-style:normal;color:#c8a24a;font-variant-numeric:tabular-nums}' +
    '.tr-prev b{color:#e8dcc0;font-weight:600}' +
    '.bd-num{display:flex;gap:14px;margin-bottom:7px}' +
    '.bd-num span{font-size:11.5px;color:var(--dim,#8a8272)}' +
    '.bd-num b{font-size:13px;margin-right:2px}' +
    '.bd-sec{font-size:11.5px;color:#b9ae99;padding-bottom:7px;border-bottom:1px solid var(--line);margin-bottom:7px}' +
    '.bd-sec b{color:#e8dcc0;font-weight:600}' +
    '.bd-row{display:flex;gap:12px;font-size:11.5px;color:#b9ae99;padding:2px 0}' +
    '.bd-it{cursor:pointer}' +
    '.bd-it:active{opacity:.6}' +
    '.mktline{display:flex;align-items:center;gap:7px;margin:2px 0 3px;font-size:11.5px;color:var(--gold2)}' +
    '.mktline b{font-weight:600;letter-spacing:1px}' +
    '.mktline .mdot{flex:none;width:6px;height:6px;border-radius:50%;background:#c8543f;' +
      'box-shadow:0 0 0 0 rgba(200,84,63,.5);animation:mdot 1.8s infinite}' +
    '.mktline .mdot.off{background:#8a8272;animation:none;box-shadow:none}' +
    '.mktline .mday{margin-left:auto;font-size:10.5px;color:var(--dim,#8a8272);letter-spacing:.5px}' +
    '@keyframes mdot{0%{box-shadow:0 0 0 0 rgba(200,84,63,.45)}70%{box-shadow:0 0 0 5px rgba(200,84,63,0)}100%{box-shadow:0 0 0 0 rgba(200,84,63,0)}}' +
    '.newsrow{display:flex;align-items:flex-start;gap:7px;padding:7px 0;border-bottom:1px solid var(--line)}' +
    '.newsrow:last-child{border-bottom:0}' +
    '.ntag{flex:none;font-size:9.5px;padding:1px 5px;border:1px solid;letter-spacing:1px;margin-top:1px}' +
    '.ntxt{flex:1;min-width:0;font-size:12px;line-height:1.7}' +
    '.nd{flex:none;font-size:10px;color:var(--dim,#8a8272);margin-top:2px}';
  document.head.appendChild(st);
})();

/* ===================== 盘口时段：一天 12 个盘口，早/午/尾各 4 =====================
   收盘是个真事件：盘口走完就封盘，当天不能再交易；想打烊必须先把盘口走完，
   所以「看到跌就跳天」逃不掉——剩余盘口照样按收盘价结算。 */
var TICKS_PER_DAY = 12, TICKS_PER_PHASE = 4;
function sessOf(){
  if(!S.sess || S.sess.d !== S.day) S.sess = { d: S.day, t: 0 };
  if(typeof S.sess.t !== 'number') S.sess.t = 0;
  return S.sess;
}
function sessPhase(){
  const t = sessOf().t;
  if(t >= TICKS_PER_DAY) return { k:'closed', n:'已收盘', left:0 };
  const left = TICKS_PER_DAY - t;
  if(t < TICKS_PER_PHASE) return { k:'am', n:'早盘', left:left };
  if(t < TICKS_PER_PHASE * 2) return { k:'pm', n:'午盘', left:left };
  return { k:'tail', n:'尾盘', left:left };
}
function isClosed(){ return sessOf().t >= TICKS_PER_DAY; }
/* 盘口条只改文本，不重建整块 DOM，避免每跳一次闪一下 */
function paintSessBar(){
  if(typeof INV_TAB === 'undefined' || INV_TAB !== 'stock') return;
  const sp = sessPhase();
  const ph = document.getElementById('mkt-ph'), dy = document.getElementById('mkt-day'),
        dot = document.getElementById('mkt-dot'), sub = document.getElementById('mkt-sub');
  if(ph) ph.textContent = sp.n;
  if(dy) dy.textContent = '第 ' + S.day + ' 个交易日 · ' + (sp.k === 'closed' ? '已封盘' : '剩 ' + sp.left + ' 盘');
  if(dot) dot.className = 'mdot' + (sp.k === 'closed' ? ' off' : '');
  if(sub) sub.textContent = sp.k === 'closed'
    ? '今日已收盘 · 回园区打烊，进下一个交易日'
    : '实时价每 10 秒跳动 · 一天 ' + TICKS_PER_DAY + ' 个盘口，走完即收盘';
}
/* ===================== 盘中定价引擎 =====================
   现实里的股价不是围着开盘价来回摆，四件事必须模拟进去：
   ① 趋势会连续：一段行情能连着走好几天，跌起来「你以为到底了它还在跌」；
   ② 波动会聚集：大波动后面跟着大波动（GARCH 的粗糙版，vs 就是波动率状态）；
   ③ 尾部比正态肥：约 7% 的盘口出现 2.4 倍冲击，闪崩和直线拉升都从这儿来；
   ④ 有涨跌停：主板 ±10%，*ST ±5%，封板后价格钉死。 */
function rollStockTrend(x){
  const sec = SECTORS.find(s => s.k === x.sec) || { vol:0.05 };
  const role = (S.secRole && S.secRole[x.sec]) || 'flat';
  const ph = S.mktPhase || { type:'side' };
  const k = 0.55 + sec.vol * 6;                 /* 高波动板块的趋势本身也更陡 */
  const r = Math.random();
  let mag, span;
  if(r < 0.46){ mag = rnd(-0.0006, 0.0006); span = int(6, 16); }      /* 窄幅震荡，走不出方向 */
  else if(r < 0.78){ mag = rnd(0.0008, 0.0016); span = int(10, 26); } /* 明确趋势 */
  else { mag = rnd(0.0018, 0.0034); span = int(18, 46); }             /* 单边行情，能连走三四天 */
  if(Math.random() < 0.5) mag = -mag;
  mag *= k;
  /* 结构性方向：主线/升温偏多，退潮偏空，牛熊相位再叠一层 */
  let bias = 0;
  if(role === 'main') bias += 0.0012;
  else if(role === 'hot') bias += 0.0006;
  else if(role === 'cold') bias -= 0.0012;     /* 三个偏多、两个偏空，整体接近零漂移 */
  if(ph.type === 'bull') bias += 0.0004;
  else if(ph.type === 'bear') bias -= 0.0006;
  /* 财务差的票天生偏空——越亏越没人要，阴跌就是这么来的。
     V4.40 校准：这项按盘口施加，两年八千多个盘口会复利。旧版「好公司对称偏多」
     实测两年能滚出 8~25 倍（印钞机），改成单边制——只有绩差股往下拖，
     好公司不再因为财务分高就年年起飞；市场整体与海外斜率大致对冲，长期接近零漂移 */
  const fin = Math.min(100, Math.max(0, x.fin == null ? 60 : x.fin));
  if(fin < 50) bias -= (50 - fin) / 100 * 0.0022;
  /* 海外板块的结构性斜率（V4.40）：美股长牛、港股慢牛吃息，这是它们的行情性格 */
  if(x.sec === 'hk') bias += 0.00012;
  else if(x.sec === 'us') bias += 0.00025;
  /* 跌太狠有抄底资金、涨太贵有兑现盘，但都只是很弱的一股力，压不住趋势 */
  const b = x.base0 > 0 ? x.base0 : x.price;
  const dev = b > 0 ? x.price / b - 1 : 0;
  if(dev < -0.55) bias += 0.0006;      /* 跌狠了有抄底资金试探，但撑不住基本面 */
  else if(dev > 1.8) bias -= 0.0006;   /* 涨疯了有兑现盘，但也砸不下去 */
  x.tr = mag + bias;
  x.trLeft = span;
}
/* 单只票走一个盘口：返回是否真的动了价 */
function tickStock(x){
  if(x.delist || x.halt) return false;          /* 退市 / 停牌：价格冻结，谁都动不了 */
  if(!(x.trLeft > 0)) rollStockTrend(x);
  x.trLeft--;
  const sig0 = Math.max(0.003, Math.min(0.008, (x.vol || 0.06) * 0.048));
  const fat = Math.random() < 0.07 ? 2.4 : 1;   /* 肥尾：偶尔来一下狠的 */
  let c = x.tr * x.vs + rnd(-1, 1) * sig0 * x.vs * fat;
  x.vs = Math.min(1.9, Math.max(0.66, x.vs * 0.88 + 0.12 * (0.42 + fat * 0.53)));   /* 波动率聚集，长期均值 1.0 */
  if(x.fraud > 0) c = -0.12;                    /* 立案调查期间：无量跌停，不看技术面 */
  const lim = (x.fraud > 0) ? 0.10 : (x.st ? 0.05 : 0.10);
  const d0 = x.dayOpen > 0 ? x.dayOpen : x.price;
  const hi = d0 * (1 + lim), lo = d0 * (1 - lim);
  let np = x.price * (1 + c);
  if(np >= hi){ np = hi; x.limHit = 'up'; }
  else if(np <= lo){ np = lo; x.limHit = 'down'; }
  else x.limHit = null;
  x.price = Math.max(0.12, np);
  if(!(x.dayHi > 0)) x.dayHi = d0;
  if(!(x.dayLo > 0)) x.dayLo = d0;
  if(x.price > x.dayHi) x.dayHi = x.price;
  if(x.price < x.dayLo) x.dayLo = x.price;
  return true;
}
/* 只推价格，不管时段的调度 */
function advanceStocks(){
  ALL_SEC.forEach(function(x){
    if(x.kind !== 'stock') return;            /* 基金净值日更，不参与盘中跳动 */
    tickStock(x);
  });
  return true;
}
/* ===================== 退市：走现实里那条路 =====================
   财务恶化 → *ST 戴帽（涨跌幅收窄到 5%）→ 收盘价连续 3 日低于 1 元，或净资产彻底为负
   → 停牌核查一整天 → 终止上市，按最后收盘价的 12% 清算兑付，持仓强制清零。
   另一条是暴雷路线：立案调查 → 连续无量跌停 → 停牌 → 退市。两条都给足预警，不会一夜消失。 */
function doDelist(x, ev){
  const last = Math.max(0.12, x.price);
  const back = Math.max(0.01, last * 0.12);   /* 三板残值：现实中多数退市股只剩一成上下 */
  let got = 0, cost = 0;
  const h = (S.hold || {})[x.code];
  if(h && h.shares > 0){
    cost = Math.round(h.cost * h.shares);
    got = Math.round(h.shares * back);
    S.money += got;
    S.dayDelist = (S.dayDelist || 0) + got;
    S.dayDelistLoss = (S.dayDelistLoss || 0) + Math.max(0, cost - got);
    S.dayDelistList = (S.dayDelistList || []).concat([{ n:x.name, got:got, cost:cost }]);
    delete S.hold[x.code];
  }
  x.delist = true; x.delistDay = S.day; x.halt = false; x.fraud = 0; x.limHit = null;
  x.price = back; x.dayHi = back; x.dayLo = back;
  const secN = (SECTORS.find(s => s.k === x.sec) || {}).n || '';
  /* 板块信任危机：同板块跟着挨一刀，但不会一起退 */
  ALL_SEC.forEach(function(y){
    if(y.sec === x.sec && y.code !== x.code && y.kind === 'stock' && !y.delist){
      y.price = Math.max(0.2, y.price * (1 - rnd(0.02, 0.055)));
      y.fin = Math.max(1, (y.fin || 60) - rnd(1, 4));
    }
  });
  ev.push({ k:'delist', x:x, got:got, cost:cost, lost:Math.max(0, cost - got), sec:secN });
  newsFeedPush({ txt:x.name + ' 终止上市、摘牌退市；' + secN + '板块受牵连走弱，同板块估值一起下修',
    up:false, sec:x.sec, tag:'退市' });
  return ev;
}
/* 壳资源不浪费：退市八天后，同板块会有一家新公司借壳上市，市场始终保持 30 只票 */
function relistStock(x, quiet){
  const sec = SECTORS.find(s => s.k === x.sec) || { n:'' };
  const old = x.name;
  S.secPrev = S.secPrev || {};
  x.delist = false; x.st = false; x.halt = false; x.risk = 0; x.fraud = 0; x.fraudBy = 0;
  x.lim = 0.10; x.fin = int(52, 86); x.mv = rnd(3e8, 1.6e9);
  x.price = rnd(7, 26); x.base0 = x.price;
  x.dayOpen = x.price; x.dayHi = x.price; x.dayLo = x.price; x.dayGap = 0;
  x.hist = []; x.trLeft = 0; x.tr = 0; x.vs = 1; x.limHit = null;
  x.name = pick(SEC_WORDS[x.sec] || ['新泰']) + pick(STOCK_SUF);
  S.secPrev[x.code] = x.price;
  if(!quiet) say('新股上市：' + x.name + ' 借壳登陆' + sec.n + '板块（原 ' + old + ' 的壳资源被重整）。');
}
/* 每日收盘跑一次：戴帽、停牌、退市、借壳，全在这一处 */
function delistCheck(){
  const ev = [];
  ALL_SEC.forEach(function(x){
    if(x.kind !== 'stock') return;
    if(x.delist){ if(S.day - (x.delistDay || 0) >= 8) relistStock(x); return; }

    /* ① 停牌一整天，第二天出核查结果 */
    if(x.halt){
      x.halt = false;
      if(x.price < 1.05 || (x.fin || 60) < 30 || x.fraudBy) doDelist(x, ev);
      else { ev.push({ k:'resume', x:x }); say(x.name + ' 复牌，核查未发现问题。'); }
      return;
    }

    /* ② 财务围着自家的底子波动，不会凭空一路烂下去；
         真正恶化靠下面的「业绩变脸」事件把中枢打下来 */
    /* 财务一旦塌到 30 以下，中枢跟着往下走——烂公司不会靠几天噪声自己回血 */
    if(x.fin < 30 && typeof x.fin0 === 'number') x.fin0 = Math.max(8, Math.min(x.fin0, x.fin + 6));
    const tgt = (typeof x.fin0 === 'number') ? x.fin0 : 65;
    x.fin = Math.max(1, Math.min(96, x.fin + rnd(-1.6, 1.6) + (tgt - x.fin) * 0.06));
    /* 业绩变脸：每隔二十来天有一家把财务中枢砍一截，这是慢性的退市前奏 */
    if(Math.random() < 0.0006 && x.fin > 42){
      x.fin0 = Math.max(16, tgt - rnd(12, 24));
      ev.push({ k:'warn', x:x });
      newsFeedPush({ txt:x.name + ' 业绩预告大幅下修，计提大额减值，全年由盈转亏', up:false, sec:x.sec, tag:'变脸' });
    }

    /* ③ 戴帽：财务塌到 32 以下、股价又趴在 3.5 元下面，上市满 8 天后才触发 */
    if(!x.st && S.day > 8 && x.fin < 32 && x.price < 3.5){
      x.st = true; x.lim = 0.05; x.stDay = S.day;
      ev.push({ k:'st', x:x });
      newsFeedPush({ txt:'*ST ' + x.name + '：连续两年亏损、净资产为负，被实施退市风险警示（涨跌幅限 5%）',
        up:false, sec:x.sec, tag:'警示' });
      return;
    }

    /* ④ 暴雷：绩差股的小概率事件，立案即连续跌停，跌完直接停牌 */
    if(!x.st && x.fin < 48 && Math.random() < 0.0010){
      x.st = true; x.lim = 0.05; x.fraud = int(2, 4); x.fraudBy = S.day + x.fraud + 1;
      ev.push({ k:'fraud', x:x });
      newsFeedPush({ txt:x.name + ' 被立案调查：年报涉嫌虚假记载，明日起连续跌停',
        up:false, sec:x.sec, tag:'暴雷' });
      return;
    }

    if(!x.st) return;

    /* ⑤ 暴雷跌停走完 → 停牌候审 */
    if(x.fraud > 0){
      x.fraud--;
      if(x.fraud === 0){ x.halt = true; x.haltDay = S.day; ev.push({ k:'halt', x:x }); }
      return;
    }

    /* ⑥ 面值退市：收盘价连续 3 个交易日低于 1 元；或净资产为负且股价趴地 */
    if(x.price < 1.0) x.risk = (x.risk || 0) + 1;
    else if(x.price >= 1.6) x.risk = Math.max(0, (x.risk || 0) - 1);
    if(x.risk >= 3 || (x.fin < 12 && x.price < 1.8)){
      x.halt = true; x.haltDay = S.day; x.fraudBy = 1;
      ev.push({ k:'halt', x:x });
      newsFeedPush({ txt:'*ST ' + x.name + '：已触及终止上市条件，明日起停牌，等待交易所决定',
        up:false, sec:x.sec, tag:'停牌' });
    }
  });
  return ev;
}
/* 走完当天剩余盘口：打烊前强制收盘，玩家的离场时间点无法截断当日行情 */
function closeOutDay(){
  const st = sessOf();
  let guard = 0;
  while(st.t < TICKS_PER_DAY && guard++ < TICKS_PER_DAY){
    advanceStocks();
    st.t++;
  }
}
function stockTickOn(){
  if(_tickTimer) return;
  _tickTimer = setInterval(stockTick, 10000);   /* 10 秒一个盘口：给够看盘与下单的时间 */
}
function stockTick(){
  const view = document.getElementById('scene-invest');
  if(!view || view.classList.contains('hide') || document.hidden) return;
  const st = sessOf();
  if(st.t >= TICKS_PER_DAY) return;              /* 已封盘：价格冻结，不再跳 */
  const moved = advanceStocks();
  if(!moved) return;
  const before = sessPhase().n;
  st.t++;
  const after = sessPhase();
  if(after.k === 'closed'){
    say('收盘。第 ' + S.day + ' 个交易日到此为止，打烊进下一天。');
    paintSessBar();
    try{ renderInvest(); }catch(e){}      /* 收盘重绘一次：买入/卖出按钮置灰 */
  } else {
    if(after.n !== before) say(after.n + '开始，还剩 ' + after.left + ' 个盘口。');
    paintSessBar();
  }
  /* 盘中快讯：约 40~70 秒蹦一条，立刻砸到对应板块的价上 */
  const nowF = Date.now();
  if(nowF - (_flashAt || 0) > 42000 && Math.random() < 0.16){
    _flashAt = nowF;
    const sec = SECTORS[Math.floor(Math.random() * SECTORS.length)];
    const tpl = FLASH_POOL[Math.floor(Math.random() * FLASH_POOL.length)];
    const up = Math.random() < tpl.u;
    const mag = (up ? 1 : -1) * (0.012 + Math.random() * 0.022);
    ALL_SEC.forEach(function(x){ if(x.sec === sec.k && x.kind === 'stock') x.price = Math.max(0.3, x.price * (1 + mag)); });
    newsFeedPush({ txt:tpl.t.replace('{s}', sec.n), up:up, sec:sec.k, tag:'快讯' });
    say(sec.n + '板块' + (up ? '异动拉升' : '跳水') + ' ' + (mag>0?'+':'−') + Math.round(Math.abs(mag)*100) + '%');
  }
  paintPrices();
  const now = Date.now();
  if(now - _tickSaveAt > 25000){ _tickSaveAt = now; saveGame(); }   /* 盘中价定期落盘，刷新不回滚 */
}
function hlTxt(x){
  if(!(x.dayHi > 0)) return '高 — 低 —';
  return '高 ' + x.dayHi.toFixed(2) + ' 低 ' + x.dayLo.toFixed(2);
}
function paintPrices(){
  document.querySelectorAll('[data-px]').forEach(function(el){
    const x = ALL_SEC.find(s => s.code === el.dataset.px); if(!x) return;
    if(x.delist || x.halt) return;               /* 停牌/退市的价不跟着 tick 刷 */
    el.textContent = x.price.toFixed(2);
    const p0 = secPrevOf(x), chg = p0 > 0 ? (x.price/p0 - 1) * 100 : 0;
    const hle = document.querySelector('[data-hl="' + x.code + '"]');
    if(hle) hle.textContent = hlTxt(x);
    const ce = document.querySelector('[data-chg="' + x.code + '"]');
    if(ce){ ce.textContent = (chg>=0?'+':'') + chg.toFixed(2) + '%'; ce.style.color = chg>=0?'#e05a4a':'#4a9a68'; }
    const h = (S.hold||{})[x.code];
    if(h && h.shares && h.cost > 0){
      const he = document.querySelector('[data-hold="' + x.code + '"]');
      if(he) he.textContent = '持仓 ' + money(Math.round(h.shares*x.price));
      const pe = document.querySelector('[data-hpl="' + x.code + '"]');
      if(pe){ const v=(x.price/h.cost-1)*100; pe.textContent='(' + (v>=0?'+':'') + v.toFixed(1) + '%)'; pe.style.color = v>=0?'#e05a4a':'#4a9a68'; }
    }
  });
  const tv = document.getElementById('hold-val'); if(tv) tv.textContent = money(invHoldValue());
  updateBoard();
  const dc = document.getElementById('day-chg');
  if(dc){ const v = holdDayChg(); dc.textContent = (v>=0?'+':'') + v.toFixed(2) + '%'; dc.style.color = v>=0?'#e05a4a':'#4a9a68'; }
}
function buyConfirmEstate(k){
  const e = ESTATE_TYPES.find(x => x.k === k);
  const mkt = Math.round(e.cost * (S.estMkt[e.k] || 1));
  flash('买入房产 · ' + e.n,
    '<div class="price">' + money(mkt) + '<small>日租 ' + money(e.rent[0]) + '–' + money(e.rent[1]) + ' · 空置率 ' + Math.round(e.vacP*100) + '%</small></div>' +
    '<p class="sub center">' + e.d + ' · 卖出手续费 5%</p>' +
    '<button class="btn" onclick="buyEstate(\'' + k + '\')">确认购入</button>' +
    '<button class="btn ghost" onclick="closeMask()">再想想</button>');
}

function commCur(){ const d = COMM_POOL.find(x=>x.k===S.commission.k); return d ? d.cur() : 0; }

function commTxt(){
  const c = S.commission;
  return { unbox:'累计拆 ' + c.need + ' 个快递盲盒',
           donate:'捐赠 ' + c.need + ' 件藏品进博物馆',
           auc:'赢下 ' + c.need + ' 场拍卖' }[c.k];
}

function commCheck(showFlash){
  if(!S.commission) return;
  const c = S.commission;
  if(S.day > c.ddl){ say('限时委托【' + c.n + '】超时作废，收藏家很失望'); S.commission = null; return; }
  if(commCur() - c.base >= c.need){
    S.money += c.reward;
    S.ptsBank = Math.min(ptsCap(), (S.ptsBank||0) + 1);
    S.stats.commDone = (S.stats.commDone||0) + 1;
    S.commission = null;
    say('限时委托【' + c.n + '】完成！奖励 ' + money(c.reward) + ' + 1 战术点');
    sfx('rare');
    if(showFlash){
      flash('委托完成', '<div class="price">' + money(c.reward) + '<small>收藏家很满意，额外 +1 战术点</small></div>' +
        '<button class="btn" onclick="closeMask()">干得漂亮</button>');
    }
  }
}

function maybeCommission(){
  if(S.commission || S.brokeLock) return;
  if(Math.random() > 0.45) return;
  const d = pick(COMM_POOL);
  const need = int(d.need[0], d.need[1]);
  S.commission = { k:d.k, n:d.n, need, base:d.cur(),
    reward:int(d.reward[0], d.reward[1]) + need*80, ddl:S.day + int(4,6) };
  say('限时委托【' + d.n + '】：' + commTxt() + '，奖励 ' + money(S.commission.reward) + ' + 1 战术点（第 ' + S.commission.ddl + ' 天前完成）');
}

const RAIN_CASH_MAX = 150000;   /* 超级盲盒雨只在现金 15 万以内触发（前期福利，后期靠钱生钱） */
function rollDailyEvent(){
  S.discount = null;   /* 折扣只限当日 */
  if(S.brokeLock) return;
  const pool = [];
  pool.push({ w:2, f(){ S.discount = 0.7; say('机遇：拍卖行限时折扣，今日货源起拍价 7 折'); } });
  pool.push({ w:1, f(){ grantGift(6, '机遇：神秘藏家登门'); } });   /* V4.18：金色藏品的常规事件入口 */
  /* 超级盲盒雨只做前期福利：手头现金 15 万以内才可能出现，过了这个线就不再凑热闹 */
  if(S.money < RAIN_CASH_MAX) pool.push({ w:2, f(){ startBoxRain(); } });
  if(S.store.length) pool.push({ w:2, f:rollBlack });
  if(S.store.length >= 3) pool.push({ w:1, f(){
    /* 查扣风暴不碰孤品：世上只有一件的东西，说成「来路不明」也没人敢没收 */
    const cands = S.store.map(function(x,i){ return i; }).filter(function(i){ return !uniqOfName(S.store[i].name); });
    if(!cands.length) return;
    const i = pick(cands), it = S.store[i];
    S.store.splice(i,1);
    say('查扣风暴：库房【' + it.name + '】被说成来路不明，直接收走了'); sfx('lose');
  }});
  if(isAuctionDay() && S.offers.some(o=>!o.used)) pool.push({ w:2, f(){
    const o = pick(S.offers.filter(x=>!x.used));
    o.trap = true;
    say('风险：内线消息，今日【' + o.tier.name + '】起拍 5 折，传闻有人做局，可能是坑也可能真是漏');
  }});
  if(isAuctionDay() && S.offers.some(o=>!o.used)) pool.push({ w:2, f(){
    const o = pick(S.offers.filter(x=>!x.used));
    o.hot = true;
    o.est = Math.round(o.est * rnd(1.4, 1.6));   /* 稀有货源：估值看涨，AI 也会盯 */
    say('机遇：稀有货源突袭，【' + o.tier.name + '】混进一批好货，估值看涨');
  }});
  if(!pool.length) return;
  const tw = pool.reduce((a,x)=>a+x.w,0);
  let r = Math.random()*tw;
  for(const x of pool){ r -= x.w; if(r <= 0){ x.f(); return; } }
}

/* ---- 超级盲盒雨：事件弹窗 → 天降免费盲盒 → 点按接住计数 → 一口气当场拆开 ---- */
let RAIN = null;
function startBoxRain(){
  if(RAIN) return;
  if(S.money >= RAIN_CASH_MAX) return;   /* 双保险：绕过事件池也不会触发 */
  RAIN = { caught:0, phase:'wait' };
  $('#rainStage').innerHTML =
    '<div class="rain-announce">' +
      '<div style="font-size:26px;letter-spacing:6px;color:#e6e1d6">拆</div>' +
      '<div style="color:#e6e1d6;font-size:18px;font-weight:700;letter-spacing:2px">超级盲盒雨</div>' +
      '<p class="sub" style="margin:10px 0 2px">福袋从天而降，点按接住，全部免费当场拆</p>' +
      '<button class="btn" onclick="rainGo()">开始接</button>' +
    '</div>';
  $('#rainCnt').textContent = '接住 ×0';
  $('#rainNote').textContent = '免费盲盒从天而降 · 点按接住 · 接住多少拆多少';
  $('#rainFoot').innerHTML = '';
  $('#rainMask').classList.remove('hide');
  sfx('rare');
}
function rainGo(){
  if(!RAIN || RAIN.phase !== 'wait') return;
  RAIN.phase = 'rain';
  $('#rainStage').innerHTML = '';
  $('#rainFoot').innerHTML = '';
  const total = int(8, 12);
  let spawned = 0;
  const iv = setInterval(function(){
    if(!RAIN){ clearInterval(iv); return; }
    if(spawned >= total){ clearInterval(iv); RAIN.allSpawned = true; return; }
    spawnRainBox(); spawned++;
  }, 760);
  /* 实时监测：最后一盒落出屏幕/被接住的瞬间立即结算，不再死等定时器 */
  const watcher = setInterval(function(){
    if(!RAIN){ clearInterval(watcher); return; }
    if(RAIN.phase !== 'rain') return;
    if(RAIN.allSpawned && !document.querySelector('.rain-box:not(.got)')){
      clearInterval(watcher); rainEnd();
    }
  }, 280);
  setTimeout(rainEnd, total * 760 + 7000);   /* 兜底：防止后台标签页动画暂停导致监测失效 */
}
function spawnRainBox(){
  const b = document.createElement('button');
  b.className = 'rain-box';
  b.innerHTML = '<svg viewBox="0 0 100 100" width="40" height="40"><rect x="20" y="32" width="60" height="42" rx="4" fill="#8a6543" stroke="#2e2519" stroke-width="3"/><rect x="15" y="22" width="70" height="13" rx="3" fill="#a67c52" stroke="#2e2519" stroke-width="3"/><rect x="46" y="22" width="8" height="52" fill="#5a4426"/></svg>';
  b.style.left = rnd(4, 74) + '%';
  b.style.animationDuration = rnd(3.2, 4.6).toFixed(2) + 's';
  b.addEventListener('animationend', function(){ if(b.parentNode) b.parentNode.removeChild(b); });
  b.addEventListener('pointerdown', function(ev){
    ev.preventDefault();
    if(b.dataset.caught || !RAIN || RAIN.phase !== 'rain') return;
    b.dataset.caught = '1';
    RAIN.caught++;
    $('#rainCnt').textContent = '接住 ×' + RAIN.caught;
    sfx('click');
    b.classList.add('got');
    const r = b.getBoundingClientRect();
    const f = document.createElement('div');
    f.className = 'rain-float';
    f.textContent = '+1';
    f.style.left = (r.left + r.width / 2) + 'px';
    f.style.top = r.top + 'px';
    document.body.appendChild(f);
    setTimeout(function(){ if(f.parentNode) f.parentNode.removeChild(f); }, 620);
    setTimeout(function(){ if(b.parentNode) b.parentNode.removeChild(b); }, 200);
  });
  $('#rainStage').appendChild(b);
}
function rainEnd(){
  if(!RAIN || RAIN.ended || RAIN.phase !== 'rain') return;
  RAIN.ended = true;
  const n = RAIN.caught;
  if(n <= 0){
    $('#rainFoot').innerHTML = '<p class="sub center">一个都没接住……盲盒雨白下了，明天再碰运气吧。</p>' +
      '<button class="btn ghost" onclick="rainClose()">退出</button>';
    return;
  }
  $('#rainFoot').innerHTML =
    '<p class="sub center">雨停了！接住 <b style="color:#d8b45c">' + n + '</b> 个免费盲盒，拿了就得当场拆。</p>' +
    '<button class="btn" onclick="rainOpen()">一口气拆开 ×' + n + '</button>';
}
function rainQuit(){ rainClose(); }        /* 中途关闭 = 放弃本次，接到的作废重开局可再触发 */
function rainClose(){ $('#rainMask').classList.add('hide'); RAIN = null; }
function rainOpen(){
  if(!RAIN || !RAIN.caught){ rainClose(); return; }
  const n = RAIN.caught;
  const price = BOX_TIERS[poolTier()][0];   /* 免费福袋：按当前进度最便宜一档出货 */
  const rows = []; let cashAll = 0, stored = 0, best = null;
  for(let i = 0; i < n; i++){
    const L = genBoxLoot(price);
    S.unboxCount = (S.unboxCount || 0) + 1;
    let txt = '', cash = 0, nm = null;
    if(L.type === 'empty'){
      txt = '空包裹，只有填充泡沫';
    } else if(L.type === 'junk'){
      nm = L.name; cash = Math.round(L.base * sellMultJunk());
      txt = '杂物【' + nm + '】 +' + money(cash);
    } else if(L.type === 'broken'){
      nm = L.cat.items[0] + ' · 残次';
      cash = Math.round(fakeBaseOf(L.cat, 1, 0.15) * fixerMult());
      S.stats.bad = (S.stats.bad || 0) + 1;
      txt = '残次品【' + nm + '】 +' + money(cash);
    } else if(L.type === 'fake' || L.type === 'print'){
      const isPrint = L.type === 'print';
      nm = isPrint ? L.paint.name : L.cat.items[0] + ' · 仿品';
      const base = isPrint ? L.paint.v[0] : fakeBaseOf(L.cat, rollGrade(), 0.35);
      cash = Math.round(base * sellMultJunk());
      txt = (isPrint ? '印刷复刻【' + nm + '】' : '仿品【' + nm + '】') + ' +' + money(cash);
    } else {
      let name2, base, art;
      if(L.type === 'paint'){
        const p = L.paint;
        name2 = p.name + ' · ' + p.painter + (p.status === '真迹' ? ' 真迹' : ' · ' + p.status);
        base = Math.round(int(p.v[0], p.v[1]) * (L.ps || 1));
        if(L.cap && base > L.cap) base = Math.round(L.cap * rnd(0.55, 1) / 10) * 10;   /* 一键开箱同样吃大箱硬顶 */
        art = itemArt({a:'fan', photo:'scroll'});
      } else {
        name2 = L.name + (L.era ? ' · ' + L.era : '');
        base = L.base;
        art = itemArt(L);
      }
      nm = name2;
      if(S.store.length >= S.storeCap){
        cash = Math.round(sellPrice(base) * (name2.indexOf('《') >= 0 ? PAINT_DIRECT : 1));
        txt = '真品【' + name2 + '】库房满了，当场折价出手 +' + money(cash) + (name2.indexOf('《') >= 0 ? ' · 名画直售折价' : '');
        if(!best || base > best.base) best = { name:name2, base:base, art:art, stored:false, cash:cash };
      } else {
        S.store.push({ name:name2, base:base, art:art, map:MAPS[S.map].name });
        stored++;
        txt = '真品【' + name2 + '】存入库房（基准 ' + money(base) + '）';
        if(!best || base > best.base) best = { name:name2, base:base, art:art, stored:true, cash:0 };
      }
    }
    if(nm) dexDiscover(nm);
    cashAll += cash;
    S.money += cash;
    rows.push('<div class="rrow">' + (i + 1) + '. ' + txt + '</div>');
  }
  if(cashAll > 0) S.dayCourier = (S.dayCourier || 0) + cashAll;
  commCheck(); achCheck(); renderAll();
  say('盲盒雨战报：拆开 ' + n + ' 个，现金 +' + money(cashAll) + (stored ? '，' + stored + ' 件真品入库房' : ''));
  sfx('rare');
  $('#rainFoot').innerHTML =
    '<div style="color:#e6e1d6;font-size:15px;font-weight:700;margin-bottom:6px">拆箱战报 · ' + n + ' 连开</div>' +
    (best ?
      '<div class="center" style="border:1px solid var(--line);border-radius:12px;padding:10px 8px;margin-bottom:8px;background:rgba(216,164,65,.06)">' +
        '<div class="center sub" style="margin-bottom:4px">本场最佳收获</div>' +
        best.art +
        '<div class="big" style="margin:4px 0">' + best.name + '</div>' +
        '<div class="center sub">基准 ' + money(best.base) + (best.stored ? ' · 已存入库房' : ' · 库房满，已折价出手 +' + money(best.cash)) + '</div>' +
      '</div>' : '') +
    '<div class="rain-res">' + rows.join('') + '</div>' +
    '<div class="center" style="margin:8px 0 6px">现金合计 <b style="color:#d8b45c">+' + money(cashAll) + '</b>' +
      (stored ? ' · 真品入库 ' + stored + ' 件' : '') + '</div>' +
    '<button class="btn" onclick="rainClose()">收下</button>';
}

function rollBlack(){
  const i = int(0, S.store.length - 1), it = S.store[i];
  const mult = (hasTalent('blacker') ? 2.6 : 2.2) * (hasBond('shade') ? 1.1 : 1);
  const offer = Math.max(100, sellVal(it, mult));
  S._black = { i, offer, name:it.name, base:it.base, art:it.art };
  say('黑市委托：有人出 ' + money(offer) + ' 收【' + it.name + '】 · 约行情 ' + mult.toFixed(1) + ' 倍，但有被查风险');
}

function showBlack(){
  const b = S._black; if(!b) return;
  flash('黑市委托',
    (b.art || '') +
    '<div class="center"><span class="tag r">高风险 · 高收益</span></div>' +
    '<div class="center" style="margin:6px 0">' + b.name + ' · 基准 ' + money(b.base) + ' · 行情 ' + money(sellPrice(b.base)) + '</div>' +
    '<div class="price">' + money(b.offer) + '<small>黑市出价</small></div>' +
    '<p class="sub center">私下交易来钱快，可四个人里就有一个被便衣盯上，抓住罚六成。' +
      (hasTalent('blacker') ? '黑市商人熟门熟路，出价更高。' : '') + '</p>' +
    '<button class="btn danger" onclick="acceptBlackGo()">铤而走险 +' + money(b.offer) + '</button>' +
    '<button class="btn ghost" onclick="S._black=null;closeMask()">不蹚浑水</button>');
}

function acceptBlackGo(){
  const b = S._black; if(!b){ closeMask(); return; }
  if(!S.store[b.i] || S.store[b.i].name !== b.name){ S._black = null; closeMask(); return; }
  const it = S.store[b.i];
  S.money += b.offer;
  S.dayOther = (S.dayOther || 0) + b.offer;
  S.store.splice(b.i, 1);
  S.stats.black = (S.stats.black||0) + 1;
  say('黑市出手【' + it.name + '】，到手 ' + money(b.offer));
  S._black = null; closeMask();
  if(Math.random() < 0.25){
    const fine = Math.min(S.money >= 0 ? Math.round(b.offer*0.6) : 0, Math.max(0, S.money));
    if(fine > 0){
      S.money -= fine;
      say('便衣盯上了这单黑市生意，罚款 -' + money(fine));
      setTimeout(function(){
        flash('被盯上了', '<p class="sub center" style="line-height:1.8">黑市交易走漏风声，罚款 ' + money(fine) + '。<br>黑市来钱快，风险也真大。</p>' +
          '<button class="btn" onclick="closeMask()">认栽</button>');
      }, 200);
    }
  }
  achCheck(); renderAll();
}

/* 收盘小结：股票与基金按「昨收 → 收盘」结算当日浮动，随打烊弹窗给出，让一天有个明确的边界 */
function closeSummary(){
  let sP = 0, fP = 0, n = 0, hasS = false, hasF = false, best = null, worst = null;
  Object.keys(S.hold || {}).forEach(function(code){
    const x = ALL_SEC.find(s => s.code === code), h = S.hold[code];
    if(!x || x.delist || !h || !h.shares) return;
    /* 与顶部「今日」同口径：当日买入的用买入价做基准，隔夜持仓用昨收 */
    const p0 = (typeof h.db === 'number' && h.db > 0) ? h.db : secPrevOf(x);
    const v = h.shares * (x.price - p0);
    if(x.kind === 'fund'){ fP += v; hasF = true; } else { sP += v; hasS = true; }
    n++;
    if(!best || v > best.v) best = { v:v, n:x.name };
    if(!worst || v < worst.v) worst = { v:v, n:x.name };
  });
  if(!n) return '';
  const tot = sP + fP, c = tot >= 0 ? '#e05a4a' : '#4a9a68';
  const sg = v => (v >= 0 ? '+' : '−') + money(Math.abs(v));
  return '<div style="margin-top:10px;padding-top:9px;border-top:1px solid var(--line)">' +
    '<div class="row" style="justify-content:space-between;align-items:baseline">' +
      '<span class="sub">收盘 · 持仓浮动（未落袋）</span>' +
      '<b style="color:' + c + ';font-size:15px">' + sg(tot) + '</b></div>' +
    '<p class="sub" style="margin:5px 0 0">' +
      [hasS ? '股票 ' + sg(sP) : '', hasF ? '基金 ' + sg(fP) : ''].filter(Boolean).join('　') +
      (best && worst && best.n !== worst.n ? '　最好 ' + best.n + '，最差 ' + worst.n : '') + '</p></div>';
}

function nextDay(){
  if(!S.didWork) return;
  /* 打烊必须先收盘：剩余盘口一次性走完，玩家的离场时间点截不断当日行情 */
  const wasTick = sessOf().t;
  closeOutDay();
  const forcedEarly = wasTick < TICKS_PER_DAY;
  const leftAt = wasTick < TICKS_PER_PHASE ? '早盘' : (wasTick < TICKS_PER_PHASE * 2 ? '午盘' : '尾盘');
  const rentV = rent(), payV = ticketPay(), courierV = S.dayCourier || 0;
  const aucV = S.dayAuction || 0;
  const othV = S.dayOther || 0;
  const distV = (S.dist && S.dist.own) ? distPay() : 0;
  const net = courierV + payV - rentV + aucV + othV + distV;
  const nextAucDay = S.day + (AUCTION_EVERY - ((S.day - 1) % AUCTION_EVERY));
  const waitDays = nextAucDay - S.day;
  flash('打烊结算',
    '<div class="item"><span>快递盲盒变现</span><span class="sub" style="color:#7fbf95">+'+money(courierV)+'</span></div>' +
    '<div class="item"><span>博物馆门票 · 不随行情跌</span><span class="sub" style="color:#7fbf95">+'+money(payV)+'</span></div>' +
    (aucV !== 0 ? '<div class="item"><span>拍卖收支 · 成交与开箱</span><span class="sub" style="color:'+(aucV>=0?'#7fbf95':'#d98a76')+'">'+
      (aucV>=0?'+':'-')+money(Math.abs(aucV))+'</span></div>' : '') +
    (othV !== 0 ? '<div class="item"><span>买家上门收购</span><span class="sub" style="color:#7fbf95">+'+money(othV)+'</span></div>' : '') +
    (distV ? '<div class="item"><span>独家片区派件</span><span class="sub" style="color:#7fbf95">+'+money(distV)+'</span></div>' : '') +
    '<div class="item"><span>房租 / 人工</span><span class="sub" style="color:#d98a76">-'+money(rentV)+'</span></div>' +
    '<div class="item"><span>当日净变化</span><span style="font-weight:700;color:'+(net>=0?'#7fbf95':'#d98a76')+'">'+
      (net>=0?'+':'-')+money(Math.abs(net))+'</span></div>' +
    closeSummary() +
    (forcedEarly ? '<p class="sub center" style="margin:8px 0 0;color:#c8a24a">你在' + leftAt +
      '就离场，剩下的盘口按收盘价一次性走完——当天该走的行情一步没少。</p>' : '') +
    (S.money < 150 ? '<p class="sub center" style="color:#7fbf95">余额偏低 · 明天打烊补贴 +¥80</p>' : '') +
    '<p class="sub center" style="margin:10px 0 0">下一场拍卖会：第 '+nextAucDay+' 天'+
      (waitDays === 1 ? '明天开市' : '还有 '+waitDays+' 天')+'</p>' +
    '<button class="btn" onclick="settleDay()">确认打烊，进入第 '+(S.day+1)+' 天</button>' +
    '<button class="btn ghost" onclick="closeMask()">再逛一会儿</button>');
}

/* ---- 时令：跟游戏内天数走，30 天一季，不跟现实日历 ---- */
const SEASONS = [
  { k:'spring', n:'春', tip:'开春了。行里说一年之计，包裹也比冬天厚实些。' },
  { k:'summer', n:'夏', tip:'入夏。巷子里热，走街的货郎来得勤。' },
  { k:'autumn', n:'秋', tip:'入秋。天凉了，仓库里那股潮气总算散了。' },
  { k:'winter', n:'冬', tip:'入冬。手炉揣上，拍卖行里倒是更挤了。' }
];
function seasonOf(day){
  const idx = Math.floor(((day - 1) % 120) / 30);
  return SEASONS[idx] || SEASONS[0];
}

/* 收盘公告：戴帽、停牌、退市都在这儿说清楚——不声不响把钱扣了，玩家只会当成 bug */
function delistNoticeHTML(ev){
  if(!ev || !ev.length) return '';
  const D = ev.filter(e => e.k === 'delist');
  const H = ev.filter(e => e.k === 'halt');
  const F = ev.filter(e => e.k === 'fraud');
  const T = ev.filter(e => e.k === 'st');
  const W = ev.filter(e => e.k === 'warn');
  let h = '';
  D.forEach(function(e){
    h += '<div class="item" style="align-items:flex-start"><span><b style="color:#e05a4a">' + e.x.name + ' 终止上市</b><br>' +
      '<span class="sub">' + e.sec + '板块 · 最后收盘 ' + e.x.price.toFixed(2) + ' 元，按 12% 清算兑付</span></span>' +
      '<span style="text-align:right;font-weight:700;color:' + (e.got ? '#7fbf95' : '#8a8272') + '">' +
      (e.got ? '+' + money(e.got) : '未持仓') + '</span></div>';
    if(e.lost > 0) h += '<p class="sub" style="color:#c8543f;margin:2px 0 10px">这笔持仓成本 ' + money(e.cost) +
      '，清算只拿回 ' + money(e.got) + '，亏掉 ' + money(e.lost) + '。</p>';
  });
  H.forEach(function(e){
    h += '<div class="item"><span><b style="color:#c8a24a">' + e.x.name + ' 停牌</b><br>' +
      '<span class="sub">交易所已受理终止上市事项，停牌一整天，期间不能买卖</span></span></div>';
  });
  F.forEach(function(e){
    h += '<div class="item"><span><b style="color:#e05a4a">' + e.x.name + ' 被立案调查</b><br>' +
      '<span class="sub">年报涉嫌虚假记载，明日起连续跌停</span></span></div>';
  });
  T.forEach(function(e){
    h += '<div class="item"><span><b style="color:#c8a24a">*ST ' + e.x.name + '</b><br>' +
      '<span class="sub">连续亏损、净资产为负，被实施退市风险警示，涨跌幅收窄到 5%</span></span></div>';
  });
  W.forEach(function(e){
    h += '<div class="item"><span><b style="color:#c8a24a">' + e.x.name + ' 业绩变脸</b><br>' +
      '<span class="sub">全年由盈转亏，计提大额减值；财务再差下去就要戴帽了</span></span></div>';
  });
  if(D.length) h += '<p class="sub" style="margin:8px 0 0;line-height:1.7">退市不会凭空清零：先戴 *ST 帽、再连续跌停、然后停牌一整天，' +
    '每一步盘面上都看得见。真到摘牌那天，只能按最后价格的 12% 清算——这就是别把身家压在一只票上的原因。</p>';
  return h;
}

function settleDay(){
  const rentV = rent(), payV = ticketPay();
  const invHtml = settleInvests();
  /* V4.46：独家片区的派件费每天真落袋——之前只在结算单上写着，钱从没进账 */
  const distV = (S.dist && S.dist.own) ? distPay() : 0;
  S.money += payV - rentV + distV;
  if(S.money < 100){ S.money += 80; say('老主顾照顾生意，补贴 +' + money(80) + ' · 余额偏低时的保底扶持'); }
  /* 收盘价定下来之后才判退市：戴帽 / 停牌 / 终止上市都按今天的收盘价算 */
  S.dayDelist = 0; S.dayDelistLoss = 0; S.dayDelistList = [];
  const cev = delistCheck();
  /* 财务分均值：给趋势项当零点，保证市场整体不因「财务好坏」而单边漂移 */
  refreshFinAvg();
  /* 今日收盘价进日线（基金在 rollMarketDay 里已推过，这里只补股票） */
  ALL_SEC.forEach(function(x){
    if(x.kind !== 'stock' || x.delist) return;
    x.hist = x.hist || [];
    x.hist.push(x.price);
    if(x.hist.length > 40) x.hist.shift();
  });
  S.day++; S.boxUsed = 0; S._selBox = null; S.probeMode = null; S.didWork = false;
  if(seasonOf(S.day) !== seasonOf(S.day - 1)){
    const sn = seasonOf(S.day);
    say('时令 · ' + sn.tip);
  }
  if(S.day === FORT_DAYS + 1 && S.fortune && S.fortune.k !== 'steady')
    say('手气到期了。往后全靠眼光、生意和钱生钱。');
  S.pools = {};   /* 次日凌晨刷新全部地图包裹池 */
  S.ptsBank = Math.min(ptsCap(), (S.ptsBank||0) + (hasTalent('agent') ? 2 : 1));
  /* 昨收价存档：今日涨跌一律以它为基准，买卖本身不制造假涨跌 */
  S.secPrev = S.secPrev || {};
  ALL_SEC.forEach(function(x){ S.secPrev[x.code] = x.price; });
  S.invYest = invHoldValue();
  rollMarket();
  rollMarketDay();   /* 股票/基金/房产行情每日凌晨刷新 */
  /* 股票：昨晚的消息折成今天开盘的跳空缺口，剩下交给盘中盘口走 */
  ALL_SEC.forEach(function(x){
    if(x.kind === 'stock' && x.dayGap){ x.price = Math.max(0.12, x.price * (1 + x.dayGap)); x.dayGap = 0; }
    x.dayOpen = x.price; x.dayHi = x.price; x.dayLo = x.price; x.limHit = null;
  });
  /* 持仓的当日收益基准同步到新收盘价，昨天赚的归昨天；T+1 同时解禁 */
  Object.keys(S.hold || {}).forEach(function(code){
    const x = ALL_SEC.find(s => s.code === code);
    if(x && S.hold[code]){
      S.hold[code].db = x.price; S.hold[code].t1 = 0;
      /* 基金持有天数过一天加一天：赎回费按这个天数分档，拿得越久越便宜 */
      if(x.kind === 'fund') S.hold[code].fd = (typeof S.hold[code].fd === 'number' ? S.hold[code].fd : 0) + 1;
    }
  });
  rollOffers();
  /* 彩蛋事件（ 简化） */
  if(Math.random() < 0.18){
    if(Math.random() < 0.5){
      const g = int(50, 300) + S.lv*50;
      S.money += g; say('柜台缝里摸出 ' + money(g));
    } else {
      S.marketForce = 1.4 + rnd(0, 0.4);
      say('传闻：明天' + pick(CATS) + '有大行情，囤好货。');
    }
  }
  /* 随机机遇 / 风险事件 / 限时委托 */
  rollDailyEvent();
  commCheck(true);
  maybeCommission();
  /* 买家上门收购：随机看上库房某件货，出价 1.15–1.6 倍行情价（对标旧物集短信出价） */
  let visitor = null;
  if(!S.brokeLock && S.store.length && !S._black && Math.random() < 0.45){
    const i = int(0, S.store.length - 1);
    const it = S.store[i];
    const offer = Math.max(50, sellVal(it, rnd(1.15, 1.6) *
      (hasTalent('blacker') ? 1.1 : 1) * (hasBond('shade') ? 1.1 : 1)));
    visitor = { i, offer, name: it.name, art: it.art, base: it.base };
  }
  /* 破产保底（V1.8 七）：归零不清档，快递站保底重新起家 */
  if(S.money < 0){
    S.money = 0; S.brokeLock = true;
    flash('保底保护', '<p class="sub center" style="line-height:1.8">现金交完房租归零了。' +
      '高阶地图和交易所先锁着，快递站每天那个免费盲盒还照给——从头再来吧。</p>' +
      '<button class="btn" onclick="closeMask()">继续经营</button>');
    say('现金见底，高阶地图和交易所先锁着');
  } else if(S.brokeLock && S.money >= 1000){
    S.brokeLock = false;
    say('缓过来了，高阶地图和交易所都开了');
  }
  const courierV = S.dayCourier || 0;
  const aucV = S.dayAuction || 0;
  const othV = S.dayOther || 0;
  say('第 ' + S.day + ' 天结算：快递变现 +' + money(courierV) +
      (aucV !== 0 ? '，拍卖收支 ' + (aucV>=0?'+':'-') + money(Math.abs(aucV)) : '') +
      (othV !== 0 ? '，上门收购 +' + money(othV) : '') +
      '，房租 -' + money(rentV) + '，门票 +' + money(payV) +
      '，余额 ' + money(S.money) + (isAuctionDay() ? '。今天拍卖会开市！' : '。'));
  S.dayCourier = 0; S.dayAuction = 0; S.dayOther = 0;
  achCheck();
  commCheck(true);
  const dHtml = delistNoticeHTML(cev);
  if(!S.brokeLock){
    closeMask();
    if(dHtml){
      setTimeout(function(){
        flash('收盘公告', dHtml +
          (invHtml ? '<div style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px">' + invHtml + '</div>' : '') +
          '<button class="btn" onclick="closeMask()">知道了</button>');
      }, 100);
    } else if(invHtml){
      setTimeout(function(){ flash('投资结算', invHtml + '<button class="btn" onclick="closeMask()">知道了</button>'); }, 100);
    } else if(visitor){
      S._visitor = visitor;
      setTimeout(function(){
        flash('买家上门',
          (visitor.art || '') +
          '<div class="center"><span class="tag y">'+visitor.name+'</span></div>' +
          '<div class="center sub" style="margin:6px 0 10px">「成色还行，'+money(visitor.offer)+'，现在就拿。」<br>基准 '+money(visitor.base)+' · 行情价 '+money(sellPrice(visitor.base))+'，他出得更高。</div>' +
          '<button class="btn" onclick="sellToVisitor()">成交 +'+money(visitor.offer)+'</button>' +
          '<button class="btn ghost" onclick="closeMask()">婉拒，继续囤</button>');
      }, 100);
    } else if(S._black){
      setTimeout(showBlack, 100);
    }
  }
  /* 生日（含年度分红）/ 生活事件：错峰弹窗，别跟收盘公告抢屏 */
  if(S.day % 365 === 0) setTimeout(birthday, 320);
  else setTimeout(lifeTick, 320);
  setTimeout(storyTick, 620);   /* 支线：片区 / 老街 / 老周，错到后面弹 */
  renderAll();
}

function renderAll(){
  renderMoney();
  setTheme();
  const teamNames = (S.team||[]).map(k => TALENTS[k] ? TALENTS[k].name : '').filter(Boolean).join(' + ');
  const tt = S.title ? TITLES.find(t=>t.k===S.title) : null;
  $('#h-sub').innerHTML = '第 ' + S.day + ' 天 · ' + seasonOf(S.day).n + ' · <span class="map-chip" onclick="openMapPicker()">' +
    MAPS[S.map].name + ' ▾</span>' +
    (isAuctionDay() ? ' · 拍卖会开市' : ' · 拍卖会还有 ' + daysToAuction() + ' 天') +
    (teamNames ? ' · ' + teamNames : '') +
    (tt ? ' · <span class="map-link" style="color:'+TITLE_RAR[tt.r].c+'" onclick="openTitles()">「'+tt.n+'」</span>'
        : ' · <span class="map-link" onclick="openTitles()">佩戴称号</span>');
  $('#h-ticket').textContent = '净资产 ' + money(netWorth());
  const _avs = getAvatars();
  $('#h-ava').src = _avs[(S.outfit||0) % _avs.length];
  $('#h-chip-sub').textContent = tt ? '「' + tt.n + '」' : ('第 ' + S.day + ' 天');
  $('#h-name').textContent = S.name || '无名仓主';
  $('#h-log') && ($('#h-log').innerHTML = S.log.join('<br>'));
  achCheck();
  renderHall(); renderCourier(); renderAuction(); renderMuseum(); renderStore(); renderMe();
  renderMarket(); renderAch();
  if(investUnlocked()) renderInvest();
  else { const _iv=$('#scene-invest'); if(_iv && !_iv.dataset.locked){ _iv.dataset.locked='1'; _iv.innerHTML =
    '<div class="card notice" style="text-align:center;padding:34px 20px">' +
      '<div style="font-size:40px;margin-bottom:8px;color:#8a744f">〓</div>' +
      '<h3>交易所 · 暂未解锁</h3>' +
      '<p class="sub">走完 6 张城市地图、净资产攒到 15 万后开市。</p>' +
    '</div>'; } }
  saveGame();
}

/* ---- 行情页（一级栏目）：今日动态(委托/机遇) + 古玩行情 ---- */
function renderMarket(){
  const el = $('#scene-market'); if(!el) return;
  const bull = S.market >= 1.3, bear = S.market <= 0.9;
  const c = S.commission;
  let comHtml;
  if(c){
    const prog = Math.max(0, commCur() - c.base);
    comHtml = '<div class="item"><span><b>'+c.n+'</b>：'+commTxt()+'</span>' +
      '<span class="tag '+(S.day>=c.ddl?'r':'y')+'">'+(S.day>=c.ddl?'今日截止':'剩 '+(c.ddl-S.day)+' 天')+'</span></div>' +
      '<div class="pbar"><i style="width:'+Math.min(100, Math.round(prog/c.need*100))+'%"></i></div>' +
      '<p class="sub">进度 '+Math.min(prog, c.need)+'/'+c.need+' · 奖励 '+money(c.reward)+' + 1 战术点</p>';
  } else {
    comHtml = '<div class="item"><span>手机安静着，收藏家的委托随时可能打进来。</span></div>';
  }
  const evs = [];
  if(S.discount && S.discount < 1) evs.push('拍卖行限时折扣：今日起拍 7 折');
  if((S.streak||0) >= 2) evs.push('连败逆袭：连亏 '+S.streak+' 场，开箱极品概率临时提升');
  const evHtml = evs.length ? evs.map(x=>'<div class="item"><span>'+x+'</span></div>').join('')
                            : '<div class="item"><span>今天风平浪静。</span></div>';
  el.innerHTML =
    '<div class="card sec"><div class="sec-h"><b>今日动态</b>' +
      (c ? '<span class="meta tag y">委托进行中</span>' : '') + '</div>' +
    '<div class="sec-b">' + comHtml + evHtml + '</div></div>' +
    '<div class="card"><h3>古玩行情指数 <span class="tag '+(bull?'y':(bear?'r':''))+'">'+marketWord()+' ×'+S.market.toFixed(2)+'</span></h3>' +
      '<canvas id="mkt-kline" style="width:100%;height:150px;margin-top:6px;background:#241e16;border-radius:8px"></canvas>' +
      '<div class="sub center">近 30 日走势 · 涨红跌绿</div></div>' +
    '<div class="card notice"><h3>今日市场</h3>' +
      '<div class="item"><span>热门品类</span><b>'+S.marketCat+'</b></div>' +
      '<div class="item"><span>行情波动</span><span class="sub">藏品售价 ×0.60–1.80</span></div>' +
      '<div class="item"><span>包裹标价档位</span><span class="sub">3万 / 15万 / 60万 各升一档</span></div></div>';
  drawKline(document.getElementById('mkt-kline'), marketHist(), bull ? 1 : 0, bear ? 1 : 0);
}
/* 古玩行情历史：没有存档序列时用当前值铺平 + 每日记录 */
function marketHist(){
  if(!S.marketHist) S.marketHist = [];
  const h = S.marketHist.slice(-30);
  if(h.length >= 2) return h;
  /* 历史不足：以当前值为基准生成一段温和的伪走势（固定相位，同一天内稳定不闪烁） */
  const out = [];
  let v = S.market || 1;
  for(let i = 30 - h.length; i > 0; i--){
    out.unshift(+v.toFixed(3));
    v = v * (1 + (Math.sin(i * 7.3) + 1.2) / 45);
  }
  return out.concat(h.length ? h : [+S.market.toFixed(3)]);
}
/* ---- 成就页（一级栏目）：称号墙置顶 + 成就墙 ---- */
function renderAch(){
  const el = $('#scene-ach'); if(!el) return;
  const A = S.ach || {};
  const got = ACH_DEFS.filter(d => A[d.k]).length;
  const tt = S.title ? TITLES.find(t=>t.k===S.title) : null;
  const ownC = TITLES.filter(t=>S.titles && S.titles[t.k]).length;
  const tit = '<div class="card sec"><div class="sec-h"><b>称号</b>' +
    '<span class="meta tag">'+ownC+'/'+TITLES.length+'</span></div>' +
    '<div class="sec-b"><p>当前佩戴：' + (tt ? '<b style="color:'+TITLE_RAR[tt.r].c+'">「'+tt.n+'」</b> <span class="sub">'+tt.buff+'</span>'
                          : '<span class="sub">未佩戴</span>') + '</p>' +
    '<button class="btn ghost" onclick="openTitles()">称号图鉴</button></div></div>';
  el.innerHTML =
    tit +
    '<div class="card"><h3>成就墙 <span class="tag '+(got>=ACH_DEFS.length?'y':'')+'">'+got+' / '+ACH_DEFS.length+'</span></h3>' +
      '<div class="pbar"><i style="width:'+Math.round(got/ACH_DEFS.length*100)+'%"></i></div>' +
      '<div class="ach-grid">' +
        ACH_DEFS.map(function(d){
          const ok = A[d.k];
          return '<div class="ach-cell'+(ok?' on':'')+(d.grand?' glow':'')+'"><span class="aic">'+(ok?(d.grand?'奖':'成'):'未')+'</span>' +
            '<div class="an">'+d.n+'</div><div class="ad">'+d.d+'</div></div>';
        }).join('') +
      '</div></div>';
}

/* ---- 主题展：把馆藏按一条线串起来，布展 30 天，期间门票涨，闭展永久加一点 ---- */
function exhGo(k){
  const e = exhOf(k); if(!e) return;
  if(exhDone(e)){ say('【' + e.n + '】已经办过了'); return; }
  const run = exhRun();
  if(run){ say('【' + run.def.n + '】还在展期，剩下 ' + run.left + ' 天'); return; }
  if(!exhReady(e)){
    const miss = e.need.filter(function(n){ return !museumHas(n); });
    say('还差 ' + miss.length + ' 件：' + miss.join('、'));
    return;
  }
  if(S.money < e.fee){ say('布展要 ' + money(e.fee) + '，钱不够'); return; }
  S.money -= e.fee;
  S.exh = S.exh || {}; S.exh.done = S.exh.done || {};
  S.exh.run = { k:k, until:S.day + 30 };
  say('【' + e.n + '】布展完成，展期 30 天，期间门票 ×' + e.boost + '。');
  saveGame(); renderAll(); closeMask();
  flash('开展 · ' + e.n,
    '<p class="sub" style="line-height:1.9">' + e.tip + '</p>' +
    '<p class="center" style="margin:10px 0">展期 <b>30 天</b>　门票 <b>×' + e.boost + '</b></p>' +
    '<p class="sub center">闭展后门票永久 +' + Math.round(e.perm * 100) + '%</p>' +
    '<button class="btn" onclick="closeMask()">挂上展签</button>');
  sfx('rare');
}
function exhCloseTick(){
  if(!S.exh || !S.exh.run) return false;
  if(S.day <= S.exh.run.until) return false;
  const e = exhOf(S.exh.run.k);
  S.exh.done = S.exh.done || {};
  if(e){ S.exh.done[e.k] = S.day; S.exhPerm = (S.exhPerm || 0) + e.perm; }
  S.exh.run = null;
  if(!e) return true;
  flash('闭展 · ' + e.n,
    '<p class="sub" style="line-height:1.9">' + e.story + '</p>' +
    '<p class="center" style="margin:10px 0">门票永久 <b>+' + Math.round(e.perm * 100) + '%</b>' +
    '（累计 +' + Math.round((S.exhPerm || 0) * 100) + '%）</p>' +
    '<button class="btn" onclick="closeMask(); saveGame(); renderAll()">收展签</button>');
  saveGame(); renderAll();
  return true;
}
function renderMuseum(){
  const t = ticketPay();
  const dexC = dexCount();
  $('#scene-museum').innerHTML =
    banner('museum','私人博物馆', sceneSub('museum')) +
    '<div class="card"><h3>博物馆 <span class="tag y">'+S.museum.length+' 件</span></h3>' +
      '<p>每日门票 <b>'+money(t)+'</b> · '+(econMode()==='rich'?'估值 6.7%/天 · 爽感版不递减':'估值 6.7%/天 · 平衡版逐件递减')+'</p>' +
      (S.museum.length ? (function(){ const tr = museumTicketRows(); return S.museum.map(function(m, i){
        return '<div class="item"><span><span class="mini">'+m.art+'</span>'+m.name+
          (uniqOfName(m.name) ? ' <span class="tag y" style="font-size:10px">' + (uniqOfName(m.name).legend ? '传世' : '孤品') + '</span>' : '') +
          ((m.swap||0) >= 1 ? ' <span class="tag" style="font-size:10px">已升级</span>' : '') +
          '</span><span class="sub">估值 '+money(m.value)+' · 日票 '+money(tr[i])+'</span></div>';
      }).join(''); })()
        : iconMuseum() + '<p class="sub center">展柜还空着</p>') +
    '</div>' +
    (function(){
      const run = exhRun();
      const doneN = EXHIBITS.filter(exhDone).length;
      return '<div class="card"><h3>主题展 <span class="tag '+(doneN?'y':'')+'">'+doneN+' / '+EXHIBITS.length+' 办过</span></h3>' +
        (run ? '<p class="sub" style="margin:0 0 8px">正在办展：<b style="color:#d8b45c">'+run.def.n+'</b> · 还剩 '+run.left+' 天 · 门票 ×'+run.def.boost+'</p>' : '') +
        EXHIBITS.map(function(e){
          const have = e.need.filter(museumHas).length, ready = have >= e.need.length;
          const done = exhDone(e), mine = run && run.def.k === e.k;
          const bt = done ? '<span class="sub" style="color:#7fbf95">已办过</span>'
            : mine ? '<span class="sub" style="color:#d8b45c">展期中</span>'
            : '<button class="skbtn" '+(ready && !run && S.money >= e.fee ? '' : 'disabled') + ' onclick="exhGo(\''+e.k+'\')">布展 '+money(e.fee)+'</button>';
          return '<div class="item"><span><b>'+e.n+'</b><br><span class="sub">'+
            e.need.map(function(n){ return museumHas(n) ? '<span style="color:#7fbf95">'+n+'</span>' : n; }).join(' · ') +
            '</span></span><span class="sub" style="text-align:right">'+have+'/'+e.need.length+' 件<br>'+bt+'</span></div>';
        }).join('') +
        '<p class="sub" style="margin:8px 0 0">展品得先捐进馆里。布展 30 天，期间门票涨，闭展后永久加一点。</p></div>';
    })() +
    uniqCardHTML() +
    '<div class="card"><h3>套装陈列 <span class="tag '+(setDoneCount()?'y':'')+'">'+setDoneCount()+' / '+SET_DEFS.length+' 套生效</span></h3>' +
      SET_DEFS.map(d => {
        const c = Math.min(setCountOf(d), setNeed(d)), nd = setNeed(d), done = setDone(d);
        return '<div class="item"><span>'+d.n+'</span><span class="sub" style="color:'+(done?'#7fbf95':'#a89b84')+'">'+
          c+'/'+nd+' 件'+(done ? ' · 出售价 ×'+d.b+(eq('setmaster')?' +5%':'') : '')+'</span></div>';
      }).join('') +
    '</div>' +
    '<div class="card"><h3>旧物集 <span class="tag '+(dexC>=DEX_LIST.length?'y':'')+'">'+dexC+' / '+DEX_LIST.length+' 种</span></h3>' +
      '<div class="pbar"><i style="width:'+Math.round(dexC/DEX_LIST.length*100)+'%"></i></div>' +
      '<div class="item" style="border-bottom-color:rgba(230,225,214,.14)"><span>全收集大奖 · 收满 '+dexGoal()+' 种</span>' +
        '<span class="sub" style="color:'+(dexC>=dexGoal()?'#d8b45c':'#a89b84')+'">' +
        (dexC>=dexGoal() ? '已达成 · 万物通鉴' : '还差 '+(dexGoal()-dexC)+' 种 · '+money(dexRw())+' + 彩色传说 + 隐藏称号') +
        '</span></div>' +
      '<div class="dex-grid">' +
        DEX_LIST.map(function(x){
          if(!(S.dex && S.dex[x.n]))
            return '<div class="dex-cell locked"><div class="qm">?</div><div class="dn">待发现</div></div>';
          return '<div class="dex-cell got '+(DEX_CLASS[x.cat]||'t1')+'" title="看看档案" onclick="openDexItem(\''+x.n+'\')">' +
            itemArt(x,1) +
            '<div class="dn">'+x.n+'</div><div class="dc">'+x.cat+'</div></div>';
        }).join('') +
      '</div>' +
      '<p class="sub" style="margin-top:8px">灰 残次 · 青 普通 · 紫 珍品 · 金 稀有</p>' +
    '</div>';
}

function renderStore(){
  const cost = (window.CFG && CFG.store && CFG.store.cost) ? CFG.store.cost(S.storeCap) : 2000 * Math.pow(2, S.storeCap - 6);
  $('#scene-store').innerHTML =
    banner('store', '私人库房', sceneSub('store') || '藏品入库 · 囤货等牛市') +
    synthCardHTML() +
    '<div class="card"><h3>私人库房 <span class="tag">'+S.store.length+'/'+S.storeCap+' 格</span></h3>' +
      '<button class="btn ghost" onclick="expandStore()" '+(S.money<cost?'disabled':'')+'>扩容 +2 格 '+money(cost)+'</button>' +
      (S.store.length ? S.store.map((it,i) =>
        '<div class="item"><span><span class="mini">'+it.art+'</span>'+it.name+
          (uniqOfName(it.name) ? ' <span class="tag y" style="font-size:10px">' + (uniqOfName(it.name).legend ? '传世' : '孤品') + '</span>' : '') +
          '<br><span class="sub">'+(it.map||'')+'</span></span>' +
          '<span class="sub">基准 '+money(it.base)+' · 今日卖 '+money(sellPrice(it.base))+'</span></div>' +
        '<div class="row"><button class="btn" onclick="sellStore('+i+')">出售 '+money(sellPrice(it.base))+'</button>' +
        '<button class="btn ghost" onclick="donateStore('+i+')">捐赠博物馆</button></div>'
      ).join('') : '<p class="sub center">库房是空的</p>') +
    '</div>';
}

function clues(A){
  const seed = A.tier.name;
  const apLv = (S.talentLv && S.talentLv.appraiser) || 1;
  const baseErr = hasTalent('appraiser') ? [0.40,0.32,0.25][apLv-1] : (eq('god') ? 0.28 : 0.40);
  const err = A.accurate ? Math.min(0.10, baseErr) : baseErr;
  const arr = [
    '声音：纸箱摩擦声，夹杂硬物碰撞',
    '轮廓：' + (A.est > (A.tier.est[0]+A.tier.est[1])/2 ? '箱体堆放密集，分量十足' : '摆放零散，空隙较大'),
    '探测器：探到 ' + money(A.est*rnd(1-err,1+err)) + ' 上下（误差 ±' + (err*100) + '%）'
  ];
  if(hasTalent('appraiser')) arr.push('老师傅：' + (A.est > (A.tier.est[0]+A.tier.est[1])/2 ? '这件里有真东西，别放' : '这件成色一般，压价'));
  return arr.map(t=>'<div class="clue">'+t+'</div>').join('');
}

function renderCourier(){
  const pool = ensurePool();
  const m = MAPS[S.map];
  const bull = S.market >= 1.3, bear = S.market <= 0.9;
  const cap = boxCap(), used = S.boxUsed || 0;
  const sel = (typeof S._selBox === 'number' && pool[S._selBox]) ? S._selBox : (S._selBox = null);
  let grid = '<div class="boxgrid">';
  pool.forEach(function(b, i){
    const probed = Object.keys(b.probed).length;
    const isSel = sel === i;
    grid += '<div class="boxcell' + (b.opened ? ' opened' : '') + (isSel ? ' sel' : '') + '" onclick="pickBox(' + i + ')">' +
      (b.opened ? '<div class="boxdone">已拆</div>' :
        '<div class="boxico">' + boxIco(b.price, i) + '</div>' +
        '<div class="boxprice">' + (b.price === 0 ? '免费' : money(b.price)) + '</div>' +
        (probed ? '<div class="boxprobe">' + probed + '条线索</div>' : '')) +
      '</div>';
  });
  grid += '</div>';
  let detail = '<div class="card"><h3>包裹详情</h3>';
  if(sel === null){
    detail += '<p class="sub center">点一个包裹查看详情</p>';
  } else {
    const b = pool[sel];
    detail += '<p class="center"><b style="color:var(--gold2);font-size:15px">' + (b.price === 0 ? '免费包裹' : '标价 ' + money(b.price)) + '</b></p>';
    const clues = Object.keys(b.probed);
    detail += clues.length
      ? clues.map(k => { const sk = PROBES.find(x=>x.k===k); return '<div class="item"><span><b>' + sk.n + '</b> <span class="sub">Lv.' + ((S.probeLv&&S.probeLv[k])||1) + '</span></span><span class="sub" style="text-align:right;max-width:230px">' + b.probed[k] + '</span></div>'; }).join('')
      : '<p class="sub center">还没有线索</p>';
    detail += (b.opened
      ? '<p class="sub center">这个包裹已经拆过了。</p>'
      : '<button class="btn" onclick="openBox(' + sel + ')" ' + (used >= cap || S.money < b.price ? 'disabled' : '') + '>' +
          (used >= cap ? '今天开满了 ' + used + '/' + cap : (b.price === 0 ? '拆开 · 今日免费' : '付 ' + money(b.price) + ' 拆开')) + '</button>');
  }
  detail += '</div>';
  const cost = S.lv === 1 ? 320 : (S.lv === 2 ? 1000 : 0);
  $('#scene-courier').innerHTML =
    banner('courier', MAPS[S.map].name, sceneSub('courier')) +
    '<div class="card"><h3>今日经营</h3>' +
      '<p>房租 <b>'+money(rent())+'</b>/天 · 下次拍卖会 <b>'+(daysToAuction()===0?'今天':daysToAuction()+' 天后')+'</b></p>' +
      '<button class="btn" onclick="nextDay()" '+(S.didWork?'':'disabled')+'>'+
        (S.didWork?'打烊 · 进入下一天，刷新包裹池':'今天还没开张，不能打烊')+'</button>' +
    '</div>' +
    '<div class="card sec"><div class="sec-h"><b>快递站经营</b>' +
      '<span class="meta tag y">Lv.'+S.lv+'</span></div>' +
      '<div class="sec-b"><p class="sub">每日免费包裹 1 个 · 今日可开 '+boxCap()+' 箱 · 稀有率 +'+((S.lv-1)*0.5).toFixed(1)+'% · 房租 '+money(rent())+'/天</p>' +
      (S.lv >= 3
        ? '<p class="center"><span class="tag y">已满级 Lv.3</span></p>'
        : '<button class="btn" onclick="upgrade()" '+(S.money < cost ? 'disabled' : '')+'>升级到 Lv.'+(S.lv+1)+' · '+money(cost)+'</button>' +
          (S.money < cost ? '<p class="sub center">现金不足 · 需 '+money(cost)+'</p>' : '<p class="sub center">升级：稀有率 +0.5% · 房租提高</p>')) +
      '</div></div>' +
    '<div class="card"><h3>包裹池 <span class="tag '+(used>=cap?'r':'y')+'">今日 ' + used + '/' + cap + '</span>' +
      '<span class="tag '+(bull?'y':(bear?'r':''))+'" style="margin-left:6px">'+marketWord()+' ×'+S.market.toFixed(2)+'</span></h3>' +
      '<div class="notice" style="margin:9px 0 4px"><p class="sub">每图 9 个包裹 · 每日限开 '+boxCap()+' 箱 · 标价 ≥2500 为大箱，残货更狠、暴富也更狠</p></div>' +
      grid + detail +
    '</div>' +
    '<div class="card"><h3>侦查技能 <span class="tag">只给线索 · 不改概率</span>' +
      '<span class="map-link" style="font-size:12px" onclick="probeUp()">升级技能 ›</span></h3>' +
      '<div class="skillbar">' +
        PROBES.map(function(sk){
          const cost = probeCost(sk), lv = (S.probeLv&&S.probeLv[sk.k])||1;
          const on = S.probeMode === sk.k;
          return '<button class="skbtn' + (on ? ' probing' : '') + '" onclick="useProbe(\'' + sk.k + '\')" ' + (S.money < cost || sel === null || (pool[sel] && pool[sel].opened) ? 'disabled' : '') + '>' +
            sk.n + '<br><b>' + money(cost) + '</b> <span class="sub">Lv.' + lv + '</span></button>';
        }).join('') +
      '</div>' +
      '<p class="sub" style="margin-top:6px">' + (S.probeMode ? '正在用【' + PROBES.find(x=>x.k===S.probeMode).n + '】侦查：点包裹用它，再点一下收回' : '选技能 · 点包裹') + '</p>' +
    '</div>';
}
function pickBox(i){
  if(S.probeMode){ probeBox(i, S.probeMode); S.probeMode = null; renderAll(); return; }
  S._selBox = (S._selBox === i) ? null : i;
  sfx('click'); renderAll();
}
function useProbe(k){
  S.probeMode = (S.probeMode === k) ? null : k;
  sfx('click'); renderAll();
}
function probeUp(){
  flash('升级侦查技能',
    PROBES.map(function(sk){
      const lv = (S.probeLv && S.probeLv[sk.k]) || 1;
      const cost = lv >= 3 ? 0 : probeUpCost(lv);
      return '<div class="item"><span><b>' + sk.n + '</b> <span class="tag">Lv.' + lv + '</span><br><span class="sub">' + sk.d + '</span></span>' +
        (lv >= 3 ? '<span class="tag y">满级</span>' : '<button class="btn ghost" onclick="upgradeProbe(\'' + sk.k + '\')" ' + (S.money < cost ? 'disabled' : '') + '>升级 ' + money(cost) + '</button>') + '</div>';
    }).join('') +
    '<p class="sub center">升级只降消耗、细化线索' +
    (earlyStage() ? '<b style="color:#7fbf95">创业期 · 前15天且净资产<5万 · 升级半价！</b>' : '') + '</p>' +
    '<button class="btn" onclick="closeMask()">关闭</button>');
}


function renderAuction(){
  const A = S.auction;
  if(A && (!A.ais || !A.tier || typeof A.leader === 'undefined')){
    S.auction = null;  /* 残缺拍卖状态直接清场，不让渲染崩掉 */
  }
  const A2 = S.auction;
  if(A2 && A2.done){
    /* 已结束的场子不渲染任何可交互按钮，双保险防假场子 */
    $('#scene-auction').innerHTML =
      '<div class="card"><h3>'+A2.tier.name+' <span class="tag g">已落槌</span></h3>' +
      '<p class="sub center">本场已结束，正在处理拍品…</p></div>';
    return;
  }
  if(A2){
    const A = A2;
    const lead = A.leader === 'player' ? '你' : (A.leader === 'none' ? '暂无' : A.ais[A.leader].name);
    const lock = A.busy ? 'disabled' : '';
    const aliveN = A.ais.filter(function(a,i){ return !A.out[i]; }).length;
    const passTxt = (A.leader === 'player' && !aliveN) ? '等落槌' : '放弃';
    const sk = Object.keys(SKILLS).map(k =>
      '<button class="skbtn '+SKILLS[k].cls+'" onclick="useSkill(\''+k+'\')" '+((A.busy||A.done||(S.ptsBank||0)<SKILLS[k].cost||A.usedSkills[k])?'disabled':'')+'>'+
        SKILLS[k].name+'<br><b>'+SKILLS[k].cost+' 点</b></button>').join('');
    const aiRow = A.ais.map(function(a, i){
      const out = A.out[i];
      const leadAi = A.leader === i;
      return '<div class="aiava' + (out ? ' out' : '') + (leadAi ? ' lead' : '') + '" style="border-color:' + (out ? '#3a322a' : a.c) + '">' +
        '<div class="ai-face" style="border-color:' + (out ? '#3a322a' : a.c) + '">' +
          (a.img ? '<img src="'+a.img+'" alt="">' : '<span>'+a.name.charAt(a.name.length-2)+'</span>') + '</div>' +
        '<div class="ai-nm">' + a.name + '</div>' +
        '<div class="ai-st">' + (out ? '已退场' : (leadAi ? '领先' : a.style)) + '</div>' +
        (A.reveal && !out ? '<div class="ai-est">心理价 ' + money(a.est) + '</div>' : '') +
      '</div>';
    }).join('');
    $('#scene-auction').innerHTML =
      '<div class="card auc-stage">' +
        '<img class="auc-bgimg" src="' + IMG.stage + '" alt="">' +
        '<div class="auc-fg">' +
        '<div class="auc-title">' + A.tier.name + '</div>' +
        '<div class="center sub">图录估值 ' + money(A.est) + ' · 落槌才付款，鉴定才见真章</div>' +
        (A.big ? '<div class="center"><span class="tag" style="color:#e8b84a;border-color:#e8b84a">大额标的 · 图录存疑</span></div>' : '') +
        (A.gtag ? '<div class="center" style="margin:4px 0">' + A.gtag + '</div>' : '') +
        (A.art || '') +
        '<div class="price" style="font-size:30px">'+money(A.price)+'<small>当前最高价 · 领先：'+lead+' · 场上 '+aliveN+' 人</small></div>' +
        (A.phase === 'duel' ? '<div class="sub center" style="color:#c8965a">只剩一位 · 他再加一次就到顶了</div>' : '') +
        '<div class="airow">' + aiRow + '</div>' +
        clues(A) +
        '<div class="sub center" style="margin:2px 0 6px">战术点 <b style="color:var(--gold2)">'+(S.ptsBank||0)+'</b>/'+ptsCap()+
          '<span style="opacity:.7">跨场共通 · 打烊 +1'+(hasTalent('agent')?'，经纪人 +2':'')+'</span></div>' +
        '<div class="skillbar skill2">' + sk + '</div>' +
        (A.trap ? '<p class="sub center" style="color:#c9705a">传闻这件是做局的局，便宜背后有诈，也可能真是漏儿</p>' : '') +
        (bigBidOpen() ? '<button class="btn btn-bid" style="background:linear-gradient(180deg,#8a5a12,#5a3a06);border-color:#e8b84a" onclick="allIn()" '+lock+'>全押 '+money(S.money)+'</button>' : '') +
        '<button class="btn btn-bid" onclick="playerBid()" '+lock+'>'+(A.busy?'⏳ 对手正在出价…':'加价到 '+money(A.price+minInc(A.est)))+'</button>' +
        '<button class="btn ghost" onclick="playerPass()" '+lock+'>'+passTxt+'</button>' +
        '<p class="sub" style="margin-top:4px">技能只在轮次间隙释放</p>' +
        '</div>' +
      '</div>' +
      '<div class="card"><h3>对手状态</h3>' +
        A.ais.map((a,i)=>'<div class="item"><span>'+a.name+(A.reveal?'<span class="sub"> 它的心理价≈'+money(a.cap)+'</span>':'')+'</span>'+
          '<span class="tag '+ (A.passed[i]?'r':'g') +'">'+(A.passed[i]?'已放弃':'在场')+'</span></div>').join('') +
        (A.reveal ? '<p class="sub" style="margin-top:8px">心理价可能虚张，跟得凶不等于一定出大奖</p>' : '') +
      '</div>';
    return;
  }

  const m = MAPS[S.map];

  if(!isAuctionDay()){
    $('#scene-auction').innerHTML =
      banner('auction','仓库拍卖行', sceneSub('auction')) +
      mapToggleBar() +
      '<div class="card"><h3>今日休市 <span class="tag">还有 '+daysToAuction()+' 天</span></h3>' +
        '<p>拍卖会每 '+AUCTION_EVERY+' 天开一场；当前地图【'+m.name+'】'+m.desc+'。</p>' +
        '<button class="btn ghost" onclick="switchTab(\'courier\')">去快递站拆箱子</button>' +
      '</div>';
    return;
  }

  const left = S.offers.filter(o => !o.used).length;
  $('#scene-auction').innerHTML =
    banner('auction', m.name + ' · 拍卖会', m.desc) +
    mapToggleBar() +
    '<div class="card notice"><h3>鉴定风险 <span class="tag">公示</span></h3>' +
      '<div class="rk"><b>七成五靠谱</b><span>75% · 实价 0.2–2 倍</span></div>' +
      '<div class="rk"><b>两成有漏</b><span>20% · 值 3–20 倍</span></div>' +
      '<div class="rk"><b>少数爆冷</b><span>估值超现金三成可全押</span></div>' +
    '</div>' +
    ((S.streak||0) >= 2 ? '<div class="card notice"><h3>触底反弹 <span class="tag y">连亏 '+S.streak+' 场</span></h3>' +
      '<p class="sub">连败逆袭：这一场鉴定时，捡漏和真迹的机会多出一两成。</p></div>' : '') +
    '<div class="card"><h3>今日拍品 <span class="tag">12 件 · 还剩 '+left+' 件</span>' +
      (S.auctionSpecial ? ' <span class="tag y">名画专场</span>' : '') +
      (S.discount ? ' <span class="tag y">限时折扣 7 折</span>' : '') + '</h3>' +
      '<div class="lotgrid">' +
      S.offers.map((o,i) => {
        const baseV = Math.max(10, Math.round(o.tier.base * ((S.discount||1) * (o.trap?0.5:1))));
        const poor = S.money < baseV;
        const risky = baseV > netWorth()*0.5;
        const lock = o.used || poor;
        const catHue = { '古钱币':'#b8a05a','玉器':'#8aa896','瓷器':'#9ab0c0','首饰':'#c09ab0','铜器':'#b08a6a','书画':'#c08a7a','老玩具':'#c0a090','老相机':'#8a9ab0','徽章':'#a8a0b8','钟表':'#b09070','武器藏品':'#9088a0','手工摆件':'#a8b08a','邮票':'#c0b090','纪念币':'#b09868','老唱片':'#8888a8' };
        const hue = o.paint ? '#c08a7a' : (catHue[(o.tier.name||'').split(' · ')[0]] || (o.tier.name||'').indexOf(' · 杂件')>=0 ? '#6a655c' : '#8a857a');
        return '<div class="lotcell'+(o.big?' big-lot':'')+'" style="opacity:'+(o.used?0.4:1)+';border-left:2px solid '+hue+'" onclick="'+(lock ? '' : 'startAuction(S.offers['+i+'])')+'">' +
          '<div class="lot-ico">' + (o.art || itemArt({a:'goods'})) + '</div>' +
          '<div class="lot-nm">' + o.tier.name + '</div>' +
          '<div class="lot-tag">' + (o.gtag || '') + '</div>' +
          '<div class="lot-est">图录估值 ' + money(o.est) + '</div>' +
          '<div class="lot-price">' + (o.used ? '已落槌' : (poor ? '钱不够' : '起拍 ' + money(baseV))) + '</div>' +
          (risky && !o.used ? '<div class="risk" style="margin:2px 0 0">重注 50%+</div>' : '') +
        '</div>';
      }).join('') +
      '</div>' +
      '<p class="sub" style="margin-top:8px">点拍品入场举牌 · 落槌才付款</p>' +
    '</div>';
}

/* 地图切换条：点击弹出地图选择弹窗（不内联展开，避免被误以为没反应） */
function mapToggleBar(){
  const n = Object.keys(S.unlocked || {}).filter(k => MAPS[k]).length;
  return '<div class="card map-toggle" onclick="openMapPicker()">' +
    '<span>地图切换 <span class="tag">'+ n +' / '+MAP_ORDER.length+' 已解锁</span></span>' +
    '<b class="mt-arrow">弹出选择 ›</b></div>';
}

/* ================= 弹层与切页 ================= */
/* 统一关闭机制：浏览类弹层右上角常驻 ✕、点遮罩空白也能关；必须做选择的弹层传 {noClose:true} */
let MASK_CLOSABLE = true;
function flash(title, html, opts){
  MASK_CLOSABLE = !(opts && opts.noClose);
  const x = MASK_CLOSABLE ? '<button class="mask-x" onclick="closeMask()" aria-label="关闭">✕</button>' : '';
  $('#mask-box').innerHTML = x +
    '<div class="center" style="color:var(--gold2);font-size:13px;letter-spacing:2px;margin-bottom:6px">'+title+'</div>' + html;
  $('#mask').classList.remove('hide');
  $('#mask-box').scrollTop = 0;
  $('#mask-box').classList.remove('pop'); void $('#mask-box').offsetWidth; $('#mask-box').classList.add('pop');
}
function closeMask(){
  $('#mask').classList.add('hide');
  window.__talentPanelOpen = false;
  setTimeout(tryGrandShow, 320);   /* 关掉当前弹层后，若还压着全收集大奖，接着上 */
}
/* 点遮罩空白处关闭（内容区点击不关） */
document.addEventListener('click', function(e){
  const mask = document.getElementById('mask');
  if(mask && e.target === mask && MASK_CLOSABLE) closeMask();
}, true);

function switchTab(name){
  const isScene = SCENE_TABS.indexOf(name) >= 0;   /* 二级场景：隐藏底部导航，只留返回条 */
  const home = isScene ? 'hall' : name;
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === home));
  document.getElementById('bnav').classList.toggle('navhide', isScene);
  document.getElementById('backbar').classList.toggle('hide', !isScene);
  const bb = document.getElementById('backbar-sub');
  if(bb) bb.textContent = isScene ? SCENE_NAMES[name] : '';
  /* 顶部信息栏：园区/行情保留（钱数与天数高频查看），成就/我的隐藏（内容页自带身份与统计） */
  document.querySelector('header').classList.toggle('hdhide', name === 'ach' || name === 'me');
  TABS.forEach(n => $('#scene-'+n).classList.toggle('hide', n !== name));
  if(name === 'invest'){
    setTimeout(function(){ drawKline(document.getElementById('kline'), secIndexHist(), 1, 1); }, 60);
    stockTickOn();   /* 股票盘中实时跳动（每 5 秒一次，离开页面自动暂停） */
  }
  if(name === 'market'){
    setTimeout(function(){ drawKline(document.getElementById('mkt-kline'), marketHist(), S.market>=1.3?1:0, S.market<=0.9?1:0); }, 60);
  }
  if(name === 'hall'){ setTimeout(layoutPark, 30); }
  window.scrollTo(0, 0);
}
/* 二级场景返回园区 */
function leaveScene(){ switchTab('hall'); }

function toggleSound(){
  S.sound = !S.sound;
  $('#snd').textContent = S.sound ? '声音 开' : '声音 关';
  if(S.sound) sfx('click');
}
/* ================= V4.2 开局流程：立契（命名）→ 选人才 → 开运签 ================= */
function esc(x){ return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

function bootStart(){
  /* V4.1 及更早的单档自动迁入 1 号槽（只做一次） */
  try{
    const legacy = localStorage.getItem(SAVE_KEY);
    if(legacy && !localStorage.getItem(SLOT_KEYS[0])){
      localStorage.setItem(SLOT_KEYS[0], legacy);
      localStorage.removeItem(SAVE_KEY);
      if(!localStorage.getItem(CUR_KEY)) localStorage.setItem(CUR_KEY, '0');
    }
  }catch(e){}
  const list = SLOT_KEYS.map(function(_, i){ return readSlot(i); });
  const filled = list.filter(Boolean).length;
  if(filled === 0){ showBoot('create'); return; }
  if(filled === 1){ bootEnter(list.findIndex(Boolean)); return; }   /* 只有一个档：直接进，少一次点击 */
  showBoot('pick');
}

function bootEnter(i){
  try{ localStorage.setItem(CUR_KEY, String(i)); }catch(e){}
  hideBoot();
  resumeGame();
}

function hideBoot(){
  const b = document.getElementById('boot');
  if(b) b.classList.add('hide');
  document.body.style.overflow = '';
}

function showBoot(mode, wantSlot){
  const list = SLOT_KEYS.map(function(_, i){ return readSlot(i); });
  BOOT_SLOT = list.findIndex(function(x){ return !x; });
  if(BOOT_SLOT < 0) BOOT_SLOT = curSlot();
  if(typeof wantSlot === 'number' && wantSlot >= 0 && wantSlot < 3) BOOT_SLOT = wantSlot;
  BOOT_GENDER = 'm';
  const b = document.getElementById('boot');
  b.classList.remove('hide');
  document.body.style.overflow = 'hidden';

  if(mode === 'pick'){
    document.getElementById('boot-sub').textContent = '三间仓库，各养一路生意';
    let h = '';
    list.forEach(function(o, i){
      if(o){
        const f = FORTUNES.find(function(x){ return x.k === (o.fortune && o.fortune.k); });
        h += '<div class="slot" onclick="bootEnter(' + i + ')">' +
               '<div class="slot-ava">' + esc((o.name || '仓').slice(0,2)) + '</div>' +
               '<div class="slot-main">' +
                 '<div class="slot-t">' + esc(o.repo || '老仓库') + ' · ' + esc(o.name || '无名仓主') + '</div>' +
                 '<div class="slot-d">第 ' + (o.day||1) + ' 天 · ' + money(slotWorth(o)) + ' · ' +
                   esc((MAPS[o.map] && MAPS[o.map].name) || '老旧社区快递站') +
                   (f ? ' · 手气「' + f.n + '」' : '') + '</div>' +
               '</div>' +
               '<button class="slot-x" onclick="event.stopPropagation();bootWipe(' + i + ')">删除</button>' +
             '</div>';
      } else {
        h += '<div class="slot empty" onclick="showBoot(\'create\', ' + i + ')">' +
               '<div class="slot-ava">＋</div>' +
               '<div class="slot-main"><div class="slot-t">空仓待接手</div>' +
               '<div class="slot-d">新建一间仓库，从头开始</div></div></div>';
      }
    });
    h += '<div class="boot-back" onclick="bootResume()">返回当前这局</div>';
    document.getElementById('boot-body').innerHTML = h;
  } else {
    document.getElementById('boot-sub').textContent = '签下这间仓库，从今天起你就是它的主理人';
    let pick = '';
    list.forEach(function(o, i){
      pick += '<button class="' + (i === BOOT_SLOT ? 'on' : '') + '" id="slotbtn' + i + '" onclick="bootPickSlot(' + i + ')">' +
              (o ? '槽 ' + (i+1) + ' · 覆盖' : '槽 ' + (i+1) + ' · 空') + '</button>';
    });
    document.getElementById('boot-body').innerHTML =
      '<div class="field"><label>主理人名号</label>' +
        '<input id="boot-name" maxlength="8" placeholder="例：陈三宝" autocomplete="off"></div>' +
      '<div class="field"><label>仓库招牌</label>' +
        '<input id="boot-repo" maxlength="10" placeholder="例：老城西仓" autocomplete="off">' +
        '<div class="tip">招牌会挂在园区门口，往后赚的钱都算在这块牌子下。</div></div>' +
      '<div class="field"><label>身形</label><div class="gender">' +
        '<button class="on" id="gd-m" onclick="bootGender(\'m\')">男</button>' +
        '<button id="gd-f" onclick="bootGender(\'f\')">女</button>' +
      '</div></div>' +
      '<div class="field"><label>存入哪个存档位</label><div class="gender">' + pick + '</div></div>' +
      '<button class="btn" onclick="bootCommit()">签下契约 · 开张</button>' +
      (list.some(Boolean) ? '<div class="boot-back" onclick="showBoot(\'pick\')">返回存档列表</div>' : '');
    const nm = document.getElementById('boot-name');
    if(nm) setTimeout(function(){ try{ nm.focus(); }catch(e){} }, 120);
  }
}

function bootPickSlot(i){
  if(readSlot(i)){
    const o = readSlot(i);
    if(!confirm('槽 ' + (i+1) + ' 已有存档（' + (o.name||'无名仓主') + ' · 第 ' + (o.day||1) + ' 天），覆盖后无法恢复。确定覆盖？')) return;
  }
  BOOT_SLOT = i;
  SLOT_KEYS.forEach(function(_, k){
    const el = document.getElementById('slotbtn' + k);
    if(el) el.classList.toggle('on', k === i);
  });
}

function bootWipe(i){
  const o = readSlot(i);
  if(!o) return;
  if(!confirm('删除存档槽 ' + (i+1) + '「' + (o.repo||'老仓库') + '」？此操作不可恢复。')) return;
  try{ localStorage.removeItem(SLOT_KEYS[i]); }catch(e){}
  showBoot('pick');
}

function bootGender(g){
  BOOT_GENDER = g;
  const m = document.getElementById('gd-m'), f = document.getElementById('gd-f');
  if(m) m.classList.toggle('on', g === 'm');
  if(f) f.classList.toggle('on', g === 'f');
}

function bootCommit(){
  const nmEl = document.getElementById('boot-name'), rpEl = document.getElementById('boot-repo');
  const nm = (nmEl && nmEl.value || '').trim();
  const rp = (rpEl && rpEl.value || '').trim();
  if(nm.length < 1){ alert('先给自己起个名号'); try{ nmEl.focus(); }catch(e){} return; }
  if(rp.length < 1){ alert('仓库总得挂块招牌'); try{ rpEl.focus(); }catch(e){} return; }
  try{ localStorage.setItem(CUR_KEY, String(BOOT_SLOT)); }catch(e){}
  hideBoot();
  newGame({ name:nm, repo:rp, gender:BOOT_GENDER, slot:BOOT_SLOT });
  saveGame();
}

/* 当前内存里已有进度时，从存档列表点回来 */
function bootResume(){
  hideBoot();
  if(!S || !S.day) resumeGame(); else renderAll();
}

/* 测试/调试用：跳过开局界面直接进档 */
function bootSkip(mode){
  const list = SLOT_KEYS.map(function(_, i){ return readSlot(i); });
  const filled = list.findIndex(Boolean);
  if(filled >= 0){ bootEnter(filled); return 'loaded'; }
  hideBoot();
  newGame({ name:'测试仓主', repo:'测试仓', gender:'m', slot:0 });
  saveGame(); return 'created';
}

function resetGame(){
  flash('重新开始', '<p class="sub center">这局进度已自动存在槽 ' + ((typeof S._slot === 'number' ? S._slot : curSlot()) + 1) + '，不会丢。<br>想另开一间仓库，还是去存档列表看看？</p>' +
    '<button class="btn" onclick="closeMask();showBoot(&#39;create&#39;)">另开一间新仓库</button>' +
    '<button class="btn ghost" onclick="closeMask();showBoot(&#39;pick&#39;)">查看三个存档位</button>' +
    '<button class="btn ghost" onclick="closeMask()">取消</button>');
}
function resetGo(){
  /* 兼容旧按钮：回到开局界面，不再直接删档 */
  closeMask(); showBoot('create');
}

document.querySelectorAll('nav button').forEach(b => b.onclick = () => switchTab(b.dataset.tab));
$('#snd').onclick = toggleSound;
$('#reset').onclick = resetGame;
if(location.hash === '#quick'){ bootSkip(); } else { bootStart(); }   /* #quick 供测试/调试直达 */
window.addEventListener('hashchange', function(){ if(location.hash === '#quick') bootSkip(); });


;(function(){ var d={}; var ns=['isLateMap','partSetOf','isPartName','partSetState','synthSet','synthCardHTML','econMode','econDef','setEcon','museumTicketRows','applyEconParam','ECON_MODES','TITLE_NAME', 'ac', 'acceptBlackGo', 'achCheck', 'activeBonds', 'advanceStocks', 'afterAI', 'ageOf', 'aiRound', 'allIn', 'auctionCleanup', 'auctionLot', 'auctionWins', 'banner', 'bigAuctionAvail', 'bigBidOpen', 'bigLot', 'bigTierOf', 'birthday', 'boardData', 'boardHTML', 'bootCommit', 'bootEnter', 'bootGender', 'bootPickSlot', 'bootResume', 'bootSkip', 'bootStart', 'bootWipe', 'boxCap', 'boxIco', 'boxPsOf', 'buildStocks', 'buyConfirmEstate', 'buyEstate', 'canUnlock', 'celebrate', 'checkMilestones', 'checkTalentUnlocks', 'checkTitles', 'chooseTalent', 'closeMask', 'closeOutDay', 'closeSummary', 'clues', 'collectDonate', 'collectModal', 'collectSell', 'collectStore', 'commCheck', 'commCur', 'commTxt', 'curSlot', 'daysToAuction', 'delistCheck', 'delistNoticeHTML', 'dexCount', 'dexDiscover', 'dexGoal', 'dexKeyOf', 'dexRw', 'dexSource', 'distGo', 'distPay', 'divBonus', 'doDelist', 'donateStore', 'donateSwap', 'drawKline', 'earlyStage', 'endAuction', 'ensurePool', 'eq', 'equipTitle', 'esc', 'estateHold', 'exhCloseTick', 'exhDone', 'exhGo', 'exhOf', 'exhReady', 'exhRun', 'expandStore', 'fakeBaseOf', 'feeBrief', 'feeLineOf', 'feeOf', 'feeSheet', 'findDexItem', 'fixerMult', 'flash', 'fmtSh', 'fortActive', 'fortAuc', 'fortBox', 'fortMul', 'fortuneDef', 'fortuneName', 'freshState', 'fundDaysOf', 'fundFeeHint', 'fundOpLeft', 'fundSellRate', 'genBoxLoot', 'genGiftLoot', 'genPaint', 'getAvatars', 'giftArt', 'giftScale', 'grandPrize', 'grantGift', 'hasBond', 'hasTalent', 'hideBoot', 'hlTxt', 'holdDayChg', 'holdSellable', 'holdSharesOf', 'holdValueOf', 'hood', 'iconMuseum', 'invHoldValue', 'invOpLeft', 'investUnlocked', 'isAuctionDay', 'isClosed', 'isPaintObj', 'itemArt', 'layoutPark', 'leaveScene', 'lifeGo', 'lifeTick', 'loadGame', 'mapBg', 'mapCardsHtml', 'mapCondItems', 'mapCondText', 'mapIconSvg', 'mapLotK', 'mapProgress', 'mapToggleBar', 'marketHist', 'marketWord', 'maybeCommission', 'minInc', 'money', 'money2', 'museumCheck', 'museumHas', 'museumHasSame', 'museumTicketOf', 'netWorth', 'newGame', 'newsFeedPush', 'nextDay', 'openAch', 'openAlbum', 'openBox', 'openDexItem', 'openMapPicker', 'openRound', 'openTalentPanel', 'openTitles', 'openWardrobe', 'paintNews', 'paintPrices', 'paintSessBar', 'parkTap', 'pctStr', 'pickBox', 'pickTalent', 'pityState', 'playerBid', 'playerPass', 'poolTier', 'prevKey', 'probeBox', 'probeClue', 'probeCost', 'probeUp', 'probeUpCost', 'ptsCap', 'quickSell', 'rainClose', 'rainEnd', 'rainGo', 'rainOpen', 'rainQuit', 'readSlot', 'refreshFinAvg', 'refreshTalentPanel', 'regimeSpan', 'relistStock', 'renameAsk', 'renameGo', 'renderAch', 'renderAll', 'renderAuction', 'renderCourier', 'renderHall', 'renderInvest', 'renderMarket', 'renderMe', 'renderMoney', 'renderMuseum', 'renderStore', 'rent', 'resetGame', 'resetGo', 'resumeGame', 'revealLot', 'rollBigMult', 'rollBigTier', 'rollBlack', 'rollDailyEvent', 'rollFortune', 'rollGrade', 'rollLotMult', 'rollMarket', 'rollMarketDay', 'rollOffers', 'rollPool', 'rollSecRegime', 'rollStockTrend', 'saveGame', 'say', 'sceneSub', 'seasonOf', 'secBias', 'secDayChg', 'secDrift', 'secIndexHist', 'secInit', 'secLocked', 'secMom', 'secMood', 'secPrevOf', 'secRestore', 'secSnapshot', 'sellEstate', 'sellMultJunk', 'sellPrice', 'sellStore', 'sellToVisitor', 'sellVal', 'sessOf', 'sessPhase', 'setBonusOf', 'setCheckAnnounce', 'setCountOf', 'setDefOf', 'setDone', 'setDoneCount', 'setGender', 'setNeed', 'setOutfit', 'setTheme', 'settleDay', 'settleInvests', 'sfx', 'showBlack', 'showBoot', 'showFortune', 'slipOf', 'slotWorth', 'spawnRainBox', 'startAuction', 'startBoxRain', 'stnTap', 'stockTick', 'stockTickOn', 'storyTick', 'streakState', 'streetGo', 'switchMap', 'switchTab', 'talCardHTML', 'talentUpCost', 'tapMap', 'tickStock', 'tickerCelebrate', 'tickerShow', 'ticketPay', 'toggleSound', 'toggleTalent', 'tone', 'tradeGo', 'tradeGoAmt', 'tradeMaxAmt', 'tradePreview', 'tradeQuote', 'tradeSec', 'tradeSetAmt', 'tryGrandShow', 'uniqBaseRatio', 'uniqCardHTML', 'uniqCashOf', 'uniqCostOf', 'uniqEst', 'uniqLose', 'uniqMul', 'uniqOf', 'uniqOfName', 'uniqOffer', 'uniqPool', 'uniqState', 'uniqSync', 'uniqTicketOf', 'uniqWhere', 'unlockHK', 'unlockMap', 'unlockUS', 'updateBoard', 'upgrade', 'upgradeProbe', 'upgradeTalent', 'useFundOp', 'useProbe', 'useSkill', 'waitRound', 'weightedPick', 'winAuction', 'writeSlot', 'zhouGo', 'zhouLoot']; for(var i=0;i<ns.length;i++){ try{ d[ns[i]]=eval(ns[i]); }catch(e){} } var vs=['$', 'PART_SETS','MIL_CATS','BASE_CATS','LATE_MAPS', 'A', 'A2', 'AC', 'ACH_DEFS', 'AI_TYPES', 'ALL_SEC', 'ART', 'AUCTION_EVERY', 'AUCTION_Q', 'AUCTION_SCENES', 'AVATARS', 'BIG_PUSH', 'BIG_TIERS', 'BLACK_SWANS', 'BONDS', 'BOOT_SLOT', 'BOX_PS_PTS', 'BOX_PS_PTS_BIG', 'BOX_TIERS', 'C', 'CATS', 'CHARS', 'CHARS_F', 'COMM_POOL', 'COURIER_POOL', 'CUR_KEY', 'D', 'DEX_CLASS', 'DEX_LIST', 'DEX_STORY', 'ERAS', 'ESTATE_TYPES', 'EXHIBITS', 'F', 'FEE_PLAN', 'FLASH_POOL', 'FORTUNES', 'FORT_DAYS', 'FUND_KINDS', 'FUND_PLAN', 'GRADES', 'GRADE_P', 'H', 'IMG', 'INV_FUND_OPS', 'INV_TAB', 'ITEM_CATS', 'JUNKS', 'L', 'LIFE_EVENTS', 'LOOT_V18', 'M', 'MAPS', 'MAP_ALIAS', 'MAP_ART', 'MAP_BG', 'MAP_ORDER', 'MAP_PREV', 'MASK_CLOSABLE', 'MILESTONES', 'NEWS_DOWN', 'NEWS_UP', 'OUTFITS', 'P', 'PACK_SCENES', 'PAINTERS', 'PAINT_DIRECT', 'PAINT_TITLES', 'PARK_DESC', 'PARK_HOTS', 'PHOTO', 'PPRE', 'PROBES', 'R', 'RAIN', 'RAIN_CASH_MAX', 'ROLE_META', 'RULES', 'S', 'SAVE_KEY', 'SCENE_NAMES', 'SCENE_SUBS', 'SCENE_TABS', 'SEASONS', 'SECTORS', 'SEC_META', 'SEC_WORDS', 'SET_DEFS', 'SKILLS', 'SLOT_KEYS', 'ST', 'START_MONEY', 'STN_SHORT', 'STOCK_SUF', 'T', 'TABS', 'TALENTS', 'TALENT_LV_COST', 'TICKS_PER_DAY', 'TIER_ORD', 'TITLES', 'TITLE_RAR', 'U', 'UNIQUES', 'UNIQ_TIP', 'W', '_A', '_TIER', '_am', '_avs', '_f', '_fd', '_genBoxLoot0', '_lm', '_lm2', '_logCleaned', '_logRaw', '_q', '_tickTimer', 'a', 'act', 'add', 'after', 'agLv', 'ai', 'aiEst', 'aiRow', 'ais', 'alive', 'aliveN', 'all', 'am', 'amt', 'apLv', 'arr', 'asset', 'aucV', 'avail', 'b', 'back', 'badge', 'base', 'baseErr', 'baseV', 'bb', 'before', 'beta', 'bias', 'bid', 'big', 'bigIdx', 'bondHit', 'bonds', 'boost', 'box', 'boxes', 'bt', 'bull', 'buy', 'bw', 'c', 'c1', 'c2', 'c3', 'c4', 'c5', 'can', 'cands', 'cap', 'capMult', 'capRaw', 'card', 'cash', 'cashV', 'cast', 'cat', 'catHue', 'catKey', 'catOf', 'cats', 'cc', 'ce', 'ceiling', 'cev', 'chars', 'chg', 'ck', 'clone', 'closeRound', 'closedNow', 'cls', 'clues', 'col', 'coldA', 'cols', 'comHtml', 'comm', 'cond', 'conds', 'conf', 'cost', 'costTxt', 'courierV', 'ctx', 'cur', 'cw', 'd', 'd0', 'd30', 'dHtml', 'data', 'day', 'dayChg', 'dc', 'dec', 'detail', 'dev', 'dexC', 'disc', 'distV', 'div', 'done', 'doneN', 'drift', 'dw', 'e', 'el', 'era', 'err', 'est', 'ev', 'evHtml', 'evs', 'f', 'fat', 'fee', 'feeHtml', 'feeRows', 'filled', 'fin', 'fine', 'fk', 'fl', 'fl2', 'flag', 'floor', 'floorR', 'floors', 'forcedEarly', 'fortuneCard', 'from', 'frozen', 'fs', 'full', 'g', 'gBoost', 'gain', 'gd', 'get', 'gone', 'got', 'grid', 'gross', 'guard', 'h', 'hard', 'have', 'he', 'heat', 'held', 'here', 'hi', 'hist', 'hit', 'hle', 'hold', 'holdV', 'home', 'hotA', 'hotList', 'hpl', 'hsK', 'html', 'hue', 'i', 'idx', 'idxs', 'inp', 'int', 'intro', 'invHtml', 'isBuy', 'isFund', 'isPrint', 'isScene', 'isSel', 'isTrue', 'it', 'items', 'iv', 'j', 'junk', 'k', 'key', 'kind', 'last', 'lead', 'leadAi', 'left', 'leftAt', 'legacy', 'legendN', 'len', 'lim', 'list', 'lock', 'lockTxt', 'locked', 'logCard', 'logs', 'loot', 'lot', 'lp', 'lv', 'm', 'mag', 'main', 'mask', 'max', 'maxAmt', 'mck', 'me', 'mh', 'mine', 'miss', 'mk', 'mkt', 'mm', 'moved', 'mult', 'musV', 'mv', 'mw', 'n', 'name', 'name2', 'nb', 'need', 'neg', 'net', 'next', 'nextAucDay', 'nm', 'nmEl', 'now', 'nowF', 'np', 'nw', 'nwv', 'o', 'offer', 'ok', 'old', 'oldSh', 'oldT', 'on', 'opened', 'order', 'othV', 'out', 'own', 'ownC', 'ox', 'p', 'p0', 'pad', 'passTxt', 'pb', 'pct', 'pe', 'pf', 'ph', 'phC', 'phN', 'pick', 'pityUsed', 'pool', 'poor', 'pr', 'prev', 'prevStreak', 'price', 'probed', 'profit', 'prog', 'ps', 'pshowDef', 'pts', 'pu', 'push', 'put', 'putU', 'pv', 'px', 'py', 'q', 'r', 'rank', 'rar', 'raw', 'redHtml', 'ref', 'rentV', 'rep', 'rescue', 'rescueIdx', 'rg', 'risk', 'risky', 'rnd', 'role', 'row', 'rows', 'rp', 'run', 'rw', 's', 'sP', 'scan', 'sd', 'seal', 'sec', 'secFee', 'secLock', 'secN', 'secs', 'seed', 'seen', 'segs', 'sel', 'sf', 'sg', 'sh', 'sh0', 'shock', 'shownMoney', 'sig0', 'sk', 'slip', 'slipTxt', 'sn', 'snap', 'solo', 'sp', 'span', 'spark', 'spawned', 'special', 'src', 'st', 'stalled', 'stat', 'step', 'stepR', 'stocks', 'storeV', 'sum', 'sv', 'sw', 't', 't3', 'tagC', 'tagCls', 'take', 'tal', 'target', 'tax', 'team', 'teamNames', 'tf', 'tgt', 'tick', 'tickerLockUntil', 'tit', 'tk', 'tot', 'totHold', 'total', 'totalRent', 'tp', 'tpl', 'tt', 'ttNow', 'tv', 'tw', 'txt', 'u', 'um', 'unlocked', 'up', 'upCost', 'uq', 'uq0', 'uqd', 'uqs', 'used', 'usedCat', 'v', 'value', 'view', 'visitor', 'vm', 'w', 'waitDays', 'want', 'warn', 'wasTick', 'watcher', 'wrap', 'wt', 'x', 'x0', 'xx', 'y', 'yp', 'yr']; for(var j=0;j<vs.length;j++){ try{ d[vs[j]]=eval(vs[j]); }catch(e){} } if(typeof __ctx==="object"&&__ctx){ __ctx.dump=d; } })();
};