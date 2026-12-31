{
const calm0 = () => S.reduceFlash, $ = i => document.getElementById(i), KEY = 'songkeeper.v1', { clamp, lerp, ease } = Stage;
/* ---------- 玩家資料 ---------- */
const P = { playerId: 'player_001', nickname: '', hero: '', outfit: 'base', rewards: {}, introDone: false, seen: {}, cleared: {}, storyProgress: { classical: 0, rock: 0, electronic: 0, worldFolk: 0, latin: 0, underworld: 0 }, scores: {}, familyScores: {},
  settings: { familyMode: false, difficulty: 'easy', song: 'classical_plaza', play: 'story', muted: false, musicVolume: .8, effectVolume: .5, noteSpeed: 1, fontScale: 1, reduceFlash: matchMedia('(prefers-reduced-motion:reduce)').matches, audioOutput: 'speaker', offsets: { speaker: null, headphone: null } } };
const BLANK = JSON.stringify(P), S = P.settings;
const SLOTS = [0, 1, 2, 3, 4];
/* 存檔：五格，各自獨立。每次通關、改設定都會寫入目前這一格；歌曲打到一半不存 */
const SLOT = i => 'songkeeper.slot' + (i + 1), disk = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } }, del: k => { try { localStorage.removeItem(k); } catch {} } };
// 換過歌的關卡：舊歌的最高分不能比，清掉；通關進度保留並移到新歌
const NEWID = { classical_toreador: 'classical_plaza', classical_mozart40: 'classical_siege', classical_winter: 'classical_gale' };
const mig = d => {
  const all = f => { for (const o of [d.scores, d.familyScores]) for (const k in o || {}) f(o, k); }, drop = r => all((o, k) => { if (r.test(k)) delete o[k]; });
  if (d.folkBossSong !== 2) { drop(/^folk_boss_/); d.folkBossSong = 2; }
  if (d.uwCharts !== 1) { drop(/^uw_/); d.uwCharts = 1; }
  if (!d.clSongs) { all((o, k) => { if (k.startsWith('classical_fate_')) { o[k.replace('fate', 'destiny')] = o[k]; delete o[k]; } }); d.clSongs = 1; }
  if (d.clSongs < 2) { drop(/^(classical_(toreador|mozart40|winter|plaza|siege|gale)|uw_(3|4|boss2?))_/); for (const k in NEWID) if (d.cleared?.[k]) { d.cleared[NEWID[k]] = true; delete d.cleared[k]; } if (NEWID[d.settings?.song]) d.settings.song = NEWID[d.settings.song]; d.clSongs = 2; }
  if (d.clSongs < 3) { drop(/^uw_[25]_/); d.clSongs = 3; }
  if (d.clSongs < 4) { drop(/^uw_5_/); d.clSongs = 4; }
  if (d.clSongs < 5) { drop(/^classical_destiny_/); if (d.cleared) delete d.cleared.classical_destiny; if (d.settings?.song === 'classical_destiny') d.settings.song = 'classical_plaza'; d.clSongs = 5; }
  if (d.clSongs < 6) { drop(/^classical_fate_/); d.clSongs = 6; }
  if (d.clSongs < 7) { all((o, k) => { if (k.startsWith('classical_plaza_')) o[k].score = Math.round(o[k].score * .092) * 10; }); d.clSongs = 7; } // 刪掉曲尾多餘段落後音符變少
  return d;
};
const readSlot = i => { try { const d = JSON.parse(disk.get(SLOT(i)) || 'null'); return d && typeof d === 'object' && d.nickname ? mig(d) : null; } catch { return null; } };
let slot = 0, saveOK = true;
// 把一份存檔套進遊戲；沒有給的話就是全新的冒險
function useSave(d) {
  const b = JSON.parse(BLANK), bs = b.settings, ds = d?.settings || {}; for (const k in P) if (k !== 'settings') delete P[k]; for (const k in S) delete S[k];
  Object.assign(P, b, d || {}, { settings: S }); Object.assign(S, bs, ds, { offsets: { ...bs.offsets, ...ds.offsets } });
  mig(P);
}
{ // 舊版只有一份紀錄：第一次開啟時搬到第一格（舊資料留著不刪）
  if (!disk.get('songkeeper.moved')) { const old = disk.get(KEY); if (old && !disk.get(SLOT(0))) disk.set(SLOT(0), old); if (disk.set('songkeeper.moved', '1')) {} }
  const all = SLOTS.map(readSlot); slot = clamp(+disk.get('songkeeper.cur') || 0, 0, SLOTS.length - 1); if (!all[slot]) { const k = all.map((d, i) => [d ? d.at || 1 : 0, i]).sort((a, b) => b[0] - a[0])[0]; slot = k[0] ? k[1] : 0; } useSave(all[slot]);
}
const LAB = { on: false, auto: false, safe: true, loop: false, from: 0, segs: [], rel: [] }, save = () => { if (LAB.on || !P.nickname) return; P.at = Date.now(); saveOK = disk.set(SLOT(slot), JSON.stringify(P)) && disk.set('songkeeper.cur', String(slot)); };
const say = t => t.replaceAll('{玩家暱稱}', P.nickname || '勇者');
const cleanNick = s => [...s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').trim()].slice(0, 12).join('');

/* ---------- 規則 ---------- */
const WIN = { PERFECT: 45, GREAT: 90, GOOD: 150 }, PTS = { PERFECT: 1000, GREAT: 700, GOOD: 400, MISS: 0 }, HEAL = { PERFECT: 2, GREAT: 1, GOOD: 0 };
const HURT = { easy: 4, normal: 6, hard: 8, expert: 10 }, FAMILY_WIN = 250;
// 首領總血量占滿分基礎分的比例；依樂曲分三階段，每階段的護盾要等下一段音樂才會打開
const BOSS_HP = { easy: .4, normal: .5, hard: .6, expert: .7, family: .3 };
setSong(SONGS[S.song] ? S.song : 'classical_plaza');
const diffNow = () => SONG.difficulties[S.difficulty] ? S.difficulty : 'normal';
const bonus = c => c >= 100 ? 1.3 : c >= 50 ? 1.2 : c >= 25 ? 1.1 : 1;

/* ---------- 音訊 ---------- */
let ac, mus, sfx, songBuf, skew = null, bufId = '', songOff = 0;
function audioOn() {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); mus = ac.createGain(); sfx = ac.createGain(); mus.connect(ac.destination); sfx.connect(ac.destination); vol(); }
  if (ac.state !== 'running') return ac.resume().catch(() => {});
}
const vol = () => { if (ac) { mus.gain.cancelScheduledValues(0); mus.gain.value = S.muted ? 0 : S.musicVolume * (SONG.gain || 1); sfx.gain.value = S.muted ? 0 : S.effectVolume; } };
// 把 performance 時間換算成音訊時間；音訊時鐘是一格一格跳的，所以做平滑
// 手機的音訊時鐘常常停一下再跳一大段，直接照著走音符會一頓一頓：取最近一段時間的中位數，真的偏掉很久才整個對齊
let ds = [], dj = 0; const dMed = l => [...l].sort((a, b) => a - b)[l.length >> 1];
function tick() {
  if (!ac || ac.state !== 'running') { skew = null; ds = []; return; } const n = performance.now(), d = ac.currentTime - n / 1000;
  if (skew === null) { skew = d; ds = [d]; dj = n; return; } ds.push(d); if (ds.length > 45) ds.shift(); const m = dMed(ds), e = m - skew;
  if (Math.abs(e) < .06 || ds.length < 12) { dj = n; skew += e * .05; } else if (n - dj > 250) { skew = m; dj = n; }
}
const aNow = (ms = performance.now()) => skew === null ? (ac ? ac.currentTime : 0) : ms / 1000 + skew;
const autoLat = () => clamp(ac?.outputLatency || 0, 0, .4) * 1000;
const lat = () => (S.offsets[S.audioOutput] ?? autoLat()) / 1000;
const wait = ms => new Promise(r => setTimeout(r, ms)), limit = (p, ms, v) => Promise.race([p, wait(ms).then(() => v)]);
// 下載音樂：12 秒沒有新資料就中斷重來，最多 3 次
async function download(url, prog) {
  for (let n = 0; ; n++) {
    const c = new AbortController(); let id; const alive = () => { clearTimeout(id); id = setTimeout(() => c.abort(), 12000); };
    try { alive(); const r = await fetch(url + (n === 1 ? '?r=1' : ''), { signal: c.signal }); if (!r.ok) throw 0; const all = +r.headers.get('content-length') || 4.3e6; if (!r.body?.getReader) { const b = await r.arrayBuffer(); clearTimeout(id); return b; }
      const rd = r.body.getReader(), parts = []; let size = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; alive(); parts.push(value); size += value.length; prog(Math.min(.99, size / all)); } clearTimeout(id); const o = new Uint8Array(size); let p = 0; for (const x of parts) { o.set(x, p); p += x.length; } return o.buffer;
    } catch { clearTimeout(id); if (n >= 2) return null; await wait(500 * (n + 1)); }
  }
}
async function loadSong(prog = () => {}) {
  const song = SONG; if (songBuf && bufId === song.id) return true; songBuf = null; bufId = '';
  if (song.audio) { // 音樂檔：下載、解碼，再校正解碼器在開頭多塞的空白
    const raw = await download(song.audio, prog); if (!raw) return false;
    const b = await limit(new Promise(ok => { const p = ac.decodeAudioData(raw, ok, () => ok(null)); p?.catch?.(() => ok(null)); }), 30000, null); if (!b || SONG !== song) return false;
    const P = 60000 / song.bpm; let off = song.audioOffset, d = beatPhase(b.getChannelData(0), b.sampleRate, song.phaseBpm || song.bpm) - song.phase; d -= Math.round(d / P) * P; if (Math.abs(d) < 90) off += d; songOff = off; songBuf = b; bufId = song.id; return true;
  }
  await wait(60); const w = renderSong(); songBuf = ac.createBuffer(2, w.len, SR); songBuf.getChannelData(0).set(w.L); songBuf.getChannelData(1).set(w.R); songOff = song.audioOffset; bufId = song.id; return true;
}
// 讀取畫面：顯示進度；失敗或手機音效沒啟動時，給玩家按鈕，不會停在空畫面
let loadTok = 0;
const ldUI = (t, v, btn, back) => { $('ldT').textContent = t; if (v !== null) $('ldB').style.width = Math.round(v * 100) + '%'; $('ldGo').style.display = btn ? '' : 'none'; if (btn) { $('ldGo').textContent = btn[0]; $('ldGo').onclick = btn[1]; } $('ldX').style.display = back ? '' : 'none'; };
const acLive = async () => { if (!ac || ac.state !== 'running') return false; const a = ac.currentTime; await wait(130); if (ac.currentTime > a) return true; await wait(400); return ac.currentTime > a; };
// 這一關真正會用到的圖：只留自己的場景；一般關卡不載首領和勝利全景
const BIG = /^(rk|nd|wd|ld)_(beast|boss2?|down|gold|light|pano|pic|joy|core_on|av_beast|av_boss|avb)$|^fx_rk_light$|^k_(boss[bc]?|down|gold)$|^av_b2$/;
function songImgs() { const all = [...new Set([...SCENES[SONG.id].filter(k => KNOWN.has(k)), ...IMG_SETS[setK()]])]; if (isUw()) return all; const mine = new Set(SCENES[SONG.id].flatMap(k => [k, 'fx_' + k])), other = new Set(Object.values(SCENES).flat().flatMap(k => [k, 'fx_' + k])), boss = SONG.slot === 'boss'; return all.filter(k => mine.has(k) || (!other.has(k) && (boss || !BIG.test(k)))); }
async function prepare(sound, done) {
  const tok = ++loadTok, off = () => tok !== loadTok, mine = [...IMG_SETS[heroSet()], ...songImgs()], names = [...IMG_SETS.common, ...mine]; let mp = sound ? 0 : 1, step = '正在準備舞台…';
  show('loading'); ldUI(step, 0, null, false); const slow = setTimeout(() => { if (!off() && scr === 'loading') $('ldX').style.display = ''; }, 5000), bar = setInterval(() => { if (off() || scr !== 'loading') return clearInterval(bar); const im = names.filter(k => RAW[k]).length / names.length; $('ldB').style.width = Math.round((im * .5 + mp * .5) * 100) + '%'; $('ldT').textContent = im < 1 ? step : mp < .98 ? '正在下載音樂…' : '正在調音…'; }, 150);
  keepOnly(mine); if (sound) await limit(Promise.resolve(audioOn()), 1500);
  const [a, a2, b, c] = await Promise.all([loadSet('common'), loadSet(heroSet()), loadList(songImgs()), sound ? loadSong(v => mp = v) : true]); clearInterval(bar); clearTimeout(slow); if (off()) return;
  const lost = [...a, ...a2, ...b]; await limit(decodeAll(names), 4000); if (off()) return; const big = lost.some(k => SCENES[SONG.id].includes(k)); if (lost.length) console.warn('missing images', lost); if (!c || lost.length > 3 || big) return ldUI(!c ? '音樂沒有下載成功，請檢查網路後再試一次' : '有些圖片沒有下載成功，請再試一次', null, ['重試', () => { audioOn(); prepare(sound, done); }], true);
  const go = () => { if (!off()) { loadTok++; done(); } }; if (!sound || await acLive()) return go(); if (off()) return;
  ldUI('準備好了！', 1, ['點一下開始', async () => { await limit(Promise.resolve(audioOn()), 1200); if (!await acLive()) { try { ac.close(); } catch {} ac = null; skew = null; await limit(Promise.resolve(audioOn()), 1500); } go(); }], true);
}
$('ldX').onclick = () => { loadTok++; home(); };
function beep(t, f = 1000, g = .5, len = .06, out = sfx, type = 'sine') { const o = ac.createOscillator(), e = ac.createGain(); o.type = type; o.frequency.value = f; e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(e).connect(out); o.start(t); o.stop(t + len + .02); return o; }

/* ---------- 遊戲狀態 ---------- */
let G0 = null, scr = 'title', pops = [], won = false, ready = false, resAt = 0;
function show(id) { scr = id; document.querySelectorAll('.scr').forEach(e => e.classList.toggle('on', e.id === id)); $('bPause').style.display = id === 'play' ? 'block' : 'none'; $('labBar').style.display = LAB.on && id === 'play' ? '' : 'none'; $('pOut').textContent = LAB.on ? '回測試台' : '離開'; $('rOut').textContent = LAB.on ? '回測試台' : '回主選單'; const el = $(id); if (el) el.scrollTop = 0; }
const nowS = () => performance.now() / 1000;
function newGame() {
  const fam = S.familyMode, diff = fam ? 'family' : diffNow(), base = makeBeatmap(fam ? 'easy' : diff), map = fam ? familyMap(base) : base;
  const notes = map.notes.map(n => ({ t: n.time / 1000, lane: n.lane, st: 0, dur: (n.dur || 0) / 1000, roll: n.roll || 0, side: n.side || 0, flick: n.side ? 1 : 0, cnt: 0, hs: 0, rel: null, cov: 0 })), cnt = (a, b) => notes.filter(x => x.t >= a - .01 && x.t < b - .01).reduce((s, x) => s + (x.dur ? 2 : 1), 0);
  special(notes, fam, diff);
  let foes = [], ev = [];
  if (SONG.slot === 'boss') foes = SONG.foes.map(([k, name, at], i) => ({ k, name, i, a: B2T(at), hp: 1, max: 1, hit: -9, calmAt: null, act: -9, born: -9, downs: 0 })); else ({ foes, ev } = waves(notes));
  let boss = null;
  if (SONG.slot === 'boss') { const ph = SONG.phases.map(B2T), seg = ph.map((a, i) => cnt(a, ph[i + 1] ?? 1e9) * 1000 * BOSS_HP[diff]), max = seg.reduce((a, b) => a + b, 0); foes[0].hp = foes[0].max = max; boss = { ph, floor: seg.map((_, i) => seg.slice(i + 1).reduce((a, b) => a + b, 0)), i: 0, at: -9, max }; }
  return { fam, diff, boss, notes, holds: notes.filter(n => n.dur), lastT: Math.max(...notes.map(n => n.t + n.dur)), broken: 0, total: cnt(-1, 1e9), foes, ev, wi: 0, lanes: fam ? 2 : 4, hp: 100, score: 0, base: 0, fever: 0, feverTill: -9, rock: true, judged: 0, atkB: -1, wave: 0, shown: 0, combo: 0, comboAt: -9, best: 0, n: { PERFECT: 0, GREAT: 0, GOOD: 0, MISS: 0 }, errs: [], state: 'run', src: null, at: 0, pos: 0, press: [-9, -9, -9, -9], held: [0, 0, 0, 0], att: -9, hurt: -9, cut: -9, fin: -9, next: 0, energy: 0 };
}
// 一般關卡的怪獸波次：整首歌的判定點（長按算頭尾兩個）切成幾段，每段一隻，血量是該段判定點的八成。
// 收尾一定落在該段最後一個音，所以全部敲準時，最後一隻會倒在整首歌的最後一個音
function waves(notes) {
  const ev = notes.flatMap(n => n.dur ? [n.t, n.t + n.dur] : [n.t]).sort((a, b) => a - b); if (!ev.length) ev.push(0); const t0 = ev[0], t1 = ev[ev.length - 1], N = clamp(Math.min(Math.round((t1 - t0) / 20), Math.floor(ev.length / 9)), 1, 9), ends = [];
  for (let i = 1; i < N; i++) { const at = t0 + (t1 - t0) * i / N; let best = null; ev.forEach((x, j) => { if (Math.abs(x - at) > 4 || j > ev.length - 9 || x <= (ends[ends.length - 1] ?? 0)) return; const s = ev[j + 1] - x - Math.abs(x - at) * .04; if (!best || s > best.s) best = { s, x }; }); if (best) ends.push(best.x); } ends.push(t1);
  let bag = [], last = ''; const draw = () => { if (!bag.length) { bag = POOL[SONG.kingdom].slice(); for (let i = bag.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[bag.length - 1] === last) bag.unshift(bag.pop()); } return last = bag.pop(); };
  return { ev, foes: ends.map((e, i) => { const k = draw(), from = i ? ends[i - 1] + 1.3 : -1, n = Math.max(1, ev.filter(x => x > from && x <= e + .001).length); return { k, name: MON[k], i, a: i ? ends[i - 1] + 1.3 : Math.max(0, t0), e, hp: n * .8, max: n * .8, hit: -9, calmAt: null, act: -9, born: -9, downs: 0 }; }) };
}
// 前一隻倒下後換下一隻；剩下的音符太少就不再出場
function nextFoe(t) {
  const g = G0; for (let k = g.wi + 1; k < g.foes.length; k++) { const f = g.foes[k], n = g.ev.filter(x => x > t + .05 && x <= f.e + .001).length; if (n < 6) continue; f.hp = f.max = n * .8; f.a = Math.min(f.a, t); f.born = nowS(); g.wi = k; return; }
}
// 搖滾國的特殊音符：每個樂句的收尾用「滑動」，副歌與大重拍用「爆發」
function special(notes, fam, diff) {
  if (fam) notes.forEach(n => { n.flick = n.side = 0; }); const solo = notes.map((n, i) => !n.dur && Math.abs((notes[i - 1]?.t ?? -9) - n.t) > .02 && Math.abs((notes[i + 1]?.t ?? 1e9) - n.t) > .02), held = n => notes.some(h => h.dur && h !== n && n.t > h.t - .05 && n.t < h.t + h.dur + .25), hot = (SONG.hot || []).map(h => h[0]);
  for (const w of [...Array(Math.ceil(SONG.beats / 16)).keys()].map(i => i * 16).concat(hot)) { const c = notes.filter((n, i) => solo[i] && !n.side && !held(n) && T2B(n.t) > w - .1 && T2B(n.t) < w + 4); if (w && c[0]) c[0].pow = 1; }
  if (fam || diff === 'easy') return; const step = diff === 'normal' ? 8 : 6; let last = -9;
  for (let w = 8; w < SONG.beats; w += step) { let best = null; notes.forEach((n, i) => { const b = T2B(n.t); if (b < w || b >= w + step || !solo[i] || n.pow || n.side || held(n)) return; const gap = (notes[i + 1]?.t ?? 1e9) - n.t, same = notes.slice(i + 1).find(x => x.lane === n.lane); if (gap < .24 || (same && same.t - n.t < .42)) return; const s = gap + (b - w) * .02; if (!best || s > best.s) best = { n, s }; }); if (best && best.n.t - last > 1.2) { best.n.flick = 1; last = best.n.t; } }
  // 樂典聖殿的「聖堂共鳴」：樂句的重拍偶爾變成左右同時按的雙音，前後留足夠的空檔
  if (SONG.kingdom === 'classical') { const gap = diff === 'normal' ? .42 : .3, w = diff === 'normal' ? 16 : diff === 'hard' ? 12 : 8, add = []; for (let b = 12; b < SONG.beats - 4; b += w) { let best = null; notes.forEach((n, i) => { const q = T2B(n.t); if (q < b || q >= b + w || n.dur || n.flick || n.pow || held(n)) return; const l = n.t - (notes[i - 1]?.t ?? -9), r = (notes[i + 1]?.t ?? 1e9) - n.t; if (l < gap || r < gap) return; const s = (q % SONG.meter < .05 ? 2 : q % 1 < .05 ? 1 : 0) + Math.min(l, r); if (!best || s > best.s) best = { n, s }; }); if (best) add.push({ ...best.n, lane: 3 - best.n.lane }); } if (add.length) { notes.push(...add); notes.sort((a, b) => a.t - b.t || a.lane - b.lane); } }
}
// 從頭播放時一律從音檔的第 0 秒開始，不略過前奏
function startAudio(from, lead) { const g = G0; stopAudio(); const src = ac.createBufferSource(); src.buffer = songBuf; src.connect(mus); const when = ac.currentTime + lead; const p = from + songOff / 1000; if (p < 0 || from === 0) src.start(Math.max(0, when - p), 0); else src.start(when, p); g.src = src; g.at = when - from; g.resumeAt = lead > 1 ? from : null; }
const stopAudio = () => { const s = G0?.src; if (!s) return; G0.src = null; try { s.stop(); } catch {} s.disconnect(); try { s.buffer = null; } catch {} };
const songT = ms => aNow(ms) - G0.at - lat();
// 倒數時每格先備好一張動作圖和按鍵圖，第一次出招才不會頓一下
let warmQ = [];
function warmList() { const L = Stage.L, H = L.ch * 1.09, l = [1, 2, 3, 4, 5, 6, 8].map(n => [`a_${heroK()}${n}`, H * (HM[heroK()].f[n - 1]?.[0] || 1)]); for (const k of new Set(G0.foes.map(f => f.k))) { const r = RK[k]; if (r && !r.boss) for (const [im, z] of [[r.im, 1], [r.im2, r.k2 || 1]]) if (im) l.push([im, L.ch * r.h * 1.15 * z]); } return l.filter(x => RAW[x[0]]); }
function warmStep() { const x = warmQ.shift(); if (x) Stage.put(x[0], -9999, 0, x[1]); }
function play() { stopAudio(); if (G0) G0.state = 'done'; prepare(true, () => { vol(); G0 = newGame(); pops = []; projs.length = flashes.length = 0; Stage.reset(); Stage.layout(G0.fam, isWide()); const at = LAB.on ? labSeek() : 0; warmQ = warmList(); startAudio(at, at ? 1.2 : .7); G0.resumeAt = null; show('play'); }); }
function pause() { if (scr !== 'play' || G0?.state !== 'run') return; G0.pos = Math.max(0, aNow() - G0.at); if (G0.resumeAt != null) G0.pos = Math.max(G0.pos, G0.resumeAt); G0.state = 'pause'; for (const n of G0.notes) if (n.pd) { const p = n.pd; n.pd = null; judge(n, p.k, p.e); } for (const n of G0.holds) if (n.hs === 1) holdEnd(n, true); G0.held.fill(0); LAB.rel = []; for (const k in kd) delete kd[k]; for (const k in ptr) delete ptr[k]; stopAudio(); show('pause'); }
async function resume() { await audioOn(); G0.fade = false; vol(); G0.state = 'run'; startAudio(G0.pos, 3); show('play'); }
const foeAt = () => G0.foes[G0.wi];
const lc = i => Stage.fi(i);
// 武器與敵人的位置，供光束使用
// 主角圖的資料：ax 重心、mx/my 箭尖（相對身高）、f 需要左右翻轉才面向敵人（右側女主角相反）
// 主角動作圖 a_{m|f}{b|g}{1–8}：1 待機、2 瞄準、3 發射、4 受傷、5 必殺、6 歡呼、7 戰敗、8 勝利；b 原裝、g 禮服
// f：[圖高（以待機身高為 1）, 重心的水平位置]；m：發射時箭尖相對腳底的位置
const HM = {"mb":{"f":[[1.0029,0.4255],[0.9838,0.3994],[1.0103,0.4577],[0.9926,0.5939],[0.9647,0.4238],[1.0653,0.5936],[0.6539,0.4758],[1.2494,0.6135]],"m":[0.39,0.787]},"mg":{"f":[[1.0059,0.4169],[0.9766,0.4081],[1.0029,0.5],[0.9751,0.5549],[0.9693,0.4672],[1.0543,0.601],[0.6006,0.4899],[1.2318,0.5779]],"m":[0.408,0.796]},"fb":{"f":[[1.003,0.4254],[1.0637,0.4164],[1.0653,0.4329],[0.9772,0.5361],[1.0379,0.4779],[1.0112,0.6024],[0.8313,0.5496],[1.2075,0.5991]],"m":[0.392,0.721]},"fg":{"f":[[1.003,0.46],[1.0647,0.4349],[1.0632,0.5734],[0.9714,0.5654],[1.0195,0.4315],[0.9727,0.5497],[0.8393,0.4118],[1.2309,0.6092]],"m":[0.383,0.722]}};
const heroK = () => (P.hero === 'f' ? 'f' : 'm') + (P.outfit === 'classical' ? 'g' : 'b');
for (const k in HM) IMG_SETS['hero_' + k] = [...[1, 2, 3, 4, 5, 6, 7, 8].map(n => `a_${k}${n}`), ...[1, 2, 3, 4, 5, 6].map(n => `e_${k}${n}`), `c_${k}1`, `c_${k}2`];
Object.values(IMG_SETS).flat().forEach(k => KNOWN.add(k));
const heroSet = () => 'hero_' + heroK();
// 對話的半身表情先抓下來，換句時不會慢一拍
const warmed = {}; function warmFaces() { const k = heroK(); if (warmed[k]) return; warmed[k] = 1; for (const f of [...[1, 2, 3, 4, 5, 6, 7, 8].map(n => 'm_t' + n), ...[1, 2, 3, 4, 5, 6].map(n => `t_${k}${n}`)]) fetch(`img/${f}.webp`, { priority: 'low' }).then(r => r.blob()).catch(() => {}); } // 只先下載，不先解壓縮，省記憶體
const muzzle = () => { const L = Stage.L, d = HM[heroK()].m; return [L.hx + d[0] * L.ch * 1.04, L.foot - d[1] * L.ch * 1.04]; };
const target = f => { const L = Stage.L; if (RK[f.k].boss) { const h = bossH(RK[f.k].im, isWide() ? 2.15 : 2); const bf = L.bf; return [L.bx + (Math.random() - .5) * L.ch * .3, bf - h * .56 + (Math.random() - .5) * L.ch * .3]; } return [L.fx + (Math.random() - .5) * L.ch * .16, L.foot - L.ch * (f.k === 'boss' ? .82 : RK[f.k].n > 1 ? .38 : f.k === 'rk_beast' ? .7 : .58) + (Math.random() - .5) * L.ch * .2]; };
// 長按：hs 0 未開始、1 按住中、2 完成、3 中斷。尾端算一次獨立判定
function holdEnd(n, ok) { if (n.hs > 1) return; n.hs = ok ? 2 : 3; judge(n, ok ? 'PERFECT' : 'MISS', null, true); if (ok) { const k = n.roll ? 'roll' : 'hold'; if (!P.seen[k]) { P.seen[k] = true; save(); } } }
// 連擊音：開始後在時限內快速連點，點哪一軌都算。點滿 PERFECT，過六成 GOOD，不夠才算漏
function rollHit(n) {
  const g = G0, now = nowS(), L = Stage.L, f = foeAt(), rgb = '255,214,110'; n.cnt++; n.bump = now; g.att = now; g.score += 50 * mult(n.t); const [mx, my] = muzzle(), [tx, ty] = target(f); Stage.shoot(mx, my, tx, ty, rgb, { w: .9, l: .13 }); f.hit = now + .1; g.kick = { t: now, lane: n.cnt % 2 ? 0 : L.n - 1, a: .8 }; Stage.burst(Stage.W / 2 + (Math.random() - .5) * L.ch * .5, L.line, rgb, S.reduceFlash ? 2 : 5, .9);
  if (n.cnt >= n.roll) { Stage.ring(Stage.W / 2, L.line, rgb, Stage.nr(L.line) * 3.4, .45); buzz([20, 25, 45]); holdEnd(n, true); }
}
function rollEnd(n) { if (n.hs > 1) return; const ok = n.cnt >= n.roll * .6; n.hs = ok ? 2 : 3; judge(n, ok ? 'GOOD' : 'MISS', null, true); }
function holds(t) {
  const g = G0, now = nowS(), L = Stage.L; if (g.resumeAt != null) return;
  for (const n of g.holds) {
    if (n.hs > 1 || n.t > t + .2) continue; const end = n.t + n.dur;
    if (n.hs === 0) { if (n.st === 2 && t > end - .3) holdEnd(n, false); continue; } if (n.roll) { if (t >= end) rollEnd(n); if (g.state !== 'run') return; continue; }
    if (g.held[n.lane] > 0) { n.rel = null; if (t >= end - .06) { holdEnd(n, true); continue; } }
    else { if (n.rel === null) n.rel = t; const slack = g.fam ? .45 : .2; if (t >= end - (g.fam ? .5 : .16)) { holdEnd(n, true); continue; } if (t - n.rel > slack) { holdEnd(n, g.fam && (n.rel - n.t) > n.dur * .4); continue; } continue; }
    { const bt = Math.floor(T2B(t)); if (n.bz !== bt) { n.bz = bt; if (t - n.t > .2) buzz(1); g.kick = { t: now, lane: n.lane, a: .55 }; } }
    // 按住時持續發射音箭
    if (now - n.cov > .11) { n.cov = now; g.att = Math.max(g.att, now - .1); const f = foeAt(t), rgb = Stage.LG[lc(n.lane)]; if (f.calmAt === null) { const [mx, my] = muzzle(), [tx, ty] = target(f); g.att = now; Stage.shoot(mx, my, tx, ty, rgb, { w: .8, l: .14 }); f.hit = now + .1; } if (!S.reduceFlash) Stage.burst(Stage.laneC(n.lane, L.line), L.line, rgb, 3, .8); }
  }
}
// 分數倍率：連擊 30 → ×2、100 → ×3、FEVER → ×4；評價只看原始判定，不受倍率影響
const inFever = t => G0.rock && t < G0.feverTill, mult = t => !G0.rock || G0.fam ? 1 : inFever(t) ? 4 : G0.combo >= 100 ? 3 : G0.combo >= 30 ? 2 : 1;
const projs = [], flashes = [], SHOT = { boss: [['kq_slash', .4, 0], ['kq_note', .27, 1], ['kq_baton', .66, 0]], uz1: ['uq_pipe', .8, 0], uz2: [['uq_axe', .6, 0], ['p_met', .5, 0]], uz3: ['uq_rocket', .56, 0], uz4: ['uq_soul', .56, 0], uz5: [['uq_mace', .62, 0], ['lp_vor', .52, 0]], uz6: [['uq_beam', .74, 0], ['uq_staff', .66, 0], ['uq_spear', .74, 0], ['uq_orb', .46, 1]], uz7: [['uq_core', .54, 1], ['uq_met', .64, 0], ['uq_pil', .56, 0], ['uq_rift', .8, 0]], rk_drum: ['p_orb', .42, 1], rk_gtr: ['p_blade', .46, 0], rk_synth: ['p_pulse', .5, 0], rk_hound: ['p_ring', .42, 0], rk_beast: [['p_met', .5, 0], ['p_beam', .62, 0], ['p_shock', .8, 0]], nd_bat: ['np_orb', .5, 0], nd_bunny: ['np_bolt', .56, 0], nd_bear: ['np_ring', .5, 0], nd_sprite: ['np_las', .6, 0], wd_m1: ['wq_1', .5, 0], wd_m2: ['wq_2', .42, 0], wd_m3: ['wq_3', .5, 0], wd_m4: ['wq_4', .46, 0], wd_boss: [['wp_rock', .5, 0, 1], ['wp_quake', .66, 0], ['wp_beam', .62, 0], ['wp_mono', .5, 0]], ld_m1: [['lp_1a', .62, 0], ['lp_1b', .56, 0]], ld_m2: [['lp_2a', .56, 0], ['lp_2b', .56, 0]], ld_m3: [['lp_3a', .62, 0], ['lp_3b', .6, 0]], ld_m4: [['lp_4a', .62, 0], ['lp_4b', .6, 0]], ld_boss: [['lp_spear', .64, 0], ['lp_jag', .68, 0], ['lp_vor', .6, 0], ['lp_fis', .72, 0]], nd_boss: [['np_met', .56, 1], ['np_beam', .66, 0], ['np_disc', .6, 0], ['np_bar', .6, 0]] };
// 怪獸的噴射物：hit 為真會打到主角；否則在半路被音箭擊碎
// 首領戰的隨從（第一階段站在首領前面，進入第二階段時被打倒）
const allyAt = () => { const L = Stage.L; return [Stage.W * (Stage.land ? .47 : .47), L.foot + L.ch * .05]; }, allyOn = () => SONG.ally && G0?.boss && G0.boss.i === 0 && !G0.broken;
function hurl(f, hit) { const L = Stage.L, al = allyOn() && (G0.turn = (G0.turn || 0) + 1) % 2; let d = SHOT[al ? SONG.ally : f.k]; if (!d) return; if (al) G0.allyAct = nowS(); if (Array.isArray(d[0])) d = d[G0.wave++ % d.length]; const big = RK[f.k].boss, x = al ? allyAt()[0] - L.ch * .1 : (big ? L.bx - L.ch * .5 : L.fx - L.ch * .3), y = L.foot - L.ch * (al ? .2 : big ? .65 : .55), tx = L.hx + L.ch * .12, ty = L.foot - L.ch * .52, k = hit ? 1 : .5; projs.push({ im: d[0], w: L.ch * d[1] * (big && !al ? 1.1 : 1), spin: d[2], x, y, tx: lerp(x, tx, k), ty: lerp(y, ty, k), t: 0, l: hit ? .26 : .3, hit }); }
// 每個攻擊物「頭」在原圖裡的方向（度；0 朝右、90 朝下、180 朝左）。沒有列出的是光環、震波這類沒有前後的圖
const HEAD = { kq_slash: 0, kq_baton: 0, uq_axe: -45, uq_mace: -45, uq_pipe: 188, p_met: 140, uq_rocket: 180, uq_soul: 180, uq_beam: 150, uq_staff: 160, uq_spear: 152, uq_met: 142, uq_pil: 255, p_orb: 25, p_blade: -40, p_ring: 0, p_beam: 163, np_bolt: 160, np_ring: -20, np_las: 160, np_beam: 160, np_bar: 131, wq_1: 0, wq_2: 0, wq_3: 0, wq_4: 0, wp_rock: 140, wp_beam: 153, lp_1a: 8, lp_2a: 32, lp_3a: -15, lp_3b: 0, lp_4b: 0, lp_spear: -30, lp_jag: 0 };
// 一律讓頭朝著飛行的方向（也就是主角）；頭朝右的圖先左右鏡射，角色和文字才不會上下顛倒
function aimAt(im, dx, dy, spin, t) { let h = HEAD[im]; if (h === undefined) return [1, spin ? -t * 5 : 0]; h *= Math.PI / 180; let m = 1; if (Math.cos(h) > .3) { m = -1; h = Math.PI - h; } let a = Math.atan2(dy, dx) - h; while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return [m, a]; }
function drawProjs(dt) {
  const { cx } = Stage; for (let i = projs.length; i--;) {
    const p = projs[i]; p.t += dt; const u = Math.min(1, p.t / p.l), x = lerp(p.x, p.tx, u), y = lerp(p.y, p.ty, u) - Math.sin(u * Math.PI) * 14, im = IMG[p.im], k = .55 + u * .6;
    if (im) { const w = p.w * k * 1.5, h = w * im.height / im.width, [m, a] = aimAt(p.im, p.tx - p.x, p.ty - p.y - Math.cos(u * Math.PI) * 44, p.spin, p.t); cx.save(); cx.translate(x, y); cx.rotate(a); cx.scale(m, 1); cx.drawImage(im, -w / 2, -h / 2, w, h); cx.restore(); }
    if (u >= 1) { projs.splice(i, 1); Stage.burst(p.tx, p.ty, p.hit ? '255,90,40' : '255,214,140', S.reduceFlash ? 4 : p.hit ? 16 : 12, p.hit ? 1 : .9); Stage.ring(p.tx, p.ty, p.hit ? '255,90,60' : P.hero === 'f' ? '255,150,230' : '120,230,255', p.w * .7, .3, .9); }
  }
}
function drawFlashes(now) { for (let i = flashes.length; i--;) { const f = flashes[i], u = (now - f.t) / .3; if (u >= 1) { flashes.splice(i, 1); continue; } const { cx } = Stage; cx.save(); cx.globalCompositeOperation = 'lighter'; Stage.lay(Stage.TH.nt + 'burst', f.x, f.y, f.r * (1.5 + u * 1.5), .72, (1 - u) * (S.reduceFlash ? .3 : .7), .5, .5, u * .3); cx.restore(); } }
function flickUp(lane, dir) { const n = G0?.notes.find(n => n.pd && n.lane === lane && (dir === undefined || dir === n.side)); if (n) { const p = n.pd; n.pd = null; judge(n, p.k, p.e); if (n.st === 1) { const L = Stage.L; for (let i = 0; i < 5; i++) Stage.shoot(Stage.laneC(lane, L.line), L.line, L.fx + (i - 2) * L.ch * .12, L.foot - L.ch * .5, '255,190,90', { l: .22, d: i * .03, w: 1.2 }); } } }
function judge(n, kind, err, tail) {
  const g = G0, now = nowS(), L = Stage.L, x = Stage.laneC(n.lane, L.line), rgb = Stage.LG[lc(n.lane)], calm = S.reduceFlash; if (!tail) { n.st = kind === 'MISS' ? 2 : 1; if (n.dur && kind !== 'MISS') { n.hs = 1; n.cov = now; } } g.n[kind]++; g.judged++; const T = tail ? n.t + n.dur : n.t; g.base += PTS[kind]; g.score += PTS[kind] * mult(T); const f = foeAt(tail ? n.t + n.dur : n.t);
  if (kind === 'MISS') {
    g.fever = Math.max(0, g.fever - .08); 
    g.combo = 0; g.energy = Math.max(0, g.energy - .25); g.hurt = now + .16;
    if (f.calmAt === null && (isWide() || f.k === 'boss')) { f.act = now; hurl(f, true); } else if (f.calmAt === null) { f.act = now; const [tx, ty] = target(f); Stage.shoot(tx, ty, L.hx, L.foot - L.ch * .5, (isWide() ? '255,80,40' : '190,70,255'), { l: .2, w: 1.3, cb: () => Stage.burst(L.hx, L.foot - L.ch * .5, (isWide() ? '255,80,40' : '190,70,255'), calm ? 3 : 9) }); } else g.hurt = -9;
    if (!g.fam && !g.broken && !(tail && n.st === 2)) { g.hp = LAB.on && LAB.safe ? 100 : Math.max(0, g.hp - HURT[g.diff]); if (g.hp === 0) return fail(); }
  } else {
    g.combo++; g.comboAt = now; if (g.rock && !inFever(T)) { g.fever += (kind === 'PERFECT' ? 1 : .6) * 5.2 / g.total + (n.pow && !tail ? .06 : 0); if (g.fever >= 1) { g.fever = 0; g.feverTill = T + 16 * BEAT; g.feverAt = now; setTimeout(buzz, 60, [35, 45, 35, 45, 70]); } } g.best = Math.max(g.best, g.combo); if (err !== null) g.errs.push(err); g.hp = Math.min(100, g.hp + HEAL[kind]); g.att = now;
    let dmg = PTS[kind] * bonus(g.combo) * (n.pow && !tail ? 2 : 1); g.energy = g.combo < 50 ? g.energy : Math.min(1, g.energy + .02);
    const big = g.combo % 100 === 0, mid = g.combo === 50; if (big) { dmg += 6000; g.energy = 0; } if (big || mid) g.cut = now;
    f.hit = now + .14; if (g.boss) f.hp = Math.max(Math.min(f.hp, g.boss.floor[g.boss.i]), f.hp - dmg);
    else if (f.calmAt === null) { const v = f.hp - (kind === 'GOOD' ? .85 : 1), lo = f.max * .04; f.hp = v > lo ? v : T >= f.e - .002 ? 0 : lo; }
    const [mx, my] = muzzle(), shot = (o, c = rgb) => { const [tx, ty] = target(f); Stage.shoot(mx, my, tx, ty, c, { ...o, cb: () => { Stage.burst(tx, ty, c, calm ? 2 : kind === 'PERFECT' ? 7 : 4, .8); Stage.ring(tx, ty, c, L.ch * .3, .3, .9); } }); };
    if (f.calmAt === null) { shot({ w: kind === 'PERFECT' ? 1.3 : 1 }); if (g.combo >= 50) shot({ d: .05, arc: L.ch * .3, w: .8 }, Stage.LG[(n.lane + 1) % 4]); if (big || mid) for (let i = 0; i < (calm ? 4 : 12); i++) shot({ d: .35 + i * .05, arc: (i % 5 - 1) * L.ch * .22, w: 1.5, l: .24 }, Stage.LG[i % 4]); }
    if (g.boss) { if (f.hp === 0 && !g.broken) { g.broken = now; g.brokenT = n.t; Stage.burst(L.fx, L.foot - L.ch * .6, '255,240,200', calm ? 8 : 30, 1.2); } } else if (f.hp === 0 && f.calmAt === null) { f.calmAt = now; f.downs++; Stage.burst(L.fx, L.foot - L.ch * .5, '255,220,140', calm ? 10 : 46, 1.3); }
    Stage.burst(x, L.line, rgb, calm ? 3 : kind === 'PERFECT' ? 13 : 7); Stage.ring(x, L.line, rgb, Stage.nr(L.line) * 1.9, .36); if (g.rock && kind !== 'GOOD') flashes.push({ x, y: L.line, r: Stage.nr(L.line) * (n.pow ? 2.6 : 1.7), t: now });
    buzz(n.pow && !tail ? 3 : kind === 'PERFECT' ? 2 : 1); g.kick = { t: now, lane: n.lane, a: n.pow && !tail ? 1.9 : kind === 'PERFECT' ? 1.25 : 1 };
  }
  pops = pops.filter(p => p.lane !== n.lane); pops.push({ lane: n.lane, x, t: now, k: kind, s: g.fam ? (kind === 'MISS' ? '再試試' : '好棒！') : kind });
}
// 按鍵回饋：手機震動＋舞台下沉。設定 0 關、1 輕、2 強；不支援震動的裝置只有畫面回饋
const canBuzz = typeof navigator.vibrate === 'function', haptic = () => S.haptic ?? 1;
const BUZZ = [0, 14, 22, 42]; // 按下、完美、爆發
function buzz(k) { const h = haptic(); if (!h || !canBuzz) return; const p = Array.isArray(k) ? k : BUZZ[k] * (h > 1 ? 1.9 : 1); try { navigator.vibrate(p); } catch { } }
// 舞台震動的位移：按下瞬間往下沉，再快速彈回
function kick(now) { const k = G0?.kick, h = haptic(); if (!k || !h) return [0, 0]; const u = (now - k.t) / .17; if (u < 0 || u >= 1) return [0, 0]; const e = (1 - u) ** 2 * k.a * (h > 1 ? 1.6 : 1) * (S.reduceFlash ? .4 : 1) * Math.min(1.5, Stage.H / 480), n = Stage.L.n; return [Math.sin(u * 19) * e * 1.6 * (k.lane < n / 2 ? -1 : 1), Math.cos(u * 15) * e * 5]; }
function tap(lane, ms) {
  const g = G0; if (!g || g.state !== 'run' || scr !== 'play') return; g.press[lane] = nowS(); g.kick = { t: nowS(), lane, a: .7 }; const t = songT(ms), w = (g.fam ? FAMILY_WIN : WIN.GOOD) / 1000;
  if (g.resumeAt != null && t < g.resumeAt - w) return;
  { const r = g.holds.find(n => n.roll && n.hs === 1); if (r) { buzz(1); return rollHit(r); } }
  for (let i = g.next; i < g.notes.length; i++) { const n = g.notes[i]; if (n.t - t > w) break; if (n.st || n.lane !== lane && !n.roll || t - n.t > w) continue; const e = Math.round((t - n.t) * 1000), a = Math.abs(e), k = a <= WIN.PERFECT ? 'PERFECT' : a <= WIN.GREAT ? 'GREAT' : 'GOOD'; if (n.flick) { n.st = 3; n.pd = { k, e, at: nowS() }; buzz(1); if (ms === 0) flickUp(lane); return; } judge(n, k, e); if (n.roll) rollHit(n); return; }
  // 錯過開頭也可以中途接住長按
  for (const n of g.holds) if ((n.lane === lane || n.roll) && n.st === 2 && n.hs === 0 && t > n.t && t < n.t + n.dur - .35) { n.hs = 1; n.rel = null; n.cov = nowS(); buzz(1); return; }
  buzz(1); // 每次按下只震一次；以前打中時會連送兩次，第二次蓋掉第一次，手感會慢半拍
}
function step() {
  const g = G0; if (!g || g.state !== 'run' || scr !== 'play') return; const t = songT(), w = (g.fam ? FAMILY_WIN : WIN.GOOD) / 1000; if (LAB.on && labStep(t)) return;
  while (g.next < g.notes.length && (g.notes[g.next].st || t - g.notes[g.next].t > w)) { const n = g.notes[g.next++]; if (!n.st) { judge(n, 'MISS'); if (g.state !== 'run') return; } }
  holds(t); if (g.state !== 'run') return;
  for (const n of g.notes) if (n.pd && nowS() - n.pd.at > .24) { const p = n.pd; n.pd = null; judge(n, 'GOOD', p.e); } // 只點沒滑：算 GOOD，不會斷連擊
  if (g.rock || g.boss) { const every = g.boss ? 8 : 16, b = Math.floor((T2B(t) - 12) / every), f = foeAt(t); if (b > g.atkB && t < g.lastT - 2) { g.atkB = b; if (b >= 0 && f.calmAt === null && nowS() - f.born > 1) { f.act = nowS(); hurl(f, false); } } }
  if (!g.boss) { const f = g.foes[g.wi]; if (f.calmAt === null && t > g.lastT + .3 && f.hp <= f.max * .06) { f.hp = 0; f.calmAt = nowS(); f.downs++; } else if (f.calmAt !== null && nowS() - f.calmAt > 1.25) nextFoe(t); }
  // 整首歌一個都沒漏，首領一定會倒下
  if (g.boss && !g.broken && t > g.lastT + .3 && !g.n.MISS) { g.broken = nowS(); g.brokenT = g.lastT; }
  const b = g.boss; if (b && b.i < b.ph.length - 1 && t >= b.ph[b.i + 1] - 1) { b.i++; b.at = nowS(); g.foes[0].act = b.at + .3; }
  if (b && (g.broken || g.fam)) { // 最後一個音結束後才播放首領倒下（或恢復）的動畫，演完再結算
    const f = g.foes[0], now = nowS(); if (f.calmAt === null && t > g.lastT + .4) { const L = Stage.L; f.hp = 0; f.calmAt = g.fin = now; f.downs++; Stage.burst(L.fx, L.foot - L.ch * .5, '255,220,140', S.reduceFlash ? 10 : 60, 1.4); }
    if (f.calmAt !== null && now - f.calmAt > (isWide() ? 6.4 : 5.8)) finish(); return;
  }
  // 最後一個音之後音樂還很長的話，淡出並直接結算，不讓玩家空等
  const end = B2T(SONG.beats) + .4, long = end - g.lastT > 3.2; if (long && !g.fade && t > g.lastT + 1) { g.fade = true; mus.gain.setTargetAtTime(0, ac.currentTime, .4); } if (t > (long ? g.lastT + 2.6 : end)) finish();
}

/* ---------- 王國 ---------- */
const KINGS = {
  classical: { name: '樂典聖殿', win: 'cg4', stages: [['classical_plaza', '關卡 1', '豔陽廣場'], ['classical_siege', '關卡 2', '石殿圍城'], ['classical_gale', '關卡 3', '不屈狂風'], ['classical_fate', '首領', '末日聖歌']] },
  rock: { name: '烈焰搖滾國', win: 'rk_light', stages: [['rock_ember', '關卡 1', '餘燼平原'], ['rock_silver', '關卡 2', '化銀為金'], ['rock_giants', '關卡 3', '巨人之地'], ['rock_magma', '首領', '熔岩王冠']] },
  electronic: { name: '霓虹幻舞城', win: 'nd_light', stages: [['neon_1', '關卡 1', '地下音浪'], ['neon_2', '關卡 2', '高空雲軌'], ['neon_3', '關卡 3', '電音樂園'], ['neon_boss', '首領', '核心塔']] },
  folk: { name: '萬聲原野', win: 'op_4', stages: [['folk_1', '關卡 1', '竹骨森林'], ['folk_2', '關卡 2', '暗影部落'], ['folk_3', '關卡 3', '流沙祭壇'], ['folk_boss', '首領', '詛咒神木']] },
  latin: { name: '森巴狂歡島', win: 'ld_light', stages: [['latin_1', '關卡 1', '熱帶海濱'], ['latin_2', '關卡 2', '狂歡街區'], ['latin_3', '關卡 3', '探戈夜總會'], ['latin_boss', '首領', '海洋音樂祭']] },
  underworld: { name: '冥界城堡', win: 'ub6', stages: [['uw_1', '浮台 1', '聖殿回聲'], ['uw_2', '浮台 2', '餘燼岩鑄'], ['uw_3', '浮台 3', '霓虹矩陣'], ['uw_4', '浮台 4', '萬聲靈音'], ['uw_5', '浮台 5', '狂歡海潮'], ['uw_boss', '決戰 1', '永夜王座'], ['uw_boss2', '決戰 2', '墮落巨獸']] }
};
// 一般關卡：從該王國的怪獸裡隨機登場
const POOL = { classical: ['note', 'puppet', 'guard'], rock: ['rk_drum', 'rk_gtr', 'rk_synth', 'rk_hound'], electronic: ['nd_bat', 'nd_bunny', 'nd_bear', 'nd_sprite'], folk: ['wd_m1', 'wd_m2', 'wd_m3', 'wd_m4'], latin: ['ld_m1', 'ld_m2', 'ld_m3', 'ld_m4'] };
const MON = { note: '混沌音符', puppet: '失控的音樂傀儡', guard: '黑暗樂章守衛', rk_drum: '狂鼓魔偶', rk_gtr: '裂弦吉他妖', rk_synth: '音鍵暴君', rk_hound: '重低音獸衛', nd_bat: '電音飛碟 DJ 蝠', nd_bunny: '節奏音階跳跳兔', nd_bear: '炫光低音音響獸', nd_sprite: '雷射幻彩精靈', wd_m1: '和風竹音妖', wd_m2: '咒鼓薩瓦納獸', wd_m3: '流沙弦音石像', wd_m4: '潮汐怨咒圖騰', ld_m1: '亡靈節骷髏王', ld_m2: '狂戰士凶猛黑豹', ld_m3: '亡靈獵蜥琴手', ld_m4: '巨型狂熱擊樂鱷魚' };
// 每首歌的戰鬥場景：[戰鬥中, 復甦後]
const SCENES = { classical_plaza: ['cg1'], classical_siege: ['cg2'], classical_gale: ['cg3'], classical_fate: ['cg4'], rock_ember: ['rs1'], rock_silver: ['rs2'], rock_giants: ['rs3'], rock_magma: ['rs4', 'rk_light'], neon_1: ['ns1'], neon_2: ['ns2'], neon_3: ['ns3'], neon_boss: ['ns4', 'nd_light'], folk_1: ['ws1'], folk_2: ['ws2'], folk_3: ['ws3'], folk_boss: ['ws4', 'op_4'], latin_1: ['ls1'], latin_2: ['ls2'], latin_3: ['ls3'], latin_boss: ['ls4', 'ld_light'], uw_1: ['ub1'], uw_2: ['ub2'], uw_3: ['ub3'], uw_4: ['ub4'], uw_5: ['ub5'], uw_boss: ['ub6'], uw_boss2: ['ub6'] };
// 站立面高度（圖高 1200 為準）、水平焦點、怪獸腳下是否要加岩台
const DECK = { cg1: [945, .5, 0, 1.02], cg2: [975, .5, 0, 1.02], cg3: [1075, .5, 0, 1.06], cg4: [970, .5, 0, 1.02], rs1: [800, .5, 1], rs2: [805, .5, 0], rs3: [640, .5, 0], rs4: [700, .5, 0], rk_light: [600, .5, 0], ns1: [800, .5, 0], ns2: [700, .5, 1], ns3: [860, .5, 0], ns4: [690, .5, 1], nd_light: [1480, .6, 0], ws1: [640, .5, 0], ws2: [655, .5, 0], ws3: [840, .5, 0], ws4: [905, .5, 0], op_4: [905, .5, 0], wd_light: [1150, .55, 0], ls1: [800, .5, 0], ls2: [872, .5, 0], ls3: [850, .5, 0], ls4: [775, .5, 1], ld_light: [1165, .56, 0], ub1: [935, .5, 0], ub2: [900, .5, 0], ub3: [930, .5, 0], ub4: [930, .5, 0], ub5: [935, .5, 0], ub6: [895, .5, 0] };
// 首領是巨人：高度約為主角的兩倍，受畫面寬高限制
// 首領維持原本體型（依放遠景之前的角色尺寸計算；巨獸圖已去掉石盤，按比例扣除）
const bossH = k => { const { W, H, land } = Stage, c = land ? Math.min(H * .39, W * (W / H < 1.35 ? .3 : .24)) : Math.min(H * .25, W * .52); return c * (land ? 1 : .95) * 1.24 * (k === 'rk_beast' ? .916 : k === 'uz6' ? 1.04 : k === 'uz7' ? 1.06 : 1); };
// 各關寶物
const LOOT = { rock_ember: ['t_medal', '烈焰撥片勳章'], rock_silver: ['t_gem', '狂熱音符寶石'], rock_giants: ['t_chest', '火山和弦寶箱'], rock_magma: ['rk_core_on', '熾炎音律核心'], folk_1: ['wt_scr', '古老石碑拓片'], folk_2: ['wt_gem', '混沌共鳴核心'], folk_3: ['wt_tali', '祭壇音律護符'], folk_boss: ['wt_chest', '混沌巨靈寶箱'], latin_boss: ['ld_core_on', '太陽狂歡金輪'] };
const scene = (id = SONG.id) => SCENES[id];
// 首領：圖、對話與獎勵
const BOSSES = {
  classical_fate: { k: 'boss', name: '墮落樂聖・賽勒斯汀', nick: '賽勒斯汀', gname: '賽勒斯汀', hud: '黑暗消散！', core: '音樂之心', reward: 'classical', seenIn: 'fateIn3', seenOut: 'fateOut', c: '255,80,70' },
  rock_magma: { k: 'rk_beast', name: '黑焰搖滾巨獸', nick: '巨獸', core: '熾炎音律核心', reward: 'rock', seenIn: 'magmaIn', seenOut: 'magmaOut', c: '190,60,255', down: 'rk_down', gold: 'rk_gold', gname: '耀焰音律神獸' },
  neon_boss: { k: 'nd_boss', name: '電音幻彩領主', nick: '領主', core: '霓虹音律核心', reward: 'electronic', seenIn: 'neonIn', seenOut: 'neonOut', c: '120,90,255', down: 'nd_down', gold: 'nd_gold', gname: '極光電音守護神' },
  folk_boss: { k: 'wd_boss', name: '遠古混沌巨靈', nick: '巨靈', core: '萬聲和諧圖騰神琴', reward: 'folk', seenIn: 'folkIn', seenOut: 'folkOut', c: '170,80,255', down: 'wd_down', gold: 'wd_gold', dnh: 1.06, gname: '萬聲和諧巨靈', gf: 1 },
  latin_boss: { k: 'ld_boss', name: '暗黑黃金戰王', nick: '戰王', core: '太陽狂歡金輪', reward: 'latin', seenIn: 'latinIn', seenOut: 'latinOut', c: '255,190,70', down: 'ld_down', gold: 'ld_gold', dnh: .92, gname: '太陽黃金戰王' },
  // rt／rm：結算畫面的標題與說明；hud：倒下時血條上的字
  uw_1: { k: 'uz1', name: '安魂管風琴師・安東尼奧', nick: '安東尼奧', seenIn: 'uw1In', seenOut: 'uw1Out', c: '150,200,255', down: 'uz1d', dnh: .6, hud: '面具碎裂！' },
  uw_2: { k: 'uz2', name: '熔岩交響戰斧手・托爾瓦', nick: '托爾瓦', seenIn: 'uw2In', seenOut: 'uw2Out', c: '255,130,50', down: 'uz2d', dnh: .74, hud: '熔岩熄滅！' },
  uw_3: { k: 'uz3', name: '電音叛逆姬・瓦爾基麗', nick: '瓦爾基麗', seenIn: 'uw3In', seenOut: 'uw3Out', c: '190,100,255', down: 'uz3d', dnh: .74, hud: '電路過載！' },
  uw_4: { k: 'uz4', name: '枯木吟遊祭司・奧菲恩', nick: '奧菲恩', seenIn: 'uw4In', seenOut: 'uw4Out', c: '110,240,190', down: 'uz4d', dnh: .84, hud: '枯木復甦！' },
  uw_5: { k: 'uz5', name: '狂舞獸使・卡波耶拉', nick: '卡波耶拉', seenIn: 'uw5In', seenOut: 'uw5Out', c: '255,170,80', down: 'uz5d', dnh: .86, hud: '戰槌碎裂！' },
  uw_boss: { k: 'uz6', name: '法師穆西法', nick: '穆西法', seenIn: 'uw6In2', seenOut: 'uw6Out', c: '255,90,110', down: 'uz6b', dnh: 1.42, rage: 1, hud: '力量失控！', rt: '墮落交響失控！', rm: '還沒結束……穆西法變成巨獸了！' },
  uw_boss2: { k: 'uz7', name: '墮落交響巨獸・穆西法', nick: '巨獸', seenIn: 'uw7In2', seenOut: 'uw7Fin4', c: '255,70,40', down: 'uz7d', dnh: .86, gold: 'uz6d', gh: .56, hud: '黑暗消散！', rt: 'SONGKEEPER！', rm: '太棒了，{玩家暱稱}！世界重新學會了共鳴！' }
};
const UWP = ['uw_1', 'uw_2', 'uw_3', 'uw_4', 'uw_5'];
const BO = () => BOSSES[SONG.id];
const KG = () => KINGS[SONG.kingdom], isRock = () => SONG.kingdom === 'rock', isWide = () => SONG.kingdom !== 'classical', isNeon = () => SONG.kingdom === 'electronic', isFolk = () => SONG.kingdom === 'folk', isLatin = () => SONG.kingdom === 'latin', isUw = () => SONG.kingdom === 'underworld';
// 圖檔與配色：冥界城堡每一關各自一組
function setK() { return isUw() ? SONG.id : SONG.kingdom; }
const skin = k => { for (const [c, n] of [['rock', 'rock'], ['neon', 'electronic'], ['folk', 'folk'], ['latin', 'latin'], ['under', 'underworld']]) $('app').classList.toggle(c, k === n); };
function theme() { loadSet('common'); loadSet(heroSet()); warmFaces(); loadList(songImgs()); Stage.theme(setK()); skin(SONG.kingdom); }

/* ---------- 場景 ---------- */
const flakes = [...Array(60)].map((_, i) => ({ x: (i * .618) % 1, y: (i * .377) % 1, r: 1.4 + (i % 5) * .7, v: .05 + (i % 7) * .012, p: i * 1.7 }));
const embers = [...Array(54)].map((_, i) => ({ x: (i * .618) % 1, y: (i * .377) % 1, r: 1.5 + (i % 6) * .8, v: .05 + (i % 7) * .018, p: i * 1.7 }));
// 霓虹光點與飄浮音符
const UW_AIR = { uw_1: ['190,215,255', '255,236,180', '140,180,255'], uw_3: ['90,230,255', '255,100,210', '180,120,255'], uw_4: ['130,240,190', '180,255,220', '110,190,170'], uw_5: ['255,214,130', '110,230,220', '255,130,120'], uw_boss: ['255,90,90', '255,210,130', '170,110,255'] };
function neonAir(h, k) { const { cx, W } = Stage, t = nowS(), n = Math.round(34 * Math.min(1, k)); cx.save(); cx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const f = embers[i], y = 1 - (f.y + t * f.v * .7) % 1, x = ((f.x + Math.sin(t * .6 + f.p) * .03 + 1) % 1) * W, a = Math.max(0, Math.min(1, (1 - y) * 5, y * 3)) * (.45 + .3 * Math.sin(t * 4 + f.p)), r = f.r * 2.6; cx.globalAlpha = Math.max(0, a); cx.drawImage(Stage.glow((isUw() ? UW_AIR[SONG.id] : isFolk() ? ['255,214,130', '130,240,190', '200,130,255'] : ['90,230,255', '255,100,210', '180,120,255'])[i % 3]), x - r, y * h - r, r * 2, r * 2); } cx.restore(); }
function ember(h, k = 1) { if (isNeon() || isFolk() || isLatin() || isUw() && SONG.id !== 'uw_2' && SONG.id !== 'uw_boss2') return neonAir(h, k); const { cx, W } = Stage, t = nowS(); cx.save(); cx.globalCompositeOperation = 'lighter'; const n = Math.round(embers.length * Math.min(1, k)); for (let i = 0; i < n; i++) { const f = embers[i], y = 1 - (f.y + t * f.v * (.7 + k * .5)) % 1, x = ((f.x + Math.sin(t * .8 + f.p) * .035 + 1) % 1) * W, a = Math.min(1, (1 - y) * 5, y * 3) * (.65 + .35 * Math.sin(t * 7 + f.p)), r = f.r * 3.4; cx.globalAlpha = Math.max(0, a); cx.drawImage(Stage.glow(i % 3 ? '255,140,50' : '255,214,110'), x - r, y * h - r, r * 2, r * 2); } cx.restore(); }
// 分岔閃電：seed 固定時形狀固定
function bolt(x0, y0, x1, y1, seed, a, rgb = '150,220,255') { const { cx } = Stage; let r = seed * 9301 + 49297; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280; const n = 11, d = Math.hypot(x1 - x0, y1 - y0) * .085, P = [[x0, y0]]; for (let i = 1; i < n; i++) P.push([lerp(x0, x1, i / n) + (rnd() - .5) * d * 1.3, lerp(y0, y1, i / n) + (rnd() - .5) * d * 1.6]); P.push([x1, y1]); cx.save(); cx.globalCompositeOperation = 'lighter'; cx.lineJoin = 'round'; for (const [w, al, c] of [[11, .22, rgb], [4.5, .6, rgb], [1.8, 1, '255,255,255']]) { cx.strokeStyle = `rgba(${c},${al * a})`; cx.lineWidth = w; cx.beginPath(); P.forEach((p, i) => i ? cx.lineTo(...p) : cx.moveTo(...p)); for (const k of [3, 7]) { const [bx, by] = P[k]; cx.moveTo(bx, by); cx.lineTo(bx + d * (rnd() - .3) * 1.8, by + d * (.7 + rnd())); } cx.stroke(); } cx.restore(); }
// 樂典聖殿：黑暗籠罩時整個場景偏暗紫，每打倒一種怪獸就亮起一分；親子模式一開始就是亮的
function dusk(h, lit) { const a = S.familyMode ? 0 : clamp(1 - lit, 0, 1) * (SONG.slot === 'boss' ? .42 : .38); if (a <= 0) return; const { cx, W } = Stage; cx.save(); cx.globalCompositeOperation = 'multiply'; cx.globalAlpha = a; const q = cx.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#4636a8'); q.addColorStop(1, '#8d7fd0'); cx.fillStyle = q; cx.fillRect(0, 0, W, h); cx.restore(); }
// 燈光（座標以寬 1344 的原圖為準）：[x, y, 半徑, 顏色, 強度, 隨拍閃動]
const CG_FX = {
  cg1: [[215, 70, 330, '255,236,190', .2, 0], [240, 350, 60, '255,214,120', .35, 1], [1047, 315, 66, '255,214,120', .35, 1], [499, 385, 34, '255,214,120', .3, 1], [671, 408, 24, '255,214,120', .3, 1], [985, 385, 34, '255,214,120', .3, 1], [1262, 560, 100, '150,220,255', .16, 0]],
  cg2: [[820, 400, 170, '255,240,205', .22, 0], [757, 195, 85, '255,214,130', .3, 1], [787, 305, 60, '255,214,130', .26, 1], [411, 250, 120, '255,206,120', .14, 1], [1040, 230, 120, '255,206,120', .14, 1], [680, 672, 250, '255,226,160', .14, 1]],
  cg3: [[672, 20, 260, '255,236,180', .26, 0], [672, 330, 190, '255,206,120', .2, 1], [134, 560, 80, '255,190,90', .32, 1], [1212, 560, 80, '255,190,90', .32, 1], [353, 545, 46, '255,190,90', .28, 1], [990, 545, 46, '255,190,90', .28, 1], [205, 640, 110, '140,215,255', .2, 0], [1140, 640, 110, '140,215,255', .2, 0]],
  cg4: [[672, 20, 230, '255,236,180', .24, 0], [672, 260, 200, '255,206,120', .2, 1], [672, 400, 70, '255,120,90', .16, 1], [72, 70, 60, '255,220,150', .24, 0], [1290, 65, 60, '255,220,150', .24, 0], [672, 610, 260, '255,226,160', .16, 1]]
};
function classicLive(k, m, h, pulse, lit) {
  const { cx, W } = Stage, t = nowS(), calm = S.reduceFlash, e = .55 + lit * .45, air = S.familyMode ? 1 : lit;
  for (const [x, y, r, c, a, p] of CG_FX[k] || []) Stage.flare(m.x(x * 1.6), m.y(y * 1.6), m.s * r * 1.6 * (1 + (p ? pulse * .12 : 0)), c, a * e * (p ? 1 + pulse * .8 : 1));
  if (k === 'cg1' && !calm && air < .9) { const q = (t * .19) % 1; if (q < .035) { const n = Math.floor(t * .19), u = (1 - q / .035) * (1 - air); bolt(m.x((200 + (n * 157) % 320) * 1.6), -4, m.x((220 + (n * 157) % 300) * 1.6), m.y(350 * 1.6), n + 3, u, '190,130,255'); cx.fillStyle = `rgba(190,150,255,${.14 * u})`; cx.fillRect(0, 0, W, h); } }
  if (calm) return; // 飄落的白羽毛
  for (let i = 0; i < 8; i++) { const q = (t * (.03 + i % 3 * .009) + i * .137) % 1, x = ((i * .271 + Math.sin(t * .5 + i * 1.9) * .03 + 1) % 1) * W, y = h * (q * .8 - .05), z = Math.max(6, Stage.L.ch * (.05 + i % 3 * .014)); cx.save(); cx.globalAlpha = Math.min(1, q * 6, (1 - q) * 5) * .85; cx.translate(x, y); cx.rotate(.5 + Math.sin(t * .9 + i * 2) * .7); cx.fillStyle = '#fffdf4'; cx.beginPath(); cx.moveTo(-z, 0); cx.quadraticCurveTo(-z * .1, -z * .62, z, -z * .1); cx.quadraticCurveTo(z * .1, z * .34, -z, 0); cx.fill(); cx.strokeStyle = '#cfc6b0'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(-z * 1.25, z * .06); cx.quadraticCurveTo(0, -z * .16, z * .8, -z * .1); cx.stroke(); cx.restore(); }
}
const isHot = b => SONG.hot?.some(([a, z]) => b >= a && b < z);
// 搖滾國四個場景的動態層（座標以寬 2150 的圖為準）
function tongue(m, ix, iy, hh, w, a, t) { const { cx } = Stage, x = m.x(ix), y = m.y(iy), H1 = m.s * hh * (.35 + a * .65), W1 = m.s * w; if (a <= 0) return; Stage.flare(x, y - H1 * .35, H1 * .7, '255,130,40', a * .7); for (const [kw, kh, c] of [[1, 1, `rgba(222,44,20,${a * .8})`], [.68, .82, `rgba(255,140,36,${a * .95})`], [.36, .6, `rgba(255,244,178,${a})`]]) { const q = W1 * kw, h2 = H1 * kh, s = Math.sin(t * 21 + ix) * q * .4; cx.fillStyle = c; cx.beginPath(); cx.moveTo(x - q * .6, y); cx.bezierCurveTo(x - q * 1.2, y - h2 * .3, x - q * .5 + s, y - h2 * .6, x + s, y - h2); cx.bezierCurveTo(x + q * .5 + s, y - h2 * .55, x + q * 1.2, y - h2 * .28, x + q * .6, y); cx.fill(); } }
// 浮台與王座的燈光、火焰和日蝕（座標以寬 1344 的原圖為準）
const UW_FX = {
  ub1: [[865, 300, 200, '120,160,230', .1], [672, 545, 200, '110,160,230', .06], [415, 205, 40, '255,220,150', .2], [1215, 100, 40, '255,220,150', .2]],
  ub2: [[455, 330, 120, '255,140,50', .28], [865, 330, 120, '255,140,50', .28], [258, 382, 60, '255,180,80', .3], [672, 480, 230, '255,120,40', .2], [140, 520, 110, '255,120,40', .22], [1215, 520, 110, '255,120,40', .22]],
  ub3: [[155, 197, 80, '90,235,255', .3], [1190, 192, 80, '255,110,220', .3], [330, 245, 110, '190,120,255', .22], [1005, 205, 110, '90,225,255', .22], [672, 510, 260, '90,220,255', .2]],
  ub4: [[672, 535, 240, '120,240,190', .2], [286, 285, 60, '130,245,200', .22], [1072, 275, 60, '130,245,200', .22], [182, 480, 40, '255,210,130', .3], [1168, 480, 40, '255,210,130', .3]],
  ub5: [[226, 240, 70, '255,150,60', .34], [1118, 235, 70, '255,150,60', .34], [270, 372, 40, '255,160,70', .3], [1074, 372, 40, '255,160,70', .3], [672, 255, 120, '255,214,120', .24], [672, 540, 240, '255,190,90', .15]],
  ub6: [[853, 175, 120, '255,90,60', .34], [672, 350, 120, '255,60,60', .3], [672, 495, 230, '255,190,110', .16], [450, 545, 60, '255,220,120', .3], [895, 545, 60, '90,235,235', .3], [395, 455, 45, '220,225,255', .3], [520, 420, 45, '255,130,70', .3], [823, 420, 45, '90,235,235', .3], [955, 455, 45, '255,140,70', .3]]
};
function uwScene(k, m, h, beat, pulse, run, lit = 0) {
  const t = nowS(), calm = S.reduceFlash, hot = run && isHot(beat), P = calm ? .3 : pulse, { cx, W } = Stage, X = x => m.x(x * 1.6), Y = y => m.y(k === 'ub6' ? (y - 116) * 1.6 + 185 : y * 1.6), d = k === 'ub3';
  (UW_FX[k] || []).forEach(([x, y, r, c, a], i) => Stage.flare(X(x), Y(y), m.s * r * 1.6 * (1 + P * .22), c, a * (calm ? .9 : .8 + .25 * Math.sin(t * (d ? 5 : 2.3) + i * 1.9)) + (hot ? .14 : 0) + P * .14));
  if (k === 'ub6' && !calm && lit < .5) { const n = Math.floor(t * (hot ? 1.2 : .45)), u = t * (hot ? 1.2 : .45) - n, L = [[300, 160], [1045, 165]][n % 2]; if (u < .18) { cx.save(); cx.globalAlpha = (1 - u / .18) * .16; cx.fillStyle = '#ff9a8a'; cx.fillRect(0, 0, W, h); cx.restore(); Stage.flare(X(L[0]), Y(L[1]), m.s * 330, '255,150,130', .7 * (1 - u / .18)); } }
  // 封印解除：暖光從天空灑下來
  if (lit > .01) { cx.save(); cx.globalCompositeOperation = 'soft-light'; const q = cx.createLinearGradient(0, 0, 0, h); q.addColorStop(0, `rgba(255,236,180,${.85 * lit})`); q.addColorStop(1, `rgba(255,210,140,${.45 * lit})`); cx.fillStyle = q; cx.fillRect(0, 0, W, h); cx.restore(); if (!calm) for (const [x, w] of [[.2, .3], [.5, 0], [.8, -.3]]) ray(W * x, -10, w, h * 1.1, .07, '255,236,180', .3 * lit); }
}
function rockScene(k, m, h, beat, pulse, run, lit = 0) {
  if (isUw()) return uwScene(k, m, h, beat, pulse, run, lit);
  if (isLatin()) return latinScene(k, m, h, beat, pulse, run, lit);
  if (isFolk()) return folkScene(k, m, h, beat, pulse, run, lit);
  if (isNeon()) return neonScene(k, m, h, beat, pulse, run, lit);
  const t = nowS(), calm = S.reduceFlash, hot = run && isHot(beat), P = calm ? .3 : pulse, fl = (l, r, c, a) => { for (const [x, y] of l) Stage.flare(m.x(x), m.y(y), m.s * r * (1 + P * .3), c, a + P * .25); };
  if (lit > .6 || k === 'rk_light') return fl([[1065, 430]], 420, '255,224,140', .3);
  if (k === 'rs1') { fl([[526, 73], [1735, 40]], 170, '255,150,60', .4); fl([[780, 420], [1615, 640]], 230, '255,150,50', .25); fl([[363, 285], [1797, 320]], 150, '255,170,80', .18); if (hot && !calm) { const q = beat % 4; if (q < .5) bolt(m.x(1390), -5, m.x(1300), m.y(260), Math.floor(beat / 4) + 5, 1 - q / .5, '255,190,150'); } }
  if (k === 'rs2') { fl([[512, 500], [1655, 480]], 260, '120,170,255', .22); if (!calm) { const q = hot ? (beat % 2) / 2 : (t * .45) % 1, n = Math.floor(hot ? beat / 2 : t * .45), d = hot ? .36 : .14; if (q < d) { const a = 1 - q / d; bolt(m.x([512, 1655, 836, 1300][n % 4]), m.y(60), m.x([836, 1300, 512, 1655][n % 4]), m.y(300), n + 3, a, '170,190,255'); if (n % 2) bolt(m.x(1310), -5, m.x(1130), m.y(690), n + 9, a, '255,190,110'); } } }
  if (k === 'rs3') { fl([[1067, 520]], 330, '255,170,80', .26); fl([[396, 150], [1800, 150]], 160, '255,150,60', .3); const q = beat % 2, a = hot ? (calm ? .4 : q < .12 ? q / .12 : Math.max(0, 1 - (q - .12) / 1.3)) : 0; for (const [x, y] of [[668, 330], [777, 270], [1372, 270], [1481, 330]]) tongue(m, x, y, 330, 46, a, t); if (!calm) for (let i = 0; i < 4; i++) { const { cx } = Stage, x = m.x([450, 700, 1440, 1700][i]), y0 = m.y(640), an = (i < 2 ? .35 : -.35) + Math.sin(t * (hot ? 1.4 : .7) + i) * .3, l = m.s * 800, c = Stage.LG[(i + (hot ? Math.floor(beat / 2) : 0)) % 4], g = cx.createLinearGradient(x, y0, x + Math.sin(an) * l, y0 - l); g.addColorStop(0, `rgba(${c},${hot ? .4 : .2})`); g.addColorStop(1, `rgba(${c},0)`); cx.save(); cx.globalCompositeOperation = 'lighter'; cx.fillStyle = g; cx.beginPath(); cx.moveTo(x - 3, y0); cx.lineTo(x + Math.sin(an - .08) * l, y0 - Math.cos(an - .08) * l); cx.lineTo(x + Math.sin(an + .08) * l, y0 - Math.cos(an + .08) * l); cx.lineTo(x + 3, y0); cx.fill(); cx.restore(); } }
  if (k === 'rs4') { fl([[1089, 90]], 300, '255,150,60', .42); for (const [x, y, s] of [[265, 540, 1], [1903, 540, 1], [552, 530, .55], [1623, 530, .55]]) tongue(m, x, y, 170 * s, 44 * s, (calm ? .6 : .55 + P * .4), t); if (!calm) { const q = hot ? (beat % 4) / 4 : (t * .3) % 1, n = Math.floor(hot ? beat / 4 : t * .3), d = hot ? .16 : .1; if (q < d) bolt(m.x(n % 2 ? 1720 : 430), -5, m.x(n % 2 ? 1690 : 470), m.y(480), n + 2, 1 - q / d, '205,140,255'); } }
}
// 霓虹幻舞城四個場景的動態層（座標以寬 2150 的圖為準）
function ray(x, y, an, l, w, c, a) { const { cx } = Stage, g = cx.createLinearGradient(x, y, x + Math.sin(an) * l, y - Math.cos(an) * l); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); cx.save(); cx.globalCompositeOperation = 'lighter'; cx.fillStyle = g; cx.beginPath(); cx.moveTo(x - 2, y); cx.lineTo(x + Math.sin(an - w) * l, y - Math.cos(an - w) * l); cx.lineTo(x + Math.sin(an + w) * l, y - Math.cos(an + w) * l); cx.lineTo(x + 2, y); cx.fill(); cx.restore(); }
function neonScene(k, m, h, beat, pulse, run, lit = 0) {
  if (lit > .6 || k === 'nd_light') return; const t = nowS(), calm = S.reduceFlash, P = calm ? .3 : pulse, hot = run && isHot(beat), C = '90,230,255', K = '255,100,210', Y = '255,205,90', V = '180,120,255', n = Math.floor(beat), fl = (x, y, r, c, a) => Stage.flare(m.x(x), m.y(y), m.s * r * (1 + P * .25), c, a + P * .28);
  if (k === 'ns1') { [[400, 270, 260, K], [638, 160, 200, C], [660, 380, 150, Y], [810, 460, 120, C], [1555, 370, 170, C], [1595, 140, 170, Y], [1935, 190, 330, i => 0], [330, 640, 260, V], [1960, 480, 240, K]].forEach(([x, y, r, c], i) => fl(x, y, r, typeof c === 'string' ? c : K, hot && (n + i) % 3 === 0 ? .5 : .16)); }
  if (k === 'ns2') { fl(330, 580, 230, C, .2); fl(1510, 560, 280, hot ? K : Y, .25); const u = (t * .16) % 1, x = lerp(120, 1180, u), y = lerp(850, 520, u) - Math.sin(u * 3.1) * 40; Stage.flare(m.x(x), m.y(y), m.s * 130, '255,255,255', .9 * Math.sin(u * Math.PI)); Stage.flare(m.x(x - 60), m.y(y + 22), m.s * 220, C, .5 * Math.sin(u * Math.PI)); if (!calm) for (const [q, w, c] of [[700, .3, V], [1420, -.35, C], [1700, .3, C]]) ray(m.x(q), m.y(560), w + Math.sin(t * (hot ? 1.5 : .6) + q) * .28, m.s * 900, .06, c, hot ? .38 : .18); }
  if (k === 'ns3') { fl(630, 285, 330, hot ? K : C, .22); fl(1078, 600, 260, C, .3); fl(1470, 380, 210, V, .2); fl(1665, 300, 260, K, .2); fl(320, 640, 220, Y, .16); if (!calm) for (const [q, y, w, c] of [[1390, 270, -.5, C], [1395, 270, .4, K], [1890, 420, -.6, '120,255,150'], [250, 560, .5, V]]) ray(m.x(q), m.y(y), w + Math.sin(t * (hot ? 1.8 : .7) + q) * .35, m.s * 900, .035, c, hot ? .5 : .24); }
  if (k === 'ns4') { fl(1072, 440, 260, C, .5); fl(1072, 60, 330, V, .3); fl(1072, 200, 420, hot ? K : C, .14); if (!calm) { for (const [q, w] of [[880, -.7], [1264, .7]]) ray(m.x(q), m.y(580), w + Math.sin(t * (hot ? 2 : .8) + q) * .3, m.s * 1100, .022, q < 1000 ? K : C, hot ? .65 : .32); const q = hot ? (beat % 4) / 4 : (t * .3) % 1, i = Math.floor(hot ? beat / 4 : t * .3), d = hot ? .16 : .1; if (q < d) bolt(m.x(i % 2 ? 1720 : 590), -5, m.x(i % 2 ? 1700 : 560), m.y(560), i + 3, 1 - q / d, '215,140,255'); } }
}
// 萬聲原野：紫色詛咒的火光、裂縫與閃電
function folkScene(k, m, h, beat, pulse, run, lit = 0) {
  if (lit > .6 || k === 'op_4') return; const t = nowS(), calm = S.reduceFlash, P = calm ? .3 : pulse, hot = run && isHot(beat), V = '185,80,255', C = '90,225,235', fl = (x, y, r, c, a) => Stage.flare(m.x(x), m.y(y), m.s * r * (1 + P * .25), c, a + P * .22), zap = (xs, y0, y1, every) => { if (calm) return; const q = hot ? (beat % 4) / 4 : (t * .3) % 1, i = Math.floor(hot ? beat / 4 : t * .3), d = hot ? .15 : .09; if (q < d) { const x = xs[i % xs.length]; bolt(m.x(x), m.y(y0), m.x(x - 40), m.y(y1), i + 5, 1 - q / d, '205,150,255'); } };
  if (k === 'ws1') { fl(471, 430, 130, V, .4); fl(624, 359, 90, V, .35); fl(850, 240, 80, V, .3); fl(300, 560, 170, C, .3); fl(1408, 448, 130, V, .3); fl(1075, 260, 420, C, .1 + (hot ? .1 : 0)); }
  if (k === 'ws2') { fl(1363, 470, 210, V, .45); fl(928, 465, 120, V, .3); fl(700, 250, 380, '255,180,90', .12); if (!calm) for (let i = 0; i < 6; i++) { const u = (t * .5 + i / 6) % 1; Stage.flare(m.x(1363 + Math.sin(i * 9 + t * 2) * 46), m.y(470 - u * 230), m.s * 26 * (1 - u), V, .8 * (1 - u)); } }
  if (k === 'ws3') { fl(1075, 330, 230, V, .42); fl(1290, 600, 180, V, .3); zap([1500, 640, 1880], -80, 330); }
  if (k === 'ws4') { fl(1075, 467, 230, V, .45); fl(866, 779, 90, V, .4); fl(1290, 779, 90, V, .4); fl(1075, 672, 330, C, hot ? .24 : .1); fl(735, 1060, 150, V, .3); fl(1390, 1060, 150, V, .3); zap([1600, 500, 1760], -60, 420); }
}
// 森巴狂歡島：燈籠、霓虹招牌、舞台光束、水舞與煙火
function latinScene(k, m, h, beat, pulse, run, lit = 0) {
  if (lit > .6 || k === 'ld_light') return; const t = nowS(), calm = S.reduceFlash, P = calm ? .3 : pulse, hot = run && isHot(beat), fl = (x, y, r, c, a) => Stage.flare(m.x(x), m.y(y), m.s * r * (1 + P * .25), c, a + P * .22), n = Math.floor(beat);
  if (k === 'ls1') { for (let i = 0; i < 9; i++) fl(900 + i * 130, 470 + (i * 53) % 130, 34, '255,255,255', calm ? .2 : .25 + .3 * Math.sin(t * 2.2 + i * 1.9)); fl(300, 430, 90, '255,120,60', .12 + (hot ? .25 : 0)); fl(490, 505, 60, '255,120,60', .12 + (hot ? .25 : 0)); }
  if (k === 'ls2') { fl(760, 560, 130, '255,210,90', .1 + (hot ? .3 : 0)); fl(1185, 540, 110, '255,220,110', .15 + (hot ? .3 : 0)); fl(1440, 690, 130, '255,130,80', .1 + (hot ? .3 : 0)); }
  if (k === 'ls3') { [[312, 165, '255,170,60'], [390, 130, '255,110,150'], [540, 150, '255,220,90'], [715, 115, '255,90,90'], [830, 125, '90,230,190'], [908, 145, '255,180,70'], [980, 165, '255,90,110'], [1045, 190, '120,230,130'], [1165, 205, '255,110,110']].forEach(([x, y, c], i) => fl(x, y, 58, c, .22 + (n % 3 === i % 3 && !calm ? .28 : 0))); fl(294, 362, 190, '255,80,190', .28); fl(1020, 352, 150, '90,255,150', .25); fl(1734, 117, 150, '200,220,255', .25); fl(1230, 700, 300, '255,190,110', .14 + (hot ? .2 : 0)); }
  if (k === 'ls4') { [[746, 117, '255,90,120'], [1393, 100, '190,110,255'], [1607, 187, '255,200,90'], [542, 195, '90,230,220'], [300, 220, '255,110,220'], [1875, 255, '255,190,110']].forEach(([x, y, c], i) => { const u = calm ? .5 : (t * .45 + i * .37) % 1; fl(x, y, 90 + u * 130, c, (1 - u) * (hot ? .7 : .45)); }); fl(1025, 210, 60, '255,90,40', .3); fl(1115, 210, 60, '255,90,40', .3); fl(1075, 420, 260, '255,170,90', .22 + (hot ? .2 : 0)); for (const x of [490, 560, 1490, 1610]) fl(x, 520, 110, x % 20 ? '90,220,255' : '225,110,255', .22);
    if (!calm) for (const [x, w] of [[720, -.35], [1430, .35]]) ray(m.x(x), m.y(300), w + Math.sin(t * (hot ? 1.8 : .7) + x) * .4, m.s * 1100, .022, x < 1000 ? '255,110,200' : '90,220,255', hot ? .5 : .25); }
}
function mood(h) {
  const { cx, W } = Stage, m = SONG.mood; if (!m) return; const q = cx.createLinearGradient(0, 0, 0, h), c = m === 'snow' ? ['#b9d6f040', '#8fb7da2c'] : ['#ffe9b814', '#ffcf7a14']; q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); cx.fillStyle = q; cx.fillRect(0, 0, W, h);
}
function snow(h) { if (isWide()) return ember(h, .8); if (SONG.mood !== 'snow') return; const { cx, W } = Stage, t = nowS(); cx.fillStyle = '#ffffffe0'; for (const f of flakes) { cx.beginPath(); cx.arc(((f.x + Math.sin(t * .7 + f.p) * .02 + 1) % 1) * W, ((f.y + t * f.v) % 1) * h, f.r, 0, 7); cx.fill(); } }
const nv = c => typeof c === 'string' ? c.replace('#0b1630', Stage.TH.nv) : c;
function shade(y0, y1, c0, c1) { c0 = nv(c0); c1 = nv(c1); const { cx, W } = Stage, q = cx.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, c0); q.addColorStop(1, c1); cx.fillStyle = q; cx.fillRect(0, y0, W, y1 - y0); }
// 滿版插圖：p 為水平焦點 0–1，回傳座標換算
const CUT = { nd_light: 1780, wd_light: 1767, ld_light: 1209 };
function pic(k, h, p = .5, zoom = 1, y0 = 0) {
  const far = IMG['fx_' + k], i = far || IMG[k], { cx, W } = Stage; if (!i) return null; const w = far ? 2150 : i.width, ih = far ? Math.min(1200, i.height / .8 - 420) : CUT[k] || i.height, s = Math.max(W / w, h / ih) * zoom, x = (W - w * s) * p, y = y0 + (h - ih * s) * .5;
  cx.imageSmoothingQuality = 'high'; cx.save(); cx.beginPath(); cx.rect(0, y0, W, h); cx.clip(); far ? cx.drawImage(i, 344, 336, 1720, ih * .8, x, y, w * s, ih * s) : cx.drawImage(i, 0, 0, w, ih, x, y, w * s, ih * s); cx.restore(); return { x, y, s: s * w / 1344 };
}
// 狂怒：紅光脈動、身邊亂竄的電光
function rage(x, y, h, p, t) {
  const { cx } = Stage, calm = S.reduceFlash; Stage.flare(x, y, h * (.95 + (calm ? 0 : .1 * Math.sin(t * 11))), '255,40,50', .55 * p); Stage.flare(x, y + h * .2, h * .6, '255,120,70', .35 * p); if (calm) return;
  cx.save(); cx.globalCompositeOperation = 'lighter'; cx.lineJoin = 'round'; const f = Math.floor(t * 14); for (let i = 0; i < 6; i++) { const rd = k => { const v = Math.sin((f * 7.13 + i * 31.7 + k) * 12.9898) * 43758.5453; return v - Math.floor(v); }; if (rd(1) > .3 + p * .5) continue; const a = i / 6 * 6.283 + rd(2), l = h * (.35 + rd(3) * .5); let px = x + Math.cos(a) * h * .18, py = y + Math.sin(a) * h * .2; cx.beginPath(); cx.moveTo(px, py); for (let k = 1; k <= 6; k++) { px += Math.cos(a) * l / 6 + (rd(k + 4) - .5) * l * .2; py += Math.sin(a) * l / 6 + (rd(k + 12) - .5) * l * .2; cx.lineTo(px, py); } for (const [w, c] of [[7, 'rgba(255,40,50,.35)'], [2.4, 'rgba(255,205,190,.95)']]) { cx.lineWidth = w; cx.strokeStyle = c; cx.stroke(); } } cx.restore();
}
// 五界光球：顏色依序是樂典、搖滾、霓虹、萬聲、森巴
const ORBC = ['225,232,255', '255,84,60', '120,130,255', '90,230,140', '255,176,64'];
function comet(x, y, dx, dy, r, c, a) { const { cx } = Stage, n = Math.hypot(dx, dy) || 1, L = r * 11; cx.save(); cx.globalCompositeOperation = 'lighter'; const q = cx.createLinearGradient(x, y, x - dx / n * L, y - dy / n * L); q.addColorStop(0, `rgba(${c},${.85 * a})`); q.addColorStop(1, `rgba(${c},0)`); cx.strokeStyle = q; cx.lineCap = 'round'; cx.lineWidth = r * 1.3; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - dx / n * L, y - dy / n * L); cx.stroke(); cx.restore(); Stage.flare(x, y, r * 4, c, .9 * a); cx.save(); cx.globalAlpha = a; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x, y, r * .62, 0, 7); cx.fill(); cx.restore(); }
// 結局各段的動態效果。q：底圖位置（寬 1344 座標）
function finale(fx, q, h, s, dt) {
  const { cx, W } = Stage, calm = S.reduceFlash, X = x => q.x + x * q.s, Y = y => q.y + y * q.s, R = clamp(Math.min(W, h) * .02, 7, 16);
  if (fx === 'gold') { cx.save(); cx.globalCompositeOperation = 'lighter'; const n = calm ? 24 : 60; for (let i = 0; i < n; i++) { const a = (i * .618) % 1, b = (i * .377) % 1, v = (s * (.07 + b * .08) + a) % 1, z = (2.5 + b * 6) * clamp(W / 600, .8, 1.5); cx.globalAlpha = Math.min(1, v * 6, (1 - v) * 2.5) * .9; cx.drawImage(Stage.glow('255,222,130'), X(700 + b * 110) + v * W * (.12 + a * .3) - z, Y(560 - a * 170) - v * h * .5 - z, z * 2, z * 2); } cx.restore(); }
  if (fx === 'crash') { ember(h, .8); [[163, '120,190,255'], [328, '255,110,50'], [690, '180,90,255'], [890, '90,235,120'], [1030, '255,214,90']].forEach(([x, c], i) => Stage.flare(X(x * 1.12), Y([386, 434, 476, 428, 351][i] * 1.12), 70 * q.s * (1.6 + (calm ? 0 : .3 * Math.sin(s * 5 + i))), c, .55)); }
  if (fx === 'fall') { shade(0, h, '#2a051440', '#40100a30'); ember(h, .8); cx.fillStyle = '#17121f'; for (let i = 0; i < 16; i++) { const v = (s * (.28 + i % 4 * .07) + i * .37) % 1, x = ((i * .618 + .07) % 1) * W, z = (4 + i % 5 * 3) * clamp(W / 600, .8, 1.6); cx.save(); cx.translate(x, v * h * 1.1 - 20); cx.rotate(s * (1 + i % 3) + i); cx.fillRect(-z, -z * .7, z * 2, z * 1.4); cx.restore(); } const k = (s * .6) % 1; if (!calm && k < .06) { cx.fillStyle = `rgba(255,190,150,${.3 * (1 - k / .06)})`; cx.fillRect(0, 0, W, h); } }
  // 五位使徒的身影亮起來，慢慢變成光
  // 五位使徒：apos 依序現身、開始微微發光；morph 發光 → 變成光的剪影 → 縮成光球 → 飛上天空
  if (fx === 'apos' || fx === 'morph') for (const i of [1, 3, 0, 4, 2]) {
    const m = fx === 'morph', x = W * (.12 + i * .19), fh = Math.min(h * (i % 2 ? .4 : .46), W * .34), fy = h * (i % 2 ? .66 : .76), cy = fy - fh * .52, k = 'uz' + (i + 1), c = ORBC[i], ord = Math.abs(i - 2), beat = calm ? 0 : Math.sin(s * 3 + i) * .06;
    if (!m) { const a = ease(clamp((s - .4 - (2 - ord) * .35) / .8, 0, 1)), g = clamp((s - 2.4) / 2.5, 0, 1); Stage.flare(x, cy, fh * .75, c, a * (.16 + g * (.4 + beat))); Stage.put(k, x, fy + (1 - a) * 14, fh, { a }); continue; }
    const g = ease(clamp((s - .2 - ord * .15) / 1.3, 0, 1)), z = ease(clamp((s - 1.7 - ord * .15) / 1.1, 0, 1)), fl = clamp((s - 4.4 - ord * .22) / 1.3, 0, 1), R2 = R * 1.7, oy = cy - (calm ? 0 : Math.sin(s * 2.4 + i) * 5) * z, y = lerp(oy, -h * .15, fl * fl), ox = lerp(x, W * .5 + (i - 2) * W * .05, fl * fl);
    Stage.flare(ox, y, fh * lerp(.75, .5, z), c, .56 + g * .4);
    if (z < 1) { const f2 = fh * (1 - z * .86), y2 = lerp(fy, cy + f2 * .52, z); if (g < 1) Stage.put(k, x, y2, f2, { a: 1 - g }); cx.save(); cx.translate(0, 0); Stage.put(k, x, y2, f2, { a: g * (1 - z * z), tint: `rgba(${c},.94)` }); Stage.put(k, x, y2, f2, { a: g * (1 - z) * .55, tint: 'rgba(255,255,255,.9)', add: 1 }); cx.restore(); }
    if (z > 0) comet(ox, y, fl > 0 ? W * .5 - x : 0, -h, R2 * (.4 + z * .6), c, z);
    if (z > .2 && z < .95 && !calm) Stage.burst(x + (Math.random() - .5) * fh * .4, cy + (Math.random() - .5) * fh * .6, c, 1, .5); if (i === 2) Stage.fx(dt);
  }
  if (fx === 'end') { const a = ease(clamp((s - .4) / 1.2, 0, 1)), z = Math.min(W * .1, h * .16); cx.save(); cx.globalAlpha = a; Stage.text('萬聲狂想 SONGKEEPER', W / 2, h * .34, z * .8, Stage.gold(h * .34, z * .8), { max: W * .88 }); Stage.text('THE END', W / 2, h * .34 + z * 1.15, z, Stage.gold(h * .34 + z * 1.15, z), { max: W * .8 }); cx.restore(); Stage.float(nowS(), .9, h); }
}
function orb(x, y, r, t) { const { cx } = Stage; Stage.flare(x, y, r * 3.4, '255,205,90', .85); cx.save(); cx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { cx.save(); cx.translate(x, y); cx.rotate(i * .628 + t * .35); const q = cx.createLinearGradient(0, 0, 0, -r * 3.4); q.addColorStop(0, '#ffe9a855'); q.addColorStop(1, '#ffd25e00'); cx.fillStyle = q; cx.beginPath(); cx.moveTo(-r * .1, 0); cx.lineTo(-r * .3, -r * 3.4); cx.lineTo(r * .3, -r * 3.4); cx.lineTo(r * .1, 0); cx.fill(); cx.restore(); } cx.restore(); const i = IMG[isRock() ? 'rk_core_on' : isNeon() ? 'nd_core_on' : isFolk() ? 'wd_core_on' : SONG.kingdom === 'latin' ? 'ld_core_on' : 'heart']; if (i && r > 2) { const h = r * (SONG.kingdom === 'latin' ? 4.2 : 3.1), w = h * i.width / i.height; cx.save(); cx.translate(x, y); cx.rotate(Math.sin(t * .9) * .06); cx.drawImage(i, -w / 2, -h / 2, w, h); cx.restore(); } }
const gala = () => P.outfit === 'classical';
// 畫一格主角動作。n 動作編號；x 重心、foot 腳底、h 待機身高
function heroFrame(n, x, foot, h, o = {}) { const k = heroK(), d = HM[k].f[n - 1], im = `a_${k}${n}`; if (!IMG[im]) { const b = P.hero === 'f' ? 'h_f' : 'h_m'; Stage.put(b, x, foot, h, { ax: b === 'h_f' ? .58 : .4, flip: b === 'h_f', ...o }); return false; } Stage.put(im, x, foot, h * d[0], { ax: d[1], ...o }); return true; }
// 換動作時：新動作從前一格的姿勢「彈」出來，前一格很快淡掉，看起來才會連貫
const HA = { n: 1, prev: 1, at: -9, key: '' };
function heroAct(n, x, foot, h, o = {}) {
  const now = nowS(), key = heroK(); if (HA.key !== key) Object.assign(HA, { key, n, prev: n, at: -9 }); if (n !== HA.n) { HA.prev = HA.n; HA.n = n; HA.at = now; }
  const e = now - HA.at, calm = S.reduceFlash, snap = n === 3 ? .05 : n === 2 ? .1 : .14, u = clamp(e / snap, 0, 1), pop = calm ? 0 : Math.exp(-e * 11) * Math.cos(e * 26) * (n === 3 ? .05 : n === 5 || n === 6 ? .1 : .035), br = calm ? 0 : Math.sin(now * (n === 2 ? 4 : 2.5)) * (n === 3 || n === 5 ? 0 : .009);
  const t = { ...o, sx: 1 - br + pop, sy: 1 + br - pop }; if (u < 1 && HA.prev !== n) heroFrame(HA.prev, x, foot, h, { ...t, a: (o.a ?? 1) * (1 - clamp((u - .55) / .45, 0, 1)) }); heroFrame(n, x, foot, h, { ...t, a: (o.a ?? 1) * (u < 1 ? Math.min(1, .3 + u * 1.3) : 1) });
}
// 戰鬥中依現在的狀況選動作
function heroBattle(g, t, now, L, o = {}) {
  const calm = S.reduceFlash, at = now - g.att, hu = now - g.hurt, fe = now - (g.feverAt || -9), cu = now - g.cut, f = g.foes[g.wi], over = g.boss ? f.calmAt !== null : g.wi === g.foes.length - 1 && f.calmAt !== null && t > g.lastT, ko = !g.boss && f.calmAt !== null ? now - f.calmAt : 9, nx = g.notes[g.next], near = nx && nx.t - t < .55 || g.holds.some(n => n.hs === 1), H = L.ch * 1.04;
  let n = 1, x = L.hx, y = L.foot, rot = 0, tint;
  if (hu > 0 && hu < .42) { const u = hu / .42, k = Math.sin(Math.min(1, u * 1.6) * Math.PI / 2) * (1 - u * .7); n = 4; x -= L.ch * .13 * k; rot = -.07 * k; if (hu < .14) tint = '#ff3a5a55'; }
  else if (over) { const u = clamp((now - f.calmAt) / .5, 0, 1); n = 8; y -= calm ? 0 : Math.sin(u * Math.PI) * L.ch * .16; }
  else if (fe >= 0 && fe < .95 || cu >= 0 && cu < .8) { const p = fe >= 0 && fe < .95 ? fe / .95 : cu / .8; n = 5; y -= calm ? L.ch * .05 : Math.sin(p * Math.PI) * L.ch * .24; x += Math.sin(p * Math.PI) * L.ch * .1; rot = (p - .5) * .06; }
  else if (at < .085) { n = 3; x -= L.ch * .045 * (1 - at / .085); rot = -.018; }
  else if (ko > .12 && ko < .85 && at > .2) { const p = (ko - .12) / .73; n = 6; y -= calm ? 0 : Math.sin(p * Math.PI) * L.ch * .2; }
  else if (near || at < .5) { n = 2; x -= at < .24 ? L.ch * .02 * (1 - at / .24) : 0; }
  HA.air = clamp((L.foot - y) / (L.ch * .3), 0, 1); heroAct(n, x, y - (o.hop || 0), H, { rot, tint }); return n;
}
const heroShadow = L => shadow(L.hx, L.foot, L.ch * .3 * (1 - (HA.air || 0) * .45));
// 選單、結算等非戰鬥畫面
function heroSprite(x, foot, h, o = {}) { const { n = 1, ...r } = o; heroAct(n, x, foot, h * 1.04, r); }
// n 數量、h 高度、ground 站在地上、av 頭像、c 光暈
// im2：攻擊圖，k2：攻擊圖相對身高
const EM = '255,120,50', RK = {
  uz1: { im: 'uz1', im2: 'uz1b', k2: 1.02, fly: .05, av: 'uz_av1', n: 1, h: 1.24, boss: 1, c: '70,110,200' }, uz2: { im: 'uz2', im2: 'uz2b', f2: 1, k2: .84, lunge: .18, av: 'uz_av2', n: 1, h: 1.24, ground: 1, boss: 1, c: '255,130,50' },
  uz3: { im: 'uz3', im2: 'uz3b', k2: .88, av: 'uz_av3', n: 1, h: 1.24, ground: 1, boss: 1, c: '190,100,255' }, uz4: { im: 'uz4', im2: 'uz4', k2: 1.04, lunge: .1, fly: .04, av: 'uz_av4', n: 1, h: 1.24, boss: 1, c: '110,240,190' },
  uz5: { im: 'uz5', im2: 'uz5b', f2: 1, k2: .8, lunge: .2, av: 'uz_av5', n: 1, h: 1.24, ground: 1, boss: 1, c: '255,170,80' }, uz6: { im: 'uz6', im2: 'uz6b', k2: 1.12, fly: .05, av: 'uz_av6', n: 1, h: 1.24, boss: 1, c: '255,80,110' },
  uz7: { im: 'uz7', im2: 'uz7b', f2: 1, k2: .8, lunge: .16, av: 'uz_av7', n: 1, h: 1.24, ground: 1, boss: 1, c: '255,70,40' },
  rk_drum: { im: 'rk_drum', im2: 'rk_drum2', f1: 1, f2: 1, k2: 1.06, av: 'rk_av_drum', n: 1, h: .96, ground: 1, c: EM }, rk_gtr: { im: 'rk_gtr', im2: 'rk_gtr2', f2: 1, k2: 1.02, av: 'rk_av_gtr', n: 1, h: 1.04, ground: 1, c: '170,110,255' },
  rk_synth: { im: 'rk_synth', im2: 'rk_synth2', f1: 1, f2: 1, k2: 1.04, av: 'rk_av_synth', n: 1, h: 1.04, ground: 1, c: '90,210,255' }, rk_hound: { im: 'rk_hound', im2: 'rk_hound2', f2: 1, k2: 1.02, av: 'rk_av_hound', n: 1, h: .82, ground: 1, c: EM },
  rk_beast: { im: 'rk_beast', im2: 'rk_beast', f1: 1, f2: 1, ax: .44, k2: 1.05, av: 'rk_av_beast', n: 1, h: 1.24, ground: 1, boss: 1, c: '255,60,110' },
  nd_bat: { im: 'nd_bat', im2: 'nd_bat', k2: 1.1, lunge: .2, fly: .22, av: 'nd_av_bat', n: 1, h: .74, c: '190,90,255' }, nd_bunny: { im: 'nd_bunny', im2: 'nd_bunny', k2: 1.08, lunge: .2, av: 'nd_av_bunny', n: 1, h: .92, ground: 1, ax: .4, c: '90,225,255' },
  nd_bear: { im: 'nd_bear', im2: 'nd_bear', k2: 1.08, lunge: .14, av: 'nd_av_bear', n: 1, h: 1, ground: 1, c: '255,80,190' }, nd_sprite: { im: 'nd_sprite', im2: 'nd_sprite', k2: 1.08, lunge: .16, fly: .16, av: 'nd_av_sprite', n: 1, h: .88, c: '110,240,230' },
  nd_boss: { im: 'nd_boss', im2: 'nd_boss2', k2: 1, fly: .02, av: 'nd_av_boss', n: 1, h: 1.24, boss: 1, c: '140,90,255' },
  // dn：敗北動作
  wd_m1: { im: 'wd_m1', im2: 'wd_m1', dn: 'wd_d1', f1: 1, f2: 1, k2: 1.08, lunge: .12, av: 'wd_av1', n: 1, h: .92, ground: 1, c: '120,240,170' }, wd_m2: { im: 'wd_m2', im2: 'wd_m2', dn: 'wd_d2', f1: 1, f2: 1, k2: 1.08, lunge: .12, av: 'wd_av2', n: 1, h: .98, ground: 1, c: '190,90,255' },
  wd_m3: { im: 'wd_m3', im2: 'wd_m3', dn: 'wd_d3', f1: 1, f2: 1, k2: 1.06, lunge: .1, av: 'wd_av3', n: 1, h: 1.02, ground: 1, c: '255,196,110' }, wd_m4: { im: 'wd_m4', im2: 'wd_m4', dn: 'wd_d4', f1: 1, f2: 1, k2: 1.08, lunge: .12, n: 1, ground: 1, av: 'wd_av4', h: .56, hm: .8, c: '110,170,255' },
  wd_boss: { im: 'wd_boss', im2: 'wd_boss2', k2: .92, av: 'wd_avb', n: 1, h: 1.24, ground: 1, boss: 1, c: '170,80,255' },
  // fd：敗北圖要不要翻面、hd：敗北圖相對身高
  ld_m1: { im: 'ld_m1', im2: 'ld_m1b', dn: 'ld_d1', fd: 0, hd: .8, f1: 1, f2: 1, k2: 1, lunge: .08, av: 'ld_av1', n: 1, h: 1.02, ground: 1, c: '255,110,200' }, ld_m2: { im: 'ld_m2', im2: 'ld_m2b', dn: 'ld_d2', fd: 0, hd: .62, f2: 1, k2: 1.04, lunge: .2, av: 'ld_av2', n: 1, h: 1.02, ground: 1, c: '255,80,60' },
  ld_m3: { im: 'ld_m3', im2: 'ld_m3b', dn: 'ld_d3', fd: 1, hd: .7, f1: 1, f2: 1, k2: 1, lunge: .1, av: 'ld_av3', n: 1, h: 1, ground: 1, c: '80,230,210' }, ld_m4: { im: 'ld_m4', im2: 'ld_m4b', dn: 'ld_d4', fd: 0, hd: .52, f2: 1, k2: 1.02, lunge: .06, av: 'ld_av4', n: 1, h: .92, ground: 1, c: '255,180,80' },
  ld_boss: { im: 'ld_boss', im2: 'ld_boss2', f2: 1, k2: .97, lunge: .14, av: 'ld_avb', n: 1, h: 1.24, ground: 1, boss: 1, c: '255,190,70' },
  note: { im: 'k_note', av: 'av_chaos', n: 3, h: .72, c: '170,70,255' }, puppet: { im: 'k_pup', f1: 1, av: 'av_pup', n: 1, h: 1.06, sway: 1, c: '150,80,220' }, guard: { im: 'k_guard', av: 'av_guard', n: 1, h: 1.1, ground: 1, c: '150,70,230' }, boss: { im: 'k_boss', av: 'av_b2', n: 1, h: 1.16, ground: 1, boss: 1, c: '255,70,60' } };
function shadow(x, y, r) { const { cx } = Stage; cx.fillStyle = '#0a102066'; cx.beginPath(); cx.ellipse(x, y - 2, r, r * .16, 0, 0, 7); cx.fill(); }

let last = 0, cine = null;
// 首頁構圖。圖以 1344 × 1006 為準（上方多補 250 的天空），原圖的標題中心在 (672, 390)
function titleLay() {
  const { W, H } = Stage, r = W / H, o = 250; let s, b, x, ly, lw, py, pw;
  if (r >= 1.6) { s = Math.max(W / 1344, H / 756); b = (H + 756 * s) / 2; x = (W - 1344 * s) / 2; lw = Math.min(752 * s, H * 1.3); ly = Math.min(b - 366 * s, H * .49); py = Math.min(b - 66 * s, H - Math.max(34, H * .09)); pw = clamp(460 * s, 250, 560); }
  else if (r >= 1) { b = H * .98; s = Math.max(W / 1160, b / 1000); x = (W - 1344 * s) / 2; lw = Math.min(W * .78, H * 1.1); ly = H * .5; py = b - 52 * s; pw = clamp(W * .46, 230, 520); }
  else { b = H * .88; s = Math.max(b / 1000, W / 1344); x = Math.max(W - 1344 * s, W / 2 - 1070 * s); lw = W * .95; ly = H * .36; py = H * .915; pw = Math.min(W * .74, 460); }
  return { s, b, x, y: b - (756 + o) * s, ly, lw, py, pw };
}
function titlePic(t, calm) {
  const { cx, W, H } = Stage, i = IMG.ti_bg, L = titleLay(); if (!i) return; const z = 1.012 + (calm ? 0 : Math.sin(t * .16) * .012), s = L.s, X = v => W / 2 + (L.x + v * s - W / 2) * z, Y = v => H / 2 + (L.b - (756 - v) * s - H / 2) * z, p = calm ? 0 : Math.sin(t * 1.4) * .08;
  cx.imageSmoothingQuality = 'high'; cx.drawImage(i, X(0), Y(-250), 1344 * s * z, 1006 * s * z); for (const [x, y, r, c] of [[1075, 105, 60, '120,225,255'], [1230, 245, 70, '255,120,50'], [440, 530, 45, '255,220,130'], [462, 208, 80, '255,225,160']]) Stage.flare(X(x), Y(y), r * s, c, .4 + p);
  if (Y(756) < H + 2) { const e = Y(756); shade(e - H * .16, e, '#0b163000', '#0b1630'); cx.fillStyle = '#0b1630'; cx.fillRect(0, e - 1, W, H - e + 2); } else shade(H * .74, H, '#0b163000', '#0b1630a0');
}
function titlePos() { const L = titleLay(), l = $('logo').style, q = $('press').style; l.width = L.lw + 'px'; l.top = L.ly + 'px'; q.top = L.py + 'px'; q.width = L.pw + 'px'; }
function render() {
  const { cx, W, H, D, land, inset } = Stage; if (!W) return; const t = nowS(), dt = Math.min(.05, t - last); last = t; cx.setTransform(D, 0, 0, D, 0, 0); const calm = S.reduceFlash; cx.fillStyle = '#070d1f'; cx.fillRect(0, 0, W, H); if (!ready) return;
  if ((scr === 'play' || scr === 'pause') && G0) return battle(t, dt);
  if (scr === 'title') {
    titlePic(t, calm);
    Stage.float(t, .9);
  } else if (scr === 'gate') { titlePic(t, calm); cx.fillStyle = '#070d1f9c'; cx.fillRect(0, 0, W, H); shade(0, H * .35, '#070d1fc0', '#070d1f00'); shade(H * .6, H, '#070d1f00', '#070d1fe0'); Stage.float(t, .7);
  } else if (scr === 'cine' && cine) {
    const c = cine.list[cine.i]; if (c.op) { const s = t - cine.at; if (c.sub?.[cine.sb] && s >= (cine.sb + 1) * SUBT) { cineCap(c.sub[cine.sb]); Score.bad(++cine.sb); } const h = land ? H : H * .74, b = cine.list[cine.i - 1], a = b ? clamp(s / (c.op === 'demon' ? .35 : c.op === 'chaos' ? .5 : .8), 0, 1) : 1; const cut = b?.k !== c.k || !c.k || c.op === 'art' || c.op === 'chaos'; if (a < 1 && cut) opDraw(b, cine.len + s, h, dt); opDraw(c, s, h, dt, cut ? a : 1); if (!land) { cx.fillStyle = '#050a19'; cx.fillRect(0, h, W, H - h); shade(h * .86, h, '#050a1900', '#050a19'); } else shade(H * .66, H, '#050a1900', '#050a19e8'); if (a < 1) opName(b, cine.len + s, h, 1 - a); opName(c, s, h, a); const nx = cine.list[cine.i + 1]; if (s > c.d && (!nx?.k || IMG[nx.k] || s > c.d + 8)) cineNext(); return; }
    const u = clamp((t - cine.at) / 7, 0, 1), h = land ? H : H * .72, p = land && !(c.pan && W < H * 1.9) ? .5 : lerp(c.p[0], c.p[1], ease(u) * .8 + u * .2); const sk = c.fx === 'crash' && !calm ? Math.sin(t * 43) * 4 : 0; cx.save(); cx.translate(sk, sk * .6); const q = c.k ? pic(stK(c.k), h, p, c.fx === 'apos' || c.fx === 'morph' ? 1.04 : 1.02 + u * .09) : null; cx.restore(); if (q) finale(c.fx, q, h, t - cine.at, dt); if (!land) shade(h * .8, h, '#070d1f00', '#070d1f');
    if (c.fx === 'storm') { const k = (t * .43) % 1; if (!calm && k < .05) { cx.fillStyle = `rgba(210,180,255,${.42 * (1 - k / .05)})`; cx.fillRect(0, 0, W, h); } shade(0, h, '#1a053a40', '#00000000'); } if (c.fx === 'light') Stage.float(t, .9, h); if (c.fx === 'fire') { const k = (t * .37) % 1; if (!calm && k < .05) { cx.fillStyle = `rgba(255,190,120,${.34 * (1 - k / .05)})`; cx.fillRect(0, 0, W, h); } ember(h, 1); }
    shade(H * (land ? .62 : .6), H, '#050a1900', '#050a19f0'); const a = c.keep ? 0 : clamp(1 - (t - cine.at) / .6, 0, 1); if (a > 0) { cx.fillStyle = `rgba(5,10,25,${a})`; cx.fillRect(0, 0, W, H); }
    if (t - cine.at > 8.5) cineNext();
  } else if (scr === 'first') { pic('bg_chapel', H, .5, 1.04); shade(0, H, '#0b163055', '#0b1630cc'); Stage.float(t, .7); }
  else if (scr === 'hero' || scr === 'world' || scr === 'reward' || scr === 'songs' || scr === 'lab' || scr === 'slots' || scr === 'set') { if (scr === 'reward' || scr === 'songs' || scr === 'lab' || scr === 'slots' || scr === 'set') { pic(scr === 'reward' && { rock: 'rk_light', electronic: 'nd_light', folk: 'op_4', latin: 'ld_light' }[rwK] || 'cg4', H, .5, 1.03 + (calm ? 0 : Math.sin(t * .2) * .015)); shade(0, H, scr === 'reward' ? '#0b163066' : '#0a1a33d8', scr === 'reward' ? '#0b163099' : '#0a1428e8'); Stage.float(t, .8); return; }  pic('bg_title', H, .75, 1.05); shade(0, H, '#0b1630aa', '#0b1630cc'); Stage.float(t, .8); }
  else if (scr === 'menu' || scr === 'loading' || (scr === 'set' && setBack !== songs)) {
    const boss = SONG.slot === 'boss', h = land ? H : H * .6; const mp = pic(scene()[0], h, boss && !isWide() ? .56 : .5, 1.03); if (isWide() && mp) { const z = mp.s * 1344 / 2150; rockScene(scene()[0], { s: z, x: q => mp.x + q * z, y: q => mp.y + q * z }, h, t * SONG.bpm / 60, calm ? 0 : Math.exp(-(t * SONG.bpm / 60 % 1) * 5), false); } if (!isWide()) dusk(h, P.cleared[SONG.id] ? 1 : .25); mood(h); snow(h); shade(h * .55, h, '#0b163000', '#0b1630'); if (!land) { cx.fillStyle = Stage.TH.nv; cx.fillRect(0, h - 1, W, H - h + 1); }
    if (scr !== 'set') { const cxp = land ? W * .17 : W * .5, foot = land ? H * .95 : H * .46, hh = land ? Math.min(H * .78, W * .38) : H * .38; if (boss) { const b = BO(), fl = false; Stage.flare(cxp, foot - hh * .55, hh * .9, b.c, .5); Stage.put(RK[b.k].im, cxp, fl ? foot - hh * .03 + (calm ? 0 : Math.sin(t * 1.6) * 6) : foot, hh * (fl || land ? 1 : 1.05), { rot: Math.sin(t * .9) * .012 }); } else { shadow(cxp, foot, hh * .3); heroSprite(cxp, foot, hh * (land ? .96 : 1), { n: t % 9 > 7 ? 2 : 1 }); } }
    Stage.float(t, .6, h);
  } else if (scr === 'talk') { const k = talkBg || (won ? SCENES[SONG.id][1] || scene()[0] : scene()[0]); pic(k, H, .5, 1.04); if (!won && !isWide()) dusk(H, .3); if (!won) mood(H); snow(H); shade(H * .4, H, '#0b163000', '#0b1630e8'); Stage.float(t, .7); if (won && BO()?.rage) { const p = lines.length ? .7 : 1; shade(0, H, `rgba(130,0,20,${.3 * p})`, 'rgba(60,0,10,.15)'); rage(land && H <= 480 ? W * .2 : land ? Math.min(W * .5, W * .5) : W * .5, H * (land ? .36 : .52), Math.min(H * .62, W * .7), p, t); } if (coreOn) orb(W * .5, H * .3 + Math.sin(t * 1.4) * 6, Math.min(W, H) * .11, t); }
  else if (scr === 'cal') { shade(0, H, '#16203f', '#0d1730'); cx.save(); cx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { cx.strokeStyle = ['#7ff0ee66', '#b48cff66', '#d79bff44'][k]; cx.lineWidth = 2; cx.beginPath(); for (let x = 0; x <= W; x += 8) { const e = Math.sin(x / W * Math.PI), y = H / 2 + Math.sin(x * .012 * (k + 1) + t * (1.2 + k * .5)) * H * .13 * (1 - e * .7); x ? cx.lineTo(x, y) : cx.moveTo(x, y); } cx.stroke(); } cx.restore(); Stage.float(t, .5); }
  else if (scr === 'res') result2(t, dt);
}
function result2(t, dt) {
  const { cx, W, H, land } = Stage, g = G0, ok = g?.state === 'done', u = ease(clamp((t - resAt) / .8, 0, 1));
  pic(ok ? (isUw() || !isWide() || SONG.slot !== 'boss' ? scene()[0] : KG().win) : scene()[0], land ? H : H * .62, isWide() ? .5 : land ? .2 : .12, 1.03 + .03 * u); if (ok && isWide() && land) { const q = cx.createLinearGradient(W * .3, 0, W * .62, 0); q.addColorStop(0, Stage.TH.nv + '00'); q.addColorStop(1, Stage.TH.nv + 'c8'); cx.fillStyle = q; cx.fillRect(0, 0, W, H); } if (ok) { shade(0, H, '#1a120430', land ? '#0b163066' : '#0b163055'); if (!land) shade(H * .4, H * .625, '#0b163000', '#0b1630'), cx.fillStyle = Stage.TH.nv, cx.fillRect(0, H * .62, W, H * .38); } else shade(0, H, '#0b1630b8', '#0b1630e8');
  const x = land ? W * .23 : W * .5, foot = land ? H * 1.01 : H * .5, h = land ? H * .9 : H * .4;
  if (ok) { Stage.flare(x, foot - h * .5, h * .7, '255,214,120', .5 * u); { const q = t - resAt, j = calm0() || q > 1.1 ? 0 : Math.abs(Math.sin(q * 5.6)) * (1 - q / 1.1) * h * .07, hh = Math.min(h * .76, W * (land ? .42 : .8)); shadow(x, foot - h * .03, hh * .26); heroSprite(x - (1 - u) * 60, foot - h * .03 - j, hh, { a: u, n: q < .55 ? 6 : 8 }); } if (isWide()) { const p = (t - resAt - .3) / 1.7; if (p > 0 && p < 1) cutins(p, 2, land ? H * .06 : H * .03, clamp(Math.min(W / 700, H / 390), .9, 1.7), P.hero === 'f' ? 'f' : 'm'); } if (!S.reduceFlash && Math.random() < .3) Stage.burst(Math.random() * W, H * .1, ['255,210,110', '127,233,255', '215,155,255'][Math.random() * 3 | 0], 2, .4); if (!land) { shade(H * .4, H * .5, '#0b163000', '#0b1630'); cx.fillStyle = Stage.TH.nv; cx.fillRect(0, H * .5 - 1, W, H * .5 + 1); } }
  else { shadow(x, foot - h * .04, h * .3); heroSprite(x, foot - h * .04, Math.min(h * .86, W * .5), { a: .96, n: 7 }); if (!land) { shade(H * .36, H * .5, '#0b163000', '#0b1630'); cx.fillStyle = '#0b1630'; cx.fillRect(0, H * .5 - 1, W, H * .5 + 1); } }
  if (isWide()) ember(land ? H : H * .6, ok ? 1 : .5); Stage.float(t, ok ? .9 : .3); Stage.fx(dt);
}
// 墮落樂聖・賽勒斯汀。KB：[圖高, 重心水平位置, 腳底以下的部分]，以站立身高為 1
const KB = {k_boss: [1.1214, 0.5351, 0.0262], k_bossb: [1.0397, 0.4952, 0.0116], k_bossc: [1.111, 0.496, 0.008], k_down: [0.8847, 0.5216, 0.0068], k_gold: [0.9989, 0.6704, 0.0043]};
function cathBoss(g, f, bs, now, L, o) {
  const { cx, W } = Stage, h = bossH('k_boss', 2) * .92, x0 = L.bx + (1 - o.ent) * W * .4, y0 = L.bf, ago = o.dead ? now - f.calmAt : 0, ph = bs.i ? now - bs.at : 9, D = (k, a, q = {}) => { if (a > .01) Stage.put(k, x0 + (q.x || 0), y0 + KB[k][2] * h + (q.y || 0), KB[k][0] * h, { a: a * o.ent, ax: KB[k][1], rot: q.rot || 0, tint: q.tint, sx: q.sx, sy: q.sy }); };
  if (o.dead) { // 先單膝跪地，黑暗散去後恢復成金色的指揮家
    const v = ease(clamp((ago - 1.7) / .9, 0, 1)), fl = clamp(1 - Math.abs(ago - 1.95) / .7, 0, 1); Stage.flare(x0, y0 - h * .55, h * (.6 + v * .35), v > .5 ? '255,214,120' : '255,80,70', .4 + .15 * o.pulse); shadow(x0, y0, h * .24);
    D('k_down', 1 - v, { x: o.calm || ago > .5 ? 0 : Math.sin(now * 60) * 4 }); D('k_gold', v, { y: (1 - v) * h * .04 }); Stage.flare(x0, y0 - h * .5, h * 1.1, '255,244,205', fl * (o.calm ? .5 : 1)); if (!o.calm && Math.random() < .7) Stage.burst(x0 + (Math.random() - .5) * h * .7, y0 - Math.random() * h, ago > 1.6 ? '255,220,140' : Math.random() < .5 ? '255,90,70' : '90,40,60', 2, .5); return;
  }
  const want = ph < 1.7 ? 'k_bossc' : now - f.act > 0 && now - f.act < .55 ? 'k_bossb' : g.broken ? 'k_bossc' : 'k_boss'; if (f.pose !== want) { f.pre = f.pose; f.pose = want; f.poseAt = now; } const u = clamp((now - f.poseAt) / .14, 0, 1), brk = g.broken ? (o.calm ? .9 : .84 + Math.sin(now * 9) * .14) : 1;
  { const r = h * .95, q = cx.createRadialGradient(x0, y0 - h * .52, r * .1, x0, y0 - h * .52, r); q.addColorStop(0, 'rgba(24,8,30,.72)'); q.addColorStop(.55, 'rgba(34,8,30,.46)'); q.addColorStop(1, 'rgba(34,8,30,0)'); cx.save(); cx.globalAlpha = o.ent * brk; cx.fillStyle = q; cx.fillRect(x0 - r, y0 - h * .52 - r, r * 2, r * 1.62); cx.restore(); }
  Stage.flare(x0, y0 - h * .55, h * (.72 + o.pulse * .05), '255,60,60', .3); shadow(x0, y0, h * .26);
  if (ph < 1.9) { const k = IMG.kq_storm, w = h * 1.5 * (.8 + .2 * ease(clamp(ph / .5, 0, 1))), q = clamp(Math.min(ph / .25, (1.9 - ph) / .4), 0, 1); if (k) { cx.save(); cx.globalAlpha = q * .95; cx.drawImage(k, x0 - w / 2 + (o.calm ? 0 : Math.sin(now * 22) * 3), y0 - w * k.height / k.width + h * .04, w, w * k.height / k.width); cx.restore(); } } // 終焉聖歌・刺藤狂想曲
  const q = { x: (o.hitting ? 7 : 0) - (want === 'k_bossb' ? o.act * L.ch * .24 : 0) + (g.broken && !o.calm ? Math.sin(now * 47) * L.ch * .012 : 0), rot: (o.hitting ? .03 : 0) + (want === 'k_boss' ? o.bob * .008 : 0), sx: 1 + o.pulse * .01, sy: 1 - o.pulse * .012 + (o.calm ? 0 : Math.sin(now * 2.3) * .006), tint: o.hitting && !o.calm ? '#ffd0c03a' : undefined };
  if (f.pre && u < 1) D(f.pre, (1 - clamp((u - .5) / .5, 0, 1)) * brk, q); D(want, (f.pre ? Math.min(1, .3 + u * 1.2) : 1) * brk, q);
  // 聲波荊棘障壁：這一段的血量打完後張開護盾
  const shd = !g.broken && f.hp <= bs.floor[bs.i] + 1; f.wall = (f.wall || 0) + ((shd ? 1 : 0) - (f.wall || 0)) * .12; if (f.wall > .02) { const k = IMG.kq_wall; if (k) { const hh = h * .86, w = hh * k.width / k.height; cx.save(); cx.globalAlpha = f.wall * (.8 + o.pulse * .15); cx.translate(x0 - h * .4, y0 + h * .05); cx.scale(-1, .6 + .4 * f.wall); cx.drawImage(k, -w / 2, -hh, w, hh); cx.restore(); } }
}
/* ---------- 戰鬥 ---------- */
function battle(now, dt) {
  if (isWide()) return battleRock(now, dt);
  const { cx, W, H, land, inset } = Stage, g = G0, L = Stage.layout(g.fam, isWide()), calm = S.reduceFlash, t = g.state === 'run' ? songT() : g.pos - lat(), beat = Math.max(0, T2B(t)), pulse = calm ? 0 : Math.exp(-(beat % 1) * 5), f = foeAt(t), bs = g.boss, sh = land ? H : L.top + H * .05, dead = f.calmAt !== null, fin = now - g.fin;
  const quake = !calm && (fin < .8 || (now - f.act > 0 && now - f.act < .16)) ? (Math.random() - .5) * 7 : 0;
  const sc = scene(), D0 = DECK[sc[0]], mp = Stage.deck(sc[0], D0[0], L.foot, sh, D0[1], D0[3] * (land && W / H < 1.35 ? 1.1 : 1) + pulse * (isHot(beat) ? .012 : .004), quake);
  // 每種怪獸第一次被打倒，場景就亮起一分
  const goal = bs ? +dead : Math.min(1, (g.wi + dead) / g.foes.length); g.lit = (g.lit || 0) + (goal - (g.lit || 0)) * Math.min(1, dt * 1.2); dusk(sh, g.lit);
  if (isWide() && mp) rockScene(sc[0], mp, sh, beat, pulse, g.state === 'run', g.lit); if (mp) classicLive(sc[0], mp, sh, pulse, g.lit); if (!bs) { mood(sh); snow(sh); }
  if (land) shade(H * .54, H, '#0b163000', '#0b1630c8'); else { shade(sh * .82, sh, '#0b163000', '#0b1630'); cx.fillStyle = Stage.TH.nv; cx.fillRect(0, sh - 1, W, H - sh + 1); }
  // 親子模式的夥伴
  const hop = i => calm ? 0 : Math.abs(Math.sin((beat + i * .25) * Math.PI)) * L.ch * .06;
  if (g.fam) { Stage.put('girl', land ? W * .36 : W * .46, L.foot - hop(0), L.ch * .55); if (land) Stage.put('bean', W * .45, L.foot - hop(1), L.ch * .48); }
  const cu2 = now - g.cut;
  if (cu2 < 1.15) { const w = clamp(Math.min(cu2 / .16, (1.15 - cu2) / .2), 0, 1), y = L.foot - L.ch * .5, bh = L.ch * 1.02 * w, fe = P.hero === 'f'; cx.save(); cx.globalAlpha = w * .82; cx.beginPath(); cx.moveTo(0, y - bh * .42); cx.lineTo(W, y - bh * .58); cx.lineTo(W, y + bh * .42); cx.lineTo(0, y + bh * .58); cx.closePath(); cx.clip(); const q = cx.createLinearGradient(0, 0, W, 0); q.addColorStop(0, fe ? '#4b2386' : '#0f5f92'); q.addColorStop(.6, fe ? '#8a4bd0ee' : '#1c9fd0ee'); q.addColorStop(1, '#0b163033'); cx.fillStyle = q; cx.fillRect(0, 0, W, H); cx.strokeStyle = '#ffffff55'; cx.lineWidth = 2; for (let i = 0; i < 16; i++) { const yy = y - bh / 2 + i * bh / 15, xx = ((i * 137 + now * 1400) % (W + 200)) - 100; cx.beginPath(); cx.moveTo(xx, yy); cx.lineTo(xx + 90, yy); cx.stroke(); } cx.restore(); }
  const ent = Math.min(clamp((t - (f.a - 1.2)) / .6, 0, 1), clamp((now - f.born) / .55, 0, 1)), hitting = now - f.hit > 0 && now - f.hit < .15, act = now - f.act > 0 && now - f.act < .4 ? Math.sin((now - f.act) / .4 * Math.PI) : 0, bob = calm ? 0 : Math.sin(now * 2.1), cu = dead ? clamp((now - f.calmAt) / (bs ? 1.5 : 1), 0, 1) : 0;
  if (f.k === 'boss') cathBoss(g, f, bs, now, L, { ent: ease(ent), hitting, act, bob, dead, pulse, calm });
  else if (cu < 1) {
    const rk = RK[f.k], isB = !!rk.boss, bea = f.k === 'rk_beast', n = rk.n, fh = isB ? bossH(rk.im, 2) : L.ch * rk.h, a = ease(ent) * (1 - cu), stun = isB && !dead && ((now - g.cut > .35 && now - g.cut < 1.5) || (bs.i && now - bs.at < .7));
    for (let j = n - 1; j >= 0; j--) { const ox = isB ? 0 : [0, L.ch * .4, -L.ch * .36][j], sc = j ? .7 : 1, fy = (isB ? L.bf : L.foot) - (rk.ground ? hop(j) * (rk.heavy || isB ? .22 : .5) : rk.sway ? L.ch * .02 + hop(j) : L.ch * (isB ? -.02 : .1) + bob * (j % 2 ? -5 : 5)) - (j ? L.ch * .12 : 0) - cu * L.ch * .16, fx = (isB ? L.bx : L.fx) + ox + (1 - ease(ent)) * W * .4 + (hitting ? 7 : 0) - act * L.ch * .24;
      Stage.flare(fx, fy - fh * sc * .55, fh * sc * (.66 + pulse * .05), rk.c, .42 * a); if (!isB || bea) shadow(fx, L.foot, fh * (rk.heavy || bea ? .36 : .22));
      if (bea && dead) { Stage.put('rk_beast', fx, fy + cu * L.ch * .16, fh * (1 + cu * .06), { a: Math.min(1, 1.6 * (1 - cu)) }); continue; }
      if (isB && g.broken && !dead) { Stage.put(rk.im, fx + (calm ? 0 : Math.sin(now * 47) * L.ch * .012), fy + L.ch * .03, fh * .97, { a: a * (calm ? .9 : .82 + Math.sin(now * 9) * .16), rot: Math.sin(now * 5) * .02 + (hitting ? .05 : 0) }); if (!calm && Math.random() < .25) Stage.burst(fx + (Math.random() - .5) * fh * .5, fy - Math.random() * fh * .8, bea ? '255,205,90' : '255,235,190', 1, .5); continue; }
      if (bea && stun) { Stage.put('rk_beast', fx + L.ch * .1 + Math.sin(now * 60) * 3, fy, fh * .97, { a, rot: .09, tint: '#ffffff22' }); continue; }
      if (isB && dead) { Stage.put('k_dead', fx + cu * L.ch * .2, fy - L.ch * .22, fh * .78, { a: Math.min(1, 2.4 * (1 - cu)), rot: cu * .08 }); continue; }
      if (stun) { Stage.put('k_hit', fx - L.ch * .1, L.bf + L.ch * .04, fh * .98, { a, ax: .62 }); continue; }
      Stage.put(rk.im, fx, fy, fh * sc, { a, rot: (hitting ? .05 : 0) - act * .1 + (isB ? bob * .012 : rk.sway && !calm ? Math.sin(beat * Math.PI) * .07 : 0), tint: hitting && !calm ? (isWide() ? (rk.n > 1 ? '#ffe0a855' : '#ffd8a02c') : isB ? '#e8d0ff1c' : '#d9b8ff26') : undefined, sx: 1 + pulse * (isB ? .012 : .035), sy: 1 - pulse * (isB ? .012 : .035), flip: !!rk.f1, ax: f.k === 'guard' ? .6 : .5 }); }
    if (dead && Math.random() < .8) Stage.burst(L.fx + (Math.random() - .5) * fh * .4, L.foot - Math.random() * fh, Math.random() < .5 ? '255,220,140' : isWide() ? '255,90,40' : '160,80,255', 2, .5);
  }
  // 巨獸的黑焰散去，恢復成金色的守護獸
  if (dead && f.k === 'rk_beast') { const v = ease(clamp((now - f.calmAt - .35) / 1.2, 0, 1)); Stage.flare(L.fx, L.foot - L.ch * .6, L.ch * .95 * v, '255,205,90', .5); shadow(L.fx, L.foot, L.ch * .42); Stage.put('rk_gold', L.fx, L.foot - hop(1) * .4, L.ch * 1.24 * (.94 + v * .06), { a: v }); }
  if (dead && bs) { const v = ease(clamp((now - f.calmAt - 2.6) / .9, 0, 1)), h = bossH('k_boss', 2) * .92; if (v > 0) orb(L.bx - h * .5, L.foot - h * (.98 + .06 * v) - hop(0) * .5, L.ch * .13 * v + .01, now); }
  // 勇者
  const at = now - g.att, hu = now - g.hurt, isAtt = at < .2 && !(hu > 0 && hu < .42); heroShadow(L);
  if (g.combo >= 50) Stage.flare(L.hx, L.foot - L.ch * .5, L.ch * (.75 + pulse * .08), P.hero === 'f' ? '200,120,255' : '70,200,255', .42);
  const hn = heroBattle(g, t, now, L); if (isAtt && hn !== 5 && hn !== 8) { const [mx, my] = muzzle(); const c = P.hero === 'f' ? '215,155,255' : '127,233,255', u = at / .2; Stage.flare(mx, my, L.ch * .26 * (1 - u), c, 1); cx.save(); cx.globalCompositeOperation = 'lighter'; cx.strokeStyle = `rgba(${c},${1 - u})`; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(mx + L.ch * .14 * u, my, L.ch * .05 * (.6 + u), L.ch * .17 * (.6 + u), 0, 0, 7); cx.stroke(); cx.restore(); }
  // 終結一擊
  if (fin < 1.5) { const u = fin / 1.5; Stage.flare(L.fx, L.foot - L.ch * .6, L.ch * (1.2 + u * 1.2), '255,240,190', (1 - u) * (calm ? .5 : 1)); Stage.text('♫', lerp(L.hx + L.ch * .4, L.fx, ease(Math.min(1, u * 2))), L.foot - L.ch * .62, L.ch * .5 * (1 + u), `rgba(190,245,255,${1 - u})`, { st: `rgba(40,150,220,${(1 - u) * .7})`, sw: .08 }); }
  // 軌道
  const ap = (g.fam ? 2.5 : 1.85) / S.noteSpeed; const kk = kick(now); cx.save(); cx.translate(kk[0], kk[1]); Stage.lanes({ t, holds: g.holds, notes: g.notes, next: g.next, ap, held: g.held, press: g.press, now, pulse, meter: SONG.meter, beat: BEAT, b2t: B2T, t2b: T2B, calm, skip: n => g.resumeAt != null && n.t < g.resumeAt - lat() - .15 }); if (g.fam) Stage.bigButtons(g.held, g.press, now); keyCaps(g, L); cx.restore();
  Stage.fx(g.state === 'run' ? dt : 0); drawProjs(g.state === 'run' ? dt : 0);
  // 連擊字樣（光帶畫在角色後面，不遮住全身動作）
  if (cu2 < 1.15) { const w = clamp(Math.min(cu2 / .16, (1.15 - cu2) / .2), 0, 1), y = L.foot - L.ch * .74, z = Math.min(L.ch * .23, W * .085); cx.globalAlpha = w; Stage.text(`${g.combo >= 100 ? Math.floor(g.combo / 100) * 100 : 50} COMBO`, W * .5, y, z, Stage.gold(y, z), { max: W * .4 }); Stage.text('音律齊射！', W * .5, y + z * .98, z * .62, '#fff', { max: W * .4 }); cx.globalAlpha = 1; }
  if (bs && bs.i && now - bs.at < 1.7 && !dead) { const q = (now - bs.at) / 1.7; cx.globalAlpha = Math.min(1, 4 * (1 - q)); Stage.text(['', '第二階段：護盾解除！', '最終階段：全力反擊！'][bs.i], W / 2, L.foot - L.ch * .5, Math.min(34, W * .07), Stage.gold(L.foot - L.ch * .5, 34), { max: W * .9 }); cx.globalAlpha = 1; }
  // 判定與連擊
  drawFlashes(now); const fever = inFever(t), fa = now - (g.feverAt || -9), px = land ? Math.min(H * .062, 34) : W * .058;
  if (fever) { const q = cx.createLinearGradient(0, 0, W, 0); q.addColorStop(0, `rgba(255,206,110,${.16 + pulse * .14})`); q.addColorStop(.5, 'rgba(255,206,110,0)'); q.addColorStop(1, `rgba(214,60,70,${.16 + pulse * .14})`); cx.fillStyle = q; cx.fillRect(0, 0, W, H); }
  if (fa < 1.3) { const w = clamp(Math.min(fa / .15, (1.3 - fa) / .3), 0, 1), im = IMG.ct_amp; if (im) { const ww = Math.min(W * .56, L.ch * 1.9) * (1 + Math.sin(fa * 14) * .02), hh = ww * im.height / im.width; cx.globalAlpha = w; cx.drawImage(im, W / 2 - ww / 2, L.foot - L.ch * .42 - hh / 2, ww, hh); cx.globalAlpha = 1; } }
  pops = pops.filter(p => now - p.t < .55); for (const p of pops) { const q = (now - p.t) / .55, s = 1 + Math.max(0, .34 - q * 1.9), y = L.line - Stage.nr(L.line) * .92 - q * 14, lw = Stage.xAt(1, L.line) - Stage.xAt(0, L.line); cx.globalAlpha = 1 - q * q; const im = !g.fam && (p.k === 'PERFECT' ? 'ct_perf' : p.k === 'GREAT' ? 'ct_great' : null); if (im && IMG[im]) Stage.lay(im, p.x, y, lw * (p.k === 'PERFECT' ? 1.12 : .86) * s, 1); else { const z = px * s * (g.fam ? 1.5 : 1); Stage.text(p.s, p.x, y, z, p.k === 'MISS' ? '#b9c3d6' : g.fam ? Stage.gold(y, z) : '#ffd9c0', { st: '#1a1030', max: lw }); } } cx.globalAlpha = 1;
  let cd = null; if (g.resumeAt != null) { const left = g.resumeAt - (aNow() - g.at); if (left > 0) cd = Math.ceil(left); else g.resumeAt = null; } else if (t >= 4 * BEAT - .05 && t < 8 * BEAT) cd = 4 - Math.floor(t / BEAT - 4 + .05);
  const run = g.state === 'run', tip = LAB.on && LAB.auto ? null : !P.seen.hold && g.holds.some(n => !n.roll && n.hs < 2 && n.t - t < 1.7 && n.t + n.dur > t) ? '樂譜卷軸：按住不放，到尾端再放開' : !P.seen.flick && g.notes.some(n => n.flick && !n.side && !n.st && n.t - t < 1.8 && n.t > t - .2) ? kbOn ? '滑動音符：對準拍子按下按鍵就好' : '滑動音符：按下後往上滑' : !P.seen.roll && g.holds.some(n => n.roll && n.hs < 1 && n.t - t < 1.8 && n.t > t - .2) ? '連擊音：碰到線後快速連點，把數字敲到 0' : !P.seen.side && g.notes.some(n => n.side && !n.st && n.t - t < 1.8 && n.t > t - .2) ? kbOn ? '左右滑動：對準拍子按下按鍵就好' : '左右滑動：按下後，往箭頭的方向滑' : null, rl = g.holds.some(n => n.roll && n.hs < 2 && t > n.t - .9 && t < n.t + n.dur);
  const my = land ? L.top + px * .9 : lerp(L.top, L.line, .3); if (g.combo >= 50 && !g.fam && cd === null && !tip && !rl && IMG.ct_wing) { const im = IMG.ct_wing, hh = px * 2.9 * (1 + pulse * .05), ww = hh * im.width / im.height, of = px * (g.combo > 99 ? 1.75 : 1.35); cx.globalAlpha = .95; for (const d of [-1, 1]) { cx.save(); cx.translate(W / 2 + d * of, my + px * .45); cx.scale(-d, 1); cx.drawImage(im, -ww, -hh / 2, ww, hh); cx.restore(); } cx.globalAlpha = 1; } // 滿 50 連擊，數字長出金色翅膀
  if (g.combo >= 5 && cd === null && !tip && !rl) { const s = 1 + Math.max(0, .22 - (now - g.comboAt) * 1.6), z = px * 1.7 * s; cx.globalAlpha = .88; Stage.text(String(g.combo), W / 2, my, z, Stage.gold(my, z)); Stage.text(g.fam ? '連續好棒' : 'COMBO', W / 2, my + px * 1.2, px * .62, '#ffe9b0'); cx.globalAlpha = 1; }
  if (cd !== null && g.state === 'run') Stage.text(String(clamp(cd, 1, 4)), W / 2, my, px * 3.4, Stage.gold(my, px * 3.4)); else if (tip && run) Stage.text(tip, W / 2, L.top + px * 1.1, px * 1.05, '#fff6c8', { max: W * (land ? .5 : .86) }); else if (t < 4 * BEAT && g.state === 'run') Stage.text(g.fam ? '徽章到線上時，按下按鈕' : '徽章碰到金線時，' + tapWord(), W / 2, my, px * .95, '#fff', { max: W * .86 });
  hudRock(g, f, bs, dead, ent, t, land ? clamp(Math.min(W / 844, H / 390), .8, 1.9) : W / 400, fever);
}
/* ---------- 搖滾國戰鬥：主角在左、怪獸在右 ---------- */
function battleRock(now, dt) {
  const { cx, W, H, land } = Stage, g = G0, L = Stage.layout(g.fam, true), calm = S.reduceFlash, run = g.state === 'run', t = run ? songT() : g.pos - lat(), beat = Math.max(0, T2B(t)), pulse = calm ? 0 : Math.exp(-(beat % 1) * 5), f = foeAt(t), bs = g.boss, dead = f.calmAt !== null, ago = dead ? now - f.calmAt : 0, fin = now - g.fin, fever = inFever(t), rk = RK[f.k], bea = !!rk.boss;
  const quake = !calm && (fin < .7 || (now - f.act > 0 && now - f.act < .18) || (now - (g.feverAt || -9) < .3)) ? (Math.random() - .5) * 7 : 0, sc = scene(), sh = land ? H : L.top + H * .035, D0 = DECK[sc[0]];
  const mp = Stage.deck(sc[0], D0[0], L.foot, sh, D0[1], (D0[3] || 1) + pulse * (isHot(beat) ? .01 : .003), quake); g.lit = (g.lit || 0) + ((bs && dead && ago > 2.4 && !BO().rage ? 1 : 0) - (g.lit || 0)) * Math.min(1, dt * 1.6); if (sc[1] && g.lit > .01) { const d = DECK[sc[1]]; Stage.deck(sc[1], d[0], L.foot, sh, d[1], 1, 0, g.lit); }
  if (mp) rockScene(sc[0], mp, sh, beat, pulse, run, g.lit); ember(sh, fever ? 1 : .7);
  if (!land) { shade(sh * .86, sh, '#0b163000', '#0b1630'); cx.fillStyle = Stage.TH.nv; cx.fillRect(0, sh - 1, W, H - sh + 1); } else shade(H * .56, H, '#0b163000', '#0b1630b0');
  if (fever) { const q = cx.createLinearGradient(0, 0, W, 0); q.addColorStop(0, `rgba(60,210,255,${.16 + pulse * .16})`); q.addColorStop(.5, 'rgba(255,120,220,0)'); q.addColorStop(1, `rgba(255,80,200,${.16 + pulse * .16})`); cx.fillStyle = q; cx.fillRect(0, 0, W, sh); }
  const hop = i => calm ? 0 : Math.abs(Math.sin((beat + i * .25) * Math.PI)) * L.ch * .05;
  // 怪獸
  const ent = Math.min(clamp((t - (f.a - 1.2)) / .6, 0, 1), clamp((now - f.born) / .55, 0, 1)), hit = now - f.hit > 0 && now - f.hit < .12, q0 = now - f.act, act = q0 > 0 && q0 < .5, cu = dead ? clamp(ago / (bea ? .5 : .9), 0, 1) : 0, fx = bea ? L.bx + (rk.im === 'rk_beast' && !land && !dead ? W * .045 : 0) : L.fx, fh = bea ? bossH(rk.im, 2.15) : Math.min(L.ch * (rk.hm || rk.h) * 1.15, L.foot - Stage.inset.t - 40 * clamp(Math.min(W / 844, H / 390), .8, 1.9)), ft = bea ? L.bf : L.foot, bc = bea ? fh / (rk.im === 'rk_beast' ? 1.136 : 1.24) : L.ch, a = ease(ent) * (dead && rk.dn && !bea ? 0 : 1 - cu), rise = (1 - ease(ent)) * L.ch * .5;
  if (D0[2]) for (const [fx, w, y] of [[L.hx, L.ch * .46, L.foot], [bea ? L.bx : L.fx, bea ? bc * .36 : L.ch * .56, ft]]) { cx.globalAlpha = dead && bea ? 1 - (g.lit || 0) : 1; if (cx.globalAlpha < .02) break; cx.fillStyle = Stage.TH.slab[0]; cx.beginPath(); cx.moveTo(fx - w, y - 4); cx.lineTo(fx - w * .72, y + L.ch * .13); cx.lineTo(fx + w * .1, y + L.ch * .2); cx.lineTo(fx + w * .78, y + L.ch * .11); cx.lineTo(fx + w, y - 4); cx.closePath(); cx.fill(); cx.fillStyle = Stage.TH.slab[1]; cx.beginPath(); cx.ellipse(fx, y - 3, w, L.ch * .07, 0, 0, 7); cx.fill(); cx.strokeStyle = `rgba(${Stage.TH.slab[2]},${.55 + pulse * .4})`; cx.lineWidth = 2; cx.stroke(); }
  cx.globalAlpha = 1;
  Stage.flare(fx, ft - fh * .5, fh * (.72 + pulse * .06), rk.c, .4 * (bea ? 1 : a) * (dead && ago > .5 ? 0 : 1)); if (!dead || !bea) shadow(fx, ft + 1, fh * .34 * (1 - cu));
  if (a > 0) { const br = g.broken && !dead, k = act ? rk.im2 : rk.im, z = act ? rk.k2 * (1 + Math.sin(q0 / .5 * Math.PI) * .08) : 1; Stage.put(k, fx - (rk.lunge && act ? Math.sin(q0 / .5 * Math.PI) * bc * rk.lunge : 0) + (hit ? (Math.random() - .5) * 5 : 0) + (br && !calm ? Math.sin(now * 47) * L.ch * .012 : 0), ft + (rk.fly ? -L.ch * rk.fly + (calm ? 0 : Math.sin(now * 2.6) * L.ch * .04) : L.ch * .03) - hop(0) * (bea ? .3 : .7) + rise, fh * z, { a: a * (br ? (calm ? .92 : .84 + Math.sin(now * 9) * .14) : 1), rot: hit ? .03 : rk.lunge && act ? -Math.sin(q0 / .5 * Math.PI) * .12 : 0, tint: hit && !calm ? '#ffffff26' : undefined, sx: 1 + pulse * .02, sy: 1 - pulse * .02, flip: !!(act ? rk.f2 : rk.f1), ax: rk.ax || .5 }); }
  if (dead && rk.dn && !bea) { const u = clamp(ago / .18, 0, 1), o = clamp((1.2 - ago) / .3, 0, 1); shadow(fx, L.foot + 1, fh * .34 * o); Stage.put(rk.dn, fx + (1 - u) * -6 + ease(clamp(ago / .4, 0, 1)) * L.ch * .06, L.foot + L.ch * .04 - Math.sin(u * Math.PI) * L.ch * .12, fh * (rk.hd || .86), { a: o, flip: rk.fd !== 0 }); }
  if (SONG.ally && bs && !dead) { // 首領的隨從
    const q = RK[SONG.ally], [x, y] = allyAt(), h2 = L.ch * q.h, at = now - (g.allyAct ?? -9), on = at < .45, off = bs.i > 0 || g.broken, gone = now - (bs.i > 0 && bs.at > 0 ? bs.at : now); if (!off) { shadow(x, y, h2 * .3 * ent); Stage.put(q.im, x - (on ? Math.sin(at / .45 * Math.PI) * L.ch * .06 : 0), y - hop(1) * .8, h2 * (on ? 1.08 : 1), { a: ease(ent), flip: true }); } else if (bs.i === 1 && gone < 1.4) Stage.put(q.dn, x, y, h2 * .95, { a: clamp((1.4 - gone) / .4, 0, 1), flip: true });
  }
  if (dead && !bea && Math.random() < .8) Stage.burst(fx + (Math.random() - .5) * fh * .5, L.foot - Math.random() * fh, Math.random() < .5 ? '255,220,140' : isNeon() ? '90,225,255' : '255,90,40', 2, .5);
  if (dead && bea) { // 倒地 → 黑焰散去 → 恢復成耀焰音律神獸
    if (BO().rage) { const u = clamp(ago / .5, 0, 1), p = clamp(ago / 3.5, .25, 1), sk = calm ? 0 : p * L.ch * .025; shade(0, sh, `rgba(120,0,20,${.34 * p})`, `rgba(60,0,10,${.2 * p})`); rage(fx, ft - bc * .75, bc * 1.3, p, now); Stage.put(BO().down, fx + (Math.random() - .5) * sk, ft + bc * .06 - bc * .1 * p + (Math.random() - .5) * sk, bc * BO().dnh * (1 + p * .06), { a: u }); if (!calm && Math.random() < .5) Stage.burst(fx + (Math.random() - .5) * bc, ft - Math.random() * bc, '255,70,60', 2, .7); } else {
    const stay = !BO().gold, dn = clamp((ago - .15) / .35, 0, 1) * (stay ? 1 : clamp((2.9 - ago) / .5, 0, 1)), up = stay ? 0 : ease(clamp((ago - 2.6) / 1, 0, 1)); if (stay && ago > 2.4) Stage.flare(fx, ft - bc * .35, bc * (.8 + pulse * .08), '255,226,150', .5 * clamp((ago - 2.4) / .8, 0, 1)); if (dn > 0) Stage.put(BO().down, fx, ft + bc * .06, bc * (BO().dnh || .74), { a: dn }); if (ago > .4 && ago < 3 && Math.random() < (ago > 2 ? .9 : .35)) Stage.burst(fx + (Math.random() - .5) * bc, ft - Math.random() * bc * .6, ago > 2 ? '255,215,120' : '180,70,255', 2, .6);
    if (up > 0) { Stage.flare(fx, ft - bc * .6, bc * (1.1 + pulse * .1) * up, '255,220,120', .7); Stage.put(BO().gold, fx, ft + bc * .03, bc * 1.26 * (BO().gh || 1) * (.92 + up * .08), { a: up, flip: !!BO().gf }); } }
  }
  if (g.fam) { Stage.put('girl', land ? W * .36 : W * .46, L.foot - hop(1), L.ch * .55); if (land) Stage.put('bean', W * .45, L.foot - hop(2), L.ch * .48); }
  // 主角：固定站在左側，面向右邊的怪獸
  { const at = now - g.att, isA = at < .2, hu = now - g.hurt, isH = hu > 0 && hu < .42, c = P.hero === 'f' ? '255,130,225' : '110,230,255'; heroShadow(L); if (fever || g.combo >= 50) Stage.flare(L.hx, L.foot - L.ch * .5, L.ch * (.75 + pulse * .08), c, fever ? .5 : .36);
    const hn = heroBattle(g, t, now, L, { hop: hop(0) * .3 }); if (isA && !isH && hn !== 5 && hn !== 8) { const [mx, my] = muzzle(), u = at / .2; Stage.flare(mx, my, L.ch * .26 * (1 - u), c, 1); cx.save(); cx.globalCompositeOperation = 'lighter'; cx.strokeStyle = `rgba(${c},${1 - u})`; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(mx + L.ch * .14 * u, my, L.ch * .05 * (.6 + u), L.ch * .17 * (.6 + u), 0, 0, 7); cx.stroke(); cx.restore(); } }
  const ap = (g.fam ? 2.5 : 1.85) / S.noteSpeed; const kk = kick(now); cx.save(); cx.translate(kk[0], kk[1]); Stage.lanes({ t, holds: g.holds, notes: g.notes, next: g.next, ap, held: g.held, press: g.press, now, pulse, meter: SONG.meter, beat: BEAT, b2t: B2T, t2b: T2B, calm, skip: n => g.resumeAt != null && n.t < g.resumeAt - lat() - .15 }); if (g.fam) Stage.bigButtons(g.held, g.press, now); keyCaps(g, L); cx.restore();
  drawFlashes(now); Stage.fx(run ? dt : 0); drawProjs(run ? dt : 0);
  if (fin < 1.4) { const u = fin / 1.4; Stage.flare(fx, ft - bc * .5, bc * (1.2 + u * 1.4), '255,240,190', (1 - u) * (calm ? .5 : 1)); }
  // 禮服的臉部特寫：從兩側滑入的窄幅，不蓋住角色
  const cu2 = now - g.cut, u = land ? clamp(Math.min(W / 844, H / 390), .8, 1.9) : W / 400;
  if (cu2 < 1.2) cutins(cu2 / 1.2, 1, L.foot - L.ch * (land ? .5 : 1.3), u, P.hero === 'f' ? 'f' : 'm');
  // 文字：連擊、準確率、階段、FEVER
  const px = land ? Math.min(H * .062, 34) : W * .058, cxm = W * .5, cy = L.top + (L.line - L.top) * (land ? .16 : .24); let cd = null; if (g.resumeAt != null) { const left = g.resumeAt - (aNow() - g.at); if (left > 0) cd = Math.ceil(left); else g.resumeAt = null; } else if (t >= 4 * BEAT - .05 && t < 8 * BEAT) cd = 4 - Math.floor(t / BEAT - 4 + .05);
  const tip = LAB.on && LAB.auto ? null : !P.seen.hold && g.holds.some(n => !n.roll && n.hs < 2 && n.t - t < 1.7 && n.t + n.dur > t) ? '音浪：按住不放，到尾端再放開' : !P.seen.flick && g.notes.some(n => n.flick && !n.side && !n.st && n.t - t < 1.8 && n.t > t - .2) ? kbOn ? '滑動音符：對準拍子按下按鍵就好' : '滑動音符：按下後往上滑' : !P.seen.roll && g.holds.some(n => n.roll && n.hs < 1 && n.t - t < 1.8 && n.t > t - .2) ? '連擊音：碰到線後快速連點，把數字敲到 0' : !P.seen.side && g.notes.some(n => n.side && !n.st && n.t - t < 1.8 && n.t > t - .2) ? kbOn ? '左右滑動：對準拍子按下按鍵就好' : '左右滑動：按下後，往箭頭的方向滑' : null;
  if (g.combo >= 5 && cd === null && !tip && !g.holds.some(n => n.roll && n.hs < 2 && t > n.t - .9 && t < n.t + n.dur)) { const s = 1 + Math.max(0, .24 - (now - g.comboAt) * 1.7), z = px * 1.75 * s, x = g.fam ? W * .5 : cxm, y = g.fam ? L.top + (L.line - L.top) * .2 : cy; const q = cx.createLinearGradient(0, y - z / 2, 0, y + z / 2); q.addColorStop(0, '#fff3b0'); q.addColorStop(.45, '#ffb23c'); q.addColorStop(1, '#ff6a3c'); cx.save(); cx.translate(x, y); cx.rotate(-.05); cx.translate(-x, -y); Stage.text(String(g.combo), x, y, z, q, { st: '#4a1a86', sw: .26 }); Stage.text(g.fam ? '連續好棒' : 'COMBO', x, y + px * 1.22, px * .74, '#ffd98a', { st: '#4a1a86', sw: .28 }); cx.restore(); if (!g.fam) { const r = g.base / (g.judged * 1000), k = r >= .95 ? 'S' : r >= .9 ? 'A' : r >= .75 ? 'B' : 'C'; Stage.text((r * 100).toFixed(1) + '% ' + k, x, y + px * 2.05, px * .58, '#fff', { st: '#2a1038' }); } }
  const fa = now - (g.feverAt || -9); if (cu2 < 1.1 && fa > 1.3) { const w = clamp(Math.min(cu2 / .14, (1.1 - cu2) / .2), 0, 1), y = L.foot - L.ch * .12, z = Math.min(L.ch * .2, W * .07); cx.globalAlpha = w; Stage.text('音律齊射！', W * .5, y, z, Stage.gold(y, z), { max: W * .5 }); cx.globalAlpha = 1; }
  if (bs && bs.i && now - bs.at < 1.7 && !dead) { const q = (now - bs.at) / 1.7; cx.globalAlpha = Math.min(1, 4 * (1 - q)); Stage.text(['', '第二階段：護盾解除！', '最終階段：全力反擊！'][bs.i], W / 2, L.foot - L.ch * .3, Math.min(32, W * .06), Stage.gold(L.foot - L.ch * .3, 32), { max: W * .8 }); cx.globalAlpha = 1; }
  if (fa < 1.3) { const w = clamp(Math.min(fa / .15, (1.3 - fa) / .3), 0, 1); let h = L.ch * (.6 + Math.sin(fa * 14) * .02); const im = IMG[Stage.TH.nt + 'amp']; if (im) { if (h * im.width / im.height > W * .5) h = W * .5 * im.height / im.width; cx.globalAlpha = w; const y = L.foot + L.ch * .1; cx.drawImage(im, W / 2 - h * im.width / im.height / 2, y - h, h * im.width / im.height, h); cx.globalAlpha = 1; } }
  // 判定字：PERFECT、GREAT 用設計圖
  pops = pops.filter(p => now - p.t < .55); for (const p of pops) { const q = (now - p.t) / .55, s = 1 + Math.max(0, .34 - q * 1.9), y = L.line - Stage.nr(L.line) * .92 - q * 14, lw = Stage.xAt(1, L.line) - Stage.xAt(0, L.line); cx.globalAlpha = 1 - q * q; const im = !g.fam && (p.k === 'PERFECT' ? Stage.TH.nt + 'perf' : p.k === 'GREAT' ? Stage.TH.nt + 'great' : null); if (im && IMG[im]) Stage.lay(im, p.x, y, lw * (p.k === 'PERFECT' ? 1.04 : .92) * (Stage.TH.ps || 1) * s, 1); else { const z = px * s * (g.fam ? 1.5 : 1); Stage.text(p.s, p.x, y, z, p.k === 'MISS' ? '#b9c3d6' : g.fam ? Stage.gold(y, z) : '#c8f4ff', { st: '#1a1030', max: lw }); } } cx.globalAlpha = 1;
  const my = L.top + (L.line - L.top) * .3;
  if (cd !== null && run) Stage.text(String(clamp(cd, 1, 4)), W / 2, my, px * 3.4, Stage.gold(my, px * 3.4)); else if (tip && run) Stage.text(tip, W / 2, L.top + px * 1.1, px * 1.05, '#fff6c8', { max: W * (land ? .5 : .86) }); else if (t < 4 * BEAT && run) Stage.text(g.fam ? '撥片到線上時，按下按鈕' : isNeon() || isFolk() ? '音符碰到判定線時，' + tapWord() : '撥片碰到琴頸時，' + tapWord(), W / 2, my, px * .95, '#fff', { max: W * .8 });
  hudRock(g, f, bs, dead, ent, t, u, fever);
}
const inset_ = () => Stage.inset;
function cutins(p, set, y, u, only) { const { cx, W, land } = Stage, k = clamp(Math.min(p / .16, (1 - p) / .18), 0, 1), h = (land ? 46 : 44) * u; (only ? [only] : ['m', 'f']).forEach((s, i) => { const im = IMG[`c_${s}${gala() ? 'g' : 'b'}${set}`]; if (!im) return; const w = h * im.width / im.height, x = i ? W - w * ease(k) : -w * (1 - ease(k)); cx.save(); cx.globalAlpha = k; cx.beginPath(); cx.moveTo(x + (i ? h * .3 : 0), y); cx.lineTo(x + w - (i ? 0 : h * .3) + (i ? 9 : 0), y); cx.lineTo(x + w + (i ? 9 : 0), y + h); cx.lineTo(x, y + h); cx.closePath(); cx.save(); cx.clip(); cx.drawImage(im, x, y, w, h); cx.restore(); cx.strokeStyle = i ? '#ff9ae6' : '#7feaff'; cx.lineWidth = 2.5; cx.stroke(); cx.restore(); }); }
// 搖滾國資訊列：血條、FEVER、首領血量百分比、倍率
function hudRock(g, f, bs, dead, ent, t, u, fever) {
  const { cx, W, H, land, inset } = Stage, T = inset.t + 7 * u, lx = inset.l + 7 * u, rx = W - inset.r - 7 * u, pw = land ? Math.min(W * .3, 310 * u) : W * .47, r = 25 * u, now = nowS();
  const slab = (x, y, w, h, c, k, rev) => { cx.beginPath(); if (rev) { cx.moveTo(x, y); cx.lineTo(x + w, y); cx.lineTo(x + w, y + h); cx.lineTo(x + k, y + h); } else { cx.moveTo(x, y); cx.lineTo(x + w, y); cx.lineTo(x + w - k, y + h); cx.lineTo(x, y + h); } cx.closePath(); cx.fillStyle = Stage.TH.hud; cx.fill(); cx.strokeStyle = c; cx.lineWidth = 1.6; cx.stroke(); };
  const bar = (x, y, w, h, v, c0, c1, rev, k = 6 * u) => { const P = () => { cx.beginPath(); if (rev) { cx.moveTo(x, y); cx.lineTo(x + w, y); cx.lineTo(x + w, y + h); cx.lineTo(x + k, y + h); } else { cx.moveTo(x, y); cx.lineTo(x + w, y); cx.lineTo(x + w - k, y + h); cx.lineTo(x, y + h); } cx.closePath(); }; cx.save(); P(); cx.clip(); cx.fillStyle = '#05070f'; cx.fillRect(x, y, w, h); const q = cx.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, c0); q.addColorStop(1, c1); cx.fillStyle = q; cx.fillRect(rev ? x + w * (1 - v) : x, y, w * v, h); cx.fillStyle = '#ffffff4a'; cx.fillRect(rev ? x + w * (1 - v) : x, y, w * v, h * .34); cx.restore(); P(); cx.strokeStyle = '#ffffff8a'; cx.lineWidth = 1.2; cx.stroke(); };
  const ava = (im, x, y, c) => { cx.save(); cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fillStyle = '#14264a'; cx.fill(); cx.clip(); if (im) { const s = r * 2 / Math.min(im.width, im.height); cx.drawImage(im, x - im.width * s / 2, y - r, im.width * s, im.height * s); } cx.restore(); cx.strokeStyle = c; cx.lineWidth = 3 * u; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.stroke(); };
  // 左：玩家
  const ex = now - g.hurt > -.1 && now - g.hurt < .7 ? 3 : g.combo >= 30 ? 2 : g.hp <= 35 ? 4 : 1, tx = lx + r * 2 + 5 * u, bw = pw - r * 2 - 14 * u; slab(lx + r, T, pw - r, 46 * u, '#5fe3ff', 14 * u); ava(IMG[g.fam && g.combo < 5 ? 'av_note' : `e_${heroK()}${[0, 1, 5, 2, 3][g.fam && ex > 2 ? 2 : ex]}`], lx + r, T + r, '#5fe3ff'); Stage.text(P.nickname, tx, T + 10 * u, 13.5 * u, '#fff', { al: 'left', st: null, w: 700, max: bw });
  if (g.fam) Stage.text('大家一起演奏！', tx, T + 31 * u, 13 * u, '#ffd877', { al: 'left', st: null, w: 700, max: bw }); else { bar(tx, T + 19 * u, bw, 12 * u, g.hp / 100, g.hp > 30 ? '#2fd6e8' : '#ff7a3a', g.hp > 30 ? '#9df06a' : '#ffd25e'); Stage.text(g.hp >= 100 ? 'HP MAX' : 'HP ' + Math.ceil(g.hp), tx, T + 39 * u, 11.5 * u, '#cfeaff', { al: 'left', st: null, w: 700 }); }
  // FEVER 量表
  if (!g.fam && Stage.TH.holy && IMG.ct_gauge) { const im = IMG.ct_gauge, v = fever ? clamp((g.feverTill - t) / (16 * BEAT), 0, 1) : g.fever, w = (land ? 128 : 118) * u, h = w * im.height / im.width, x = lx + 2 * u, y = T + 46 * u, cut = im.width * (.15 + .575 * v), top = im.height * .3; if (fever) Stage.flare(x + w * .5, y + h * .65, w * .62, '255,200,100', .45 + Math.sin(now * 12) * .15);
    cx.drawImage(im, x, y, w, h); if (v < 1) { cx.save(); cx.beginPath(); cx.rect(x + w * cut / im.width, y + h * .3, w * (.725 - cut / im.width), h * .62); cx.clip(); cx.beginPath(); cx.moveTo(x + w * .15, y + h * .7); cx.quadraticCurveTo(x + w * .5, y + h * .66, x + w * .725, y + h * .47); cx.lineTo(x + w * .725, y + h * .885); cx.lineTo(x + w * .15, y + h * .885); cx.closePath(); cx.fillStyle = 'rgba(10,8,22,.84)'; cx.fill(); cx.restore(); }
    Stage.text(fever ? 'FEVER ×4' : 'FEVER', x + w * .06, y + h * 1.06, (fever ? 14 : 11.5) * u, fever ? '#ffe27a' : '#ffe9c0', { al: 'left', st: '#4a1420', max: w }); }
  else if (!g.fam) { const y = T + 53 * u, v = fever ? (g.feverTill - t) / (16 * BEAT) : g.fever, n = 16, w = Math.min(pw * .8, (land ? 150 : 170) * u), sw = w / n; Stage.text(fever ? 'FEVER TIME!  ×4' : 'FEVER', lx + 6 * u, y + 6 * u, (fever ? 16 : 13) * u, fever ? '#ffe27a' : '#ffd0ec', { al: 'left', st: '#4a1a86', max: w }); cx.fillStyle = '#0a0d1ccc'; cx.fillRect(lx + 4 * u, y + 15 * u, w + 4 * u, 11 * u); for (let i = 0; i < n; i++) { const on = i / n < v; cx.fillStyle = on ? `hsl(${190 + i / n * 135},95%,${fever ? 62 + Math.sin(now * 14 + i) * 12 : 66}%)` : '#2a2f48'; cx.fillRect(lx + 6 * u + i * sw, y + 17 * u, sw - 2, 7 * u); } cx.strokeStyle = '#ff9ae6'; cx.lineWidth = 1.2; cx.strokeRect(lx + 4 * u, y + 15 * u, w + 4 * u, 11 * u); }
  // 右：怪獸
  const x0 = rx - pw, bxw = pw - r * 2 - 14 * u, sx = x0 + 9 * u; if (ent > .3) { const v = g.broken ? .1 * clamp((g.lastT - t) / Math.max(1, g.lastT - g.brokenT), 0, 1) : f.hp / f.max, shd = bs && !dead && !g.broken && f.hp <= bs.floor[bs.i] + 1; slab(x0, T, pw - r, 46 * u, '#ff6a7e', 14 * u, true); ava(IMG[RK[f.k].av], rx - r, T + r, '#ff6a7e'); Stage.text(dead ? (bs ? (BO().hud || (isLatin() ? '面具脫落！' : isFolk() ? '詛咒解除！' : isNeon() ? '黑暗電流消失！' : '黑焰散去！')) : '打倒了！') : g.broken ? '撐不住了！打完最後一段' : shd ? '護盾展開！等下一段' : f.name, sx + bxw, T + 10 * u, 13.5 * u, dead ? '#ffe28f' : '#fff', { al: 'right', st: null, w: 700, max: bxw - 4 * u }); bar(sx, T + 19 * u, bxw, 12 * u, dead ? 0 : v, shd ? '#7d93ad' : '#ff2f62', shd ? '#c3d3e6' : '#ff9a4e', true); if (bs && !dead) for (const q of bs.floor) if (q) { cx.fillStyle = '#fff'; cx.fillRect(sx + bxw * (1 - q / f.max) - 1, T + 19 * u, 2, 12 * u); } Stage.text(dead ? '' : 'HP ' + Math.max(1, Math.round(v * 100)) + '%', sx + bxw, T + 39 * u, 11.5 * u, '#ffd9d0', { al: 'right', st: null, w: 700 }); }
  g.shown += (g.score - g.shown) * .25; const y1 = T + 64 * u; if (!g.fam) { Stage.text(Math.round(g.shown).toLocaleString(), W - inset.r - 66, y1, 22 * u, '#fff', { al: 'right', max: W * .24 }); const mu = mult(t); if (mu > 1) { const x = W - inset.r - 66 - (land ? 30 * u : 22 * u), y = y1 + (land ? 30 : 27) * u, s = 1 + pulseOf(t) * .07; if (mu === 4 && IMG[Stage.TH.nt + 'x4']) Stage.lay(Stage.TH.nt + 'x4', x, y + 2 * u, 40 * u * s, 1); else { Stage.text('×' + mu, x, y, 20 * u * s, mu > 2 ? '#ffd25e' : '#9fe8ff', { st: '#4a1a86' }); } } }
  const pb = $('bPause'), py = T + 51 * u; if (pb._y !== py) { pb._y = py; pb.style.top = py + 'px'; }
}
const pulseOf = t => S.reduceFlash ? 0 : Math.exp(-((t / BEAT) % 1) * 5);
function hud(g, f, bs, dead, ent, t) {
  const { cx, W, land, inset, H } = Stage, u = land ? clamp(Math.min(W / 844, H / 390), .8, 1.9) : W / 400, T = inset.t + 8 * u, lx = inset.l + 8 * u, rx = W - inset.r - 8 * u, pw = land ? Math.min(W * .29, 300 * u) : W * .47, ph = 46 * u;
  const box = (x, w, h, y, c) => { const k = 10 * u; cx.beginPath(); cx.moveTo(x + k, y); cx.lineTo(x + w - k, y); cx.lineTo(x + w, y + k); cx.lineTo(x + w, y + h - k); cx.lineTo(x + w - k, y + h); cx.lineTo(x + k, y + h); cx.lineTo(x, y + h - k); cx.lineTo(x, y + k); cx.closePath(); cx.fillStyle = Stage.TH.hud; cx.fill(); cx.strokeStyle = c; cx.lineWidth = 1.6; cx.stroke(); };
  const ava = (img, x, y, r, c) => { cx.save(); cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fillStyle = '#152848'; cx.fill(); cx.clip(); if (img) { const s = Math.max(r * 2 / img.width, r * 2 / img.height); cx.drawImage(img, x - img.width * s / 2, y - r, img.width * s, img.height * s); } cx.restore(); cx.strokeStyle = c; cx.lineWidth = 2.6 * u; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.stroke(); };
  const bar = (x, y, w, h, v, c0, c1, rev) => { cx.fillStyle = '#050b18'; cx.fillRect(x, y, w, h); const q = cx.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, c0); q.addColorStop(1, c1); cx.fillStyle = q; cx.fillRect(rev ? x + w * (1 - v) : x, y, w * v, h); cx.fillStyle = '#ffffff44'; cx.fillRect(rev ? x + w * (1 - v) : x, y, w * v, h * .35); cx.strokeStyle = '#ffffff66'; cx.lineWidth = 1; cx.strokeRect(x, y, w, h); };
  const r = ph / 2, fz = 14 * u, tx = lx + ph + 6 * u, bw = pw - ph - 16 * u;
  box(lx + r, pw - r, ph, T, Stage.TH.line); const nw = nowS(), ex_ = nw - g.hurt > -.1 && nw - g.hurt < .7 ? 3 : g.combo >= 30 && nw - g.comboAt < 2 ? 2 : g.hp <= 35 || (bs && bs.i === 2) ? 4 : 1; ava(IMG[g.fam && g.combo < 5 ? 'av_note' : `e_${heroK()}${[0, 1, 5, 2, 3][g.fam && ex_ > 2 ? 2 : ex_]}`], lx + r, T + r, r, Stage.TH.line); Stage.text(P.nickname, tx, T + 13 * u, fz, '#fff', { al: 'left', st: null, w: 700, max: bw });
  if (g.fam) Stage.text('和夥伴一起演奏！', tx, T + 33 * u, 13 * u, '#ffd877', { al: 'left', st: null, w: 700, max: bw }); else { bar(tx, T + 25 * u, bw, 11 * u, g.hp / 100, g.hp > 30 ? '#35e0d0' : '#ff8a4a', g.hp > 30 ? '#9df06a' : '#ffd25e'); if (g.combo >= 50) { cx.fillStyle = '#d79bff'; cx.fillRect(tx, T + 38.5 * u, bw * g.energy, 3 * u); } }
  const ex = rx - pw, ew = bw; if (ent > .3) { const c = '#ff5a7e'; box(ex, pw - r, ph, T, c); const fi = IMG[RK[f.k].av]; ava(fi, rx - r, T + r, r, c); const sx = ex + 10 * u, shd = bs && !dead && !g.broken && f.hp <= bs.floor[bs.i] + 1; Stage.text(dead ? (bs ? '黑暗消散！' : '打倒了！') : g.broken ? '撐不住了！打完最後一段' : shd ? '護盾展開！等下一段' : f.name, sx + ew, T + 13 * u, fz, dead ? '#ffe28f' : '#fff', { al: 'right', st: null, w: 700, max: ew }); if (!dead) { bar(sx, T + 25 * u, ew, 11 * u, g.broken ? .1 * clamp((g.lastT - t) / Math.max(1, g.lastT - g.brokenT), 0, 1) : f.hp / f.max, shd ? '#7d93ad' : '#ff2f62', shd ? '#c3d3e6' : '#ff9a5e', true); if (bs) for (const q of bs.floor) if (q) { cx.fillStyle = '#fff'; cx.fillRect(sx + ew * (1 - q / f.max) - 1, T + 25 * u, 2, 11 * u); } } }
  g.shown += (g.score - g.shown) * .25; if (!g.fam) { const y = T + ph + 18 * u; Stage.text(Math.round(g.shown).toLocaleString(), W - inset.r - 68, y, 22 * u, '#fff', { al: 'right', max: W * .3 }); }
  const pb = $('bPause'), py = T + ph + 5 * u; if (pb._y !== py) { pb._y = py; pb.style.top = py + 'px'; }
}
let fq = [], fl = 0, fAt = 0;
function pace() { const n = performance.now(), d = n - fl; fl = n; if (scr !== 'play' || G0?.state !== 'run' || d > 400) { fq = []; return; } fq.push(d); if (fq.length < 80) return; const m = fq.sort((a, b) => a - b)[40]; fq = []; slowN = m > 24 ? slowN + 1 : 0; if (slowN > 1 && n - fAt > 2500 && Stage.lower()) { fAt = n; slowN = 0; } }
// 選單類畫面每秒畫 30 次就夠，手機比較不會發燙降速；播開場影片時後面完全不畫
let slowN = 0, half = 0; const FULL = new Set(['play', 'cine', 'talk', 'cal']);
let drawn = 0; // 120Hz 螢幕也只畫到每秒 60 次左右，判定仍然每次更新
// 就算某一格算錯，也只跳過那一格，不會整個停住；錯誤會記下來
let errN = 0;
function loop() { requestAnimationFrame(loop); try { frame(); } catch (e) { if (errN++ < 3) { console.error(e); note('錯誤', String(e?.message || e).slice(0, 90)); } try { Stage.cx.setTransform(Stage.D, 0, 0, Stage.D, 0, 0); Stage.cx.globalAlpha = 1; Stage.cx.globalCompositeOperation = 'source-over'; } catch {} } }
function frame() { tick(); step(); beatLog(); if (warmQ.length && scr === 'play') warmStep(); const n = performance.now(); if (n - drawn >= 10.4) { drawn = n; pace(); if (!vid && (FULL.has(scr) || (half ^= 1))) render(); } if (scr === 'cal') calDraw(); }
/* 診斷紀錄：遊玩時每 3 秒記一次位置；下次開啟時如果發現上次沒有正常離開，就改用流暢模式 */
const RUN = 'songkeeper.run', LOG = 'songkeeper.log'; let logAt = 0;
function note(k, s) { try { const l = JSON.parse(localStorage.getItem(LOG) || '[]'), d = new Date(); l.push(`${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')} ${k} ${s}`); localStorage.setItem(LOG, JSON.stringify(l.slice(-6))); } catch {} }
const runEnd = () => { if (logAt) { logAt = 0; try { localStorage.removeItem(RUN); } catch {} } };
function beatLog() { if (scr !== 'play' || G0?.state !== 'run' || LAB.on) return runEnd(); const n = performance.now(); if (logAt && n - logAt < 3000) return; logAt = n; try { const t = Math.max(0, songT()); localStorage.setItem(RUN, JSON.stringify([SONG.title, Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'), Stage.D.toFixed(2)])); } catch {} }
addEventListener('pagehide', runEnd);
const lowQ = () => S.quality === 'low' || S.quality !== 'high' && safe; let safe = false;
try { const r = JSON.parse(localStorage.getItem(RUN) || 'null'); if (r) { localStorage.removeItem(RUN); note('中斷', `${r[0]} ${r[1]}（畫質 ${r[2]}）`); localStorage.setItem('songkeeper.safe', '1'); } safe = localStorage.getItem('songkeeper.safe') === '1'; } catch {}

/* ---------- 輸入 ---------- */
const cv = Stage.cv, ptr = {}, stamp = e => Math.abs(performance.now() - e.timeStamp) < 200 ? e.timeStamp : performance.now();
const laneFrom = e => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, L = Stage.L, W = Stage.W; if (G0.fam) return y < Stage.H * .3 ? -1 : +(x > W / 2); if (y < L.top) return -1; const yy = Math.max(y, lerp(L.top, L.line, .4)); return clamp(Math.floor(((x - W / 2) / (Stage.xAt(L.n, yy) - Stage.xAt(0, yy)) + .5) * L.n), 0, L.n - 1); };
cv.addEventListener('pointerdown', e => { if (scr !== 'play') return; e.preventDefault(); const l = laneFrom(e); if (l < 0) return; ptr[e.pointerId] = l; ptrX[e.pointerId] = e.clientX; ptrY[e.pointerId] = e.clientY; G0.held[l]++; tap(l, stamp(e)); });
const ptrX = {}, ptrY = {}, slide = e => { const l = ptr[e.pointerId]; if (l === undefined) return; const dx = e.clientX - ptrX[e.pointerId]; if (ptrY[e.pointerId] - e.clientY > 14) flickUp(l, 0); if (Math.abs(dx) > 14) flickUp(l, Math.sign(dx)); if (G0?.rock) for (const [k, s] of [['flick', 0], ['side', 1]]) if (!P.seen[k] && G0.notes.some(n => n.flick && !!n.side == s && n.st === 1)) { P.seen[k] = true; save(); } }; addEventListener('pointermove', slide);
const up = e => { slide(e); const l = ptr[e.pointerId]; if (l !== undefined) { delete ptr[e.pointerId]; if (G0) G0.held[l] = Math.max(0, G0.held[l] - 1); } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
document.addEventListener('contextmenu', e => { if (e.target === cv || e.target.tagName === 'IMG') e.preventDefault(); }); document.addEventListener('touchmove', e => { if (scr === 'play') e.preventDefault(); }, { passive: false });
const KEYS = { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3, KeyQ: 0, KeyW: 1, KeyE: 2, KeyR: 3, KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3 };
const tapWord = () => kbOn ? '按 Q W E R' : '點擊軌道';
// 用電腦玩時，按鍵下方顯示 Q W E R；碰觸螢幕就收起來
let kbOn = matchMedia('(hover: hover) and (pointer: fine)').matches; addEventListener('pointerdown', e => { if (e.pointerType === 'touch') kbOn = false; }, true);
function keyCaps(g, L) {
  if (!kbOn || LAB.on && LAB.auto) return; const { cx, H } = Stage, n = Stage.nr(L.line), y0 = Math.min(L.line + n * 1.02, H - n * .3), s = clamp(n * .5, 17, 34), cap = (c, x, on, y = y0) => { cx.beginPath(); cx.roundRect(x - s * .58, y - s * .58, s * 1.16, s * 1.16, s * .26); cx.fillStyle = on ? '#fff3c4' : '#0a1230e0'; cx.fill(); cx.strokeStyle = on ? '#ffc94d' : '#ffffffb0'; cx.lineWidth = 1.6; cx.stroke(); Stage.text(c, x, y + s * .04, s * .74, on ? '#3a2300' : '#fff', { st: null }); };
  [...'QWER'].forEach((c, i) => g.fam ? cap(c, L.btn[i >> 1][0] + (i % 2 ? 1 : -1) * L.br * .46, g.held[i >> 1] > 0, L.btn[i >> 1][1] + L.br * .12) : cap(c, (Stage.xAt(i, y0) + Stage.xAt(i + 1, y0)) / 2, g.held[i] > 0));
}
const kd = {}; addEventListener('keyup', e => { const l = kd[e.code]; if (l !== undefined) { delete kd[e.code]; if (G0) G0.held[l] = Math.max(0, G0.held[l] - 1); } });
addEventListener('keydown', e => { const go = e.code === 'Space' || e.code === 'Enter', btn = e.target.tagName === 'BUTTON'; if (scr === 'play') { if (e.code === 'Escape') return pause(); const k = KEYS[e.code]; if (k === undefined || e.ctrlKey || e.metaKey || e.altKey) return; kbOn = true; e.preventDefault(); if (!e.repeat) { const l = G0.fam ? +(k > 1) : k; kd[e.code] = l; G0.held[l]++; tap(l, stamp(e)); flickUp(l); } } else if (scr === 'cal' && e.code === 'Space' && !e.repeat) { e.preventDefault(); padTap(stamp(e)); } else if (go && !btn) { if (scr === 'talk') nextLine(); else if (scr === 'title') begin(); else if (scr === 'cine') vid ? vEl.paused && vidPlay(vid) : cineNext(); } });
document.addEventListener('visibilitychange', () => { if (Score.o) Score.o.gain.value = document.hidden ? 0 : .8; if (document.hidden) { pause(); if (scr === 'cal') calStop(); } });

/* ---------- 開場動畫 ---------- */
// op：開場專用的鏡頭；d 秒數；a → b 鏡頭起點和終點 [水平焦點, 垂直焦點, 放大]；n 王國名稱、t 字色、g 水晶的位置和光色
const OPEN = [
  { op: 'void', d: 5, s: '傳說，世界最初的聲音，不是雷鳴，而是一段旋律。' },
  { op: 'land', k: 'op_land', d: 8, a: [.5, .15, 2.3], b: [.5, .3, 1], s: '旋律化為五顆音律水晶，喚醒了音律大陸，也孕育出五個音樂王國。' },
  { op: 'king', k: 'op_1', d: 5.2, a: [.67, .1, 1.75], b: [.62, .4, 1.03], n: '樂典聖殿', t: '255,236,190', g: [.672, .09, '255,214,120'], s: '這裡的瀑布與管風琴，日夜合奏。' },
  { op: 'king', k: 'op_2', d: 5.2, a: [.2, .3, 1.6], b: [.62, .38, 1.06], n: '烈焰搖滾國', t: '255,190,150', g: [.643, .095, '255,90,70'], s: '這裡的火山，隨著吉他一起怒吼。' },
  { op: 'king', k: 'op_3', d: 5.2, a: [.64, .8, 1.7], b: [.66, .4, 1.04], n: '霓虹幻舞城', t: '170,238,255', g: [.696, .185, '90,225,255'], s: '這裡的夜晚，有跳不完的舞。' },
  { op: 'king', k: 'op_4', d: 5.2, a: [.5, .6, 1.02], b: [.5, .32, 1.4], n: '萬聲原野', t: '200,255,205', g: [.503, .2, '110,255,150'], s: '這裡的古樹，記得每一個民族的歌。' },
  { op: 'king', k: 'op_5', d: 5.2, a: [.14, .75, 1.6], b: [.66, .38, 1.06], n: '森巴狂歡島', t: '255,214,226', g: [.682, .137, '255,120,190'], s: '這裡的海浪會打拍子，天天都是節慶。' },
  { op: 'hush', k: 'op_land', d: 6, a: [.5, .3, 1], b: [.5, .22, 1.45], s: '直到那一天……大陸的旋律，忽然走了調。' },
  { op: 'demon', k: 'op_dark', d: 9, a: [.511, .09, 3.4], b: [.5, .3, 1], s: '一道巨大的黑影撕開天空，吞下五個王國的旋律，再吐出扭曲的雜音！' },
  { op: 'fall', k: 'op_bad', d: 14.6, s: '管風琴走了調，聖歌變成刺耳的噪音。', sub: ['火山躁動不安，隨時都會爆發！', '霓虹染上邪光，人們停不下失控的舞步。', '古樹長出荊棘，把歌謠扭成了詛咒。', '海浪亂了拍子，狂歡變成了風暴！'] },
  { op: 'chaos', k: 'op_bad', d: 8.5, s: '失控的音符，化成一隻隻怪獸。整片大陸，響起了錯亂的旋律。' },
  { op: 'hero', k: 'op_dark', d: 7.5, a: [.17, .84, 2.4], b: [.22, .62, 1.35], s: '但在混亂之中，還有兩個人，聽得見真正的節奏。' },
  { op: 'art', k: 'op_f', q: 'f', d: 6, a: [.72, .5, 1.7], b: [.56, .5, 1.03], n: '音律弓手', t: '232,208,255', g: [.87, .548, '200,120,255', .2], s: '她拉開琴弦，每一箭，都是一個準確的音。' },
  { op: 'art', k: 'op_m', q: 'm', d: 6, a: [.3, .35, 1.7], b: [.44, .5, 1.03], n: '音律射手', t: '196,236,255', g: [.165, .19, '110,220,255', .13], s: '雷聲再大，他也聽得見，藏在裡面的拍子。' },
  { op: 'art', k: 'op_mt', q: 'mt', d: 6, a: [.4, .5, 1.02], b: [.3, .45, 1.35], g: [.17, .31, '255,205,110', .2], w: '精靈導師', s: '「孩子們，音樂沒有消失，它只是走了調。」' },
  { op: 'art', k: 'op_mt', q: '1', d: 5, a: [.68, .55, 1.6], b: [.7, .53, 1.75], w: '音律弓手', s: '「那些怪獸……其實都是迷了路的音符。」' },
  { op: 'art', k: 'op_mt', q: '2', d: 6, a: [.24, .4, 1.6], b: [.28, .42, 1.45], g: [.17, .31, '255,205,110', .2], w: '精靈導師', s: '「沒錯。敲準每一個節拍，就能帶它們回家。」' },
  { op: 'art', k: 'op_mt', q: '3', d: 5, a: [.84, .52, 1.6], b: [.82, .5, 1.75], w: '音律射手', s: '「那我們就一路打著拍子，走到世界的盡頭！」' },
  { op: 'art', k: 'op_mt', q: '4', d: 7.5, a: [.4, .5, 1.3], b: [.5, .5, 1.02], g: [.17, .31, '255,205,110', .24], w: '精靈導師', s: '「路上會害怕，也會出錯。別停下來，下一拍，永遠在等你們。」' },
  { op: 'art', k: 'op_go', q: 'go', d: 9.5, a: [.38, .55, 1.6], b: [.42, .5, 1.02], g: [.815, .15, '255,215,130', .3], logo: 3.4, w: '精靈導師', s: '「去吧，守樂者！讓萬聲，再次齊鳴！」' }
];
const CRY = [[.3996, .136, '255,200,90'], [.4397, .186, '90,170,255'], [.5, .108, '90,240,130'], [.5595, .188, '255,80,90'], [.6012, .137, '255,120,190']]; // 全景圖裡的五顆水晶
const SUCK = [[[.223, .35], [.33, .22], [.48, .13], '255,150,60'], [[.294, .58], [.35, .33], [.475, .15], '100,190,255'], [[.502, .3], [.5, .2], [.505, .13], '255,220,120'], [[.647, .55], [.6, .3], [.54, .145], '110,255,140'], [[.8, .58], [.74, .3], [.555, .165], '255,110,160']];
// 鏡頭：回傳把圖上比例座標換成畫面座標的函式
function cam(k, h, a, b, u, al = 1) {
  const i = IMG[k], { cx, W } = Stage; if (!i) return null; const z = Math.exp(lerp(Math.log(a[2]), Math.log(b[2]), u)), m = a[2] === b[2] ? u : (z - a[2]) / (b[2] - a[2]), s = Math.max(W / i.width, h / i.height) * z, w = i.width * s, q = i.height * s, x = clamp(W / 2 - lerp(a[0], b[0], m) * w, W - w, 0), y = clamp(h / 2 - lerp(a[1], b[1], m) * q, h - q, 0);
  cx.save(); cx.beginPath(); cx.rect(-9, -9, W + 18, h + 9); cx.clip(); cx.globalAlpha = al; cx.imageSmoothingQuality = 'high'; cx.drawImage(i, x, y, w, q); cx.restore(); return { x: v => x + v * w, y: v => y + v * q, w, h: q };
}
const SUBT = 2.8;
// 走調的世界：鏡頭飛過同一張全景圖，依序停在五個王國，最後拉遠看到音符怪獸和魔王
const BADK = [[.39, .4, 1.95], [.15, .42, 1.9], [.13, .8, 2.15], [.59, .74, 1.95], [.875, .5, 1.75]];
const STAVES = [[[0, .1, '190,120,255'], [.12, .16], [.2, .14], [.25, .26], [.3, .25], [.35, .29]], [[.41, .32, '215,120,255'], [.45, .32], [.47, .37], [.5, .39], [.515, .41]], [[.575, .47, '110,220,255'], [.6, .39], [.64, .29], [.68, .29], [.71, .31]], [[.71, .31, '110,255,130'], [.75, .21], [.79, .15], [.82, .2]], [[.82, .2, '255,190,90'], [.88, .17], [.94, .08], [1, .02]], [[.6, .49, '225,255,110'], [.66, .53], [.73, .53], [.78, .6], [.82, .63]]];
const NMS = [['nm1', .6682, .4382, .1607], ['nm3', .7536, .4094, .1019], ['nm2', .5986, .4812, .1005], ['nm4', .6864, .5734, .0589]];
function badWorld(c, s, h, al) {
  const { cx, W } = Stage, calm = S.reduceFlash, t = nowS(), tall = W < h, chaos = c.op === 'chaos', sm = v => v * v * (3 - 2 * v), F = tall ? .74 : 1; let A, roll = 0, j = 0;
  if (chaos) { const u = clamp(s / (c.d - 1.6), 0, 1), e = sm(u), z = Math.exp(lerp(Math.log(tall ? 1.7 : 2.3), 0, e)); A = [lerp(.655, tall ? .5 : .5, e), lerp(.45, .42, e), Math.max(1.005, z)]; }
  else { j = clamp(Math.floor(s / SUBT), 0, 4); const v = s - j * SUBT, p = BADK[Math.max(0, j - 1)], n = BADK[j], m = j ? sm(clamp(v / .75, 0, 1)) : 1, dr = v / SUBT, hop = j ? Math.sin(m * Math.PI) * .32 : 0; A = [lerp(p[0], n[0], m) + (calm ? 0 : (dr - .5) * .022), lerp(p[1], n[1], m), Math.max(1, (lerp(p[2], n[2], m) - hop) * F * (1 + dr * .05))]; if (!calm) { if (j === 1) A[0] += Math.sin(t * 57) * .0014, A[1] += Math.sin(t * 49) * .002; if (j === 4) roll = Math.sin(t * 1.5) * .014 * m; } }
  cx.save(); if (roll) { cx.translate(W / 2, h / 2); cx.rotate(roll); cx.scale(1.035, 1.035); cx.translate(-W / 2, -h / 2); }
  const q = cam('op_bad', h, A, A, 0, al); if (!q) { cx.restore(); return; } const X = q.x, Y = q.y, fl = (x, y, r, col, a) => Stage.flare(X(x), Y(y), q.h * r, col, a * al), see = (x, y, m = .1) => X(x) > -W * m && X(x) < W * (1 + m) && Y(y) > -h * m && Y(y) < h * (1 + m), pu = f => calm ? .5 : .5 + .5 * Math.sin(t * f), U = clamp(Math.min(W, h) / 400, .8, 1.7) * (chaos ? .8 : 1);
  // 魔王的眼睛
  fl(.5085, .164, .035, '255,40,50', .5 + .4 * pu(5)); fl(.5335, .164, .035, '255,40,50', .5 + .4 * pu(5)); fl(.52, .3, .34, '190,20,40', .1 + .1 * pu(1.7));
  // 光點沿著走調的五線譜竄動
  for (const [k, L] of STAVES.entries()) { const n = L.length - 1, col = L[0][2]; for (let i = 0; i < (calm ? 3 : 8); i++) { const v = ((calm ? 0 : t * .22) + i / 8 + k * .13) % 1, a = v * n, b = Math.min(n - 1, Math.floor(a)), f = a - b, x = lerp(L[b][0], L[b + 1][0], f), y = lerp(L[b][1], L[b + 1][1], f) + (calm ? 0 : Math.sin(t * 13 + i * 2 + a * 5) * .013); if (see(x, y)) fl(x, y, .02 + .012 * Math.sin(i * 4), col, Math.sin(v * Math.PI) * .95); } }
  // 火山：噴發的火光、火花、流動的熔岩
  if (see(.14, .4, .5)) { fl(.137, .3, .12 + .05 * pu(7), '255,150,50', .5 + .3 * pu(9)); fl(.137, .27, .28, '255,70,20', .2 + .12 * pu(3.1)); for (let i = 0; i < 5; i++) { const v = ((calm ? 0 : t * .3) + i / 5) % 1; fl(lerp(.147, .178, v) + Math.sin(v * 6) * .006, lerp(.38, .6, v), .035, '255,170,60', Math.sin(v * Math.PI) * .7); }
    cx.save(); cx.globalCompositeOperation = 'lighter'; for (let i = 0; i < (calm ? 10 : 46); i++) { const a = (i * .618) % 1, b = (i * .377) % 1, v = ((calm ? .3 : t * (.42 + b * .35)) + a) % 1, dx = (a - .5) * .2 * v * (1 + b), y = .3 - Math.sin(Math.min(1, v * 1.25) * 2.2) * (.12 + b * .2) + v * v * .3, r = (1.4 + b * 3.4) * U * (1 - v * .5); cx.globalAlpha = (1 - v) * al; cx.drawImage(Stage.glow(b > .5 ? '255,200,90' : '255,110,40'), X(.137 + dx) - r * 2.2, Y(y) - r * 2.2, r * 4.4, r * 4.4); } cx.restore(); }
  // 霓虹：招牌失控閃爍、畫面錯位
  if (see(.12, .8, .5)) { [[.083, .83, '225,90,255'], [.192, .8, '90,220,255'], [.2, .9, '255,110,220'], [.1, .66, '100,230,255'], [.225, .78, '110,230,255'], [.28, .88, '255,90,200'], [.02, .92, '90,220,255'], [.13, .82, '120,200,255']].forEach(([x, y, col], i) => { const g = calm ? .5 : (Math.sin(Math.floor(t * 11 + i * 3.7) * 12.9 + i * 7) * 43758.5 % 1 + 1) % 1; fl(x, y, .075, col, g > .35 ? .28 + g * .42 : .04); });
    if (!calm && !chaos && j === 2) { const i = IMG.op_bad; for (let n = 0; n < 7; n++) { const r = Math.sin(Math.floor(t * 8) * 7.7 + n * 31.3) * 43758.5, a = r - Math.floor(r); if (a < .55) continue; const sy = lerp(.68, .97, (n + a) / 8), sh = .012 + a * .02, dx = (a - .77) * .07; cx.globalAlpha = .85 * al; cx.drawImage(i, 0, sy * i.height, .265 * i.width, sh * i.height, X(dx), Y(sy), .265 * q.w, sh * q.h); cx.globalAlpha = .1 * al; cx.fillStyle = n % 2 ? '#ff2fa0' : '#38e8ff'; cx.fillRect(X(dx), Y(sy), .265 * q.w, sh * q.h); } cx.globalAlpha = 1; } }
  // 古樹：樹根下的詛咒裂縫、紫霧
  if (see(.59, .75, .5)) { [[.44, .7], [.47, .9], [.5, .83], [.62, .94], [.46, .75], [.7, .87]].forEach(([x, y], i) => fl(x, y, .09, '225,50,190', .16 + .3 * pu(2.3 + i * .4))); for (let i = 0; i < 7; i++) { const v = ((calm ? .3 : t * .06) + i / 7) % 1; fl(.47 + ((i * .618) % 1) * .27 + Math.sin(t * .4 + i) * .015, .9 - v * .28, .15, '150,80,215', Math.sin(v * Math.PI) * .26); } fl(.59, .72, .16, '170,60,230', .1 + .16 * pu(1.6)); }
  // 海島：旋轉的龍捲風、浪花、斜雨
  if (see(.87, .5, .5)) {
    cx.save(); cx.lineCap = 'round'; const wx = y => [.883, .872, .868, .874][Math.min(3, Math.floor((y - .3) / .075))]; for (let i = 0; i < (calm ? 8 : 30); i++) { const v = ((i * .618) % 1), y = .3 + v * .27, w = lerp(.105, .02, v ** .7), a0 = (calm ? 0 : t * (4.2 + v * 3)) + i * 2.4, l = .7 + (i % 3) * .35; if (Math.sin(a0 + l / 2) < -.25) continue; cx.globalAlpha = al * (.16 + (i % 4) * .07); cx.strokeStyle = '#e6f1ff'; cx.lineWidth = (1 + (i % 3) * .7) * U; cx.beginPath(); cx.ellipse(X(lerp(.885, .872, v)), Y(y), q.w * w, q.h * w * .3, -.06, a0 % 6.2832, a0 % 6.2832 + l); cx.stroke(); }
    cx.fillStyle = '#f2f9ff'; for (let i = 0; i < (calm ? 16 : 90); i++) { const a = (i * .618) % 1, b = (i * .377) % 1, v = ((calm ? .4 : t * (.5 + b * .6)) + a) % 1, [bx, by] = [[.87, .575], [.95, .5], [.82, .55], [.79, .72], [.97, .86], [.82, .95]][i % 6], r = (.7 + b * 1.6) * U; cx.globalAlpha = al * (1 - v) * .8; cx.beginPath(); cx.arc(X(bx + (a - .5) * .09 + (b - .5) * .06 * v), Y(by - Math.sin(v * 2.7) * (.03 + b * .07)), r, 0, 7); cx.fill(); }
    cx.strokeStyle = '#d5e6ff'; cx.lineWidth = 1.1; cx.globalAlpha = al * .3; cx.beginPath(); for (let i = 0; i < 60; i++) { const v = ((calm ? 0 : t * 1.5) + i * .377) % 1, x = X(.74 + ((i * .618) % 1) * .3), y = Y(.24 + v * .8); cx.moveTo(x, y); cx.lineTo(x - q.h * .016, y + q.h * .05); } cx.stroke(); cx.restore();
  }
  // 圖上的閃電輪流亮起
  if (!calm) { const L = [[.062, .33, .13, '255,120,120'], [.215, .37, .08, '255,120,120'], [.2, .7, .11, '190,120,255'], [.055, .63, .09, '255,110,130'], [.6, .22, .13, '255,60,70'], [.83, .43, .08, '200,215,255'], [.96, .42, .08, '200,215,255'], [.77, .6, .1, '150,255,120'], [.42, .4, .09, '190,110,255']], n = Math.floor(t * 2.6), f = t * 2.6 - n; L.forEach(([x, y, r, col], i) => { if ((n * 5 + i * 3) % 9 < 3) fl(x, y, r * 1.5, col, Math.max(0, 1 - f * 1.5) * .75); }); if (f < .14 && n % 4 === 0) { cx.fillStyle = `rgba(230,190,255,${.16 * (1 - f / .14) * al})`; cx.fillRect(-20, -20, W + 40, h + 40); } }
  // 音符怪獸：各自拍翅、盤旋；最後一幕往鏡頭撲過來
  NMS.forEach(([k, x, y, hh], i) => { const i0 = IMG[k]; if (!i0) return; const f = calm ? 0 : Math.sin(t * (3.1 + i * .6) + i * 2), g = q.h * hh * (1 + .04 * f), w = g * i0.width / i0.height, px = X(x + (calm ? 0 : Math.sin(t * .9 + i * 1.7) * .012)), py = Y(y + (calm ? 0 : Math.sin(t * 1.7 + i * 2.1) * .016)); cx.save(); cx.globalAlpha = al; cx.translate(px, py); cx.rotate(f * .07); cx.scale(1 + (calm ? 0 : Math.sin(t * 9 + i) * .035), 1 - (calm ? 0 : Math.sin(t * 9 + i) * .03)); cx.drawImage(i0, -w / 2, -g / 2, w, g); cx.restore(); Stage.flare(px, py - g * .02, g * .5, '255,60,60', (.14 + .1 * pu(6 + i)) * al); });
  cx.restore();
  if (chaos && !calm) for (let i = 0; i < 9; i++) { const v = (s - 1.1 - i * .52) / 1.5; if (v <= 0 || v >= 1) continue; const k = ['nm1', 'nm3', 'nm2'][i % 3], m = IMG[k]; if (!m) continue; const a = [.15, .85, .4, .7, .05, .95, .28, .6, .5][i], e = v * v, g = h * lerp(.03, .42, e), w = g * m.width / m.height, x = lerp(X(.66), W * (a + (a - .5) * .7), e), y = lerp(Y(.42), h * (.35 + (i % 4) * .16), e); cx.save(); cx.globalAlpha = Math.min(1, v * 5, (1 - v) * 3.2) * .96 * al; cx.translate(x, y); cx.rotate(Math.sin(t * 7 + i) * .16 + (a - .5) * .5); if (i % 2) cx.scale(-1, 1); cx.scale(1 + Math.sin(t * 16 + i) * .06, 1); cx.drawImage(m, -w / 2, -g / 2, w, g); cx.restore(); }
}
function opName(c, s, h, al) {
  const { cx, W } = Stage;
  if (c?.logo && IMG.logo2) { const a = ease(clamp((s - c.logo) / 1.6, 0, 1)) * al, i = IMG.logo2, w = Math.min(W * .86, h * (Stage.land ? 1.15 : 1.3)), hh = w * i.height / i.width, y = (Stage.land ? cineY - 26 : h) * .5 - hh / 2; if (a > 0) { cx.fillStyle = `rgba(6,9,22,${a * .5})`; cx.fillRect(0, 0, W, h + 1); cx.save(); cx.globalAlpha = a * .55; cx.translate(W / 2, y + hh / 2); cx.scale(w * .62, hh * .75); const q = cx.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, '#0a0d1c'); q.addColorStop(.55, '#0a0d1cb0'); q.addColorStop(1, '#0a0d1c00'); cx.fillStyle = q; cx.fillRect(-1, -1, 2, 2); cx.restore(); Stage.flare(W / 2, y + hh / 2, w * .6, '255,215,130', a * .28); cx.save(); cx.globalAlpha = a; cx.imageSmoothingQuality = 'high'; cx.drawImage(i, (W - w) / 2, y + (1 - a) * 10, w, hh); cx.restore(); } }
  if (!c?.n) return;
  { // 王國名稱：細明體、用該國的光色，像光一樣浮在景色裡
    const px = clamp(Math.min(W * .062, h * .088), 25, 46), gap = px * .34, y = Math.min(cineY - px * .95, h * .93), L = [...c.n], x0 = W / 2 - (L.length - 1) * (px + gap) / 2, half = L.length * (px + gap) / 2; 
    cx.save(); cx.globalAlpha = al * clamp((s - .5) / 1.2, 0, 1) * .55; cx.translate(W / 2, y); cx.scale(half * 1.5, px * 1.5); { const q = cx.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, '#060a18'); q.addColorStop(.5, '#060a1899'); q.addColorStop(1, '#060a1800'); cx.fillStyle = q; cx.fillRect(-1, -1, 2, 2); } cx.restore();
    cx.save(); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = `600 ${px}px KingdomName,"Noto Serif TC","Noto Serif CJK TC",serif`;
    L.forEach((ch, n) => { const v = ease(clamp((s - .6 - n * .16) / 1.1, 0, 1)); if (v <= 0) return; const x = x0 + n * (px + gap), yy = y + (1 - v) * px * .25, f = cx.createLinearGradient(0, y - px * .55, 0, y + px * .55); f.addColorStop(0, '#ffffff'); f.addColorStop(1, `rgb(${c.t})`);
      cx.globalAlpha = v * al * .8; cx.shadowColor = 'rgba(4,8,20,.95)'; cx.shadowBlur = px * .3 * Stage.D; cx.fillStyle = 'rgba(4,8,20,.55)'; cx.fillText(ch, x, yy + px * .03);
      cx.globalAlpha = v * al * .94; cx.shadowColor = `rgba(${c.g[2]},${.55 + .45 * (1 - v)})`; cx.shadowBlur = px * (.32 + (1 - v) * .9) * Stage.D; cx.fillStyle = f; cx.fillText(ch, x, yy); });
    cx.shadowBlur = 0; const w = ease(clamp((s - .9) / 1.4, 0, 1)), r = px * 2.1 * w; cx.globalAlpha = .75 * al * w; cx.lineWidth = 1.2; for (const d of [-1, 1]) { const a = W / 2 + d * (half + px * .25), q = cx.createLinearGradient(a, 0, a + d * r, 0); q.addColorStop(0, `rgba(${c.t},.9)`); q.addColorStop(1, `rgba(${c.t},0)`); cx.strokeStyle = q; cx.beginPath(); cx.moveTo(a, y); cx.lineTo(a + d * r, y); cx.stroke(); } cx.restore();
  }
}
const heart = s => { const p = s % 1; return Math.max(0, 1 - Math.abs(p - .05) / .07) + .7 * Math.max(0, 1 - Math.abs(p - .29) / .08); };
function opDraw(c, s, h, dt, al = 1) {
  const { cx, W } = Stage, calm = S.reduceFlash, u = clamp(s / c.d, 0, 1), e = u * u * (3 - 2 * u), t = nowS(), unit = Math.min(W, h);
  const black = v => { cx.fillStyle = `rgba(3,5,14,${v * al})`; cx.fillRect(-9, -9, W + 18, h + 18); };
  if (c.op === 'void') { black(1); { const a = ease(clamp((s - .5) / 2.5, 0, 1)) * al, y = h * .46; cx.save(); cx.globalCompositeOperation = 'lighter'; cx.lineWidth = 1.6; for (let j = 0; j < 5; j++) { cx.strokeStyle = `rgba(${CRY[j][2]},${.55 * a})`; cx.beginPath(); for (let x = 0; x <= W * a + 8; x += 8) cx.lineTo(x, y + (j - 2) * unit * .022 + Math.sin(x / W * 7 + t * .9 + j * .12) * unit * .09 * Math.sin(x / W * Math.PI)); cx.stroke(); } cx.restore(); Stage.flare(W * .5, y, unit * (.2 + .5 * a), '255,226,160', .5 * a); if (s > c.d - .7) Stage.flare(W * .5, y, W * (s - c.d + .7) * 1.6, '255,244,210', calm ? .3 : .9); } return; }
  if (c.op === 'fall' || c.op === 'chaos') return badWorld(c, s, h, al);
  const quake = c.op === 'demon' && !calm ? Math.max(0, 1 - s / 1.6) * 7 + 1.2 : 0; cx.save(); if (quake) cx.translate(Math.sin(t * 47) * quake, Math.sin(t * 39 + 1) * quake * .6);
  const q = cam(c.k, h, c.a, c.b, c.op === 'demon' ? ease(clamp((s - 1.4) / (c.d - 3), 0, 1)) : e, al); if (!q) { cx.restore(); return; } const pt = p => [q.x(p[0]), q.y(p[1])], z = q.h * .06;
  if (c.op === 'land' || c.op === 'hush') CRY.forEach((p, j) => { const [x, y] = pt(p); if (c.op === 'land') { const a = clamp((s - .5 - j * .42) / .3, 0, 1), f = clamp(1 - (s - .5 - j * .42) / 1.1, 0, 1) * a; Stage.flare(x, y, z * (1.15 + f * 1.3), p[2], (a * (.26 + (calm ? 0 : .12 * Math.sin(t * 2.4 + j))) + f * .4) * al); } });
  if (c.op === 'king') { const [x, y] = pt(c.g), f = clamp(1 - s / .9, 0, 1); Stage.flare(x, y, z * (1.9 + (calm ? 0 : .35 * Math.sin(t * 2.6)) + f * 3.5), c.g[2], (.36 + .4 * f) * al); }
  if (c.op === 'hush') {
    const d = clamp((s - .8) / 4.2, 0, 1); cx.save(); cx.globalCompositeOperation = 'multiply'; const g = cx.createLinearGradient(0, 0, 0, h), mix = (v, w) => `rgb(${[0, 1, 2].map(n => Math.round(lerp(255, v[n], clamp(d * w, 0, 1)) + (255 - Math.round(lerp(255, v[n], clamp(d * w, 0, 1)))) * (1 - al))).join()})`; g.addColorStop(0, mix([38, 18, 52], 1.25)); g.addColorStop(1, mix([96, 70, 120], .9)); cx.fillStyle = g; cx.fillRect(-9, -9, W + 18, h + 18); cx.restore();
    CRY.forEach((p, j) => { const [x, y] = pt(p), o = s - 1.4 - j * .62, fl = o < 0 ? 1 : 0, b = clamp(1 - o / .5, 0, 1) * (o >= 0 ? 1 : 0); Stage.flare(x, y, z * (1.7 + b * 1.6), p[2], (fl * (.6 + (calm ? 0 : .2 * Math.sin(t * 17 + j * 2))) + b * .8) * al); if (o > .1) { cx.save(); cx.globalAlpha = clamp((o - .1) * 2, 0, .72) * al; const r = cx.createRadialGradient(x, y, 0, x, y, z * .95); r.addColorStop(0, '#150a20'); r.addColorStop(.55, '#150a20c0'); r.addColorStop(1, '#150a2000'); cx.fillStyle = r; cx.fillRect(x - z, y - z, z * 2, z * 2); cx.restore(); } });
  }
  if (c.op === 'demon' || c.op === 'hero') {
    const on = c.op === 'demon' ? clamp((s - 2) / 1.5, 0, 1) : .5, eye = .55 + (calm ? 0 : .3 * Math.sin(t * 5)); for (const x of [.4985, .5235]) Stage.flare(q.x(x), q.y(.093), q.h * .035, '255,30,50', eye * al);
    SUCK.forEach(([a, b, d, rgb], j) => { for (let n = 0; n < (calm ? 4 : 9); n++) { const v = (s * .34 + n / 9 + j * .13) % 1, m = 1 - v, x = m * m * a[0] + 2 * m * v * b[0] + v * v * d[0], y = m * m * a[1] + 2 * m * v * b[1] + v * v * d[1], w = Math.sin(v * 14 + j + t * 2) * .006; Stage.flare(q.x(x + w), q.y(y + w), q.h * (.034 - v * .014), rgb, Math.sin(v * Math.PI) * .85 * on * al); } });
    const f = (t * .31) % 1; if (!calm && f < .035) { cx.fillStyle = `rgba(255,120,170,${.26 * (1 - f / .035) * al})`; cx.fillRect(-9, -9, W + 18, h + 18); }
  }
  if (c.op === 'hero') { // 兩個人的剪影：站在懸崖上，面對黑影
    const wd = Stage.land, x = q.x(wd ? .15 : .19), y = q.y(wd ? .893 : .92), hh = q.h * (wd ? .25 : .22), hb = calm ? .3 : heart(s * 1.2), gap = hh * .3; Stage.flare(x, y - hh * .55, hh * (.9 + hb * .2), '150,190,255', (.4 + hb * .3) * al);
    if (!calm) { cx.save(); cx.globalCompositeOperation = 'lighter'; for (let n = 0; n < 3; n++) { const v = (s * 1.2 - n) % 3 / 3; if (v <= 0) continue; cx.strokeStyle = `rgba(150,220,255,${(1 - v) * .5 * al})`; cx.lineWidth = 2.5 * (1 - v) + .5; cx.beginPath(); cx.ellipse(x, y, hh * (.3 + v * 1.9), hh * (.08 + v * .5), 0, 0, 7); cx.stroke(); } cx.restore(); }
    for (const [k, m, d, c2] of [['a_fb1', 'fb', -1, '34,14,54'], ['a_mb1', 'mb', 1, '10,20,46']]) { const f = HM[m].f[0]; shadow(x + d * gap, y, hh * .17); Stage.put(k, x + d * gap, y, hh * f[0], { ax: f[1], a: al, tint: `rgba(${c2},.84)` }); }
  }
  if (c.op === 'art') {
    if (c.g) { const [x, y] = pt(c.g); Stage.flare(x, y, q.h * c.g[3] * (1 + (calm ? 0 : .16 * Math.sin(t * 4))), c.g[2], (.42 + (calm ? 0 : .12 * Math.sin(t * 6.3))) * al); }
    if (c.q === 'f' && !calm) for (let n = 0; n < 3; n++) { const v = (s * .8 + n / 3) % 1, [x, y] = pt([.87, .548]); cx.strokeStyle = `rgba(215,150,255,${(1 - v) * .55 * al})`; cx.lineWidth = 2; cx.beginPath(); cx.ellipse(x, y, q.h * (.02 + v * .07), q.h * (.06 + v * .3), 0, 0, 7); cx.stroke(); }
    if (c.q === 'm') { const [x, y] = pt([.578, .4]); if (!calm) for (let n = 0; n < 3; n++) { const v = (s * .9 + n / 3) % 1; cx.strokeStyle = `rgba(130,225,255,${(1 - v) * .6 * al})`; cx.lineWidth = 2.4; cx.beginPath(); cx.arc(x, y, q.h * (.05 + v * .3), -1, 1); cx.stroke(); cx.beginPath(); cx.arc(x, y, q.h * (.05 + v * .3), Math.PI - 1, Math.PI + 1); cx.stroke(); } const f = (s * .42 + .55) % 1; if (!calm && f < .05) { cx.fillStyle = `rgba(190,225,255,${.4 * (1 - f / .05) * al})`; cx.fillRect(-9, -9, W + 18, h + 18); } }
    if (c.q === 'go') Stage.float(t, .7 * al, h);
  }
  cx.restore();
  if (c.op === 'land' || c.op === 'king') Stage.float(t, .55 * al, h);
}

// 開場配樂：同一段五個音的旋律，在每個王國換一種樂器；魔王出現時被吸走，最後由勇者重新響起
const Score = {
  start() { this.stop(0); const o = this.o = ac.createGain(), c = ac.createDynamicsCompressor(), v = ac.createConvolver(), w = ac.createGain(), n = ac.sampleRate * 2.6 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; } v.buffer = b; w.gain.value = .3; o.gain.value = .8; o.connect(c); o.connect(v).connect(w).connect(c); c.connect(mus); this.c = c; this.p = null; const m = this.nz = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), q = m.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; },
  stop(f = .9) { const { o, c } = this; if (!o) return; this.pad(null, 0, f); o.gain.cancelScheduledValues(ac.currentTime); o.gain.setTargetAtTime(0, ac.currentTime, f / 3 + .01); setTimeout(() => { o.disconnect(); c.disconnect(); }, f * 1000 + 700); this.o = null; },
  hz: n => 440 * 2 ** ((n - 69) / 12),
  env(g, t, a, pk, d) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(pk, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + a + d); },
  osc(t, f, type, pk, a, d, to = this.o, det = 0) { const x = ac.createOscillator(), g = ac.createGain(); x.type = type; x.frequency.value = f; x.detune.value = det; this.env(g, t, a, pk, d); x.connect(g).connect(to); x.start(t); x.stop(t + a + d + .05); return x; },
  pad(ch, pk = .05, rel = 1.6, cut = 900) { const t = ac.currentTime; if (this.p) { const { g, x } = this.p; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, rel / 4 + .01); x.forEach(i => i.stop(t + rel * 1.6 + .1)); this.p = null; } if (!ch) return; const g = ac.createGain(), f = ac.createBiquadFilter(), x = []; f.type = 'lowpass'; f.frequency.setValueAtTime(cut * .45, t); f.frequency.linearRampToValueAtTime(cut, t + 3); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(pk, t + 1.1); f.connect(g).connect(this.o); for (const n of ch) for (const d of [-7, 6]) { const i = ac.createOscillator(); i.type = 'sawtooth'; i.frequency.value = this.hz(n); i.detune.value = d; i.connect(f); i.start(t); x.push(i); } this.p = { g, x }; },
  boom(t, pk = .8, f = 95) { const x = this.osc(t, f, 'sine', pk, .004, 1.1); x.frequency.setValueAtTime(f, t); x.frequency.exponentialRampToValueAtTime(34, t + .35); this.noise(t, .12 * pk, .002, .18, 700); },
  noise(t, pk, a, d, cut = 5000, type = 'lowpass') { const x = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); x.buffer = this.nz; x.loop = true; f.type = type; f.frequency.value = cut; this.env(g, t, a, pk, d); x.connect(f).connect(g).connect(this.o); x.start(t); x.stop(t + a + d + .05); },
  bell(t, n, pk = .16) { const f = this.hz(n); [[1, 1, 2.4], [2, .4, 1.5], [3.01, .22, .9], [5.4, .08, .4]].forEach(([m, a, d]) => this.osc(t, f * m, 'sine', pk * a, .005, d)); },
  organ(t, n, d, pk = .05) { const f = this.hz(n); [[.5, .8], [1, 1], [2, .7], [3, .35], [4, .3], [6, .12]].forEach(([m, a]) => this.osc(t, f * m, 'sine', pk * a, .03, d)); },
  brass(t, n, d, pk = .08) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(1500, t + .12); f.frequency.linearRampToValueAtTime(500, t + d); f.connect(this.o); for (const x of [-8, 0, 7]) this.osc(t, this.hz(n), 'sawtooth', pk, .05, d, f, x); },
  gtr(t, n, d, pk = .09) { const s = ac.createWaveShaper(), f = ac.createBiquadFilter(), g = ac.createGain(), k = new Float32Array(257); for (let i = 0; i < 257; i++) k[i] = Math.tanh((i / 128 - 1) * 9); s.curve = k; f.type = 'lowpass'; f.frequency.value = 2600; g.gain.value = pk; s.connect(f).connect(g).connect(this.o); for (const m of [0, 7, 12]) this.osc(t, this.hz(n + m), 'sawtooth', .22, .004, d, s, m); },
  cue(c, i) {
    if (!this.o) return; const t = ac.currentTime + .06, arp = [0, 2, 1, 3, 2], k = i - 2; // 王國和弦：G Bm Em A D
    if (c.op === 'void') { this.pad([38, 45], .05, 1, 420); [62, 69, 66, 71, 69].forEach((n, j) => this.bell(t + .9 + j * .62, n, .13)); this.noise(t + 3.4, .12, 1.5, .5, 3000); }
    else if (c.op === 'land') { this.pad([38, 45, 50, 57, 62, 66], .05, 1.4, 1500); this.boom(t, .7); this.noise(t, .1, .02, 2.2, 6000, 'highpass'); [74, 81, 78, 83, 81].forEach((n, j) => { this.bell(t + .5 + j * .42, n, .15); this.brass(t + .5 + j * .42, n - 24, .7, .045); }); this.brass(t + 3.2, 62, 3, .05); this.brass(t + 3.2, 66, 3, .045); this.boom(t + 3.2, .6); }
    else if (c.op === 'king') { const r = [55, 59, 52, 57, 62][k], mi = k === 1 || k === 2 ? 3 : 4, ch = [r, r + mi, r + 7, r + 12]; this.pad([r - 24, r - 12, r - 5, r, r + mi], .042, 1.2, 1200); this.boom(t, .5); const p = j => ch[arp[j]];
      if (k === 0) for (let j = 0; j < 5; j++) { this.organ(t + .2 + j * .5, p(j) + 12, j === 4 ? 2.2 : .6, .06); if (!j || j === 4) this.organ(t + .2 + j * .5, r - 12, 1.8, .05); }
      if (k === 1) for (let j = 0; j < 5; j++) { this.gtr(t + .2 + j * .4, p(j) - 12, j === 4 ? 2 : .42, .085); this.boom(t + .2 + j * .4, .5, 120); this.noise(t + .4 + j * .4, .11, .002, .16, 2200, 'highpass'); }
      if (k === 2) for (let j = 0; j < 26; j++) { this.osc(t + .1 + j * .15, this.hz(ch[arp[j % 5]] + 12 + (j % 10 > 4 ? 12 : 0)), 'square', .032, .003, .2); if (j % 4 === 0) this.boom(t + .1 + j * .15, .5, 130); if (j % 4 === 2) this.noise(t + .1 + j * .15, .05, .001, .05, 8000, 'highpass'); }
      if (k === 3) for (let j = 0; j < 5; j++) { const x = this.osc(t + .3 + j * .55, this.hz(p(j) + 12), 'triangle', .15, .08, j === 4 ? 1.8 : .75); const l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = 5.2; g.gain.value = 5; l.connect(g).connect(x.frequency); l.start(t + .3 + j * .55); l.stop(t + 3.2 + j * .55); this.boom(t + .3 + j * .55, .4, 150); this.boom(t + .575 + j * .55, .22, 210); }
      if (k === 4) { for (let j = 0; j < 5; j++) this.bell(t + .2 + j * .42, p(j) + 12, .2); for (let j = 0; j < 24; j++) { this.noise(t + .1 + j * .14, j % 4 === 0 ? .07 : .035, .001, .05, 7000, 'highpass'); if ([0, 3, 6, 10, 12].includes(j % 16)) this.boom(t + .1 + j * .14, .42, 170); } } }
    else if (c.op === 'hush') { this.pad([50, 57], .03, 2.4, 500); [81, 78, 74, 70, 68].forEach((n, j) => this.sour(t + 1.4 + j * .62, n, .15, 1.1)); this.noise(t + 2.5, .16, 3, .3, 500); }
    else if (c.op === 'demon') { this.pad([26, 38, 39, 45], .085, .5, 420); this.boom(t, 1, 80); this.noise(t, .3, .01, 2.6, 900); [[1.6, 50], [2.9, 51], [4.2, 48], [5.5, 44]].forEach(([d, n]) => { this.brass(t + d, n, 1.3, .085); this.brass(t + d, n - 12, 1.3, .07); }); for (let j = 0; j < 16; j++) this.boom(t + 1.6 + j * .325, j % 4 ? .32 : .8, 90); this.noise(t + 5.8, .2, 2.4, .4, 1600); }
    else if (c.op === 'fall') { this.pad([38, 39, 45, 51], .045, .8, 520); this.bad(0); }
    else if (c.op === 'chaos') { this.pad([33, 39, 45], .06, .8, 700); [69, 71, 66, 69, 62].forEach((n, j) => { const d = t + .85 + j * .75; this.sour(d, n + (j % 2 ? 1 : 0), .13, 2.2); this.boom(d, .85, 85); this.brass(d, n - 24, .6, .07); }); for (let j = 0; j < 22; j++) this.boom(t + .85 + j * .25 + (j % 3 ? .06 : 0), .28, 120 + j % 4 * 25); }
    else if (c.op === 'hero') { this.pad(null, 0, .3); for (let j = 0; j < 9; j++) { this.boom(t + j / 1.2, .75, 70); this.boom(t + j / 1.2 + .2, .5, 62); } [62, 69, 66, 71, 69].forEach((n, j) => this.bell(t + 2.5 + j * .8333, n + 12, .13)); }
    else if (c.q === 'f') { this.pad([43, 50, 55, 59], .045, 1, 1300); this.boom(t, .5); [67, 71, 74, 79, 83, 86, 83, 79].forEach((n, j) => this.bell(t + .3 + j * .2, n, .11)); [62, 69, 66, 71, 69].forEach((n, j) => this.bell(t + 2.4 + j * .42, n + 12, .12)); }
    else if (c.q === 'm') { this.pad([45, 52, 57, 61], .045, 1, 1300); this.noise(t + 1.1, .22, .01, 1.8, 700); [57, 64, 61, 66, 64].forEach((n, j) => { this.gtr(t + .3 + j * .4, n - 12, j === 4 ? 2 : .4, .06); this.boom(t + .3 + j * .4, .5, 115); }); [62, 69, 66, 71, 69].forEach((n, j) => this.osc(t + 2.8 + j * .4, this.hz(n + 12), 'triangle', .12, .02, .9)); }
    else if (c.q === 'mt') { this.pad([38, 50, 57, 62, 66], .04, 1.2, 1000); [74, 78, 81].forEach((n, j) => this.bell(t + .4 + j * .3, n, .1)); }
    else if (c.q === 'go') { this.pad([38, 45, 50, 57, 62, 66], .06, 1, 2000); for (let j = 0; j < 8; j++) this.boom(t + j * .4166, j % 2 ? .4 : .75, 90); [62, 69, 66, 71, 69].forEach((n, j) => { this.brass(t + .2 + j * .55, n, .8, .07); this.brass(t + .2 + j * .55, n - 12, .8, .05); this.bell(t + .2 + j * .55, n + 12, .12); }); [62, 66, 69, 74].forEach(n => this.brass(t + 3.4, n, 4.6, .055)); this.boom(t + 3.4, .95); this.noise(t + 2, .16, 1.4, 2.8, 5000, 'highpass'); this.bell(t + 3.4, 86, .14); }
    else if (c.op === 'art') { const n = { 1: [71, 74], 2: [66, 69], 3: [73, 76], 4: [69, 74] }[c.q]; n?.forEach((x, j) => this.bell(t + .1 + j * .28, x, .08)); }
  },
  // 走調的音：一邊響、一邊往下滑
  sour(t, n, pk = .12, d = 1.4) { for (const [ty, m, k] of [['triangle', 0, 1], ['sawtooth', 14, .28]]) { const x = this.osc(t, this.hz(n), ty, pk * k, .01, d, this.o, m); x.frequency.setValueAtTime(this.hz(n), t + .08); x.frequency.exponentialRampToValueAtTime(this.hz(n - 1.7), t + d); } },
  // 五個王國各自走調
  bad(k) {
    if (!this.o) return; const t = ac.currentTime + .5; this.boom(t, .85, 85);
    if (k === 0) [57, 58, 63, 64].forEach((n, j) => { this.organ(t + j * .07, n, 1.7, .05); this.sour(t + j * .07, n + 12, .06, 1.7); });
    if (k === 1) { this.noise(t, .3, .3, 1.7, 260); [40, 41, 46].forEach((n, j) => this.gtr(t + j * .42, n, j === 2 ? 1.1 : .4, .1)); for (let j = 0; j < 9; j++) this.boom(t + .2 + j * .2, .35 + j * .05, 70); }
    if (k === 2) for (let j = 0; j < 16; j++) { this.osc(t + j * .13, this.hz([69, 75, 68, 74, 81][j % 5]), 'square', .035, .002, .11); if (j % 3 === 0) this.boom(t + j * .13, .4, 140); if (j % 5 === 3) this.noise(t + j * .13, .09, .001, .07, 6000, 'highpass'); }
    if (k === 3) [72, 71, 66, 65].forEach((n, j) => this.sour(t + j * .45, n, .14, .9));
    if (k === 4) { this.noise(t, .28, .9, 1.3, 900); this.noise(t + 1.1, .2, .5, .8, 1400); [0, .19, .3, .62, .7, 1, 1.12, 1.45].forEach((d, j) => this.boom(t + d, .5, 150 - j * 7)); [74, 73, 68].forEach((n, j) => this.sour(t + .2 + j * .5, n, .1, .8)); }

  }
};
const GO_IN = [{ k: 'p2', pan: 1, p: [0, .8], fx: 'light', s: '「{玩家暱稱}，我記住這個名字了。把手伸出來，感覺得到嗎？這就是你的節奏。」' }, { k: 'op_dark', p: [.5, .35], fx: 'storm', s: '「扭曲旋律的黑影，名叫穆西法。他奪走水晶的力量，五件聖物陷入沉睡，五位守護者也被雜音迷了心。」' }, { k: 'cg1', p: [.2, .7], fx: 'light', s: '「去樂典聖殿吧，{玩家暱稱}。那裡將是你第一場真正的試煉。」' }];
const BOSS_PIC = [{ k: 'p4', p: [.52, .64], fx: 'storm', s: '賽勒斯汀，樂典聖殿最偉大的指揮家。黑暗纏上了他的指揮棒，把他變成墮落樂聖。' }, { k: 'cg4', p: [.2, .7], fx: 'light', s: '他奪走音樂之心，在聖殿最深處的金色音樂廳，等著你上台。' }];
const ROCK_IN = [{ k: 'rs3', p: [.1, .8], fx: 'fire', s: '烈焰搖滾國。這裡的火山，曾經隨著吉他聲一起怒吼。' }, { k: 'rs4', p: [.95, .4], fx: 'fire', s: '但黑焰纏上了王國的守護神獸，把牠變成黑焰搖滾巨獸。吉他、大鼓、鍵盤和音箱，也跟著變成了怪獸。' }, { k: 'rs1', p: [.15, .75], fx: 'fire', s: '「{玩家暱稱}，站上舞台吧。用你的節奏，重新點燃搖滾之火！」' }];
// 旁白畫面和對話交錯的長段落。每一段：m 旁白畫面、t 對話（bg 對話背景）
let sq = null, talkBg = null;
function seq(list, cb) { sq = { i: -1 }; const go = () => { const x = list[++sq.i]; talkBg = x?.bg || null; if (!x) { sq = null; return cb(); } x.t ? talk(x.t, go) : movie(x.m, go); }; go(); }
let cineY = 0; // 字幕第一行的上緣
/* 開場影片：串流播放；播不動就整支下載再播，再不行就改播程式動畫 */
let vid = null; const VSRC = 'video/opening.mp4?v=2', vEl = $('cineV');
function vidWarm() { if (!vEl.getAttribute('src')) { vEl.preload = 'auto'; vEl.src = VSRC; } }
function vidOpen(cb) {
  const v = vid = { cb, on: false, blob: false, t0: performance.now(), last: 0 }; cine = null; coreOn = false; show('cine'); $('cine').classList.remove('op'); $('cine').classList.add('vd'); $('cineT').textContent = '開場影片載入中…';
  vEl.volume = Math.min(1, S.musicVolume / .8); vEl.muted = S.muted; vidWarm(); try { vEl.currentTime = 0; } catch {} if (vEl.error) { vidBlob(v); } else vidPlay(v);
  v.iv = setInterval(() => { if (vid !== v) return clearInterval(v.iv); if (!v.on && !v.ask && !document.hidden && performance.now() - v.t0 > (v.blob ? 45000 : 14000)) v.blob ? vidFail(v) : vidBlob(v); }, 500);
}
const vidPlay = v => { const p = vEl.play(); p?.catch(e => { if (vid !== v || e.name !== 'NotAllowedError') return; v.ask = true; $('cineT').textContent = '點一下畫面，播放開場影片'; }); };
async function vidBlob(v) { if (v.blob) return vidFail(v); v.blob = true; v.t0 = performance.now(); try { const r = await fetch(VSRC); if (!r.ok) throw 0; const b = await r.blob(); if (vid !== v) return; v.url = URL.createObjectURL(b.type.startsWith('video') ? b : new Blob([b], { type: 'video/mp4' })); vEl.src = v.url; vidPlay(v); } catch { if (vid === v) vidFail(v); } }
function vidOff(v) { clearInterval(v.iv); vid = null; vEl.pause(); vEl.removeAttribute('src'); vEl.load(); if (v.url) URL.revokeObjectURL(v.url); $('cine').classList.remove('vd', 'run'); $('cineT').textContent = ''; }
const vidFail = v => { const { cb } = v; vidOff(v); movie(OPEN, cb, true); }, vidEnd = () => { const v = vid; if (v) { vidOff(v); v.cb(); } };
vEl.onplaying = () => { if (!vid) return; vid.on = true; vid.ask = false; $('cine').classList.add('run'); $('cineT').textContent = ''; }; vEl.onwaiting = () => { if (vid?.on) $('cineT').textContent = '載入中…'; }; vEl.onended = vidEnd; vEl.onerror = () => { if (vid && vEl.getAttribute('src')) vid.on ? vidEnd() : vidBlob(vid); };
document.addEventListener('visibilitychange', () => { if (!vid?.on) return; if (document.hidden) vEl.pause(); else vidPlay(vid); });
function movie(list, cb, old) {
  if (list === OPEN && !old) return vidOpen(cb);
  if (list === OPEN) loadSet('open'); loadList(list.map(c => c.k && stK(c.k)).filter(k => KNOWN.has(k))); if (list === OPEN) Score.start(); cine = { list, i: -1, at: 0, cb: list === OPEN ? () => { Score.stop(); cb(); } : cb }; show('cine'); $('cine').classList.toggle('op', list === OPEN); cineNext(); }
const stK = k => k && k.endsWith('_') ? k + (P.outfit === 'classical' ? 'g' : 'b') : k; // 結尾是底線的圖有兩套服裝
function cineCap(x, who = '') { const e = $('cineT'); e.dataset.who = who; e.textContent = say(x); e.style.animation = 'none'; const rg = document.createRange(); rg.selectNodeContents(e); cineY = rg.getBoundingClientRect().top - $('app').getBoundingClientRect().top; e.style.animation = ''; }
function cineNext() { const c = cine; if (!c) return; if (++c.i >= c.list.length) { cine = null; return c.cb(); } c.len = nowS() - c.at; c.at = nowS(); if (c.list[c.i].op) Score.cue(c.list[c.i], c.i); c.sb = 0; cineCap(c.list[c.i].s, c.list[c.i].w); }
$('cine').onclick = e => { if (vid) { if (e.target.id === 'cineS') vidEnd(); else if (vEl.paused) vidPlay(vid); return; } if (e.target.id === 'cineS' && cine) { cine.i = cine.list.length; if (sq) sq.i = 999; } else if (cine?.list[cine.i]?.sub?.[cine.sb]) { cine.at = nowS() - (cine.sb + 1) * SUBT; return; } cineNext(); };

/* ---------- 對話 ---------- */
let lines = [], after = null, auto = 0, coreOn = false; const WHO = { musk: ['', '穆西法'], ant: ['uz1', '安東尼奧'], ant0: ['uz1d', '安東尼奧'], tor: ['uz2', '托爾瓦'], tor0: ['uz2d', '托爾瓦'], val: ['uz3', '瓦爾基麗'], val0: ['uz3d', '瓦爾基麗'], orp: ['uz4', '奧菲恩'], orp0: ['uz4d', '奧菲恩'], cap: ['uz5', '卡波耶拉'], cap0: ['uz5d', '卡波耶拉'], mus: ['uz6', '穆西法'], mus1: ['uz6b', '穆西法'], mus2: ['uz7', '墮落巨獸'], mus0: ['uz6d', '穆西法'], beast: ['rk_beast', '黑焰搖滾巨獸'], gold: ['rk_gold', '耀焰音律神獸'], dj: ['nd_boss', '電音幻彩領主'], aurora: ['nd_gold', '極光電音守護神'], shade: ['wd_boss', '遠古混沌巨靈'], king: ['ld_boss', '暗黑黃金戰王'], sun: ['ld_gold', '太陽黃金戰王'], voice: ['wd_joy', '萬聲和諧巨靈'], voice0: ['wd_gold', '萬聲和諧巨靈'], mentor: ['m_t', '音樂導師'], boss: ['s_b', '賽勒斯汀'], maestro: ['s_b', '賽勒斯汀'], hero: ['s_', ''], core: [null, '音樂核心'] };
function talk(ls, cb) { lines = ls.slice(); after = cb; show('talk'); nextLine(); }
function nextLine() { clearTimeout(auto); if (!lines.length) { const f = after; after = null; coreOn = false; f?.(); return; } let x = lines.shift(); if (typeof x === 'string') x = ['mentor', x]; let [im, nm] = WHO[x[0]]; coreOn = im === null; $('talk').classList.toggle('av', x[0] === 'hero' && !!x[3]); if (x[0] === 'hero') { im = `t_${heroK()}${x[2] || 1}`; nm = P.nickname; if (x[3]) { im = ''; $('talkAv').src = `img/e_${heroK()}${x[2] || 1}.webp`; } } else if (im && im[1] === '_') im += x[2] || 1; $('talk').classList.toggle('solo', !im); $('talk').classList.toggle('me', x[0] === 'hero'); $('talk').classList.toggle('tm', ['mentor', 'boss', 'maestro'].includes(x[0])); $('talkImg').className = im?.startsWith('rk_') || im?.startsWith('nd_') || im?.startsWith('wd_') || im?.startsWith('ld_') || im?.startsWith('uz') ? 'full' : ''; $('talkImg').style.display = im ? '' : 'none'; if (im) { $('talkImg').src = 'img/' + im + '.webp'; $('talkImg').alt = nm; } $('talk').classList.toggle('mad', x[0] === 'mus1' && won); $('talkWho').textContent = nm; $('talkTx').textContent = say(x[1]); $('talkMore').textContent = S.familyMode ? '會自動播放，也可以點一下' : '點一下繼續'; if (S.familyMode) auto = setTimeout(nextLine, 5200); }
$('talk').onclick = e => { if (e.target.id === 'bSkip') { lines = []; if (sq) sq.i = 999; } nextLine(); };
// [說話的人, 台詞, 第幾幀]：1 說話、2 手勢、3 施法／受傷、4 勝利／恢復
const STAGE_IN = {
  classical_plaza: [['mentor', '這裡是樂典聖殿的大門。黑暗籠罩之後，連瀑布的水聲都走了調。', 1], ['hero', '那我就用節奏，把它們一個一個叫醒！', 5], ['mentor', '說得好！怪獸會一波接一波衝上來。每打倒一種，聖殿就會亮起一分。', 8]],
  rock_ember: [['mentor', '前面是熔岩峽谷，兩座大音箱中間，狂鼓魔偶正在亂敲一通。', 6], ['hero', '聽見了。心跳都跟著快起來了！', 5], ['mentor', '{玩家暱稱}，搖滾的祕訣是踩準每一個重拍。副歌一來，就讓整座舞台噴出火焰！', 5]],
  rock_silver: [['mentor', '這裡是雷霆吉他塔。裂弦吉他妖和音鍵暴君搶走了金色的旋律，只會彈出刺耳的噪音。', 7], ['hero', '真正的黃金，是大家一起唱歌的時候！', 5], ['mentor', '說得好。中段會安靜下來，別急，等鼓聲回來再一口氣衝。', 5]],
  rock_giants: [['mentor', '這是搖滾國最大的巨人舞台。四隻樂器怪獸組成了樂團，等著把你轟下台！', 4], ['hero', '那就來比一場，看誰的音樂更響！', 1], ['mentor', '說得好，{玩家暱稱}。連擊越長，分數倍率越高。集滿 FEVER，就讓全場沸騰！', 8]],
  classical_siege: [['mentor', '怪獸把這座大教堂團團圍住了！這裡的管風琴記得世界上每一首歌，絕不能讓牠們搶走。', 1], ['mentor', '{玩家暱稱}，這首曲子就像一場守城戰。中間會忽然安靜下來，別鬆懈，鼓聲一回來就全力反擊！', 5], ['hero', '守住聖殿，就靠我的節奏了！', 5]],
  classical_gale: [['mentor', '穆西法的寒風灌進了管風琴圓廳，連噴泉都快要結冰了。', 7], ['mentor', '風會越吹越強，{玩家暱稱}！站穩腳步，跟緊節奏，再大的風也吹不倒你。', 4], ['hero', '過了這一關，就是墮落樂聖了吧。我準備好了！', 1]]
};
const BOSS_IN = [['mentor', '{玩家暱稱}，聽，整座音樂廳都在詠唱〈末日聖歌〉。歌聲會從低語變成怒吼，越到後面越洪亮，跟緊每一拍！', 5], ['boss', '從今天起，這座聖殿的節拍，只聽我的指揮棒！'], ['hero', '音樂不是用來命令別人的！'], ['boss', '讓我看看，你能撐過幾個小節！', 2]];
const BOSS_OUT = [['boss', '不可能……這道旋律……竟然比黑暗更響亮……', 3], ['maestro', '我想起來了。我是賽勒斯汀，這座聖殿的指揮家。是你的節奏喚醒了我。謝謝你，{玩家暱稱}。', 4], ['core', '{玩家暱稱}，你成功喚醒了音樂之心！'], ['mentor', '做得好，{玩家暱稱}。世界的旋律再次流動。但遠方的冥界城堡，仍然籠罩在黑暗之中。', 2]];

const ROCK_PIC = [{ k: 'rs4', p: [.2, .7], fx: 'fire', s: '火山要塞被黑焰吞沒。搖滾王國的守護獸，如今成了穆西法的爪牙。' }];
const ROCK_BOSS_IN = [['beast', '吼——！這座舞台上，只准有我的聲音！'], ['mentor', '牠原本是搖滾王國的守護神獸。黑焰鎖住了牠的吉他，也奪走了牠的歌。', 1], ['hero', '那我就用節奏，把牠的金色火焰找回來！'], ['mentor', '去吧，{玩家暱稱}！這首歌跑得很快，眼睛看遠一點。一定要打到最後一個音，黑焰才會真正散去！', 5]];
const ROCK_BOSS_OUT = [['gold', '吼……這個聲音……我想起來了。我是耀焰音律神獸，搖滾之火的守護者。'], ['gold', '{玩家暱稱}，是你的節奏讓我重新燃燒。這座舞台，永遠為你留著！'], ['core', '{玩家暱稱}，你成功喚醒了熾炎音律核心！'], ['mentor', '熾炎音律核心也亮了。聽，遠方還有王國，正在等我們。', 5]];
Object.assign(BOSSES.classical_fate, { pic: BOSS_PIC, in: BOSS_IN, out: BOSS_OUT });
 Object.assign(BOSSES.rock_magma, { pic: ROCK_PIC, in: ROCK_BOSS_IN, out: ROCK_BOSS_OUT });

// 第三王國：霓虹幻舞城
const NEON_IN = [{ k: 'ns1', p: [.1, .8], fx: 'neon', s: '霓虹幻舞城。這裡的夜晚，曾經有唱不完的歌、跳不完的舞。' }, { k: 'ns4', p: [.9, .4], fx: 'neon', s: '但一道黑暗電流灌進核心塔，守護神變成了電音幻彩領主。整座城市只剩同一段雜訊，再也等不到天亮。' }, { k: 'ns3', p: [.2, .7], fx: 'neon', s: '「{玩家暱稱}，跟上電子節拍，把這座城市的白天找回來！」' }];
Object.assign(STAGE_IN, {
  neon_1: [['mentor', '這裡是地下音浪街區。DJ 蝠和跳跳兔搶走了黑膠唱片，整條街只剩下雜訊。', 7], ['hero', '那就把節奏搶回來！'], ['mentor', '電子節拍又準又穩，{玩家暱稱}，跟著大鼓走就對了。', 5]],
  neon_2: [['mentor', '小心腳下，我們正站在高空音律雲軌上。雷射精靈會從遠處射出光束。', 6], ['hero', '好高！不過跟著拍子，就不會怕。', 2], ['mentor', '看清楚光束的節奏，再一箭射穿它。', 5]],
  neon_3: [['mentor', '電音嘉年華的燈全被怪獸佔走了，四隻電子怪獸都在這裡！', 7], ['hero', '這座樂園，應該是大家一起玩的地方！', 1], ['mentor', '說得好！集滿 FEVER，把燈一盞一盞點亮。', 8]]
});
const NEON_PIC = [{ k: 'ns4', p: [.2, .7], fx: 'neon', s: '幻舞全息核心塔的頂端，電音幻彩領主正用四隻手，控制著整座城市的聲音。' }];
const NEON_BOSS_IN = [['dj', '嗶——歡迎來到我的舞台。從現在起，全城只播放我的頻率。'], ['mentor', '它原本是守護這座城市的電音之神，是黑暗電流改寫了它的程式。', 1], ['hero', '那我就用節奏，幫你重新開機！', 5], ['mentor', '去吧，{玩家暱稱}！一定要打到最後一個音，黑暗電流才會完全消失！', 4]];
const NEON_BOSS_OUT = [['aurora', '系統……重新啟動。我聽見了，是真正的音樂。'], ['aurora', '謝謝你，{玩家暱稱}。看，天亮了。我是極光電音守護神，這座城市永遠歡迎你。'], ['core', '{玩家暱稱}，你成功喚醒了霓虹音律核心！'], ['mentor', '霓虹音律核心也亮了。你看，全城的人都出來慶祝了！', 8]];
Object.assign(BOSSES.neon_boss, { pic: NEON_PIC, in: NEON_BOSS_IN, out: NEON_BOSS_OUT, end: [{ k: 'nd_pic', p: [.15, .8], fx: 'light', s: '太陽升起，霓虹幻舞城第一次迎來白天的慶典。人們走上街頭，和你一起唱歌。' }] });

// 第四王國：萬聲原野
const LATIN_IN = [{ k: 'ld_light', p: [.2, .7], fx: 'light', s: '森巴狂歡島。海風帶著鼓聲，每一天都是節慶，黃金戰王和動物們一起守護大家。' }, { k: 'ls4', p: [.8, .3], fx: 'neon', s: '穆西法偷走了島上的太陽節奏。黃金戰王戴上了暗黑面具，再也認不出自己的朋友。' }, { k: 'ls1', p: [.15, .75], fx: 'light', s: '「{玩家暱稱}，順著海浪的節奏出發，把狂歡節找回來！」' }];
const FOLK_IN = [{ k: 'op_4', p: [.3, .65], fx: 'light', s: '萬聲原野。古樹的根，連著世界上每一片土地，把各地的歌謠都傳到這裡。' }, { k: 'ws4', p: [.85, .3], fx: 'neon', s: '但穆西法的雜音鑽進樹心，古樹變成詛咒神木，樹下沉睡的遠古巨靈，也跟著發了狂。' }, { k: 'ws1', p: [.15, .75], fx: 'neon', s: '「{玩家暱稱}，跟著音樂走遍世界，把每一種聲音都找回來！」' }];
Object.assign(STAGE_IN, {
  folk_1: [['mentor', '這裡是迷霧竹骨森林。和風竹音妖拿走了竹笛，吹出來的全是詛咒。', 1], ['hero', '那我就用太鼓的節奏，把霧氣打散！', 1], ['mentor', '每一下都要乾淨俐落，{玩家暱稱}。', 5]],
  folk_2: [['mentor', '這座部落的鼓，本來會互相對話，一個問，一個答。現在只剩咒鼓薩瓦納獸在亂敲。', 1], ['hero', '我來回答它！用我的節奏。'], ['mentor', '放鬆身體，讓鼓聲帶著你走。', 2]],
  folk_3: [['mentor', '流沙祭壇裂開了，大地的脈動越來越弱。小心流沙弦音石像，它的琴聲像箭一樣利。', 6], ['hero', '我聽見了，像是大地的心跳聲。', 4], ['mentor', '說得好，{玩家暱稱}。跟著那個心跳，就能讓祭壇醒過來。', 2]]
});
Object.assign(STAGE_IN, {
  latin_1: [['mentor', '好漂亮的海灘！可是你看，骨牙圖騰和荊棘長出來了，這是詛咒的記號。', 6], ['hero', '海浪有自己的節奏。一波、兩波……我抓到了！', 5], ['mentor', '跟著浪頭走，{玩家暱稱}，把海洋的歌找回來！', 8]],
  latin_2: [['mentor', '森巴遊行開始了！不過花車上的面具，怎麼都變得兇巴巴的？', 1], ['hero', '那我就用最熱情的鼓點，讓大家重新笑起來！', 5], ['mentor', '一路跳到最後，{玩家暱稱}！', 8]],
  latin_3: [['mentor', '天黑了，夜總會的舞池亮了起來。探戈有時候很輕，有時候突然很重。', 5], ['hero', '安靜的時候，也是音樂的一部分。', 4], ['mentor', '說得好，{玩家暱稱}。前面就是海上的音樂祭舞台了。', 3]]
});
Object.assign(BOSSES.latin_boss, {
  pic: [{ k: 'ls4', p: [.3, .6], fx: 'neon', s: '夜晚的海洋音樂祭。煙火和水舞照亮了海面，暗黑黃金戰王拿著長矛，站上了舞台。' }],
  in: [['king', '吼！這座島上，只剩下我的戰鼓！沒有人可以唱歌！'], ['mentor', '他本來是最愛笑的守護者。是那張暗黑面具，把他的笑容藏起來了。', 1], ['hero', '那就用大家的歌聲，把面具震下來！', 1], ['mentor', '去吧，{玩家暱稱}。一直跳到最後一個音！', 4]],
  out: [['sun', '面具……掉下來了。我聽見海浪、鼓聲，還有朋友們的笑聲。'], ['sun', '哈哈哈！謝謝你，{玩家暱稱}！你看，鸚鵡、猴子和美洲豹都回到我身邊了。'], ['core', '{玩家暱稱}，你成功喚醒了太陽狂歡金輪！'], ['mentor', '森巴狂歡島也醒過來了。整座島都在跳舞！', 8]],
  end: [{ k: 'ld_pic', p: [.1, .85], fx: 'light', s: '彩虹跨過海灣，煙火升上天空。戰王和孩子們坐在美洲豹旁邊，看著整座島一起唱歌跳舞。' }]
});
Object.assign(BOSSES.folk_boss, {
  pic: [{ k: 'ws4', p: [.2, .7], fx: 'neon', s: '詛咒神木。編鐘和大鼓被鎖鏈吊在枝頭，樹心不停傳出走調的迴響。遠古混沌巨靈，就守在樹下。' }],
  in: [['shade', '吼——！所有的聲音……都要歸於混沌！'], ['mentor', '它原本是古樹的守護巨靈。樹心走了調，它也跟著發了狂。', 7], ['hero', '我會把你的歌找回來！', 3], ['mentor', '去吧，{玩家暱稱}。戰鼓會停下來兩次，別被騙了，每次停完，巨靈都會更兇猛。一直打到最後一個音！', 6]],
  out: [['voice0', '詛咒……解開了。我又聽見樹葉的聲音、鼓聲，還有大家的歌聲。'], ['voice', '謝謝你，{玩家暱稱}！不一樣的聲音，也能一起唱成一首歌。我是萬聲和諧巨靈，會永遠守護這片原野。'], ['core', '{玩家暱稱}，你成功喚醒了萬聲和諧圖騰神琴！'], ['mentor', '你看，古樹又發光了！聽，全世界的歌都回來了！', 3]],
  end: [{ k: 'wd_pic', p: [.1, .85], fx: 'light', s: '花開了，水流動了。竹林、草原、沙漠和古樹下的人們聚在一起，和你一起唱歌跳舞。' }]
});

/* ---------- 最終章：浮空冥界城堡 ---------- */
const UW_IN = [{ k: 'st_rise_', p: [.62, .55], fx: 'storm', s: '五枚音樂核心重新甦醒，沉睡在深淵裡的冥界城堡也跟著升起。五座浮台環繞城堡，用光束緊緊守住王座。' }, { k: 'st_rise_', p: [.1, .85], fx: 'neon', s: '「{玩家暱稱}，守在浮台上的五位使徒，是穆西法用搶來的音樂元素變成的。打敗他們，才能解開封印。」' }, { k: 'st_rise_', p: [.35, .5], fx: 'light', s: '「先挑戰哪一座都可以。五道封印全部解開，才能登上永夜共鳴王座。」' }];
Object.assign(BOSSES.uw_1, {
  pic: [{ k: 'ub1', p: [.1, .8], fx: 'light', s: '聖殿回聲浮台。破碎的大教堂浮在雲海上，安魂曲的回聲一遍又一遍響起。' }],
  in: [['ant', '所有旋律，終將歸於寂靜。就讓我用最後的安魂曲，替這世界送行。'], ['hero', '只要還有人願意聽，旋律就會再活過來！', 4], ['mentor', '聽，管風琴和合唱在大教堂裡一起迴響。別被這股氣勢嚇到，{玩家暱稱}，抓住重拍！', 5]],
  out: [['ant0', '原來……安息不是終結。謝謝你，讓我再次聽見真正的樂聲。']]
});
Object.assign(BOSSES.uw_2, {
  pic: [{ k: 'ub2', p: [.15, .85], fx: 'fire', s: '餘燼岩鑄浮台。熔岩流過黑鐵打造的鍛造場，巨大的金屬鐘被火光照得通紅。' }],
  in: [['tor', '只有最猛烈的聲音，才能證明力量！弱小的旋律，就讓熔岩吞噬吧！'], ['hero', '搖滾給我的是勇氣和自由。我不會向黑暗低頭！'], ['mentor', '他每一斧都砍在重拍上。{玩家暱稱}，用你的節奏擋回去！', 7]],
  out: [['tor0', '這場戰歌……終於讓我想起來，力量也可以用來守護。']]
});
Object.assign(BOSSES.uw_3, {
  pic: [{ k: 'ub3', p: [.1, .9], fx: 'neon', s: '霓虹矩陣浮台。夜空中的電子舞台亮著刺眼的光束，節拍快得像要失控。' }],
  in: [['val', '節拍由我控制，世界也該由我控制！誰都別想改寫我的音樂！'], ['hero', '每個人都有自己的節奏，沒有人可以替大家決定！'], ['mentor', '小心她的音波火箭，{玩家暱稱}。看清楚節拍再出手！', 6]],
  out: [['val0', '呼……過載了。也許自由的節拍，真的不該只由一個人決定。']]
});
Object.assign(BOSSES.uw_4, {
  pic: [{ k: 'ub4', p: [.5, .5], fx: 'neon', s: '萬聲靈音浮台。曾經會唱歌的大樹枯萎了，古老的符文石還在輕輕發光。' }],
  in: [['orp', '葉子會落下，歌也會被忘記。既然留不住，不如讓萬物一起枯萎吧。'], ['hero', '就算歌唱完了，它還會留在我們心裡。我記得每一首！', 4], ['mentor', '聽，樹根底下還有一點點歌聲。{玩家暱稱}，把它喚醒！', 2]],
  out: [['orp0', '枯枝……發芽了。原來結束之後，也能長出新的歌。']]
});
Object.assign(BOSSES.uw_5, {
  pic: [{ k: 'ub5', p: [.1, .85], fx: 'light', s: '狂歡海潮浮台。瀑布從島邊落下，火把和彩旗圍著一座空蕩蕩的舞台。' }],
  in: [['cap', '祭典屬於強者！用你的節奏，臣服於我的戰舞吧！'], ['hero', '祭典是大家一起笑、一起跳舞的日子。我們一起跳！', 5], ['mentor', '他的步伐又低又快，{玩家暱稱}，跟著鼓聲走就不會亂。', 5]],
  out: [['cap0', '我……終於想起來了。祭典是大家一起跳舞，不是誰贏過誰。']]
});
Object.assign(BOSSES.uw_boss, {
  pic: [{ k: 'st_meet_', p: [.12, .88], fx: 'storm', s: '五道封印鎖鏈一條接一條斷開。通往永夜共鳴王座的階梯，終於出現在眼前。' }, { k: 'st_meet_', p: [.5, .5], fx: 'storm', s: '日蝕之下，穆西法張開漆黑的羽翼，一步一步走下階梯。' }],
  in: [['mus', '你竟然讓五道封印全部崩解……但你真的明白音樂嗎？它帶來希望，也帶來混亂和背叛。'], ['mus', '只要所有聲音都歸於我，世界就不會再受傷。'], ['hero', '那樣就沒有人能選擇自己的歌了。真正的共鳴，是不同的聲音願意聽彼此說話！'], ['mus1', '那就讓你的旋律，在我的墮落交響中徹底消失！']],
  out: [['mus1', '不可能……不可能！我的指揮，怎麼會被你打亂！'], ['mus1', '我絕不承認！既然這個身體不夠，就讓整座管風琴，成為我的身體！']],
  end: [{ k: 'st_turn', p: [.5, .5], fx: 'storm', s: '王座劇烈震動。穆西法的外衣和面具化成碎片，巨大的骨翼在日蝕下張開。' }]
});
Object.assign(BOSSES.uw_boss2, {
  pic: [{ k: 'st_beast_', p: [.5, .5], fx: 'storm', s: '穆西法失去了人形，變成有著骨角和骨翼的管風琴巨獸。胸口的音樂核心像熔岩一樣燃燒。' }],
  in: [['mus2', '吼——！聽吧，這就是終焉大交響曲！'], ['hero', '好、好大……！', 2], ['hero', '這次不是我一個人。五個王國的朋友，都把聲音借給我了！', 1], ['mentor', '{玩家暱稱}，這是最後一首歌。一直打到最後一個音，讓他聽見大家的共鳴！', 4]],
  fin: [
    { m: [{ k: 'st_yield', p: [.5, .5], fx: 'light', s: '最後一個音落下，巨獸的身軀化為碎片。王座前，只剩下一個疲倦的人。' }] },
    { bg: 'st_yield', t: [['musk', '我輸了……輸給你身後那麼多的聲音。'], ['musk', '很久以前，我也只是想讓別人聽見我的歌。後來我太害怕被忘記，就把所有的音樂都搶了過來。'], ['hero', '音樂不用搶，一起唱就好了。', 4, 1], ['musk', '一起唱……原來，我第一次愛上音樂的時候，也是這種心情。'], ['musk', '去吧。把音樂，還給大家。']] },
    { m: [{ k: 'st_gold', p: [.5, .56], fx: 'gold', s: '穆西法安心地閉上眼睛。他的身影化成點點金光，隨著風慢慢飄散。' }, { k: 'ub6', p: [.5, .5], fx: 'apos', s: '魔法解開了。五位使徒，原來都是穆西法用音樂元素變成的。' }, { k: 'ub6', p: [.5, .5], fx: 'morph', keep: 1, s: '溫暖的光包圍了他們。使徒們的身體，慢慢化成五顆不同顏色的光球。' }, { k: 'st_break', p: [.25, .75], fx: 'crash', s: '光球衝上天空。失去力量的冥界城堡，也在光芒中慢慢瓦解。' }, { k: 'st_land', p: [.1, .6], fx: 'light', s: '五顆光球劃過天空，落進五個王國。{玩家暱稱}也被溫柔的光包圍，輕輕回到了地面。' }, { k: 'st_land', p: [.9, .4], fx: 'light', s: '花開了，燈亮了，歌聲響起來了。大地重新充滿生機，每個角落都在歡呼。' }] },
    { bg: 'cg1', t: [['mentor', '聽見了嗎？整片大陸都在唱歌。{玩家暱稱}，從今天起，你就是真正的 SONGKEEPER。', 3], ['hero', '這首歌，是我們大家一起唱的！', 6]] },
    { m: [{ k: 'cg1', p: [.4, .6], fx: 'light', s: '只要還有人願意唱、有人願意聽，音樂就永遠不會消失。' }, { k: 'bg_title', p: [.9, .5], fx: 'end', s: '謝謝你，{玩家暱稱}。' }] }
  ]
});

/* ---------- 結算 ---------- */
let goNext = null;
const star = on => `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff3b8"/><stop offset=".55" stop-color="#ffc933"/><stop offset="1" stop-color="#e8902a"/></linearGradient></defs><path d="M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z" fill="${on ? 'url(#sg)' : '#33445f'}" stroke="${on ? '#fff6d0' : '#6d819e'}" stroke-width="4" stroke-linejoin="round"/></svg>`;
function result(ok) {
  const g = G0, tot = g.total, rate = g.base / (tot * 1000), hit = 1 - g.n.MISS / tot, st = !ok ? 0 : g.fam ? (hit >= .75 ? 3 : hit >= .5 ? 2 : 1) : rate >= .9 ? 3 : rate >= .75 ? 2 : 1, rank = rate >= .95 ? 'S' : rate >= .9 ? 'A' : rate >= .75 ? 'B' : 'C';
  g.state = ok ? 'done' : 'fail'; stopAudio(); const store = g.fam ? P.familyScores : P.scores, k = SONG.id + '_' + g.diff, old = store[k];
  if (ok) { store[k] = { score: Math.max(g.score, old?.score || 0), rate: Math.max(rate, old ? old.rate ?? old.score / (g.notes.length * 1000) : 0), stars: Math.max(st, old?.stars || 0), combo: Math.max(g.best, old?.combo || 0) }; P.cleared[SONG.id] = true; P.storyProgress[SONG.kingdom] = Object.keys(P.cleared).filter(k => SONGS[k]?.kingdom === SONG.kingdom).length; save(); }
  $('resSave').textContent = LAB.on || !ok ? '' : saveOK ? '✓ 已自動存檔' : '這台裝置沒辦法存檔，請到「設定 → 存檔與備份」留下備份碼';
  const boss = !!g.boss, alive = boss && g.hp > 0; $('stars').innerHTML = [0, 1, 2].map(i => star(i < st)).join(''); $('stars').setAttribute('aria-label', st + ' 顆星'); $('resE').textContent = ok ? 'STAGE CLEAR' : 'TRY AGAIN'; $('resT').textContent = ok ? (boss ? (isUw() ? S.play === 'free' ? '演奏完成！' : BO().rt || '封印解除！' : `喚醒${BO().gname || BO().name}！`) : '關卡完成') : '差一點點！';
  $('resM').textContent = say(ok ? (g.fam ? '太棒了，{玩家暱稱}！你讓音樂回來了！' : boss ? (isUw() ? S.play === 'free' ? '太棒了，{玩家暱稱}！你的共鳴響徹了整座舞台！' : BO().rm || `${BO().nick}找回了自己的音樂！第 ${UWP.filter(k => P.cleared[k]).length} 道封印鎖鏈斷開了。` : `太棒了！你喚醒了${BO().core}！`) : '太棒了，{玩家暱稱}！你的節奏力量正在增強！') : alive ? `${BO().nick}還剩 ${Math.ceil(g.foes[0].hp / g.foes[0].max * 100)}% 血量。{玩家暱稱}，保持連擊，傷害會更高！` : '別灰心，{玩家暱稱}。聽著節拍，再試一次！');
  if (LAB.on && boss) delete P.seen[BO().seenOut]; goNext = LAB.on ? null : ok ? (boss && BO().reward && !P.rewards?.[BO().reward] ? 'reward' : nextStage()) : null; $('rRe').textContent = goNext === 'reward' ? '領取通關獎勵' : goNext ? '前往下一關' : '再玩一次'; $('rAg').style.display = goNext ? '' : 'none'; const hide = (i, h) => $(i).style.display = h ? 'none' : ''; hide('rank', g.fam || !ok); hide('score', g.fam); hide('cnt', g.fam); hide('resSub', g.fam);
  const loot = ok && LOOT[SONG.id]; hide('loot', !loot); if (loot) { $('loot').firstElementChild.src = `img/${loot[0]}.webp`; $('loot').lastElementChild.innerHTML = '<small>獲得寶物</small>' + loot[1]; } $('rank').textContent = rank; $('score').textContent = g.score.toLocaleString(); $('cnt').innerHTML = Object.entries(g.n).map(([a, b]) => `<div><b>${b}</b>${a}</div>`).join('');
  const m = g.errs.length ? Math.round(g.errs.reduce((a, b) => a + b, 0) / g.errs.length) : 0; $('resSub').textContent = `最高連擊 ${g.best}${!g.errs.length ? '' : '・平均' + (Math.abs(m) < 8 ? '很準' : (m > 0 ? '偏晚 ' : '偏早 ') + Math.abs(m) + ' 毫秒')}${Math.abs(m) > 40 ? '，建議重新校正延遲' : ''}${ok && old && g.score > old.score ? '・新紀錄！' : ''}`;
  Stage.reset(); const fin = () => { won = false; resAt = nowS(); show('res'); }; if (ok && SONG.id === 'uw_boss' && S.play === 'story' && !LAB.on) { P.seen[BO().seenOut] = true; save(); won = true; return talk(BO().out, () => movie(BO().end, () => { won = false; setSong('uw_boss2'); S.song = SONG.id; P.seen[BO().seenIn] = true; save(); theme(); prepare(false, () => movie(BO().pic, () => talk(BO().in, play))); })); } if (ok && boss && !P.seen[BO().seenOut]) { P.seen[BO().seenOut] = true; save(); won = true; BO().fin ? seq(BO().fin, fin) : talk(BO().out, BO().end ? () => movie(BO().end, fin) : fin); } else fin();
}
const finish = () => { const g = G0; if (LAB.on && LAB.loop) return labGo(); if (g.boss && g.fam) g.foes[0].hp = 0; result(!g.boss || !!(g.broken || g.foes[0].hp === 0)); }, fail = () => result(false);

/* ---------- 標題、首次啟動、選角、主選單 ---------- */
const press = (box, v) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v)));
const fresh = () => movie(OPEN, () => { $('nickIn').value = ''; $('nickErr').textContent = ''; show('first'); modeUI(); });
setTimeout(() => { if (!P.nickname && !vid) vidWarm(); }, 2500); // 新玩家：先在首頁緩衝開場影片
function begin() { if (!ready) return; audioOn(); P.nickname ? gate() : fresh(); }
// 首頁之後的選擇頁：繼續冒險、選擇存檔、重看開場、設定
function gate() { if (!P.nickname) { show('title'); return titleUI(); } $('gHi').textContent = `歡迎回來，${P.nickname}`; $('tWho').textContent = P.nickname; $('tAt').textContent = whereOf(P); show('gate'); }
$('title').onclick = begin;
/* ---------- 存檔畫面 ---------- */
const STAGES = Object.entries(KINGS).flatMap(([k, r]) => r.stages.map(([id, n, t], i) => ({ k, id, n, t, i, r: r.name })));
// 下一個要挑戰的關卡：同一個王國的下一關，全部通過就換下一個王國
function nextUp(d) { const c = d.cleared || {}, cur = STAGES.find(x => x.id === d.settings?.song) || STAGES[0]; if (!c[cur.id]) return cur; const at = STAGES.indexOf(cur), same = STAGES.filter(x => x.k === cur.k && !c[x.id]); return same.find(x => STAGES.indexOf(x) > at) || same[0] || STAGES.slice(at).find(x => !c[x.id]) || STAGES.find(x => !c[x.id]) || null; }
const starsOf = d => STAGES.reduce((a, x) => a + Math.max(0, ...['scores', 'familyScores'].flatMap(o => Object.entries(d[o] || {}).filter(([k]) => k.slice(0, k.lastIndexOf('_')) === x.id).map(([, v]) => v.stars || 0))), 0);
const whereOf = d => { const n = nextUp(d); return n ? `${n.r}・${n.n}${n.n === n.t ? '' : ' ' + n.t}` : '全部通關！'; };
function resumeGame() { audioOn(); for (const id in BOSSES) if (BOSSES[id].reward && P.cleared[id] && !P.rewards?.[BOSSES[id].reward]) return world(); const n = nextUp(P); n ? enter(n.k, n.id) : world(); }
function titleUI() { $('pressI').style.display = ready ? '' : 'none'; $('pressL').style.display = ready ? 'none' : ''; titlePos(); }
$('tGo').onclick = () => { audioOn(); P.hero ? resumeGame() : pickHero(world); }; $('tSlots').onclick = () => { audioOn(); slotUI(gate); }; $('gOpen').onclick = () => { audioOn(); movie(OPEN, gate); }; $('gHome').onclick = () => { show('title'); titleUI(); };
let slotBack = null;
const mkEl = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
function slotUI(back) {
  if (back) slotBack = back; const box = $('slotC'); box.textContent = ''; $('slotW').style.display = saveOK ? 'none' : '';
  SLOTS.forEach(i => { const d = i === slot && P.nickname ? P : readSlot(i), c = mkEl('div', 'sl' + (d ? '' : ' no') + (d && i === slot ? ' on' : '')), bt = (t, a, k) => { const b = mkEl('button', k, t); b.dataset.a = a; b.dataset.i = i; return b; };
    if (d) { const im = mkEl('img'); im.src = `img/${d.hero === 'f' ? 'f' : 'm'}_card.webp`; im.alt = ''; const p = mkEl('div', 'ph'); p.append(im); const t = mkEl('div', 'tx'); const n = Object.keys(d.cleared || {}).filter(k => STAGES.some(x => x.id === k)).length;
      t.append(mkEl('small', '', `存檔 ${i + 1}${i === slot ? '・使用中' : ''}`), mkEl('b', '', d.nickname), mkEl('span', '', whereOf(d)), mkEl('em', '', `★ ${starsOf(d)} / ${STAGES.length * 3}　通過 ${n} / ${STAGES.length} 關`), mkEl('small', '', d.at ? '上次遊玩 ' + new Date(d.at).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '舊版紀錄')); const r = mkEl('div', 'bt'); r.append(bt('繼續', 'go', 'go'), bt('備份', 'bak'), bt('刪除', 'del')); c.append(p, t, r); }
    else { const t = mkEl('div', 'tx'); t.append(mkEl('small', '', `存檔 ${i + 1}`), mkEl('b', '', '空的存檔格')); const r = mkEl('div', 'bt'); r.append(bt('新的冒險', 'new', 'go'), bt('用備份碼還原', 'res')); c.append(t, r); } box.append(c); });
  show('slots');
}
$('slotX').onclick = () => slotBack?.();
// 換到另一格：音量、延遲校正等裝置設定沿用現在的
const device = () => ({ muted: S.muted, musicVolume: S.musicVolume, effectVolume: S.effectVolume, fontScale: S.fontScale, reduceFlash: S.reduceFlash, quality: S.quality, audioOutput: S.audioOutput, offsets: { ...S.offsets }, ...(S.haptic === undefined ? {} : { haptic: S.haptic }) });
function takeSlot(i, d) { stopAudio(); G0 = null; slot = i; useSave(d); setSong(SONGS[S.song] ? S.song : 'classical_plaza'); font(); icon(); vol(); save(); }
$('slotC').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; audioOn(); const i = +b.dataset.i, d = i === slot && P.nickname ? P : readSlot(i), a = b.dataset.a;
  if (a === 'go') { if (i !== slot) takeSlot(i, d); return begin(); }
  if (a === 'new') { const dv = device(); takeSlot(i, { settings: dv }); return fresh(); }
  if (a === 'del') return ask(`要刪除「${d.nickname}」的存檔嗎？`, '刪除之後沒有辦法復原。建議先用「備份」把備份碼留下來。', '刪除', () => { disk.del(SLOT(i)); if (i === slot) { const k = SLOTS.filter(x => x !== i && readSlot(x))[0], dv = device(); slot = k ?? i; useSave(k === undefined ? { settings: dv } : readSlot(k)); setSong(SONGS[S.song] ? S.song : 'classical_plaza'); font(); icon(); vol(); save(); } slotUI(); });
  if (a === 'bak') return pack(d).then(code => ask(`「${d.nickname}」的備份碼`, '把這串文字複製起來，傳給自己或存在記事本。換手機時，在空的存檔格按「用備份碼還原」再貼上就可以了。', '複製', async () => { const t = $('mTx'); let ok = false; try { await navigator.clipboard.writeText(code); ok = true; } catch { t.focus(); t.select(); try { ok = document.execCommand('copy'); } catch {} } $('mE').textContent = ok ? '已經複製好了！' : '沒辦法自動複製，請長按上面的文字，全選後複製。'; return true; }, code));
  if (a === 'res') return ask('用備份碼還原', `貼上備份碼，會還原到存檔 ${i + 1}。`, '還原', async () => { const r = await unpack($('mTx').value); if (!r) { $('mE').textContent = '這串備份碼不完整，或不是這個遊戲的備份碼。請重新複製一次。'; return true; } takeSlot(i, { ...r, settings: { ...device(), ...r.settings } }); slotUI(); }, '');
};
// 小視窗：動作傳回 true 表示不要關掉
function ask(t, p, btn, act, text) { $('mT').textContent = t; $('mP').textContent = p; $('mE').textContent = ''; $('mTx').style.display = text === undefined ? 'none' : ''; $('mTx').value = text || ''; $('mTx').readOnly = !!text; $('mTx').placeholder = text === '' ? '在這裡貼上備份碼' : ''; $('mGo').textContent = btn; $('mGo').className = btn === '刪除' ? 'bad' : 'go'; $('mNo').textContent = text ? '關閉' : '取消'; $('modal').style.display = 'flex'; $('mGo').onclick = async () => { if (!await act()) $('modal').style.display = 'none'; }; (text === undefined ? $('mNo') : $('mTx')).focus({ preventScroll: true }); }
$('mNo').onclick = () => { $('modal').style.display = 'none'; };
/* 備份碼：SKS1.（未壓縮）或 SKS2.（壓縮），後面是內容和檢查碼 */
// classical_destiny（已移除的〈命運〉）留在最後，舊備份碼的編號才對得上
const SC_KEYS = () => [...STAGES, { id: 'classical_destiny' }].flatMap(x => [...['easy', 'normal', 'hard', 'expert', 'family'].map(d => x.id + '_' + d)]);
const crc = u => { let h = 0x811c9dc5; for (const b of u) h = Math.imul(h ^ b, 16777619) >>> 0; return h.toString(36); };
const b64 = u => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, ''); }, unb64 = s => Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
const pipe = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
async function pack(d) {
  const K = SC_KEYS(), sc = o => Object.entries(d[o] || {}).filter(([k]) => K.includes(k)).map(([k, v]) => [K.indexOf(k), v.score || 0, Math.round((v.rate || 0) * 1000), v.stars || 0, v.combo || 0]), on = o => Object.keys(d[o] || {}).filter(k => d[o][k]), s = d.settings || {};
  const raw = new TextEncoder().encode(JSON.stringify({ n: d.nickname, h: d.hero, o: d.outfit, r: on('rewards'), i: +!!d.introDone, x: 7, v: on('seen'), c: on('cleared'), s: sc('scores'), f: sc('familyScores'), t: d.at || 0, g: [+!!s.familyMode, s.difficulty, s.song, s.noteSpeed] }));
  if (typeof CompressionStream === 'function') try { const z = await pipe(raw, new CompressionStream('deflate')); return `SKS2.${b64(z)}.${crc(z)}`; } catch {} return `SKS1.${b64(raw)}.${crc(raw)}`;
}
async function unpack(text) {
  try {
    const m = String(text).replace(/\s+/g, '').match(/SKS([12])\.([\w-]{20,60000})\.([a-z0-9]+)/); if (!m) return null; let u = unb64(m[2]); if (crc(u) !== m[3]) return null; if (m[1] === '2') u = await pipe(u, new DecompressionStream('deflate')); if (u.length > 200000) return null;
    const j = JSON.parse(new TextDecoder().decode(u)), n = cleanNick(String(j.n || '')); if (!n) return null; const K = SC_KEYS(), num = (x, hi) => clamp(Number(x) || 0, 0, hi), arr = x => Array.isArray(x) ? x : [], flag = (l, ok) => Object.fromEntries(arr(l).filter(k => typeof k === 'string' && ok(k)).map(k => [k, true])), sc = l => Object.fromEntries(arr(l).filter(x => Array.isArray(x) && K[x[0]]).map(([k, a, r, st, c]) => [K[k], { score: num(a, 1e8), rate: num(r, 1000) / 1000, stars: Math.round(num(st, 3)), combo: num(c, 1e5) }]));
    const g = arr(j.g), cl = flag(arr(j.c).map(k => NEWID[k] || k), k => STAGES.some(x => x.id === k)), sp = {}; for (const x of STAGES) if (cl[x.id]) sp[x.k] = (sp[x.k] || 0) + 1;
    return mig({ nickname: n, hero: j.h === 'f' ? 'f' : j.h === 'm' ? 'm' : '', outfit: j.o === 'classical' ? 'classical' : 'base', rewards: flag(j.r, k => !!KINGS[k]), introDone: !!j.i, seen: flag(j.v, k => /^\w{1,30}$/.test(k)), cleared: cl, storyProgress: { ...JSON.parse(BLANK).storyProgress, ...sp }, scores: sc(j.s), familyScores: sc(j.f), folkBossSong: 2, uwCharts: 1, clSongs: j.x >= 2 ? j.x : 1, settings: { familyMode: !!g[0], difficulty: ['easy', 'normal', 'hard', 'expert'].includes(g[1]) ? g[1] : 'easy', song: SONGS[NEWID[g[2]] || g[2]] ? NEWID[g[2]] || g[2] : 'classical_plaza', noteSpeed: clamp(Number(g[3]) || 1, .6, 1.8) } });
  } catch { return null; }
}
const icon = () => { $('icW').style.display = S.muted ? 'none' : ''; $('icS').setAttribute('aria-label', S.muted ? '開啟聲音' : '關閉聲音'); }; $('icS').onclick = () => { S.muted = !S.muted; vol(); save(); icon(); }; $('icG').onclick = () => { setBack = gate; openSet(); };
const modeUI = () => { $('mN').setAttribute('aria-pressed', !S.familyMode); $('mF').setAttribute('aria-pressed', S.familyMode); }; $('mN').onclick = () => { S.familyMode = false; modeUI(); }; $('mF').onclick = () => { S.familyMode = true; modeUI(); };
const firstGo = () => { const n = cleanNick($('nickIn').value); if (!n) { $('nickErr').textContent = '請先輸入 1–12 個字的暱稱'; $('nickIn').focus(); return; } P.nickname = n; save(); document.activeElement?.blur(); pickHero(() => cal(world)); }; $('fL').onsubmit = e => { e.preventDefault(); $('nickErr').textContent = cleanNick($('nickIn').value) ? '歡迎你！請選擇遊戲模式' : '請先輸入 1–12 個字的暱稱'; document.activeElement?.blur(); }; $('firstGo').onclick = firstGo;
let heroBack = null, heroSel = 'm', fitSel = 'base';
function heroUI() { const own = !!P.rewards?.classical; press($('cards'), heroSel); press($('fits'), fitSel); const b = $('fits').lastElementChild; b.disabled = !own; b.innerHTML = '樂典禮服' + (own ? '' : '<small>喚醒賽勒斯汀解鎖</small>'); $('cards').className = fitSel; const c = fitSel === 'classical'; $('cards').querySelectorAll('button').forEach(q => { q.firstElementChild.src = `img/${c ? 'a_' + q.dataset.v + 'g1' : q.dataset.v + '_card'}.webp`; q.querySelector('small').textContent = q.dataset.v === 'm' ? (c ? '古典交響十字弓' : '音律射手') : c ? '古典豎琴長弓' : '音律弓手'; }); }
function pickHero(cb) { heroBack = cb; heroSel = P.hero || 'm'; fitSel = P.outfit || 'base'; heroUI(); show('hero'); }
$('cards').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) { heroSel = v; heroUI(); } }; $('fits').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) { fitSel = v; heroUI(); } }; $('heroGo').onclick = () => { P.hero = heroSel; P.outfit = fitSel; save(); heroBack(); };
const ST = () => KG().stages;
// 劇情：通過前一關才會開放（已通過的關卡一律開放）；自由：全部開放
const opened = i => !!ST()[i][0] && (S.play === 'free' || (isUw() ? i < 5 || (i === 5 ? UWP.every(k => P.cleared[k]) : P.cleared.uw_boss) : i === 0) || P.cleared[ST()[i][0]] || !isUw() && P.cleared[ST()[i - 1][0]]);
const nextStage = () => { const i = ST().findIndex(x => x[0] === SONG.id); if (isUw() && S.play === 'story' && i < 5) return UWP.find((k, j) => j > i && !P.cleared[k]) || UWP.find(k => !P.cleared[k]) || (P.cleared.uw_boss ? null : 'uw_boss'); return S.play === 'story' && i < ST().length - 1 ? ST()[i + 1][0] : null; };
function menu() {
  S.play = 'story';
  theme(); G0 = null; if (!opened(ST().findIndex(x => x[0] === SONG.id))) { let i = ST().length - 1; while (!opened(i)) i--; setSong(ST()[i][0]); S.song = SONG.id; save(); }
  $('stages').innerHTML = ST().map(([id, n, t], i) => `<button data-v="${id}" ${opened(i) ? '' : 'disabled'}>${n}<small>${opened(i) || !id ? t : '未解鎖'}</small></button>`).join(''); press($('stages'), SONG.id); $('songT').textContent = SONG.title; $('songF').textContent = SONG.from; const dn = diffNow();
  $('hello').textContent = KG().name; const names = { easy: 'Easy', normal: 'Normal', hard: 'Hard', expert: 'Expert' };
  $('diffs').innerHTML = Object.entries(SONG.difficulties).map(([k, d]) => `<button data-v="${k}" ${d && !S.familyMode ? '' : 'disabled'}>${{ easy: '簡單', normal: '普通', hard: '困難', expert: '專家' }[k]}<small>${S.familyMode ? '—' : d ? '等級 ' + d.level : '即將推出'}</small></button>`).join(''); press($('diffs'), S.familyMode ? '' : dn); press($('fam'), +S.familyMode);
  const b = S.familyMode ? P.familyScores[SONG.id + '_family'] : P.scores[SONG.id + '_' + dn]; $('best').textContent = b ? '★'.repeat(b.stars) + '☆'.repeat(3 - b.stars) + (S.familyMode ? '' : ' ' + b.score.toLocaleString()) : '尚未挑戰'; show('menu');
}
/* 王國地圖 */
const REALMS = [['classical', '樂典聖殿', '古典', 'map_1', '76% 40%'], ['rock', '烈焰搖滾國', '搖滾', 'map_2', '72% 42%'], ['electronic', '霓虹幻舞城', '電子', 'map_3', '76% 66%'], ['folk', '萬聲原野', '世界民族', 'map_4', '50% 36%'], ['latin', '森巴狂歡島', '拉丁', 'map_5', '80% 56%'], ['underworld', '冥界城堡', '最終決戰', 'st_rise_b', '58% 20%']];
const KBOSS = ['classical_fate', 'rock_magma', 'neon_boss', 'folk_boss', 'latin_boss'], castleOpen = () => KBOSS.every(k => P.cleared[k]) || UWP.some(k => P.cleared[k]);
function world() {
  for (const id in BOSSES) if (BOSSES[id].reward && P.cleared[id] && !P.rewards?.[BOSSES[id].reward]) return reward(BOSSES[id].reward);
  $('worldT').textContent = say('{玩家暱稱}，選擇王國');
  Stage.theme('classical'); skin('');
  $('realms').innerHTML = REALMS.map(([k, n, s, im, p], i) => { const st = k ? KINGS[k].stages.filter(x => x[0]) : [], d = st.filter(x => P.cleared[x[0]]).length, lock = k === 'underworld' && !castleOpen(); return `<button class="r${i}${k === 'rock' && P.rewards?.rock && !S.reduceFlash ? ' pan' : ''}" data-v="${k}" ${k && !lock ? '' : 'disabled'} ${im ? `style="background-image:linear-gradient(#0000 35%,#080c1cf0 86%),url(img/${k === 'rock' && P.rewards?.rock ? 'rk_pano' : im}.webp);background-size:cover;background-position:${k === 'rock' && P.rewards?.rock ? '84% 50%' : p}"` : ''}><b>${n}</b><small>${lock ? '五個王國都通過後開啟' : s + '・已通過 ' + d + ' / ' + st.length}</small></button>`; }).join(''); show('world');
}
const INTRO = { rock: ['rockIn', ROCK_IN], electronic: ['neonIn0', NEON_IN], folk: ['folkIn0', FOLK_IN], latin: ['latinIn0', LATIN_IN], underworld: ['uwIn1', UW_IN] };
function enter(k, id) { audioOn(); if (id || SONG.kingdom !== k) { setSong(id || KINGS[k].stages[0][0]); S.song = SONG.id; save(); } const q = INTRO[k]; if (q && !P.seen[q[0]]) { P.seen[q[0]] = true; save(); theme(); return movie(q[1], menu); } menu(); }
$('realms').onclick = e => { const k = e.target.closest('button')?.dataset.v; if (k) enter(k); };
$('bWorld').onclick = world; $('wSongs').onclick = () => { audioOn(); songs(); };

/* ---------- 王國通關獎勵 ---------- */
const REWARDS = {
  classical: { t: '音樂之心覺醒', p: '樂典秩序復甦，重現世界旋律', core: 'core', a: ['音樂之心', '聖堂共鳴神器', 'center/contain no-repeat url(img/heart.webp)'], b: ['樂典禮服', '主題外觀', 'center/contain no-repeat url(img/vest.webp)'], c: ['烈焰搖滾國', '開啟下一個王國', '72% 42%/cover url(img/map_2.webp)'], n: '領取後會換上禮服，可在「換勇者」切換' },
  rock: { t: '熾炎音律核心覺醒', p: '搖滾之火重燃，勇氣回到世界', core: 'rk_core', a: ['熔岩電吉他\u200b聖物', '熾炎音律核心', 'center/contain no-repeat url(img/rk_core_on.webp)'], b: ['耀焰音律神獸', '恢復原貌', 'center/contain no-repeat url(img/rk_gold.webp)'], c: ['霓虹幻舞城', '開啟下一個王國', '76% 60%/cover url(img/map_3.webp)'], n: '' }
};
REWARDS.folk = { t: '萬聲和諧圖騰神琴覺醒', p: '世界各地的歌聲，重新回到原野', core: 'wd_core', a: ['萬聲和諧\u200b圖騰神琴', '核心聖物', 'center/contain no-repeat url(img/wd_core_on.webp)'], b: ['萬聲和諧巨靈', '恢復原貌', 'center/contain no-repeat url(img/wd_bless.webp)'], c: ['森巴狂歡島', '開啟下一個王國', '80% 50%/cover url(img/map_5.webp)'], n: '' };
REWARDS.electronic = { t: '霓虹音律核心覺醒', p: '電能歸位，城市迎來白天的慶典', core: 'nd_core', a: ['霓虹音律核心', '關鍵道具', 'center/contain no-repeat url(img/nd_core_on.webp)'], b: ['極光電音\u200b守護神', '恢復原貌', 'center/contain no-repeat url(img/nd_gold.webp)'], c: ['萬聲原野', '開啟下一個王國', '50% 36%/cover url(img/map_4.webp)'], n: '' };
REWARDS.latin = { t: '太陽狂歡金輪覺醒', p: '面具落下，整座島再次跳起舞來', core: 'ld_prize', a: ['太陽狂歡金輪', '核心聖物', 'center/contain no-repeat url(img/ld_core_on.webp)'], b: ['太陽黃金戰王', '恢復原貌', '50% 20%/cover url(img/ld_bless.webp)'], c: ['冥界城堡', '最終決戰', '58% 20%/cover url(img/st_rise_b.webp)'], n: '' };
let rwK = 'classical';
function reward(k) { const r = REWARDS[rwK = k]; Stage.theme(k); skin(k); G0 = null; $('rwT').textContent = r.t; $('rwP').textContent = r.p; $('rwN').textContent = r.n; $('rwN').style.display = r.n ? '' : 'none'; $('rwOff').src = `img/${r.core}_off.webp`; $('rwOn').src = `img/${r.core}_on.webp`; [r.a, r.b, r.c].forEach(([n, s, bg], i) => { const d = $('rwC').children[i]; d.children[0].style.background = bg.replace(/^(\S+ ?\S*\/\S+(?: no-repeat)?) (url.*)$/, '$2 $1'); d.children[1].textContent = n; d.children[2].textContent = s; }); show('reward'); if (ac && !S.muted) (k === 'rock' ? [0, 7, 12, 15, 19, 24, 27] : [0, 4, 7, 12, 16, 19, 24]).forEach((s, i) => beep(ac.currentTime + .5 + i * .09, 523.25 * 2 ** (s / 12), .22, .5, sfx, k === 'rock' ? 'sawtooth' : 'triangle')); }
$('rwGo').onclick = () => { if (LAB.on) return labUI(); P.rewards = { ...P.rewards, [rwK]: true }; if (rwK === 'classical') P.outfit = 'classical'; save(); world(); };

/* ---------- 萬聲舞台（自由演奏） ---------- */
// 尚未製作的歌先列候選名稱：[歌名, 說明, BPM, 用途]
const TABS = [['classical', '樂典聖殿', 'CLASSICAL'], ['rock', '烈焰搖滾國', 'ROCK'], ['electronic', '霓虹幻舞城', 'ELECTRONIC'], ['folk', '萬聲原野', 'FOLK'], ['latin', '森巴狂歡島', 'LATIN'], ['underworld', '冥界城堡', 'FINALE']];
const LIST = {
  classical: ['classical_plaza', 'classical_siege', 'classical_gale', 'classical_fate'],
  rock: ['rock_ember', 'rock_silver', 'rock_giants', 'rock_magma'],
  electronic: ['neon_1', 'neon_2', 'neon_3', 'neon_boss'],
  folk: ['folk_1', 'folk_2', 'folk_3', 'folk_boss'],
  latin: ['latin_1', 'latin_2', 'latin_3', 'latin_boss'],
  underworld: ['uw_1', 'uw_2', 'uw_3', 'uw_4', 'uw_5', 'uw_boss', 'uw_boss2']
};
const ALL = Object.entries(LIST).flatMap(([k, l]) => l.map((x, i) => typeof x === 'string' ? { id: x, k, i, t: SONGS[x].title, f: SONGS[x].from, bpm: Math.round(SONGS[x].bpm), use: k === 'underworld' && !/boss/.test(x) ? 'fest' : SONGS[x].slot === 'boss' ? 'boss' : '' } : { id: null, k, i, t: x[0], f: x[1], bpm: x[2], use: x[3] || '' }));
// 五使徒曲：五個王國都通過才解鎖；兩首決戰曲：打敗穆西法才解鎖
const isFin = id => id === 'uw_boss' || id === 'uw_boss2';
const sLock = x => !!x.id && SONGS[x.id].kingdom === 'underworld' && !(isFin(x.id) ? P.cleared.uw_boss2 : castleOpen()), kDone = () => KBOSS.filter(k => P.cleared[k]).length;
let tab = 'classical', pick = null, sort = 0; const SORTS = ['預設排序', '依速度', '依最高分'];
const bestOf = id => S.familyMode ? P.familyScores[id + '_family'] : Object.keys(SONGS[id].difficulties).map(d => P.scores[id + '_' + d]).filter(Boolean).sort((a, b) => b.score - a.score)[0];
const st3 = n => [0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}">★</i>`).join(''), rankOf = r => r >= .95 ? 'S' : r >= .9 ? 'A' : r >= .75 ? 'B' : 'C';
const totals = {}, noteCount = (id, d) => totals[id + d] ??= (() => { const now = SONG.id; setSong(id); const n = makeBeatmap(d).notes.length; setSong(now); return n; })();
if ((P.ver || 0) < 62) { // v6 → v6.1：〈熔岩王冠〉與〈化銀為金〉對調關卡，通關紀錄跟著關卡走；分數依新長度換算
  if (!P.ver) { const c = P.cleared, a = c.rock_magma, b = c.rock_silver; delete c.rock_magma; delete c.rock_silver; if (a) c.rock_silver = true; if (b) c.rock_magma = true; } // v6.2 恢復完整長度，只換算分數
  for (const id of ['rock_magma', 'rock_giants', 'rock_silver']) for (const d of ['easy', 'normal', 'hard', 'expert']) { const r = P.scores[id + '_' + d]; if (r && SONGS[id].difficulties[d]) { setSong(id); const n = makeBeatmap(d).notes, t = n.length + n.filter(x => x.dur).length; r.rate ??= Math.min(1, r.score / (t * 1000)); r.score = Math.round(r.rate * t * 10) * 100; r.combo = Math.min(r.combo || 0, t); } }
  setSong(SONGS[S.song] ? S.song : 'classical_plaza'); P.ver = 62; save();
}
function songs() { S.play = 'free'; G0 = null; let cur = ALL.find(x => x.id === SONG.id); if (!cur || sLock(cur)) { cur = ALL[0]; setSong(cur.id); S.song = cur.id; save(); } tab = cur.k; pick = cur; $('sq').value = ''; songUI(); show('songs'); $('tabs').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); $('list').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' }); }
const home = () => LAB.on ? labUI() : S.play === 'free' ? songs() : menu();
// 右側場景圖用縮小版，整個分類先載好，選歌時不會卡
const cardOf = x => isFin(x.id) && sLock(x) ? 'uw_card' : x.use === 'boss' || sLock(x) ? SCENES[x.id][0] : SCENES[x.id][1] || SCENES[x.id][0], cards = {};
const cardLoad = k => { for (const x of ALL) if (x.k === k) { const c = cardOf(x); if (!cards[c]) { cards[c] = new Image(); cards[c].src = `img/card/${c}.webp`; } } };
function songUI() {
  cardLoad(pick.k);
  Stage.theme(KINGS[pick.k] ? pick.k : 'classical'); skin(''); const q = $('sq').value.trim().toLowerCase(), got = ALL.filter(x => x.id).reduce((a, x) => a + (bestOf(x.id)?.stars || 0), 0);
  $('sWho').textContent = P.nickname; $('sFace').src = `img/e_${heroK()}5.webp`; $('sStar').textContent = '★ ' + got; $('sSort').textContent = SORTS[sort];
  $('tabs').innerHTML = TABS.map(([k, n, e]) => `<button class="t-${k}" data-v="${k}" aria-pressed="${!q && k === tab}"><b>${n}</b><small>${e}</small></button>`).join('');
  let l = q ? ALL.filter(x => (x.t + x.f).toLowerCase().includes(q)) : ALL.filter(x => x.k === tab); if (sort === 1) l = [...l].sort((a, b) => (a.bpm || 999) - (b.bpm || 999)); if (sort === 2) l = [...l].sort((a, b) => (b.id && bestOf(b.id)?.score || 0) - (a.id && bestOf(a.id)?.score || 0));
  $('list').innerHTML = l.map(x => { const lk = sLock(x), b = x.id && bestOf(x.id); return `<button data-i="${ALL.indexOf(x)}" aria-pressed="${x === pick}" class="${x.id && !lk ? '' : 'soon'}"><em>${x.i + 1}</em><span><b>${x.t}</b><small>${x.bpm ? 'BPM ' + x.bpm : x.f}${x.use === 'boss' ? '<u class="bs">首領戰</u>' : x.use === 'fest' ? '<u class="fs">挑戰曲</u>' : ''}</small></span><span class="sc">${lk ? '<small>未解鎖</small>' : x.id ? `<span>${st3(b?.stars || 0)}</span><small>${b ? (S.familyMode ? '已完成' : b.score.toLocaleString()) : '尚未挑戰'}</small>` : '<small>製作中</small>'}</span></button>`; }).join('') || '<p>找不到這首歌，換個關鍵字試試。</p>';
  const x = pick, lk = sLock(x), so = lk ? null : x.id && SONGS[x.id], dn = so && (S.familyMode ? 'family' : so.difficulties[S.difficulty] ? S.difficulty : 'normal'), b = so && (S.familyMode ? P.familyScores[x.id + '_family'] : P.scores[x.id + '_' + dn]), sec = so && Math.round(so.beats * 60 / so.bpm);
  $('dT').textContent = x.t; $('dF').textContent = x.f; $('dPic').style.backgroundImage = `linear-gradient(90deg,#070d1fd0,#070d1f00 60%),url(img/card/${cardOf(x)}.webp)`; $('dTag').style.display = x.use ? '' : 'none'; $('dTag').textContent = x.use === 'boss' ? '首領戰' : '挑戰曲'; $('dTag').className = x.use;
  $('dBest').innerHTML = lk ? isFin(x.id) ? '完成整個遊戲後解鎖' : `通過五個王國後解鎖（目前 ${kDone()}／5）` : !so ? '這首歌還在製作中' : b ? (S.familyMode ? '已完成 ' + st3(b.stars) : `最高得分 <b>${b.score.toLocaleString()}</b> <strong>${rankOf(b.rate ?? b.score / (noteCount(x.id, dn) * 1000))}</strong>`) : '尚未挑戰'; $('dInfo').textContent = so ? `BPM ${x.bpm}・${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : lk ? '冥界城堡曲目' : x.bpm ? `預定 BPM ${x.bpm}` : '';
  $('dDiff').innerHTML = [['easy', '簡單', 'Easy'], ['normal', '普通', 'Normal'], ['hard', '困難', 'Hard'], ['expert', '專家', 'Expert']].map(([k, z, e]) => { const d = so?.difficulties[k]; return `<button class="d-${k}" data-v="${k}" aria-pressed="${dn === k}" ${d && !S.familyMode ? '' : 'disabled'}><small>${e}</small><b>${z}</b><small>${d ? 'Lv. ' + d.level : lk ? '未解鎖' : '即將推出'}</small></button>`; }).join('');
  $('dFam').textContent = S.familyMode ? '親子' : '一般'; $('dSpd').textContent = '速度 ' + S.noteSpeed.toFixed(1) + 'x'; $('dLat').textContent = '延遲 ' + (S.offsets[S.audioOutput] === null ? '自動' : (S.offsets[S.audioOutput] >= 0 ? '+' : '') + Math.round(S.offsets[S.audioOutput]) + ' ms'); $('dGo').disabled = !so; $('dGo').textContent = so ? '開始演奏' : lk ? '未解鎖' : '製作中';
}
$('tabs').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (!v) return; tab = v; $('sq').value = ''; pick = ALL.find(x => x.k === v && x.id) || ALL.find(x => x.k === v); if (pick.id && !sLock(pick)) { setSong(pick.id); S.song = pick.id; save(); } songUI(); $('list').scrollTop = 0; };
$('list').onclick = e => { const i = e.target.closest('button')?.dataset.i; if (i === undefined) return; pick = ALL[i]; tab = pick.k; if (pick.id && !sLock(pick)) { setSong(pick.id); S.song = pick.id; save(); } const y = $('list').scrollTop; songUI(); $('list').scrollTop = y; };
$('dDiff').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) { S.difficulty = v; save(); songUI(); } }; $('sq').oninput = songUI; $('sSort').onclick = () => { sort = (sort + 1) % 3; songUI(); };
$('dFam').onclick = () => { S.familyMode = !S.familyMode; save(); songUI(); }; $('dSpd').onclick = () => { S.noteSpeed = S.noteSpeed >= 1.75 ? .8 : Math.round((S.noteSpeed + .2) * 10) / 10; save(); songUI(); }; $('dLat').onclick = () => { audioOn(); cal(songs); }; $('dGo').onclick = () => { if (pick.id && !sLock(pick)) { theme(); play(); } }; $('sBack').onclick = world; $('sSet').onclick = () => { setBack = songs; openSet(); };
 $('wSet').onclick = () => { setBack = world; openSet(); };
$('stages').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v && v !== SONG.id) { setSong(v); S.song = v; save(); menu(); } };
$('diffs').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v && SONG.difficulties[v]) { S.difficulty = v; save(); menu(); } };
$('fam').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) { S.familyMode = v === '1'; save(); menu(); } };
$('bPlay').onclick = () => { audioOn(); const once = (k, f) => { if (P.seen[k]) return play(); P.seen[k] = true; save(); f(); }; if (SONG.slot === 'boss') return once(BO().seenIn, () => movie(BO().pic, () => talk(BO().in, play))); const tk = STAGE_IN[SONG.id]; if (tk) return once(SONG.id, () => SONG.id === 'classical_plaza' && !P.seen.go1 ? (P.seen.go1 = true, save(), movie(GO_IN, () => talk(tk, play))) : talk(tk, play)); play(); };
$('bHero').onclick = () => pickHero(menu); $('bPause').onclick = pause; $('pGo').onclick = resume; $('pRe').onclick = play; $('rRe').onclick = () => { if (goNext) { const n = goNext; goNext = null; if (n === 'reward') return reward(BO().reward); setSong(n); S.song = n; save(); menu(); } else play(); }; $('rAg').onclick = play; $('pOut').onclick = $('rOut').onclick = home;

/* ---------- 設定 ---------- */
let setBack = menu; $('sSave').onclick = () => slotUI(() => openSet()); function openSet() { $('sNick').value = P.nickname; $('sMus').value = S.musicVolume; $('sSfx').value = S.effectVolume; $('sSpd').value = S.noteSpeed; press($('sFont'), S.fontScale); press($('sFlash'), +S.reduceFlash); press($('sQ'), S.quality || 'auto'); { let l = []; try { l = JSON.parse(localStorage.getItem(LOG) || '[]'); } catch {} $('sLog').textContent = l.length ? '診斷紀錄：' + l.slice(-3).join('；') : ''; } press($('sHap'), haptic()); $('hapN').style.display = canBuzz ? 'none' : ''; show('set'); } $('bSet').onclick = () => { setBack = menu; openSet(); };
const font = () => document.documentElement.style.setProperty('--fs', S.fontScale); font();
$('sNick').oninput = e => { const n = cleanNick(e.target.value); if (n) { P.nickname = n; save(); } }; $('sMus').oninput = e => { S.musicVolume = +e.target.value; S.muted = false; icon(); vol(); save(); }; $('sSfx').oninput = e => { S.effectVolume = +e.target.value; vol(); save(); }; $('sSfx').onchange = () => { audioOn(); beep(ac.currentTime + .02, 1500, .3); }; $('sSpd').oninput = e => { S.noteSpeed = +e.target.value; save(); };
$('sFont').onclick = e => { const v = e.target.dataset.v; if (v) { S.fontScale = +v; press($('sFont'), v); font(); save(); } }; $('sFlash').onclick = e => { const v = e.target.dataset.v; if (v) { S.reduceFlash = v === '1'; press($('sFlash'), v); save(); } }; $('sQ').onclick = e => { const v = e.target.dataset.v; if (v) { S.quality = v; if (v === 'high') { safe = false; try { localStorage.removeItem('songkeeper.safe'); } catch {} } press($('sQ'), v); save(); Stage.setLite(lowQ(), v !== 'low'); } }; $('sHap').onclick = e => { const v = e.target.dataset.v; if (v) { S.haptic = +v; press($('sHap'), v); save(); buzz(3); } }; $('setOK').onclick = () => setBack(); $('bCal').onclick = () => { audioOn(); cal(openSet); }; $('bIntro').onclick = () => { audioOn(); movie(OPEN, openSet); };

/* ---------- 延遲校正 ---------- */
let C = null, calBack = menu; const CP = .6;
function cal(back) { calBack = back; calStop(); show('cal'); calUI(); }
function calUI(done) { press($('calOut'), S.audioOutput); const v = S.offsets[S.audioOutput]; $('dots').innerHTML = '<i></i>'.repeat(10); $('dots').style.display = done ? 'none' : ''; $('tuneBox').style.display = done ? 'grid' : 'none'; $('pad').textContent = done ? '重新測量' : '開始'; $('pad').className = done ? 'sm' : ''; $('calOK').style.display = done || v !== null ? '' : 'none'; $('calSkip').style.display = done ? 'none' : ''; $('calTx').textContent = done ? '試打看看：圓點碰到金線時，應該剛好聽到「嗒」。不準就微調。' : '聽到規律的「嗒、嗒」聲後，跟著點大按鈕 10 次。閉上眼睛聽會更準。' + (v !== null ? `目前是 ${v} 毫秒。` : ''); $('calV').textContent = Math.round(v ?? 0) + ' 毫秒'; }
function calStop() { C?.o.forEach(o => { try { o.stop(); } catch {} }); C = null; }
async function calRun(mode) { calStop(); await audioOn(); tick(); const t0 = ac.currentTime + .5; C = { mode, t0, o: [], taps: [] }; vol(); const n = mode === 'tap' ? 24 : 200; for (let i = 0; i < n; i++) C.o.push(beep(t0 + i * CP, i % 4 ? 880 : 1175, .6, .07, ac.destination, 'triangle')); }
function padTap(ms) {
  if (!C || C.mode === 'tune') { calUI(); calRun('tap'); $('pad').textContent = '點擊！'; $('pad').className = ''; $('tuneBox').style.display = 'none'; $('dots').style.display = ''; return; }
  const t = aNow(ms) - C.t0; if (t < -.2) return; $('pad').classList.add('hit'); setTimeout(() => $('pad').classList.remove('hit'), 90); C.taps.push(t); [...$('dots').children].forEach((d, i) => d.classList.toggle('on', i < C.taps.length)); if (C.taps.length < 10) return;
  // 以環狀平均找出中心，再排除離群值取中位數，因此延遲超過半拍也不會折返出錯
  let sx = 0, sy = 0; C.taps.forEach(x => { sx += Math.cos(x / CP * 2 * Math.PI); sy += Math.sin(x / CP * 2 * Math.PI); }); let c = Math.atan2(sy, sx) / (2 * Math.PI) * CP; if (c < -.12) c += CP;
  const con = Math.hypot(sx, sy) / 10, e = C.taps.map(x => { let d = (x - c) % CP; if (d > CP / 2) d -= CP; if (d < -CP / 2) d += CP; return c + d; }).filter(x => Math.abs(x - c) < .09).sort((a, b) => a - b); calStop();
  if (con < .75 || e.length < 6) { calUI(); $('calTx').textContent = '這次的點擊不太穩定，請再試一次。先聽兩三聲，再跟著點。'; return; }
  S.offsets[S.audioOutput] = clamp(Math.round(e[e.length >> 1] * 1000), -60, 480); save(); calUI(true); calRun('tune');
}
$('pad').addEventListener('pointerdown', e => { e.preventDefault(); padTap(stamp(e)); }); $('pad').addEventListener('click', e => { if (e.detail === 0) padTap(performance.now()); });
const tr = $('track'); tr.innerHTML = '<i></i>'.repeat(5);
function calDraw() { if (C?.mode !== 'tune') return; const t = aNow() - C.t0 - lat(), w = tr.clientWidth, b = Math.floor(t / CP); [...tr.children].forEach((d, i) => { const q = (b - 2 + i) * CP - t; d.style.left = w / 2 - q / CP * w * .3 + 'px'; }); }
const nudge = d => { S.offsets[S.audioOutput] = clamp((S.offsets[S.audioOutput] ?? 0) + d, -60, 480); $('calV').textContent = S.offsets[S.audioOutput] + ' 毫秒'; save(); }; $('bM').onclick = () => nudge(-5); $('bP').onclick = () => nudge(5);
$('calOut').onclick = e => { const v = e.target.dataset.v; if (v) { S.audioOutput = v; save(); calStop(); calUI(); } }; $('calSkip').onclick = $('calOK').onclick = () => { calStop(); calBack(); };

/* ---------- 啟動 ---------- */
let got = 0; const total = IMG_LIST.length; const boot0 = () => loadImages(() => { got++; $('pressT').textContent = `載入中 ${Math.round(got / total * 100)}%`; }).then(() => { ready = true; titleUI(); }); boot0();
new ResizeObserver(() => { Stage.size(); titlePos(); render(); }).observe($('app')); icon(); document.fonts?.load('600 30px KingdomName', '樂').catch(() => {}); document.fonts?.load('900 20px "Noto Sans TC"', '連擊好棒左右再試打倒了按住放開').catch(() => {});
window.claude?.hot?.snapshot?.(() => ({ nick: $('nickIn').value, P })); const boot = d => { if (d?.nick) $('nickIn').value = d.nick; if (d?.P && !P.nickname && d.P.nickname) { P.nickname = d.P.nickname; P.hero = d.P.hero || ''; save(); titleUI(); } }; window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
Stage.setLite(lowQ()); requestAnimationFrame(loop);
/* 測試台：任選關卡、段落直接開打。進入時先備份玩家資料，離開時還原，期間完全不寫入正式紀錄 */
const TT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// 依怪獸登場、首領階段、副歌自動切出測試段落（只改播放起點，樂曲本身不動）
function labSegs() {
  const m = [[0, '開頭']], end = SONG.beats, boss = SONG.slot === 'boss';
  if (boss) SONG.phases.forEach((b, i) => i && m.push([b, ['', '第二階段', '最終階段'][i]])); else [.25, .5, .75].forEach((u, i) => m.push([Math.round(end * u / 8) * 8, ['前段', '中段', '後段'][i]]));
  (SONG.hot || []).forEach(([b], i) => m.push([b, '高潮 ' + (i + 1)])); const ln = makeBeatmap('normal').notes.reduce((x, n) => Math.max(x, n.time + (n.dur || 0)), 0) / 1000; m.push([Math.max(0, Math.round(T2B(Math.min(ln - 9, B2T(end) - 12)))), boss ? '結尾・首領倒下' : '結尾']);
  m.sort((a, b) => a[0] - b[0]); const o = []; for (const [b, n] of m) { const l = o[o.length - 1]; if (l && b - l.b < 8 && !n.startsWith('結尾')) l.n += '＋' + n; else o.push({ b, n }); }
  return o.map((x, i) => ({ n: x.n, t: B2T(x.b), end: o[i + 1] ? B2T(o[i + 1].b) : null }));
}
function labEnter() { if (!LAB.on) { LAB.bak = JSON.stringify(P); LAB.on = true; } LAB.from = 0; labUI(); }
function labExit() {
  stopAudio(); LAB.on = false; G0 = null; const d = JSON.parse(LAB.bak), s = d.settings; delete d.settings; for (const k in P) if (k !== 'settings') delete P[k]; Object.assign(P, d); Object.assign(S, s); setSong(SONGS[S.song] ? S.song : 'classical_plaza'); world();
}
const labIdx = t => { let i = 0; LAB.segs.forEach((s, k) => { if (t >= s.t - .01) i = k; }); return i; };
function labUI() {
  stopAudio(); G0 = null; won = false; theme(); LAB.segs = labSegs(); const dur = B2T(SONG.beats); LAB.from = Math.min(LAB.from, dur - 5); const cur = labIdx(LAB.from), dn = diffNow();
  $('lStage').innerHTML = Object.entries(KINGS).map(([k, r]) => `<b>${r.name}</b><span class="seg" style="--n:4">${r.stages.map(([id, n, t]) => `<button data-v="${id}" aria-pressed="${id === SONG.id}">${n}<small>${t}</small></button>`).join('')}</span>`).join('');
  $('lSeg').innerHTML = LAB.segs.map((s, i) => `<button data-i="${i}" aria-pressed="${i === cur}"><i>${TT(s.t)}</i>${s.n}</button>`).join('');
  $('lDiff').innerHTML = [['easy', '簡單'], ['normal', '普通'], ['hard', '困難'], ['expert', '專家']].map(([k, z]) => `<button data-v="${k}" ${SONG.difficulties[k] ? '' : 'disabled'} aria-pressed="${!S.familyMode && k === dn}">${z}</button>`).join('') + `<button data-v="fam" aria-pressed="${S.familyMode}">親子</button>`;
  press($('lHero'), P.hero === 'f' ? 'f' : 'm'); press($('lFit'), P.outfit === 'classical' ? 'classical' : 'base');
  $('lOpt').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !!LAB[b.dataset.v])); $('lPos').max = Math.floor(dur - 5); $('lPos').value = LAB.from; labPos(); show('lab');
}
function labPos() { $('lAt').textContent = `從 ${TT(LAB.from)} 開始（全長 ${TT(B2T(SONG.beats))}）`; const c = labIdx(LAB.from); $('lSeg').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === c)); }
function labGo(t = LAB.from) { stopAudio(); if (G0) G0.state = 'done'; LAB.from = Math.max(0, t); LAB.rel = []; theme(); play(); }
// 在 play() 建好關卡後呼叫：拿掉起點之前的音符，首領血量換算成剩餘部分
function labSeek() {
  const g = G0, a = LAB.from, i = labIdx(a); LAB.end = LAB.segs[i].end; LAB.rel = []; labBar(); if (a < .5) return 0; const T = n => n.dur ? 2 : 1, keep = n => n.t >= a - .02;
  if (g.boss) { const b = g.boss; b.ph.forEach((p, k) => { if (k && a >= p - 1.05) b.i = k; }); const lo = b.ph[b.i], hi = b.ph[b.i + 1] ?? 1e9, seg = g.notes.filter(n => n.t >= lo - .01 && n.t < hi - .01), all = seg.reduce((s, n) => s + T(n), 0) || 1, left = seg.filter(keep).reduce((s, n) => s + T(n), 0), top = b.i ? b.floor[b.i - 1] : b.max; g.foes[0].hp = Math.max(1, b.floor[b.i] + (top - b.floor[b.i]) * left / all); }
  g.notes = g.notes.filter(keep); g.holds = g.notes.filter(n => n.dur); g.total = g.notes.reduce((s, n) => s + T(n), 0) || 1; if (!g.notes.length) { g.lastT = a; if (g.boss) { g.broken = 1; g.brokenT = a - 1; } } else g.lastT = Math.max(...g.notes.map(n => n.t + n.dur));
  if (!g.boss) Object.assign(g, waves(g.notes), { wi: 0 });
  if (g.rock || g.boss) g.atkB = Math.floor((T2B(a) - 12) / (g.boss ? 8 : 16)); return Math.max(0, a - 1.6);
}
// 每一格更新：自動演奏與重複段落
function labStep(t) {
  const g = G0; if (LAB.safe) g.hp = 100;
  if (LAB.loop && LAB.end && t > LAB.end + .4) { labGo(); return true; }
  LAB.rel = LAB.rel.filter(([l, e]) => { if (t < e) return true; g.held[l] = Math.max(0, g.held[l] - 1); });
  if (LAB.auto && g.resumeAt == null) autoRoll(t);
  if (LAB.auto && g.resumeAt == null) for (const n of g.notes) { if (n.t > t) break; if (n.st || n.lb) continue; n.lb = 1; g.held[n.lane]++; tap(n.lane, performance.now() - (t - n.t) * 1000); flickUp(n.lane); LAB.rel.push([n.lane, n.t + n.dur + .06]); if (g.state !== 'run') return true; }
}
const autoRoll = t => { const n = G0.holds.find(n => n.roll && n.hs === 1); if (n && n.cnt < 1 + (t - n.t) / n.dur * n.roll * 1.12) tap(n.lane, performance.now()); };
function labBar() { $('lbN').textContent = LAB.segs[labIdx(LAB.from)].n; $('lbA').setAttribute('aria-pressed', !!LAB.auto); }
const labMove = d => { const i = clamp(labIdx(scr === 'play' || scr === 'pause' ? Math.max(LAB.from, songT() - .3) : LAB.from) + d, 0, LAB.segs.length - 1); labGo(LAB.segs[i].t); };
// 直接看某個畫面
const labShow = {
  open: () => movie(OPEN, labUI), go: () => movie({ rock: ROCK_IN, electronic: NEON_IN, folk: FOLK_IN, latin: LATIN_IN, underworld: UW_IN }[SONG.kingdom] || GO_IN, labUI),
  talk: () => SONG.slot === 'boss' ? movie(BO().pic, () => talk(BO().in, labUI)) : talk(STAGE_IN[SONG.id] || [['mentor', '這一關沒有關前對話。']], labUI),
  win: () => labEnd(true), lose: () => labEnd(false), reward: () => REWARDS[SONG.kingdom] ? reward(SONG.kingdom) : labUI()
};
function labEnd(ok) { prepare(false, () => labDone(ok)); }
function labDone(ok) {
  G0 = newGame(); const g = G0; g.n.PERFECT = g.total; g.base = g.total * 1000; g.score = g.base; g.best = g.total; if (ok) { if (g.boss) { g.foes[0].hp = 0; g.broken = 1; } } else { g.hp = 0; g.n.MISS = g.total; g.n.PERFECT = g.base = g.score = g.best = 0; } result(ok);
}
$('lX').onclick = labExit; $('lGo').onclick = () => { audioOn(); labGo(); };
$('lStage').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) { setSong(v); LAB.from = 0; labUI(); } };
$('lSeg').onclick = e => { const i = e.target.closest('button')?.dataset.i; if (i !== undefined) { LAB.from = LAB.segs[i].t; $('lPos').value = LAB.from; labPos(); } };
$('lPos').oninput = e => { LAB.from = +e.target.value; labPos(); };
$('lDiff').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (!v) return; S.familyMode = v === 'fam'; if (v !== 'fam') S.difficulty = v; const y = $('lab').scrollTop; labUI(); $('lab').scrollTop = y; };
$('lHero').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) { P.hero = v; press($('lHero'), v); } }; $('lFit').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) { P.outfit = v; press($('lFit'), v); } };
$('lOpt').onclick = e => { const b = e.target.closest('button'); if (b) { LAB[b.dataset.v] = !LAB[b.dataset.v]; b.setAttribute('aria-pressed', LAB[b.dataset.v]); } };
$('lShow').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) { audioOn(); theme(); labShow[v](); } };
$('lbP').onclick = () => labMove(-1); $('lbNx').onclick = () => labMove(1); $('lbA').onclick = () => { LAB.auto = !LAB.auto; labBar(); };

}
