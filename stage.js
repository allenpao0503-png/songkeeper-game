/* 舞台：圖檔、場景、角色動畫、透視軌道、光束與戰鬥資訊。素材在 img/，換圖只要覆蓋同名檔案。 */
// 圖檔分三批：開場必要的先載，兩個王國的在背景載，進關卡前確認到齊
// IMG 是「用到才載」的圖庫：畫面要用、但還沒載入的圖會自動補載
const RAW = {}, asked = {}, IMG = new Proxy(RAW, { get(o, k) { const v = o[k]; if (v || typeof k !== 'string' || !KNOWN.has(k)) return v; const n = performance.now(); if (!(n - asked[k] < 6000)) { asked[k] = n; loadImg(k); } return v; } }), IMG_SETS = {
  open: ['op_land', 'op_1', 'op_2', 'op_3', 'op_4', 'op_5', 'op_dark', 'op_f', 'op_m', 'op_mt', 'op_go', 'logo2', 'a_fb1', 'a_mb1', 'op_bad', 'nm1', 'nm2', 'nm3', 'nm4'],
  base: ['ti_bg', 'bg_title', 'back', 'bg_chapel', 'cg4', 'cg1', 'rs1', 'p2', 'h_m', 'h_f', 'av_note'],
  common: ['girl', 'bean'],
  classical: [...'n0 n1 n2 n3 k0 k1 k2 k3 on h_st h_en flick power perf great burst amp x4 wing gauge'.split(' ').map(x => 'ct_' + x), 'cg2', 'cg3', 'p4', 'k_note', 'k_pup', 'k_guard', 'k_boss', 'k_bossb', 'k_bossc', 'k_down', 'k_gold', 'kq_slash', 'kq_note', 'kq_baton', 'kq_wall', 'kq_storm', 'av_chaos', 'av_pup', 'av_guard', 'av_b2', 'heart'],
  rock: ['fx_rs1', 'fx_rs2', 'fx_rs3', 'fx_rs4', 'fx_rk_light', 'rs2', 'rs3', 'rs4', 'rk_light', 'rk_pano', 'rk_drum', 'rk_drum2', 'rk_gtr', 'rk_gtr2', 'rk_synth', 'rk_synth2', 'rk_hound', 'rk_hound2', 'rk_beast', 'rk_down', 'rk_gold', 'rk_av_drum', 'rk_av_gtr', 'rk_av_synth', 'rk_av_hound', 'rk_av_beast', 'rk_core_on', 'nt_n0', 'nt_n1', 'nt_n2', 'nt_n3', 'nt_k0', 'nt_k1', 'nt_k2', 'nt_k3', 'nt_on', 'nt_h_st', 'nt_h_en', 'nt_flick', 'nt_power', 'nt_perf', 'nt_great', 'nt_burst', 'nt_amp', 'nt_x4', 'p_orb', 'p_blade', 'p_pulse', 'p_ring', 'p_met', 'p_beam', 'p_shock', 't_medal', 't_chest', 't_gem']
  ,
  electronic: ['fx_ns1', 'fx_ns2', 'fx_ns3', 'fx_ns4', 'ns1', 'ns2', 'ns3', 'ns4', 'nd_light', 'nd_pic', 'nd_bat', 'nd_bunny', 'nd_bear', 'nd_sprite', 'nd_boss', 'nd_boss2', 'nd_down', 'nd_gold', 'nd_av_bat', 'nd_av_bunny', 'nd_av_bear', 'nd_av_sprite', 'nd_av_boss', 'nd_core_on', 'ne_n0', 'ne_n1', 'ne_n2', 'ne_n3', 'ne_k0', 'ne_k1', 'ne_k2', 'ne_k3', 'ne_on', 'ne_h_st', 'ne_h_en', 'ne_flick', 'ne_power', 'ne_perf', 'ne_great', 'ne_burst', 'ne_amp', 'ne_x4', 'np_orb', 'np_bolt', 'np_ring', 'np_las', 'np_met', 'np_beam', 'np_disc', 'np_bar']
,
  folk: ['fx_ws1', 'fx_ws2', 'fx_ws3', 'fx_ws4', 'ws1', 'ws2', 'ws3', 'ws4', 'op_4', 'wd_pic', 'wd_m1', 'wd_m2', 'wd_m3', 'wd_m4', 'wd_d1', 'wd_d2', 'wd_d3', 'wd_d4', 'wd_boss', 'wd_boss2', 'wd_down', 'wd_gold', 'wd_joy', 'wd_av1', 'wd_av2', 'wd_av3', 'wd_av4', 'wd_avb', 'wd_core_on', 'wq_1', 'wq_2', 'wq_3', 'wq_4', 'wp_rock', 'wp_quake', 'wp_beam', 'wp_mono', 'we_n0', 'we_n1', 'we_n2', 'we_n3', 'we_k0', 'we_k1', 'we_k2', 'we_k3', 'we_on', 'we_h_st', 'we_h_en', 'we_flick', 'we_power', 'we_perf', 'we_great', 'we_burst', 'we_amp', 'we_x4']
,
  latin: ['fx_ls1', 'fx_ls2', 'fx_ls3', 'fx_ls4', 'ls1', 'ls2', 'ls3', 'ls4', 'ld_light', 'ld_pic', 'ld_m1', 'ld_m1b', 'ld_d1', 'ld_m2', 'ld_m2b', 'ld_d2', 'ld_m3', 'ld_m3b', 'ld_d3', 'ld_m4', 'ld_m4b', 'ld_d4', 'ld_boss', 'ld_boss2', 'ld_down', 'ld_gold', 'ld_av1', 'ld_av2', 'ld_av3', 'ld_av4', 'ld_avb', 'ld_core_on', 'lp_spear', 'lp_jag', 'lp_vor', 'lp_fis', 'lp_1a', 'lp_1b', 'lp_2a', 'lp_2b', 'lp_3a', 'lp_3b', 'lp_4a', 'lp_4b', 'le_n0', 'le_n1', 'le_n2', 'le_n3', 'le_k0', 'le_k1', 'le_k2', 'le_k3', 'le_on', 'le_h_st', 'le_h_en', 'le_flick', 'le_power', 'le_perf', 'le_great', 'le_burst', 'le_amp', 'le_x4']
}, IMG_LIST = IMG_SETS.base;
// 一次最多抓 8 張；每張 10 秒沒回應就重抓，最多 3 次。回傳沒抓到的檔名
let imgBusy = 0; const imgWait = [], imgGo = () => { while (imgBusy < 8 && imgWait.length) { imgBusy++; imgWait.shift()().finally(() => { imgBusy--; imgGo(); }); } };
// 按鍵圖每組 19 張打包成一個檔（一個版本能放的檔案數有限）
const PACK = /^(nt|ne|we|le|ct|u[1-6])_/, packs = {};
const getPack = p => packs[p] ??= (async () => { const c = new AbortController(), id = setTimeout(() => c.abort(), 60000); try { const r = await fetch(`pack/${p}.json`, { signal: c.signal }); if (!r.ok) throw 0; return await r.json(); } catch { packs[p] = undefined; return null; } finally { clearTimeout(id); } })();
async function packImg(k) {
  const d = (await getPack(k.match(PACK)[1]))?.[k]; if (!d) return false;
  try { const b = atob(d), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); RAW[k] = await createImageBitmap(new Blob([u], { type: 'image/webp' })); return true; } catch {}
  return new Promise(ok => { const i = new Image(); i.onload = () => { RAW[k] = i; ok(true); }; i.onerror = () => ok(false); i.src = 'data:image/webp;base64,' + d; });
}
const tagImg = (k, n) => new Promise(ok => { const i = new Image(), end = v => { clearTimeout(id); i.onload = i.onerror = null; ok(v); }, id = setTimeout(() => { i.src = ''; end(false); }, 10000); i.onload = () => { RAW[k] = i; end(true); }; i.onerror = () => end(false); i.src = 'img/' + k + '.webp' + (n === 1 ? '?r=1' : ''); });
// 王國的圖用 ImageBitmap：換關時可以馬上還回記憶體（<img> 解壓縮後的資料，瀏覽器會一直留著）
async function bmpImg(k, n) {
  const c = new AbortController(), id = setTimeout(() => c.abort(), 10000);
  try { const r = await fetch('img/' + k + '.webp' + (n === 1 ? '?r=1' : ''), { signal: c.signal }); if (!r.ok) return false; const b = await createImageBitmap(await r.blob()); if (RAW[k]) b.close(); else RAW[k] = b; return true; } catch { return n < 2 ? false : tagImg(k, n); } finally { clearTimeout(id); }
}
const oneImg = (k, n) => PACK.test(k) ? packImg(k) : !window.createImageBitmap ? tagImg(k, n) : bmpImg(k, n);
const flying = {}, loadImg = k => RAW[k] ? Promise.resolve(true) : flying[k] ??= new Promise(ok => { imgWait.push(async () => { let v = !!RAW[k]; for (let n = 0; n < 3 && !v; n++) { if (n) await new Promise(r => setTimeout(r, 400 * n)); v = await oneImg(k, n); } delete flying[k]; ok(v); }); imgGo(); });
const loadList = async (l, tick) => (await Promise.all(l.map(async k => { const v = await loadImg(k); tick?.(); return v ? null : k; }))).filter(Boolean);
// 冥界城堡：每一關自己一組，音符沿用對應王國的造型
for (const [id, ui, l] of [['uw_1', 'u1_', 'ub1 uz1 uz1b uz1d uz_av1 uq_pipe'], ['uw_2', 'u2_', 'ub2 uz2 uz2b uz2d uz_av2 uq_axe p_met'], ['uw_3', 'u3_', 'ub3 uz3 uz3b uz3d uz_av3 uq_rocket'], ['uw_4', 'u4_', 'ub4 uz4 uz4d uz_av4 uq_soul'], ['uw_5', 'u5_', 'ub5 uz5 uz5b uz5d uz_av5 uq_mace lp_vor'], ['uw_boss', 'u6_', 'ub6 uz6 uz6b uz6d uz7 uz_av6 uq_beam uq_staff uq_spear uq_orb st_meet_b st_meet_g st_turn'], ['uw_boss2', 'u6_', 'ub6 uz7 uz7b uz7d uz6d uz_av7 uq_core uq_met uq_pil uq_rift uz1 uz2 uz3 uz4 uz5 st_beast_b st_beast_g st_yield st_gold st_break st_land']]) { const L = l.split(' '); IMG_SETS[id] = [...L, 'fx_' + L[0], 'st_rise_b', 'st_rise_g', ...'n0 n1 n2 n3 k0 k1 k2 k3 on h_st h_en flick power perf great burst amp x4'.split(' ').map(x => ui + x)]; }
const KNOWN = new Set(Object.values(IMG_SETS).flat()), loadImages = tick => loadList(IMG_LIST, tick), loadSet = k => loadList(IMG_SETS[k]);
// 先把圖解壓縮好，遊玩中第一次出現時才不會頓一下
const decodeAll = l => Promise.all(l.map(k => RAW[k]?.decode?.().catch(() => {})));
// 真正釋放一張圖：只刪掉名字的話，手機的記憶體不會馬上還回來
function dropImg(k) { const i = RAW[k]; if (!i) return; delete RAW[k]; delete asked[k]; if (i.close) i.close(); else { i.onload = i.onerror = null; i.removeAttribute('src'); } }
// 進入某個王國時，放掉其他王國的圖，避免手機記憶體不足
function keepOnly(names) { const keep = new Set(['p2', 'h_m', 'h_f', 'av_note', ...IMG_SETS.common, ...names]); for (const k of Object.keys(RAW)) if (!keep.has(k)) dropImg(k); for (const p in packs) delete packs[p]; Stage.purge(); }
const Stage = (() => {
  const cv = document.getElementById('cv'), cx = cv.getContext('2d', { alpha: false }), FONT = '"Noto Sans TC","PingFang TC","Noto Sans CJK TC",sans-serif';
  const LC = ['#46d6ff', '#ff70a0', '#ffce46', '#be7aff'], LG = ['70,214,255', '255,112,160', '255,206,70', '190,122,255'];
  // 各王國的配色：底色、軌道底、資訊框、框線、小節線
  const THEMES = { classical: { nv: '#0b1630', lane: '#0a1024', hud: '#141a34e6', line: '#ffd98a', fret: '255,222,160', lg: LG.slice(), pick: 1, nt: 'ct_', ns: 1.16, ps: 1, holy: 1, slab: ['#141a2c', '#4a4a5c', '255,214,120'], fr: [-.62, .56, .5, 2.3] }, rock: { nv: '#150a12', lane: '#0f0a18', hud: '#0d1730e6', line: '#5fe3ff', fret: '255,196,140', lg: ['70,214,255', '255,106,172', '255,206,70', '190,112,255'], pick: 1, nt: 'nt_', slab: ['#1a0d12', '#3b2226', '255,130,50'], fr: [-Math.PI / 2, .72, .5, 1.75] },
    folk: { nv: '#0c1614', lane: '#0a1512', hud: '#10261ee6', line: '#b8f0a0', fret: '214,190,130', lg: ['90,232,170', '255,110,165', '255,206,70', '190,112,255'], pick: 1, nt: 'we_', slab: ['#1a1410', '#3b3222', '150,240,190'], fr: [-Math.PI / 2, .66, .5, 2.7] },
    latin: { nv: '#1a0a1c', lane: '#150a1a', hud: '#2a1030e6', line: '#ffd27a', fret: '255,200,140', lg: ['70,226,190', '255,104,140', '255,206,70', '170,112,255'], pick: 1, nt: 'le_', ns: 1.3, ps: .74, slab: ['#1a0d1a', '#4a2240', '255,190,90'], fr: [-Math.PI / 2, .55, .5, 2.6] },
    electronic: { nv: '#0c0a22', lane: '#0a0a20', hud: '#0c1436e6', line: '#5fe3ff', fret: '150,190,255', lg: ['70,230,255', '255,96,200', '255,206,70', '180,112,255'], pick: 1, nt: 'ne_', slab: ['#0c0f2a', '#1b2452', '90,225,255'], fr: [-1.1, .5, .42, 2.5] } };
  for (const [id, k, c] of [['uw_1', 'electronic', ['#0b1024', '#0a0e20', '#101a38e6', '#bcd8ff', '#1a2138', '#4a5678', '170,205,255']], ['uw_2', 'rock', ['#150a0a', '#120909', '#241012e6', '#ffb27a', '#1a0d0c', '#3b2420', '255,130,50']], ['uw_3', 'electronic', ['#0a0920', '#09081c', '#120f38e6', '#7df0ff', '#0c0f2a', '#1b2452', '90,225,255']], ['uw_4', 'folk', ['#0b1413', '#091211', '#10231fe6', '#9ff0cf', '#121a16', '#33423a', '130,240,190']], ['uw_5', 'latin', ['#0c1024', '#0c0e20', '#1c1a3ce6', '#ffd27a', '#1a1622', '#4a3c40', '255,190,90']], ['uw_boss', 'electronic', ['#120a1c', '#0f0918', '#24102ee6', '#ffcf8a', '#1a1220', '#3c2c42', '255,120,110']], ['uw_boss2', 'electronic', ['#170809', '#13070a', '#2a0d12e6', '#ff9a7a', '#1c0f12', '#42242a', '255,90,60']]]) THEMES[id] = { ...THEMES[k], nv: c[0], lane: c[1], hud: c[2], line: c[3], slab: c.slice(4), lg: ['70,226,220', '255,104,176', '255,206,70', '176,116,255'], pick: 1, nt: 'u' + (id.startsWith('uw_boss') ? 6 : id[3]) + '_', ns: 1.26, ps: 1, fr: [-Math.PI / 2, .58, .5, 2.3] };
  let TH = THEMES.classical;
  function theme(k) { const n = THEMES[k] || THEMES.classical; if (n === TH) return; TH = n; n.lg.forEach((c, i) => { LG[i] = c; LC[i] = `rgb(${c})`; }); for (const id in cache) if (/^(lanes|note|g\d)/.test(id)) delete cache[id]; }
  let W = 0, H = 0, D = 1, land = true, cache = {}, L = {}, inset = { t: 0, l: 0, r: 0 };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = t => 1 - (1 - t) ** 3;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  // 畫質：1 → .75 → .55；這台裝置降過就記住，下次直接從順的開始
  const qGet = () => { try { return +localStorage.getItem('songkeeper.ql') || 1; } catch { return 1; } }, qSet = v => { try { localStorage.setItem('songkeeper.ql', v); } catch {} };
  let QL = qGet(), lite = false; window.__ql = QL;
  const lower = () => { if (QL <= .55 || D <= .8) return false; QL = QL > .8 ? .75 : .55; window.__ql = QL; qSet(QL); size(); return true; }, setLite = (on, reset) => { lite = on; if (reset) { QL = 1; qSet(1); } if (on && QL > .75) QL = .75; window.__ql = QL; size(); };
  function size() {
    const b = document.getElementById('app').getBoundingClientRect(); W = b.width; H = b.height; D = Math.min(devicePixelRatio || 1, 2) * QL; cv.width = W * D; cv.height = H * D; land = W > H; for (const k in cache) if (cache[k]?.getContext) cache[k].width = cache[k].height = 0; cache = {}; for (const c of tc?.values?.() || []) c.width = c.height = 0; tc = new Map();
    const cs = getComputedStyle(document.documentElement), px = v => { const e = document.createElement('i'); e.style.cssText = `position:absolute;width:var(${v})`; document.body.append(e); const w = e.offsetWidth; e.remove(); return w; }; inset = { t: px('--st'), l: px('--sl'), r: px('--sr') };
  }
  // 軌道幾何：上窄下寬的梯形
  const fi = i => L.fam ? i * (TH.pick ? 1 : 3) : i;
  function layout(fam, wide) { // wide：場景滿版（搖滾國）
    const g = { fam, wide, n: fam ? 2 : 4 };
    if (land) Object.assign(g, fam ? { top: H * .5, tw: W * .075, bw: W * .43, line: H * .86 } : { top: H * .5, tw: W * .2, bw: Math.min(W * .98, H * 1.9), line: H * .86 });
    else Object.assign(g, fam ? { top: H * .44, tw: W * .22, bw: W * .92, line: H * .69 } : { top: H * .44, tw: W * .46, bw: W * 1.02, line: H * .85 });
    g.bot = fam && !land ? H * .75 : H; g.foot = land ? H * .515 : H * .43; g.ch = land ? Math.min(H * .335, W * (W / H < 1.35 ? .25 : .2)) : Math.min(H * .21, W * .42); // 遠景：角色縮小、站開
    if (fam) g.btn = land ? [[W * .17, H * .82], [W * .83, H * .82]] : [[W * .26, H * .87], [W * .74, H * .87]], g.br = land ? Math.min(W * .125, H * .25) : W * .21;
    g.hx = land ? W * (W / H < 1.35 ? .2 : .235) : W * .2; g.fx = land ? W * .77 : W * .79; g.bx = land ? W * (W / H > 1.5 ? .635 : .77) : W * .81; // 橫放時避開右上血條
     g.bf = g.foot; return L = g;
  }
  const wAt = y => lerp(L.tw, L.bw, (y - L.top) / (L.bot - L.top)), xAt = (i, y) => W / 2 + (i / L.n - .5) * wAt(y), laneC = (i, y) => xAt(i + .5, y);
  const K = 2.1, persp = u => u <= 0 ? 0 : u < 1 ? u / (u + (1 - u) * K) : 1 + (u - 1) * K * .8, yAt = u => L.top + (L.line - L.top) * persp(u);
  // 快取圖：縮放、染色
  // 每張動作圖只留一份（不夠大才重做一次），放大縮小都用同一份；以前每個尺寸各做一份，攻擊時會卡，記憶體也越積越多
  function spr(k, h, tint) { const id = k + '|' + (tint || ''), q = tint ? .6 : 1; let c = cache[id]; if (c && h <= c.h * 1.12) return c; const i = IMG[k]; if (!i) return null; if (c) c.width = c.height = 0; const hh = h * 1.06, w = hh * i.width / i.height; c = mk(w * D * q, hh * D * q); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); } c.r = i.width / i.height; c.h = hh; return cache[id] = c; }
  function put(k, x, foot, h, o = {}) { const c = spr(k, h, o.tint); if (!c) return; cx.save(); cx.globalAlpha = o.a ?? 1; if (o.add) cx.globalCompositeOperation = 'lighter'; cx.translate(x, foot); if (o.rot) cx.rotate(o.rot); if (o.skew) cx.transform(1, 0, o.skew, 1, 0, 0); cx.scale((o.flip ? -1 : 1) * (o.sx ?? 1), o.sy ?? 1); const cw = h * c.r; cx.drawImage(c, -cw * (o.ax ?? .5), -h, cw, h); cx.restore(); }
  function glow(rgb) { const id = 'g' + rgb; if (cache[id]) return cache[id]; const c = mk(128, 128), g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(.18, `rgba(${rgb},.85)`); q.addColorStop(.5, `rgba(${rgb},.25)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return cache[id] = c; }
  const flare = (x, y, r, rgb, a = 1) => { if (a < .03 || r < 1.5 || x + r < 0 || y + r < 0 || x - r > W || y - r > H) return; cx.save(); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = Math.min(1, a); cx.drawImage(glow(rgb), x - r, y - r, r * 2, r * 2); cx.restore(); };
  // 背景：依高度或寬度填滿，fx 是水平焦點
  function bg(k, h, fx = .5, zoom = 1, dx = 0) { const i = IMG[k]; if (!i) return; const s = Math.max(W / i.width, h / i.height), id = 'bg' + k + h + fx; let c = cache[id]; if (!c) { c = mk(W * D * 1.08, h * D * 1.08); const g = c.getContext('2d'), z = s * D * 1.08; g.imageSmoothingQuality = 'high'; g.drawImage(i, clamp(c.width / 2 - i.width * z * fx, c.width - i.width * z, 0), (c.height - i.height * z) * .5, i.width * z, i.height * z); cache[id] = c; } const w = W * 1.08 * zoom, hh = h * 1.08 * zoom; cx.drawImage(c, (W - w) / 2 + dx, (h - hh) / 2, w, hh); const z = s * 1.08, ox = clamp(W * .54 - i.width * z * fx, W * 1.08 - i.width * z, 0), oy = (h * 1.08 - i.height * z) / 2; return { s: z * zoom, x: ix => (W - w) / 2 + dx + (ox + ix * z) * zoom, y: iy => (h - hh) / 2 + (oy + iy * z) * zoom }; }
  // 舞台式背景：讓圖中的站立面（plat，圖高 1200 為準）剛好落在怪獸腳下
  // 遠景圖（fx_ 開頭）四周都補過景：座標仍以原圖寬 2150 為準，左右各多 430、上方多 420
  function deck(k, plat, foot, h, fx = .5, zoom = 1, dx = 0, a = 1) {
    const far = IMG['fx_' + k], i = far || IMG[k]; if (!i) return null; const u = far ? 1.25 : 1, ox = far ? 430 : 0, oy = far ? 420 : 0, iw = i.width * u, ih = i.height * u, see = far ? (W / H > 1.5 ? 2620 : 2180) : iw / 1.02;
    const s = Math.max(W / see, foot / (plat + oy), h * .7 / ih) * zoom, x = clamp(W / 2 - (ox + (iw - 2 * ox) * fx) * s, W - iw * s, 0) + dx, y = Math.min(0, foot - (plat + oy) * s), id = 'dk' + k, z = Math.min(1, Math.max(.35, s * D * u)); let c = cache[id];
    if (!c && z > .72) c = i; if (!c) { c = mk(i.width * z, i.height * z); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); cache[id] = c; }
    cx.save(); cx.globalAlpha = a; cx.beginPath(); cx.rect(0, 0, W, h); cx.clip(); cx.drawImage(c, x, y, iw * s, ih * s); const e = y + ih * s; if (e < h + 2) { const q = cx.createLinearGradient(0, e - H * .12, 0, e); q.addColorStop(0, TH.nv + '00'); q.addColorStop(1, TH.nv); cx.fillStyle = q; cx.fillRect(0, e - H * .12, W, H * .12 + 1); cx.fillStyle = TH.nv; cx.fillRect(0, e - 1, W, Math.max(0, h - e + 1)); } cx.restore(); return { s, x: q => x + (q + ox) * s, y: q => y + (q + oy) * s };
  }
  // 平放在軌道上的圖：w 寬、sq 壓扁比例
  function lay(k, x, y, w, sq = .56, a = 1, ax = .5, ay = .5, rot = 0) { const i = IMG[k]; if (!i || a <= 0) return; const h = w * i.height / i.width * sq; cx.save(); cx.globalAlpha *= Math.min(1, a); cx.translate(x, y); if (rot) cx.rotate(rot); cx.drawImage(i, -w * ax, -h * ay, w, h); cx.restore(); }
  function textRaw(c2, s, x, y, px, col, o = {}) { c2.font = `${o.w || 900} ${px}px ${FONT}`; c2.textAlign = o.al || 'center'; c2.textBaseline = 'middle'; if (o.max) { const m = c2.measureText(s).width; if (m > o.max) c2.font = `${o.w || 900} ${px * o.max / m}px ${FONT}`; } if (o.st !== null) { c2.lineJoin = 'round'; c2.lineWidth = px * (o.sw || .24); c2.strokeStyle = o.st || '#0a1228'; c2.strokeText(s, x, y); } c2.fillStyle = col; c2.fillText(s, x, y); }
  // 描邊的字很吃繪圖效能：先畫成小圖重複使用；數字拆成一個一個字
  let tc = new Map(), tn = 0;
  function strokeImg(s, px, col, o) {
    const step = Math.max(12, 2 ** (Math.ceil(Math.log2(px) * 3) / 3)), ck = typeof col === 'string' ? col : 'G', id = s + '|' + step.toFixed(1) + ck + (o.st || '') + (o.sw || '') + (o.w || '') + D; let c = tc.get(id); if (c) { tc.delete(id); tc.set(id, c); return c; }
    cx.font = `${o.w || 900} ${step}px ${FONT}`; const m = cx.measureText(s).width, p = step * ((o.sw || .24) / 2 + .1); c = mk((m + p * 2) * D, step * 1.5 * D); const g = c.getContext('2d'); g.scale(D, D); let f = col; if (ck === 'G') { f = g.createLinearGradient(0, step * .25, 0, step * 1.25); f.addColorStop(0, '#fff6cf'); f.addColorStop(.5, '#ffd25e'); f.addColorStop(1, '#f09a2e'); } textRaw(g, s, p, step * .75, step, f, { ...o, al: 'left', max: 0 }); c.m = m / step; c.p = p / step;
    tc.set(id, c); if (tc.size > 140) { const [k0, c0] = tc.entries().next().value; tc.delete(k0); c0.width = c0.height = 0; } return c;
  }
  function text(s, x, y, px, col, o = {}) {
    s = String(s); if (o.st === null || !s || (typeof col !== 'string' && !col._gold) || px > 150 || /rgba/.test(col)) return textRaw(cx, s, x, y, px, col, o); const num = /^[\d,.% SABC+]+$/.test(s) && /\d/.test(s), L0 = (num ? [...s] : [s]).map(q => strokeImg(q, px, col, o)); let w = L0.reduce((q, c) => q + c.m * px, 0); if (o.max && w > o.max) { px *= o.max / w; w = o.max; }
    let X = o.al === 'left' ? x : o.al === 'right' ? x - w : x - w / 2; for (const c of L0) { const hh = px * 1.5; cx.drawImage(c, X - c.p * px, y - hh / 2, hh * c.width / c.height, hh); X += c.m * px; }
  }
  const gold = (y, px) => { const q = cx.createLinearGradient(0, y - px / 2, 0, y + px / 2); q.addColorStop(0, '#fff6cf'); q.addColorStop(.5, '#ffd25e'); q.addColorStop(1, '#f09a2e'); q._gold = true; return q; };
  /* ---------- 粒子 ---------- */
  let ps = [], rings = [], shots = [], motes = [];
  for (let i = 0; i < 26; i++) motes.push({ x: Math.random(), y: Math.random(), v: .012 + Math.random() * .03, p: Math.random() * 7, s: .5 + Math.random(), k: i % 4 });
  const NOTE = ['♪', '♫', '✦', '♬'], NC = ['#ffd98a', '#7fe9ff', '#fff1c4', '#d79bff'];
  function float(t, a = 1, h = H) { for (const m of motes) { const y = ((m.y - t * m.v) % 1 + 1) % 1, x = m.x + Math.sin(t * .6 + m.p) * .02; cx.globalAlpha = a * Math.sin(y * Math.PI) * .85; cx.font = `700 ${11 + m.s * 13}px ${FONT}`; cx.textAlign = 'center'; cx.fillStyle = NC[m.k]; cx.fillText(NOTE[m.k], x * W, y * h); } cx.globalAlpha = 1; }
  function burst(x, y, rgb, n, sp = 1) { for (let i = 0; i < n && ps.length < (lite || QL < 1 ? 50 : 110); i++) { const a = Math.random() * 6.28, v = (50 + Math.random() * 220) * sp; ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, l: .3 + Math.random() * .5, rgb, r: 3 + Math.random() * 6 }); } }
  const ring = (x, y, rgb, r = 60, l = .4, flat = .36) => rings.push({ x, y, rgb, r, l, t: 0, flat });
  // 從武器射向敵人的音箭
  const shoot = (x, y, tx, ty, rgb, o = {}) => shots.push({ x, y, tx, ty, rgb, t: -(o.d || 0), l: o.l || .16, w: o.w || 1, arc: o.arc || 0, cb: o.cb });
  function fx(dt) {
    cx.save(); cx.globalCompositeOperation = 'lighter';
    shots = shots.filter(s => { s.t += dt; if (s.t < 0) return true; const u = Math.min(1, s.t / s.l), pt = q => [lerp(s.x, s.tx, q), lerp(s.y, s.ty, q) - Math.sin(q * Math.PI) * s.arc], [ax, ay] = pt(Math.max(0, u - .45)), [bx, by] = pt(u); const g = cx.createLinearGradient(ax, ay, bx + .01, by); g.addColorStop(0, `rgba(${s.rgb},0)`); g.addColorStop(1, `rgba(${s.rgb},1)`); cx.strokeStyle = g; cx.lineCap = 'round'; for (const [w, al] of [[9, .5], [3.5, 1]]) { cx.globalAlpha = al; cx.lineWidth = w * s.w; cx.beginPath(); cx.moveTo(ax, ay); cx.quadraticCurveTo(...pt(Math.max(0, u - .2)), bx, by); cx.stroke(); } cx.globalAlpha = 1; const r = 16 * s.w; cx.drawImage(glow(s.rgb), bx - r, by - r, r * 2, r * 2); if (u >= 1) { s.cb?.(); return false; } return true; });
    rings = rings.filter(r => { r.t += dt; const u = r.t / r.l; if (u >= 1) return false; cx.globalAlpha = 1 - u; cx.strokeStyle = `rgb(${r.rgb})`; cx.lineWidth = 5 * (1 - u) + 1; cx.beginPath(); cx.ellipse(r.x, r.y, r.r * ease(u), r.r * r.flat * ease(u), 0, 0, 7); cx.stroke(); return true; });
    ps = ps.filter(p => { p.t += dt; if (p.t >= p.l) return false; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g ?? 260) * dt; const r = p.r * (1 - p.t / p.l) * 1.8; cx.globalAlpha = 1 - p.t / p.l; cx.drawImage(glow(p.rgb), p.x - r, p.y - r, r * 2, r * 2); return true; });
    cx.restore();
  }
  const reset = () => { ps = []; rings = []; shots = []; };
  /* ---------- 軌道 ---------- */
  function trap(i, y0, y1) { cx.beginPath(); cx.moveTo(xAt(i, y0), y0); cx.lineTo(xAt(i + 1, y0), y0); cx.lineTo(xAt(i + 1, y1), y1); cx.lineTo(xAt(i, y1), y1); cx.closePath(); }
  function lanesBase() { // 靜態部分只畫一次
    const id = 'lanes' + L.fam + !!L.wide; if (cache[id]) return cache[id]; const c = mk(W * D, H * D), old = cx, g = c.getContext('2d'); g.scale(D, D);
    const q = g.createLinearGradient(0, L.top - 6, 0, L.top + H * .12); q.addColorStop(0, TH.nv + '00'); q.addColorStop(1, TH.nv + 'f2'); if (!(L.wide && land)) { g.fillStyle = q; g.fillRect(0, L.top - 6, W, H - L.top + 6); }
    for (let i = 0; i < L.n; i++) { const rgb = LG[fi(i)], P = (a, b) => { g.beginPath(); g.moveTo(xAt(i, a), a); g.lineTo(xAt(i + 1, a), a); g.lineTo(xAt(i + 1, b), b); g.lineTo(xAt(i, b), b); g.closePath(); }; P(L.top, L.bot); const f = g.createLinearGradient(0, L.top, 0, L.bot); f.addColorStop(0, `rgba(${rgb},.10)`); f.addColorStop(.7, `rgba(${rgb},.26)`); f.addColorStop(1, `rgba(${rgb},.12)`); g.fillStyle = TH.lane + 'd8'; g.fill(); g.fillStyle = f; g.fill(); g.globalCompositeOperation = 'lighter'; const m = i + .5; for (const [w, a] of [[.2, .1], [.05, .3]]) { g.beginPath(); g.moveTo(xAt(m - w / 2, L.top), L.top); g.lineTo(xAt(m + w / 2, L.top), L.top); g.lineTo(xAt(m + w / 2, L.line), L.line); g.lineTo(xAt(m - w / 2, L.line), L.line); g.fillStyle = `rgba(${rgb},${a})`; g.fill(); } g.globalCompositeOperation = 'source-over'; }
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (let i = 0; i <= L.n; i++) { const rgb = TH.holy ? '255,216,140' : i === 0 ? LG[0] : i === L.n ? LG[fi(L.n - 1)] : L.fam ? '200,190,255' : TH.pick ? '210,190,255' : [0, '255,201,60', '214,170,255', '214,130,255'][i]; for (const [w, a] of [[12, .16], [5, .4], [2, 1]]) { g.strokeStyle = `rgba(${rgb},${a})`; g.lineWidth = i === 0 || i === L.n ? w * 1.3 : w * .8; g.beginPath(); g.moveTo(xAt(i, L.top), L.top); g.lineTo(xAt(i, L.bot), L.bot); g.stroke(); } }
    return cache[id] = c;
  }
  function glyph(g, i, x, y, r) { g.beginPath(); if (i === 0) g.arc(x, y, r, 0, 7); else if (i === 1) { g.moveTo(x, y - r * 1.25); g.lineTo(x + r * 1.25, y); g.lineTo(x, y + r * 1.25); g.lineTo(x - r * 1.25, y); g.closePath(); } else if (i === 2) g.rect(x - r * .9, y - r * .9, r * 1.8, r * 1.8); else { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .6 : r * 1.4; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); } }
  // 發光圓環音符（中央形狀不同，方便辨色困難的玩家）
  function noteImg(ci, fam) { const id = 'note' + ci + fam; if (cache[id]) return cache[id]; const c = mk(256, 256), g = c.getContext('2d'), rgb = LG[ci]; const q = g.createRadialGradient(128, 128, 20, 128, 128, 126); q.addColorStop(0, `rgba(${rgb},.95)`); q.addColorStop(.62, `rgba(${rgb},.55)`); q.addColorStop(.8, `rgba(${rgb},.28)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 256, 256); g.fillStyle = `rgb(${rgb})`; g.beginPath(); g.arc(128, 128, 66, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 66, 0, 7); g.stroke(); g.strokeStyle = `rgba(${rgb},.9)`; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 92, 0, 7); g.stroke(); glyph(g, fam ? 3 : ci, 128, 128, fam ? 36 : 25); g.fillStyle = '#fff'; g.fill(); return cache[id] = c; }
  const nr = y => wAt(y) / L.n * (L.fam ? .46 : .43), FL = .42;
  /* 搖滾國：撥片按鍵、撥片音符、雙擊連線、長按音浪、滑動、爆發 */
  function keys(o) {
    cx.globalCompositeOperation = 'source-over'; // 判定線做成吉他琴頸：六條弦與琴格點
    if (TH.holy) { for (const [w, a] of [[9, .22], [3, 1]]) { cx.strokeStyle = `rgba(255,224,150,${a})`; cx.lineWidth = w; cx.beginPath(); cx.moveTo(xAt(-.06, L.line), L.line); cx.lineTo(xAt(L.n + .06, L.line), L.line); cx.stroke(); } } // 聖殿：一條金色光線
    else for (let k = -2; k <= 2; k++) { const y = L.line + k * H * .0085; cx.strokeStyle = k ? 'rgba(255,220,170,.34)' : 'rgba(255,255,255,.95)'; cx.lineWidth = k ? 1 : 2.4; cx.beginPath(); cx.moveTo(xAt(0, y), y); cx.lineTo(xAt(L.n, y), y); cx.stroke(); }
    for (let i = 0; i < L.n; i++) { const x = laneC(i, L.line), r = nr(L.line), c = fi(i), rgb = LG[c], q = (o.now - o.press[i]) / .16, dn = q < 1 || o.held[i] > 0, w = r * (c === 0 ? 2.05 : c === 3 ? 2.3 : 1.72) * (q < 1 ? .84 + q * .16 : dn ? .92 : 1 + o.pulse * .04), sink = q < 1 ? (1 - q) * r * .13 : dn ? r * .05 : 0;
      cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = .3 + o.pulse * .25 + (dn ? .35 : 0); cx.drawImage(glow(rgb), x - r * 1.35, L.line - r * .75, r * 2.7, r * 1.5); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
      cx.fillStyle = 'rgba(8,8,24,.6)'; cx.beginPath(); cx.ellipse(x, L.line, r * .84, r * .47, 0, 0, 7); cx.fill(); lay(TH.nt + 'k' + c, x, L.line + sink, w, .56, dn ? 1 : .94, .5, c === 0 ? .52 : .5); if (q < 1) lay(TH.nt + 'on', x, L.line, r * (2.6 + q * .7), .56, 1 - q); }
    cx.globalCompositeOperation = 'lighter';
  }
  // 聖殿的長按：展開的金色樂譜卷軸，五線譜和音符沿著卷軸流動
  function scroll(n, y0, y1, on, off, o) {
    const m = n.lane + .5, w = L.fam ? .27 : .3, rgb = LG[fi(n.lane)], a = off ? .35 : 1, N = clamp(Math.round((y0 - y1) / 20), 4, 14), X = (k, i) => xAt(m + k + Math.sin(i / N * 5 - o.now * (on ? 5 : 1.6) + n.lane) * .035 * Math.sin(Math.PI * i / N), lerp(y0, y1, i / N)), side = k => { for (let i = 0; i <= N; i++) cx.lineTo(X(k, i), lerp(y0, y1, i / N)); }, line = k => { cx.moveTo(X(k, 0), y0); for (let i = 1; i <= N; i++) cx.lineTo(X(k, i), lerp(y0, y1, i / N)); };
    cx.save(); cx.globalAlpha = a; cx.beginPath(); side(-w); for (let i = N; i >= 0; i--) cx.lineTo(X(w, i), lerp(y0, y1, i / N)); cx.closePath(); const g = cx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, off ? '#5a5a62' : on ? '#ffe9ae' : '#d8ab58'); g.addColorStop(1, off ? '#4a4a52' : on ? '#e2ad54' : '#96702f'); cx.fillStyle = g; cx.fill();
    if (on) { cx.globalCompositeOperation = 'lighter'; cx.fillStyle = `rgba(${rgb},.3)`; cx.fill(); cx.globalCompositeOperation = 'source-over'; }
    cx.strokeStyle = off ? '#ffffff30' : '#fff3cfd0'; cx.lineWidth = 1.2; cx.beginPath(); for (const k of lite ? [-.4, .4] : [-.6, -.2, .2, .6]) line(k * w); cx.stroke(); cx.strokeStyle = off ? '#8a8a94' : `rgb(${rgb})`; cx.lineWidth = 3; cx.beginPath(); for (const k of [-w, w]) line(k); cx.stroke();
    if (!off) { const st = o.calm ? 0 : (o.now * .35) % 1; for (let i = 0; i < 4; i++) { const q = (i + st) / 4, y = lerp(y1, y0, q), z = nr(y) * .62; if (y0 - y1 > z * 3 && z > 6) text('♪♫♩'[i % 3], xAt(m + (i % 2 ? .1 : -.1), y), y, z, '#7a4a12', { st: null }); } } cx.restore();
  }
  function wave(n, y0, y1, on, off, o) {
    if (TH.holy) return scroll(n, y0, y1, on, off, o); // 長按：青到粉的音浪，三股弦加電光
    const m = n.lane + .5, a = off ? .3 : on ? 1 : .85, w = L.fam ? .24 : .27, cy = clamp(Math.round((y0 - y1) / 15), 3, 18), P = (f, ph, amp) => { cx.beginPath(); for (let i = 0; i <= cy; i++) { const y = lerp(y0, y1, i / cy), e = Math.sin(Math.PI * i / cy), x = xAt(m + Math.sin(i * .55 * f + ph + o.now * (on ? 9 : 3)) * amp * w * (.35 + e * .65), y); i ? cx.lineTo(x, y) : cx.moveTo(x, y); } cx.stroke(); };
    const g = cx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, off ? 'rgba(130,140,160,.5)' : `rgba(80,225,255,${a})`); g.addColorStop(1, off ? 'rgba(130,140,160,.4)' : `rgba(255,110,215,${a})`);
    cx.globalAlpha = 1; cx.beginPath(); cx.moveTo(xAt(m - w, y1), y1); cx.lineTo(xAt(m + w, y1), y1); cx.lineTo(xAt(m + w, y0), y0); cx.lineTo(xAt(m - w, y0), y0); cx.closePath(); cx.save(); cx.globalAlpha = on ? .55 : .32; cx.fillStyle = g; cx.fill(); cx.restore();
    cx.save(); cx.globalCompositeOperation = 'lighter'; cx.strokeStyle = g; cx.lineWidth = on ? 5 : 3.4; P(1, 0, 1); P(1.25, 2.1, .9); cx.lineWidth = 2.4; P(.8, 4.2, .75); if (!off) { cx.strokeStyle = `rgba(255,255,255,${on ? .95 : .55})`; cx.lineWidth = on ? 2.4 : 1.4; cx.beginPath(); for (let i = 0; i <= cy; i++) { const y = lerp(y0, y1, i / cy), k = Math.sin(i * 12.9 + Math.floor(o.now * 18) * 7.7) * .55; i ? cx.lineTo(xAt(m + k * w, y), y) : cx.moveTo(xAt(m, y), y); } cx.stroke(); } cx.restore();
    cx.strokeStyle = off ? 'rgba(200,205,220,.3)' : `rgba(255,255,255,.75)`; cx.lineWidth = 1.6; for (const k of [-w, w]) { cx.beginPath(); cx.moveTo(xAt(m + k, y1), y1); cx.lineTo(xAt(m + k, y0), y0); cx.stroke(); }
  }
  // 左右滑動：青色（左）與粉色（右）的雙箭頭，方向一眼看得出來
  function sideNote(d, x, y, r, f, o) {
    const c = d < 0 ? '90,235,255' : '255,120,205', k = o.calm ? 0 : (o.now * 1.8 % 1) * r * .16; flare(x, y, r * 1.5, c, .6 * f); cx.save(); cx.globalAlpha = f; cx.translate(x, y); cx.scale(d, .8); cx.lineJoin = 'round';
    cx.beginPath(); cx.moveTo(-r * .95, -r * .36); cx.lineTo(r * .2, -r * .36); cx.lineTo(r * .2, -r * .72); cx.lineTo(r * 1.08, 0); cx.lineTo(r * .2, r * .72); cx.lineTo(r * .2, r * .36); cx.lineTo(-r * .95, r * .36); cx.lineTo(-r * .66, 0); cx.closePath(); const q = cx.createLinearGradient(-r, 0, r, 0); q.addColorStop(0, `rgba(${c},.35)`); q.addColorStop(1, `rgb(${c})`); cx.fillStyle = '#120a22'; cx.fill(); cx.fillStyle = q; cx.fill(); cx.strokeStyle = '#fff'; cx.lineWidth = Math.max(1.5, r * .09); cx.stroke();
    cx.strokeStyle = '#fff'; cx.lineWidth = Math.max(1.5, r * .13); for (const p of [-.42, -.08]) { cx.beginPath(); cx.moveTo(p * r + k, -r * .24); cx.lineTo(p * r + r * .24 + k, 0); cx.lineTo(p * r + k, r * .24); cx.stroke(); } cx.restore();
  }
  // 連擊：橫跨整個鍵盤的金色光帶，前端是大圓章，寫著還要敲幾下
  function roll(n, y0, y1, on, off, o) {
    const a = off ? .25 : 1, h = y0 - y1, x = W / 2, calm = o.calm, q = cx.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, off ? 'rgba(130,140,160,.35)' : `rgba(255,190,60,${on ? .5 : .36})`); q.addColorStop(1, off ? 'rgba(130,140,160,.1)' : 'rgba(255,90,170,.2)');
    const box = () => { cx.beginPath(); cx.moveTo(xAt(.04, y1), y1); cx.lineTo(xAt(L.n - .04, y1), y1); cx.lineTo(xAt(L.n - .04, y0), y0); cx.lineTo(xAt(.04, y0), y0); cx.closePath(); };
    cx.save(); box(); cx.fillStyle = q; cx.fill(); cx.clip(); cx.globalAlpha = a * .5; cx.lineCap = 'round'; const m = Math.max(6, H * .034), sh = calm ? 0 : (o.now * m * 1.6) % (m * 2); for (let y = y0 + m * 2 - sh; y > y1 - m; y -= m * 2) { const w = Math.max(2, m * .3); cx.strokeStyle = off ? '#8a90a0' : '#ffe39a'; cx.lineWidth = w; cx.beginPath(); cx.moveTo(xAt(0, y), y + m * .9); cx.lineTo(x, y); cx.lineTo(xAt(L.n, y), y + m * .9); cx.stroke(); } cx.restore();
    cx.save(); cx.globalAlpha = a; cx.strokeStyle = off ? '#8a90a0' : '#ffd25e'; cx.lineWidth = 2.6; box(); cx.stroke(); cx.restore();
    const r = nr(y0), b = on ? Math.max(0, 1 - (o.now - (n.bump || -9)) / .12) : 0, z = Math.min(r * (on ? 1.9 : 1.75), (L.line - L.top) * (on ? .46 : .4)) * (1 + b * .16), left = Math.max(0, n.roll - n.cnt), yc = on ? y0 - r * .55 : y0;
    cx.save(); cx.globalAlpha = a; if (!off) flare(x, yc, z * 1.25, '255,190,70', .55 + b * .35); cx.fillStyle = off ? '#3a3f50' : 'rgba(60,16,40,.92)'; cx.strokeStyle = off ? '#8a90a0' : '#ffe39a'; cx.lineWidth = Math.max(2, r * .1); cx.beginPath(); cx.ellipse(x, yc, z * .82, z * .56, 0, 0, 7); cx.fill(); cx.stroke();
    if (on) { cx.strokeStyle = '#fff6cf'; cx.lineWidth = Math.max(3, r * .17); cx.beginPath(); cx.ellipse(x, yc, z * .82, z * .56, 0, -Math.PI / 2, -Math.PI / 2 + 6.283 * Math.min(1, n.cnt / n.roll)); cx.stroke(); }
    if (r > 9) { text(on ? String(left) : '連擊 ' + n.roll, x, yc, on ? z * .8 : z * .42, gold(yc, z * .6), { st: '#4a1230', max: z * 1.45 }); } cx.restore();
  }
  function picks(o) {
    let last = o.next; while (last < o.notes.length && o.notes[last].t <= o.t + o.ap) last++; const Y = n => yAt(1 - (n.t - o.t) / o.ap), fade = y => clamp((y - L.top) / (H * .045), 0, 1);
    for (const n of o.holds) { const end = n.t + n.dur; if (n.hs > 1 && !(n.hs === 3 && end > o.t) || end < o.t - .1 || n.t > o.t + o.ap || o.skip(n)) continue; const on = n.hs === 1, off = n.hs === 3 || (n.st === 2 && !on), y0 = on ? L.line : Y(n), y1 = Math.max(L.top, yAt(1 - (end - o.t) / o.ap)); if (y1 >= y0) continue; if (n.roll) { roll(n, y0, y1, on, off, o); continue; } wave(n, y0, y1, on, off, o); if (end - o.t < o.ap) lay(TH.nt + 'h_en', laneC(n.lane, y1), y1, nr(y1) * 1.75, .56, off ? .4 : 1, .56); if (on) { const r = nr(L.line); flare(laneC(n.lane, L.line), L.line, r * 1.6, LG[fi(n.lane)], .5); lay(TH.nt + 'h_st', laneC(n.lane, L.line), L.line, r * 1.9, .56, 1, .46); } }
    // 同時按的兩顆：用光弦連起來
    for (let i = last - 1; i > o.next; i--) { const a = o.notes[i], b = o.notes[i - 1]; if (Math.abs(a.t - b.t) > .012 || a.st || b.st || o.skip(a)) continue; const y = Y(a), xa = laneC(a.lane, y), xb = laneC(b.lane, y), g = cx.createLinearGradient(xa, 0, xb, 0); g.addColorStop(0, `rgba(${LG[fi(a.lane)]},1)`); g.addColorStop(1, `rgba(${LG[fi(b.lane)]},1)`); cx.globalAlpha = fade(y); if (TH.holy) { const r = nr(y), z = Math.max(10, Math.round(Math.abs(xb - xa) / 7)); for (const [f, c] of [[1, '255,150,120'], [-1, '255,224,150']]) for (const [w, al] of [[.2, .35], [.08, 1]]) { cx.strokeStyle = `rgba(${c},${al})`; cx.lineWidth = Math.max(1.4, r * w); cx.beginPath(); for (let k = 0; k <= z; k++) { const u = k / z; cx.lineTo(lerp(xa, xb, u), y + f * Math.sin(u * Math.PI * 4) * r * .2); } cx.stroke(); } continue; } // 聖堂共鳴：雙股金紅光弦
      cx.strokeStyle = g; cx.lineWidth = Math.max(3, nr(y) * .2); cx.beginPath(); cx.moveTo(xa, y); cx.lineTo(xb, y); cx.stroke(); cx.strokeStyle = '#fff'; cx.lineWidth = Math.max(1, nr(y) * .06); cx.beginPath(); cx.moveTo(xa, y); cx.lineTo(xb, y); cx.stroke(); }
    for (let i = last - 1; i >= o.next; i--) { const n = o.notes[i]; if (n.st && n.st !== 3 || n.roll || o.skip(n)) continue; const y = Math.min(Y(n), L.line + H * .06), r = nr(y), x = laneC(n.lane, y), c = fi(n.lane); cx.globalAlpha = fade(y); const q = cx.createLinearGradient(0, y - r * 2.6, 0, y); q.addColorStop(0, `rgba(${LG[c]},0)`); q.addColorStop(1, `rgba(${LG[c]},.42)`); cx.fillStyle = q; const y2 = Math.max(L.top, y - r * 2.6), m = n.lane + .5; cx.beginPath(); cx.moveTo(xAt(m - .13, y2), y2); cx.lineTo(xAt(m + .13, y2), y2); cx.lineTo(xAt(m + .26, y), y); cx.lineTo(xAt(m - .26, y), y); cx.fill();
      cx.fillStyle = 'rgba(8,6,22,.72)'; cx.beginPath(); cx.ellipse(x, y, r * .72, r * .4, 0, 0, 7); cx.fill();
      if (n.side) sideNote(n.side, x, y, r, fade(y), o);
      else if (n.flick) { flare(x, y, r * 1.5, '255,190,90', .55 * fade(y)); lay(TH.nt + 'flick', x, y - r * .22, r * TH.fr[3], .92, 1, TH.fr[1], TH.fr[2], TH.fr[0]); if (r > 13) text('滑 ↑', x + r * .78, y + r * .1, r * .42, '#fff2b8', { al: 'left', st: '#7a2a10' }); }
      else if (n.pow) { flare(x, y, r * 1.7, '255,220,120', .6 * fade(y)); lay(TH.nt + 'power', x, y - r * .12, r * 2.15 * (1 + o.pulse * .06), .66); }
      else if (n.dur) lay(TH.nt + 'h_st', x, y, r * 1.8, .56, 1, .46); else lay(TH.nt + 'n' + c, x, y, r * 2.05 * (TH.ns || 1), .56, 1, .42, .54); }
  }
  function lanes(o) { // o: t, notes, next, ap, skip, held, press, now, pulse, meter, beat, calm
    cx.drawImage(lanesBase(), 0, 0, W, H); const ci = fi;
    cx.save(); cx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < L.n; i++) { const p = Math.max(o.held[i] ? .6 : 0, 1 - (o.now - o.press[i]) / .22); if (p > 0) { const q = cx.createLinearGradient(0, L.top, 0, L.line); q.addColorStop(0, `rgba(${LG[ci(i)]},0)`); q.addColorStop(1, `rgba(${LG[ci(i)]},${p * (o.calm ? .25 : .5)})`); cx.fillStyle = q; trap(i, L.top, L.bot); cx.fill(); } }
    for (let b = Math.ceil(o.t2b(o.t)), z; (z = o.b2t(b)) < o.t + o.ap; b++) { const y = yAt(1 - (z - o.t) / o.ap); cx.strokeStyle = `rgba(${TH.fret},${b % o.meter ? (TH.pick ? .28 : .1) : (TH.pick ? .75 : .25)})`; cx.lineWidth = b % o.meter ? 1 : 2; cx.beginPath(); cx.moveTo(xAt(0, y), y); cx.lineTo(xAt(L.n, y), y); cx.stroke(); }
    if (o.mid) { cx.restore(); o.mid(); cx.save(); cx.globalCompositeOperation = 'lighter'; }
    // 判定線與接收環
    cx.strokeStyle = '#ffffffb0'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(xAt(0, L.line), L.line); cx.lineTo(xAt(L.n, L.line), L.line); cx.stroke();
    if (TH.pick) keys(o); else for (let i = 0; i < L.n; i++) { const x = laneC(i, L.line), r = nr(L.line), dn = o.now - o.press[i] < .1, rgb = LG[ci(i)]; for (const [k, w, a] of [[1.02, 2, .55], [.8, dn ? 7 : 4, 1], [.5, 1.5, .5]]) { cx.strokeStyle = `rgba(${rgb},${a})`; cx.lineWidth = w; const q = r * k * (dn ? .93 : 1 + o.pulse * .05); cx.beginPath(); cx.ellipse(x, L.line, q, q * FL, 0, 0, 7); cx.stroke(); } const a = .22 + o.pulse * .25; cx.globalAlpha = a; cx.drawImage(glow(rgb), x - r, L.line - r * .5, r * 2, r); cx.globalAlpha = 1; }
    cx.restore(); cx.save(); cx.beginPath(); cx.rect(0, L.top - 4, W, H); cx.clip(); if (TH.pick) { picks(o); cx.restore(); return; } let last = o.next; while (last < o.notes.length && o.notes[last].t <= o.t + o.ap) last++;
    // 長按光柱：從頭端延伸到尾端，按住時頭端停在判定線
    for (const n of o.holds) { const end = n.t + n.dur; if (n.hs > 1 && !(n.hs === 3 && end > o.t) || end < o.t - .1 || n.t > o.t + o.ap || o.skip(n)) continue; const on = n.hs === 1, off = n.hs === 3 || (n.st === 2 && !on), a = on ? 0 : n.t - o.t, y0 = on ? L.line : yAt(1 - a / o.ap), y1 = Math.max(L.top, yAt(1 - (end - o.t) / o.ap)); if (y1 >= y0) continue; const rgb = off ? '130,140,160' : LG[ci(n.lane)], w = L.fam ? .26 : .24, m = n.lane + .5, glowA = on && !o.calm ? .82 + Math.sin(o.now * 22) * .14 : off ? .3 : .66;
      const quad = k => { cx.beginPath(); cx.moveTo(xAt(m - k, y1), y1); cx.lineTo(xAt(m + k, y1), y1); cx.lineTo(xAt(m + k, y0), y0); cx.lineTo(xAt(m - k, y0), y0); cx.closePath(); };
      cx.globalAlpha = 1; quad(w * 1.35); cx.fillStyle = `rgba(${rgb},${glowA * .3})`; cx.fill(); quad(w); const q = cx.createLinearGradient(0, y1, 0, y0); q.addColorStop(0, `rgba(${rgb},${glowA * .75})`); q.addColorStop(1, `rgba(${rgb},${glowA})`); cx.fillStyle = q; cx.fill(); quad(w * .34); cx.fillStyle = `rgba(255,255,255,${on ? .75 : off ? .12 : .38})`; cx.fill();
      cx.strokeStyle = `rgba(255,255,255,${off ? .3 : .9})`; cx.lineWidth = 2; for (const k of [-w, w]) { cx.beginPath(); cx.moveTo(xAt(m + k, y1), y1); cx.lineTo(xAt(m + k, y0), y0); cx.stroke(); }
      if (end - o.t < o.ap) { const r = nr(y1); cx.beginPath(); cx.ellipse(laneC(n.lane, y1), y1, r * .72, r * .72 * FL, 0, 0, 7); cx.fillStyle = `rgba(${rgb},${off ? .4 : 1})`; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = '#fff'; cx.stroke(); }
      if (on) { const r = nr(L.line) * 1.5, x = laneC(n.lane, L.line); cx.drawImage(noteImg(ci(n.lane), L.fam), x - r, L.line - r * FL * 1.12, r * 2, r * 2 * FL * 1.12); flare(x, L.line, r * 1.3, rgb, .6); } }
    for (let i = last - 1; i >= o.next; i--) { const n = o.notes[i]; if (n.st || o.skip(n)) continue; const y = yAt(1 - (n.t - o.t) / o.ap), r = nr(y) * 1.45, u = clamp((y - L.top) / (H * .05), 0, 1); cx.globalAlpha = u; cx.drawImage(noteImg(ci(n.lane), L.fam), laneC(n.lane, y) - r, y - r * FL * 1.12, r * 2, r * 2 * FL * 1.12); }
    cx.restore();
  }
  function bigButtons(held, press, now) { L.btn.forEach(([x, y], i) => { const r = L.br, rgb = LG[fi(i)], dn = held[i] || now - press[i] < .12, d = dn ? r * .09 : 0; cx.save(); cx.globalCompositeOperation = 'lighter'; for (const k of [1.18, 1.34]) { cx.strokeStyle = `rgba(${rgb},${dn ? .9 : .4})`; cx.lineWidth = 2.5; cx.beginPath(); cx.ellipse(x, y + r * .1, r * k, r * k * .62, 0, 0, 7); cx.stroke(); } cx.restore(); const E = (yy, rx, c) => { cx.fillStyle = c; cx.beginPath(); cx.ellipse(x, yy, rx, rx * .6, 0, 0, 7); cx.fill(); }; E(y + r * .24, r * 1.06, '#5b6475'); E(y + r * .18, r * 1.06, '#d9dde6'); const dk = i ? '#a82f45' : '#0e6fae', md = cx.createLinearGradient(0, y - r * .6, 0, y + r * .5); md.addColorStop(0, i ? '#ffb29f' : '#a8f2ff'); md.addColorStop(.5, i ? '#ff7a72' : '#35c4ee'); md.addColorStop(1, i ? '#e2525e' : '#1690cf'); E(y + r * .12, r * .92, dk); E(y - r * .06 + d, r * .92, md); cx.fillStyle = '#ffffff66'; cx.beginPath(); cx.ellipse(x - r * .3, y - r * .36 + d, r * .34, r * .1, -.35, 0, 7); cx.fill(); cx.save(); cx.translate(x, y - r * .14 + d); cx.scale(1, .72); glyph(cx, 3, 0, 0, r * .28); cx.fillStyle = '#fff'; cx.fill(); cx.restore(); text(i ? '右' : '左', x, y + r * .28 + d, r * .22, '#fff', { st: dk }); }); }
  return { lower, setLite, get lite() { return lite; }, spr, purge: () => { for (const k in cache) { const c = cache[k]; if (c?.getContext) c.width = c.height = 0; } cache = {}; }, deck, lay, fi, theme, get TH() { return TH; }, size, layout, put, bg, flare, text, gold, float, burst, ring, shoot, fx, reset, lanes, bigButtons, spr, glow, clamp, lerp, ease, laneC, xAt, nr, LC, LG, cv, cx, get W() { return W; }, get H() { return H; }, get D() { return D; }, get land() { return land; }, get L() { return L; }, get inset() { return inset; } };
})();
