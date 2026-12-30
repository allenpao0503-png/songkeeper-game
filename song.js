const FCODE = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+-./:;<=>?@[]^_{|}~";
/* 歌曲資料、程式合成配樂、節奏譜。之後換成正式音樂時，把 audio 改成檔名即可。 */
const SONGS = {
  classical_plaza: {
    id: 'classical_plaza', title: '豔陽廣場的君王', from: 'Sovereign of the Sun-Drenched Plaza', kingdom: 'classical', slot: 'stage1', bpm: 120.24, meter: 4, beats: 350, familyGap: 2, grid: 'dt dt ds dt dt ds dt dt du dt dt du du dv dv du dv dw dv dw dv dw dw dw dw dw dx dw dw dw dw dv dv dv dw dv dw dw dw dw dw dv dw dw dw dv dw dw dw dx dw dw dw dw dw dx dw dx dw dw dw dw dw dw dw dw dw dw dw dx dw dv dw dw dw dw dv dx dw dw dx dw dw dw dw dw dv dw dw dw dw dx dw dw dw dw dw dx dw dv dw dw dw dx dw dw dv dw dw dv dw dv dw dv dw dw dw dw dx dw dw dw dx dw dx dw dx dw dx dw dw dx dw dw dw dw dw dw dw dw dw dw dw dv dw dw dw dw dv dw dw dx dw dx dv dw dw dw dv dw dw dx dw dx dw dx dx dv dw dv du dv dv dw dv dw dv dw du dv dv du du dv dv dv dw dv dw dw dw dv dw dv dv dv dw dv dw dv dw dv dw dw dw dv dw dv dx dw dx dw dx dx dw dx dw dx dx dw dx dw dw dw dw dv du dv dv du du du du dt dt dt dt ds dt dt dt dt ds dt dt dt dt dt dt dt dt dt ds ds ds ds dr dr ds dr dr ds dr dr dr dq dr dr dr dq ds dr dq dr dr dr dq dq dp dr dq dr dr dr dr dr dr ds dr ds ds ds dt dt du du du dv du du dv dv dv dw dw dw dx dw dx dy dx dy dx dy dx dw dx dx dw dw dw dv dw du dv du dv du du dt dt du dt du dt du du du dv dv dw dw dw dw dx dw dx dy dx dy'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]),
    audio: 'music/sovereign_of_the_sun.mp3', audioOffset: 93, phase: 171.0, source: '作者提供的音樂檔', license: 'author',
    difficulties: { easy: { level: 3 }, normal: { level: 6 }, hard: { level: 9 }, expert: { level: 12 } },
    foes: [], hot: [[92, 112], [136, 164], [208, 224], [224, 240], [256, 284], [284, 300], [300, 316]],
    map: () => ({ notes: [] })
  },
  classical_siege: {
    id: 'classical_siege', title: '石殿圍城', from: 'Siege of the Stone Halls', kingdom: 'classical', slot: 'stage2', bpm: 130.21, meter: 4, beats: 385, familyGap: 2, mood: 'dusk', grid: 'ct cs cs cr cr cr cr cr cs cr cr cs cr cs cr cs cr cs cs cs ct ct cu ct cu ct ct ct ct ct ct ct ct ct ct cs cs cs cs cs cs ct ct ct ct ct ct cs ct ct ct ct ct cu cu ct cu ct ct cs ct ct cs ct ct cs ct ct ct cs ct ct cu ct ct ct ct ct ct cu ct cu ct ct ct ct ct ct cs cs cs cs ct cs cs ct cs cs cs cr cs cs cs ct cs ct ct ct ct ct ct cs ct ct ct ct ct cu ct ct ct ct cs ct cs ct cs ct ct cs ct ct ct cu ct cu ct cu cu ct cu ct ct ct ct ct ct ct cs cs cs cs ct cs ct cs cs cs ct ct cs ct ct cs ct ct cs ct cs cr cr cr cr cr cs cs cs cs cs cr cs cr cs ct cs cs ct cu cu cu cu cu ct cu ct cu cu ct cu ct ct ct cs ct ct cr cs cs cs cr cs cr cr cs cs cs cs cs ct cs ct ct ct cu ct ct ct ct cu ct cu ct cu ct ct cu ct ct ct cs ct cs ct ct ct ct cu ct ct ct cu ct cu cu ct ct cu ct cu ct cs ct ct cs ct cs ct cs cs cr cs cs cs ct cs cs ct cs ct ct cs ct cs ct cs ct ct cs ct cs ct cs ct cs cs ct cs ct cs cs ct ct ct cs ct cs ct ct ct cs ct cs ct cs cu ct ct ct ct ct ct ct cs cu cs cu cu cu cu ct ct ct cs ct ct ct ct ct ct ct ct ct ct cs ct cs ct ct ct ct cu cu cu cu cv cv cw cw cw cx cx cx cx cy cy cx cy cy cx cx cx cw cx cw cw cw cw cv cw cw cw cv cw cv cw'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]),
    audio: 'music/siege_of_the_stone_halls.mp3', audioOffset: 300, phase: 272.9, source: '作者提供的音樂檔', license: 'author',
    difficulties: { easy: { level: 3 }, normal: { level: 7 }, hard: { level: 10 }, expert: { level: 13 } },
    foes: [], hot: [[92, 112], [112, 128], [128, 160], [160, 176], [240, 272], [272, 288], [336, 360]],
    map: () => ({ notes: [] })
  },
  classical_gale: {
    id: 'classical_gale', title: '不屈的狂風', from: 'The Unyielding Gale', kingdom: 'classical', slot: 'stage3', bpm: 140.76, meter: 4, beats: 406, familyGap: 2, mood: 'snow', grid: 'bu bu bu bu bv bu bv bu bv bv bv bw bv bw bw bw bw bw bw bw bw bx bw bx bw bx bw bx bw bw bw bw bx bw bw bw bw bw bw bw bv bw bv bw bv bv bv bv bu bu bu bu bu bt bt bs bt bt bs bs bt bs bt bs bt bs bt bs bt bt bt bt bu bu bu bu bt bu bt bt bt bu bt bu bu bt bu bu bu bu bu bu bu bu bv bv bu bv bv bv bv bu bv bu bu bu bu bu bt bu bt bu bu bu bu bu bv bv bw bv bw bw bx bw bx bw bx bx bw bw bw bw bw bv bv bu bv bu bu bv bv bu bv bv bv bu bv bv bv bw bv bw bv bw bv bw bw bv bw bw bv bw bw bw bx bw bw bw bw bw bv bv bv bu bu bv bu bu bu bu bv bu bu bu bv bu bu bv bv bv bw bv bw bw bv bv bv bu bv bu bv bu bv bu bu bu bu bu bu bu bu bt bu bu bt bu bu bt bu bu bu bu bu bu bu bu bt bt bu bt bu bt bt bt bu bt bt bu bt bt bu bu bu bt bv bu bv bv bv bw bv bv bv bv bv bv bw bv bv bv bv bv bv bv bu bu bu bu bu bu bt bu bu bu bt bu bt bu bt bt bu bt bt bu bt bu bt bt bu bu bt bu bt bu bu bu bt bu bt bu bt bu bu bu bu bt bu bu bu bt bu bt bt bu bt bt bt bt bt bt bt bt bt bt bt bs bt bs bt bs bs bt bt bt bt bu bt bu bu bu bu bu bt bu bu bv bv bv bv bu bv bu bu bv bu bt bu bt bt bu bt bu bt bs bt bt bt bt bu bu bt bu bu bu bv bu bv bv bv bv bv bv bv bv bu bt bt bt bs bt bs bt bs bs bs br bs bs bs br bs bt bt bt bu bu'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]),
    audio: 'music/the_unyielding_gale.mp3', audioOffset: 625, phase: 243.1, source: '作者提供的音樂檔', license: 'author',
    difficulties: { easy: { level: 4 }, normal: { level: 7 }, hard: { level: 10 }, expert: { level: 13 } },
    foes: [], hot: [[192, 224], [224, 256], [288, 320], [336, 352], [352, 380], [380, 406]],
    map: () => ({ notes: [] })
  },
  classical_fate: {
    id: 'classical_fate', title: '末日聖歌', from: 'Apocalyptic Cathedral II', kingdom: 'classical', slot: 'boss', bpm: 131.99, meter: 4, beats: 403, familyGap: 2, grid: 'co cn cn cn co co co co co co co cn co co cn cp co co co cn cn cm cn cn cn co co co co co co co co co cp cp co cq cp cp cq cp co cp cp cp co cp co co co co co co co cn co co co co co cn co cn co co cn co cn cn cm cn cm cm cm cm cl cl cm cl cl cm cl cm cm cl cn cm cn cm cn cn cn cn cn cn cn cn cn cn cn cn cn cn cn cn cn cn cn cn cn cm cn cn co cn cn cn co cn cn cn cm cm cm cn cm cn cm cm cn cm cm cm cm cm cm cm cn cm cn cn cm cn cm cm cn cn cm cn cn cm cn cm cn cn cm cm cn cn co cn cn cn cn cn cn cn cn cm cn cm cm cn cm cm cm cm cl cm cm cm cl cm cm cm cl cn cm cn cn cn cm cn cm cn cm cn cm cn cn cm cn cm cn cm cn cm cn cm cm cn cn cn cm cn cn cm cm cn cm cm cm cm cm cm cn cm cm cm cm cm cm cm cm cm cm cn cm cn cm cn cm cm cm cn cm cm cm cm cm cm cn cm cn cm cn cm cn co co cn co cn co cn co cn co cn co cn cn cn cn cm cm cm cm cm cm cm cl cm cl cl cl cl cm cl cl cl cl cm cl cm cn cm cn cn cn cn cn co cn cn cn cn cn co cn cn cm cm cn cl cm cm cm cm cn cm cn co cn cn cn co cn cn co co co co co co co cn co cn cn cn cn cn cm cn cn cn cm cn cn cm cn cn cm cn cm cl cm cl cl cl ck ck cl ck ck cj ck ck ck ck ck cl ck cl cl cm cm cn cn cn co co co co co cp co cn co co cp co co co cn cn cn cn cn cn cm'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]),
    audio: 'music/apocalyptic_cathedral_2.mp3', audioOffset: 1141, phase: 452.6, gain: 1.4, source: '作者提供的音樂檔', license: 'author',
    difficulties: { easy: { level: 5 }, normal: { level: 8 }, hard: { level: 11 }, expert: { level: 14 } },
    foes: [['boss', '墮落樂聖・賽勒斯汀', 8]], phases: [8, 144, 244], hot: [[212, 228], [244, 328], [328, 344], [344, 368], [368, 388]],
    map: () => ({ notes: [] })
  },
  rock_magma: {
    id: 'rock_magma', title: '熔岩王冠', from: 'Crown of Magma', kingdom: 'rock', slot: 'boss', bpm: 150, meter: 4, beats: 428, phases: [8, 200, 304], familyGap: 2,
    audio: 'music/crown_of_magma.mp3', audioOffset: 88, phase: 91.0, source: '作者提供的音樂檔', license: 'author',
    difficulties: { easy: { level: 5 }, normal: { level: 8 }, hard: { level: 11 }, expert: { level: 13 } },
    foes: [['rk_beast', '黑焰搖滾巨獸', 8]], hot: [[64, 112], [200, 248], [304, 336], [376, 424]],
    map: () => ({ notes: [] })
  },
  rock_giants: {
    id: 'rock_giants', title: '巨人之地', from: 'Giants Own This Ground', kingdom: 'rock', slot: 'stage3', bpm: 131.9973, meter: 4, beats: 378,
    audio: 'music/giants_own_this_ground.mp3', audioOffset: 100, phase: 100.9, source: '作者提供的音樂檔', license: 'author',
    difficulties: { easy: { level: 4 }, normal: { level: 7 }, hard: { level: 10 }, expert: { level: 12 } },
    foes: [['rk_drum', '狂鼓魔偶', 8], ['rk_gtr', '裂弦吉他妖', 104], ['rk_hound', '重低音獸衛', 200], ['rk_synth', '音鍵暴君', 296]], hot: [[136, 200], [304, 374]],
    map: () => ({ notes: [] })
  },
  rock_silver: {
    id: 'rock_silver', title: '化銀為金', from: 'Silver Into Gold', kingdom: 'rock', slot: 'stage2', bpm: 110, meter: 4, beats: 290,
    audio: 'music/silver_into_gold.mp3', audioOffset: 124.5, phase: 126.1, source: '作者提供的音樂檔', license: 'author',
    difficulties: { easy: { level: 4 }, normal: { level: 7 }, hard: { level: 10 }, expert: { level: 12 } },
    foes: [['rk_gtr', '裂弦吉他妖', 8], ['rk_synth', '音鍵暴君', 136]], hot: [[88, 112], [120, 168], [224, 286]],
    map: () => ({ notes: [] })
  },
  rock_ember: {
    id: 'rock_ember', title: '橫越餘燼平原', from: 'Crossing the Ember Plain', kingdom: 'rock', slot: 'stage1', bpm: 109.991, meter: 4, beats: EMBER.beats,
    audio: 'music/ember_plain.mp3', audioOffset: 120, // 第 0 拍在音檔的第 120 毫秒
    phase: 120.1,                                    // 起音落在拍內的位置（毫秒），載入時用來抵銷各瀏覽器解碼 MP3 的開頭差異
    source: '作者提供的音樂檔', license: 'author',
    difficulties: { easy: { level: 3 }, normal: { level: 6 }, hard: { level: 9 }, expert: { level: 12 } },
    foes: [['rk_drum', '狂鼓魔偶', 8], ['rk_hound', '重低音獸衛', 104]],
    hot: [[88, 136], [148, 212]],                        // 副歌：舞台火柱與閃電全開
    map: d => scoreMap(EMBER, d)
  }
};
// 把起音能量折疊到一拍，找出鼓點落在拍內的位置（毫秒）
function beatPhase(ch, sr, bpm) {
  const P = 60 / bpm, N = Math.round(P * 1000), h = new Float64Array(N), st = Math.round(sr / 1000), a = Math.min(ch.length - 1, 45 * sr), b = Math.min(ch.length - 1, 74 * sr), q = [0, 0, 0]; let e = 0, j = 0;
  for (let i = a + 1; i < b; i++) { e += Math.abs(ch[i] - ch[i - 1]); if (++j === st) { const v = Math.log1p(4 * e), t = i / sr; h[Math.floor((t % P) / P * N) % N] += Math.max(0, v - q[0]); q.shift(); q.push(v); e = 0; j = 0; } }
  let best = 0, at = 0; for (let i = 0; i < N; i++) { const v = h[i] + .7 * (h[(i + 1) % N] + h[(i + N - 1) % N]); if (v > best) { best = v; at = i; } } return at / N * P * 1000;
}
let SONG, BEAT;
// 拍 ⇄ 秒。大多數歌曲速度固定；有起伏的歌另存每一拍的實際時間（SONG.grid）
const B2T = b => { const g = SONG.grid; if (!g) return b * BEAT; const i = Math.max(0, Math.min(g.length - 2, Math.floor(b))); return g[i] + (b - i) * (g[i + 1] - g[i]); };
const T2B = t => { const g = SONG.grid; if (!g) return t / BEAT; let a = 0, b = g.length - 2; while (a < b) { const m = (a + b + 1) >> 1; if (g[m] <= t) a = m; else b = m - 1; } return a + (t - g[a]) / (g[a + 1] - g[a]); };
const setSong = id => { SONG = SONGS[id]; BEAT = 60 / SONG.bpm; };
// 正式譜面在 charts.js（含長按）；沒有的話才用下方程式產生
const makeBeatmap = d => { const c = typeof CHARTS !== 'undefined' && CHARTS[SONG.id]?.[d]; if (!c) return SONG.map(d); let t = 0; return { songId: SONG.id, difficulty: d, offset: 0, notes: c.split(' ').map(x => { const [a, l, h, x4 = ''] = x.split('.'), roll = +(x4.match(/^r(\d+)$/)?.[1] || 0); t += parseInt(a, 36); return { time: t, lane: +l, type: roll ? 'roll' : h ? 'hold' : 'tap', dur: h ? parseInt(h, 36) : 0, roll, side: x4 === 'l' ? -1 : x4 === 'r' ? 1 : 0 }; }) }; };

/* ==================== 鬥牛士之歌 ==================== */
// 段落起始拍：進行曲、鬥牛士主題（輕）、鬥牛士主題（全奏）、進行曲再現、尾奏
const SEC = { A: 8, B: 48, C: 92, D: 136, E: 168 };

/* ---------- 樂譜（2/4 拍，一拍 = 四分音符；[拍, MIDI 音高, 長度]） ---------- */
const flow = (start, notes) => { let b = start; const out = []; for (const [m, d] of notes) { if (m) out.push([b, m, d]); b += d; } return out; };
const run = (a, ...m) => [[a, .5], ...m.map(x => [x, .25])];
const M1 = run(81, 81, 81, 81, 76, 74, 76), M2 = run(81, 81, 81, 81, 83, 85, 83), M3 = run(81, 81, 81, 83, 81, 80, 81);
const MARCH = [M1, M2, M3, [[83, 2]], run(86, 86, 86, 86, 81, 79, 81), run(86, 86, 86, 86, 88, 90, 88), [[86, .5], [86, .25], [85, .25], [83, .5], [83, .25], [81, .25]], [[80, 2]],
  M1, M2, M3, [[83, 2]], run(88, 88, 88, 88, 86, 84, 86), run(88, 88, 88, 88, 86, 84, 86), [[88, .5], [76, .25], [78, .25], [80, .5], [76, .25], [85, .25]], [[83, 1], [81, 1]]].flat();
const T = 1 / 6;
const THEME = [[72, 1], [74, .75], [72, .25], [69, 1], [69, 1], [69, .75], [67, .25], [69, .75], [70, .25], [69, 2], [70, 1], [67, .75], [72, .25], [69, 2],
  [65, 1], [62, .75], [67, .25], [60, 2], [67, 2], [67, .5], [74, .5], [72, .5], [70, .5], [69, .5], [67, .5], [69, .5], [70, .5], [69, 2],
  [64, 1], [69, 1], [69, 1], [68, .75], [71, .25], [76, 4], [76, .5], [74, T], [76, T], [74, T], [72, .5], [74, .5], [67, .5], [69, .5], [70, 1.5], [69, T], [70, T], [69, T], [65, .5], [74, .5], [72, 2]];
const SCORE = { A: flow(SEC.A, MARCH), B: flow(SEC.B, THEME), C: flow(SEC.C, THEME), D: flow(SEC.D, MARCH) };
// 全奏段在長音上的號角回應
const FILL = [6, 10, 14, 22, 30].flatMap(b => [[SEC.C + b + 1, 77, .5], [SEC.C + b + 1.5, 81, .5]]).map(([b, m, d]) => b === SEC.C + 31 ? [b, 76, d] : b === SEC.C + 31.5 ? [b, 81, d] : b === SEC.C + 15 ? [b, 76, d] : b === SEC.C + 15.5 ? [b, 79, d] : [b, m, d]);
const CODA = [[168, 81, 1], [169, 76, .5], [169.5, 76, .5], [170, 81, 1], [171, 85, .5], [171.5, 85, .5], [172, 88, 2], [174, 93, 3]];
// 每拍一個和弦：[低音, 和弦音]
const CH = { A: [45, 57, 61, 64], E: [40, 56, 59, 62], B: [47, 57, 59, 63], D: [50, 57, 62, 66], a: [45, 55, 61, 64], g: [44, 59, 62, 66], c: [49, 56, 61, 65], C: [48, 55, 60, 64], G: [43, 55, 59, 62],
  F: [41, 57, 60, 65], f: [48, 57, 60, 65], m: [43, 58, 62, 67], K: [48, 58, 60, 64], R: [38, 57, 62, 65], H: [43, 59, 62, 65], N: [45, 57, 60, 64], X: [40, 56, 59, 62] };
const HA = [...'AEAEAABEDaDaDgcE', ...'AEAEAABECGCGEEEA'], HB = [...'FfFfFfFfmKFfRHCC', ...'mmmmRRRRNNXXAAAA', ...'mmmmKKFf'];

/* ---------- 節奏譜 ---------- */
function toreadorMap(diff) {
  const n = [], hard = diff === 'normal', whole = b => Math.abs(b - Math.round(b)) < .01, half = b => Math.abs(b * 2 - Math.round(b * 2)) < .01;
  const laneA = m => m <= 76 ? 0 : m <= 81 ? 1 : m <= 84 ? 2 : 3, laneB = m => m <= 65 ? 0 : m <= 68 ? 1 : m <= 71 ? 2 : 3;
  const add = (b, m, f) => n.push([b, f(m)]);
  // 進行曲：每小節挑選的拍點。旋律雖有十六分音符，譜面只取看得清楚的重點
  const march = (list, st, pick) => { for (const [b, m] of list) { const bar = Math.floor((b - st) / 2 + .001), p = b - st - bar * 2; if (pick(bar, p)) add(b, m, laneA); } };
  if (!hard) {
    march(SCORE.A, SEC.A, (bar, p) => p === 0 || (p === 1 && bar % 2 === 0));
    for (const k of ['B', 'C']) for (const [b, m] of SCORE[k]) if (whole(b)) add(b, m, laneB);
    march(SCORE.D, SEC.D, (bar, p) => p === 0 || p === 1);
  } else {
    march(SCORE.A, SEC.A, (bar, p) => p === 0 || p === 1 || p === (bar % 2 ? .5 : 1.5));
    for (const [b, m] of SCORE.B) if (half(b)) add(b, m, laneB);
    for (const [b, m] of SCORE.C) if (half(b)) add(b, m, laneB);
    for (const [b, m] of FILL) add(b, m - 7, laneB);
    march(SCORE.D, SEC.D, (bar, p) => p === 0 || p === 1 || p === 1.5 || (p === .5 && [0, 1, 4, 5, 8, 9, 12, 13].includes(bar)));
  }
  for (const [b, m] of CODA) if (hard || whole(b)) add(b, m, laneA);
  n.sort((a, b) => a[0] - b[0]);
  // 間隔很短的音符不連續落在同一軌，手機上比較好按
  let dir = 1; for (let i = 1; i < n.length; i++) if (n[i][0] - n[i - 1][0] < .9 && n[i][1] === n[i - 1][1]) { const p = n[i][1]; dir = p === 0 ? 1 : p === 3 ? -1 : -dir; n[i][1] += dir; }
  return { songId: SONG.id, difficulty: diff, offset: 0, notes: n.map(([b, lane]) => ({ time: Math.round(b * BEAT * 1000), lane, type: 'tap' })) };
}
// 親子模式：由 Easy 譜自動轉成左右兩鍵，每兩拍最多一個音符
function familyMap(map, gap = Math.max(SONG.familyGap || 2, Math.ceil(1 / BEAT)) * BEAT * 1000 - 40) {
  let last = -1e9; const notes = [];
  for (const x of map.notes) if (x.time - last >= gap) { notes.push({ ...x, lane: x.lane < 2 ? 0 : 1 }); last = x.time + (x.dur ? Math.max(0, Math.min(x.dur, 1700) + 480 - gap) : 0); }
  // 親子模式：長按不和其他音重疊，結束後留一點時間換手
  notes.forEach((x, i) => { if (!x.dur) return; const room = (notes[i + 1]?.time ?? 1e9) - x.time - 480; x.dur = Math.min(x.dur, room, 1700); if (x.dur < 650) { x.dur = 0; x.type = 'tap'; } });
  return { ...map, difficulty: 'family', notes };
}

/* ---------- 合成器：直接算出整首歌的波形，因此節奏譜與聲音完全對齊 ---------- */
const SR = 32000;
function renderSong() {
  const len = Math.ceil((SONG.beats * BEAT + 2) * SR), L = new Float32Array(len), R = new Float32Array(len), S = new Float32Array(len), cache = {};
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const damp = (o, f, a, d) => { // 衰減正弦
    if (f > SR * .45) return; const w = 2 * Math.PI * f / SR, r = Math.exp(-d / SR), c = 2 * r * Math.cos(w), rr = r * r; let y1 = 0, y0 = a * Math.sin(w);
    for (let i = 0; i < o.length; i++) { o[i] += y0; const y = c * y0 - rr * y1; y1 = y0; y0 = y; } };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;
  const make = {
    piano(m) { const o = new Float32Array(SR * 2.6), f = hz(m); for (let n = 1; n <= 9; n++) { const ff = f * n * Math.sqrt(1 + .0004 * n * n); damp(o, ff, .5 / n ** 1.35 * (n === 7 ? .4 : 1), 1.1 + n * .7 + f / 500); damp(o, ff * 1.0007, .3 / n ** 1.4, .8 + n * .5 + f / 600); } for (let i = 0; i < 260; i++) o[i] += rnd() * .1 * (1 - i / 260); return o; },
    bell(m) { const o = new Float32Array(SR * 1.8), f = hz(m); damp(o, f, .5, 2.6); damp(o, f * 2.76, .22, 6); damp(o, f * 5.4, .1, 12); return o; },
    pluck(m) { const o = new Float32Array(SR * 1.1), f = hz(m); for (let n = 1; n <= 7; n++) damp(o, f * n, .7 / n ** 1.2, 3 + n * 2.4); return o; },
    str(m) { const o = new Float32Array(SR * 2), f = hz(m); for (const dt of [.9975, 1, 1.0028]) for (let n = 1; n <= 9; n++) damp(o, f * n * dt, .2 / n ** 1.25, .05); for (let i = 0; i < o.length; i++) o[i] *= Math.min(1, i / (SR * .11)); return o; },
    vln(m) { const o = new Float32Array(SR * 1.6), f = hz(m); for (const dt of [.9972, 1, 1.0031]) for (let n = 1; n <= 10; n++) damp(o, f * n * dt, .2 / n ** 1.15, .9 + n * .25); for (let i = 0; i < 400; i++) o[i] *= i / 400; return o; },
    brass(m) { const o = new Float32Array(SR * 1.9), f = hz(m), hi = new Float32Array(o.length); for (let n = 1; n <= 4; n++) damp(o, f * n, .34 / n ** .7, .7); for (let n = 5; n <= 13; n++) damp(hi, f * n, .3 / n ** .95, 2.4); for (let i = 0; i < o.length; i++) o[i] = o[i] * Math.min(1, i / 350) + hi[i] * Math.min(1, i / 1100); return o; },
    snare() { const o = new Float32Array(SR * .16); damp(o, 190, .35, 30); damp(o, 330, .2, 40); let p = 0; for (let i = 0; i < o.length; i++) { const x = rnd(); o[i] += (x - p * .5) * .34 * Math.exp(-i / 900); p = x; } return o; },
    crash() { const o = new Float32Array(SR * 1.7); let p = 0, q = 0; for (let i = 0; i < o.length; i++) { const x = rnd(), y = x - p; o[i] = (y - q * .4) * .2 * Math.exp(-i / 11000); q = y; p = x; } return o; },
    cast() { const o = new Float32Array(SR * .07); damp(o, 2300, .5, 90); damp(o, 3150, .35, 110); return o; },
    vs(m) { const o = new Float32Array(SR * 3.4), f = hz(m); for (const dt of [.9974, 1, 1.0029]) for (let n = 1; n <= 9; n++) damp(o, f * n * dt, .19 / n ** 1.2, .22 + n * .12); for (let i = 0; i < 450; i++) o[i] *= i / 450; return o; },
    flute(m) { const o = new Float32Array(SR * 3), f = hz(m); [1, .32, .14, .05].forEach((a, i) => damp(o, f * (i + 1), a * .6, .25)); damp(o, f * 1.003, .2, .25); for (let i = 0; i < 700; i++) o[i] *= i / 700; return o; },
    reed(m) { const o = new Float32Array(SR * 3), f = hz(m); [.6, .5, .7, .36, .3, .2, .14, .1].forEach((a, i) => damp(o, f * (i + 1), a * .42, .25)); for (let i = 0; i < 600; i++) o[i] *= i / 600; return o; },
    timp(m) { const o = new Float32Array(SR), f = hz(m); damp(o, f, .8, 5); damp(o, f * 1.5, .3, 8); damp(o, f * 1.99, .2, 10); for (let i = 0; i < 700; i++) o[i] += rnd() * .12 * (1 - i / 700); return o; },
    wood() { const o = new Float32Array(SR * .2); damp(o, 1150, .6, 45); damp(o, 1830, .3, 60); return o; },
    shake() { const o = new Float32Array(SR * .09); let p = 0; for (let i = 0; i < o.length; i++) { const x = rnd(); o[i] = (x - p) * .3 * Math.exp(-i / 500); p = x; } return o; }
  };
  let mix = .8;   // 各段音量層次
  const put = (inst, beat, m, dur, vel, pan = 0, send = .25) => { vel *= mix;
    const src = cache[inst + m] ||= make[inst](m), at = Math.round(beat * BEAT * SR), hold = Math.round(dur * BEAT * SR), rel = SR * (inst === 'str' ? .12 : .1);
    const gl = vel * Math.cos((pan + 1) * Math.PI / 4), gr = vel * Math.sin((pan + 1) * Math.PI / 4), n = Math.min(src.length, len - at, hold + rel * 6 | 0);
    let g = 1; const k = Math.exp(-1 / rel);
    for (let i = 0; i < n; i++) { if (i > hold) g *= k; const x = src[i] * g; L[at + i] += x * gl; R[at + i] += x * gr; S[at + i] += x * vel * send; } };
  SONG.compose({ put, vol: v => mix = v });
  // 殘響
  for (const [out, sh] of [[L, 0], [R, 23]]) {
    const wet = new Float32Array(len);
    for (const [d, g] of [[1187, .8], [1301, .79], [1423, .77], [1543, .75]]) { const D = d + sh, buf = new Float32Array(D); let p = 0, lp = 0; for (let i = 0; i < len; i++) { const y = buf[p]; lp = y * .7 + lp * .3; buf[p] = S[i] + lp * g; wet[i] += y * .25; if (++p === D) p = 0; } }
    for (const d of [241 + sh, 83 + sh]) { const buf = new Float32Array(d); let p = 0; for (let i = 0; i < len; i++) { const y = buf[p], x = wet[i] + y * .5; buf[p] = x; wet[i] = y - x * .5; if (++p === d) p = 0; } }
    for (let i = 0; i < len; i++) out[i] += wet[i] * .6;
  }
  let pk = 0; for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
  const g = (SONG.gain || 1.25) / pk, fade = SR * 1.2; for (let i = 0; i < len; i++) { const f = Math.min(1, (len - i) / fade); L[i] = Math.tanh(L[i] * g) * .95 * f; R[i] = Math.tanh(R[i] * g) * .95 * f; }
  return { L, R, len };
}
function toreadorScore({ put, vol }) {
  // 前奏：號角與四拍預備
  [[0, 57, 1], [1, 57, .5], [1.5, 57, .5], [2, 64, 2]].forEach(([b, m, d]) => { put('brass', b, m, d, .4, -.2); put('brass', b, m + 7 - (b === 2 ? 3 : 0), d, .3, .2); }); put('timp', 0, 45, 1, .6); put('timp', 2, 40, 1, .6);
  for (let i = 4; i < 8; i++) put('wood', i, 0, 1, i === 4 ? .5 : .36); [6.5, 7, 7.25, 7.5, 7.75].forEach((b, i) => put('snare', b, 0, 1, .12 + i * .05, .2));
  const march = (list, st, big) => {
    list.forEach(([b, m, d]) => {
      const on = Math.abs(b * 2 - Math.round(b * 2)) < .01, v = on ? 1 : .72;
      if (d === 2 && b - st < 30) { for (let k = 0; k < 14; k++) put('vln', b + k / 8, k % 2 ? m + 2 : m, .125, k ? .3 : .62, .15); put('brass', b, m - 12, 1.8, .34, -.25); }
      else { put('vln', b, m, d * .8, .62 * v, .15); put('piano', b, m, d * .7, .3 * v, 0); }
      if (big && on) { put('brass', b, m - 12, d * .8, .36, -.3); put('bell', b, m, d, .13, .45, .5); }
    });
    HA.forEach((c, i) => { const b = st + i, [bass, ...tri] = CH[c]; put('pluck', b, bass, .5, .62, -.15); put('pluck', b, bass - 12, .5, .3, -.15); tri.forEach((m, k) => { put('vln', b + .5, m, .3, .15, k * .3 - .5); if (big) put('brass', b + .5, m, .3, .1, .3 - k * .3); });
      put('timp', b, i % 2 ? 40 : 45, .8, i % 2 ? .22 : .4); put('snare', b + .5, 0, 1, .2, .2); put('snare', b + .75, 0, 1, .12, .2); if (big) put('snare', b, 0, 1, .16, .2); if (i % 8 === 0) put('crash', b, 0, 3, big ? .5 : .36, .3); });
  };
  const theme = (list, st, big) => {
    list.forEach(([b, m, d]) => {
      put(big ? 'brass' : 'vln', b, m, d * .93, big ? .52 : .6, -.05); if (d > .9) put('str', b, m, d * .95, .3, .2, .4); put(big ? 'vln' : 'piano', b, big ? m + 12 : m, d * .9, big ? .42 : .34, .15);
      if (big && Math.abs(b - Math.round(b)) < .01) put('bell', b, m + 12, d, .13, .45, .5);
    });
    HB.forEach((c, i) => { const b = st + i, [bass, ...tri] = CH[c]; put('pluck', b, bass, .55, .56, -.2); if (big) put('pluck', b, bass - 12 > 27 ? bass - 12 : bass, .55, .3, -.2);
      tri.forEach((m, k) => put(big ? 'vln' : 'pluck', b + .5, m, .3, big ? .16 : .2, k * .4 - .4)); put('shake', b + .5, 0, 1, .4, .5);
      if (i % 2) { put('cast', b, 0, 1, .16, .55); put('cast', b + T * 2, 0, 1, .12, .55); put('cast', b + T * 4, 0, 1, .12, .55); }
      if (big) { put('timp', b, i % 2 ? 36 : 41, .8, i % 2 ? .24 : .44); put('snare', b + .5, 0, 1, .15, .2); if (i % 8 === 0) put('crash', b, 0, 3, .42, .3); } });
  };
  march(SCORE.A, SEC.A, false);
  for (let i = 0; i < 8; i++) { const [bass, ...tri] = CH[i % 2 ? 'f' : 'F'], b = 40 + i; put('pluck', b, bass, .6, .5, -.2); tri.forEach(m => put('pluck', b + .5, m, .3, .22, .2)); put('shake', b + .5, 0, 1, .4, .5); if (i % 2) [0, 2, 4].forEach(k => put('cast', b + T * k, 0, 1, .16, .55)); }
  vol(.56); theme(SCORE.B, SEC.B, false); vol(.8);
  [60, 62, 64, 65, 67, 69, 70, 72, 74, 76, 77, 79, 81, 82, 84, 84].forEach((m, i) => { put('vln', 88 + i / 4, m, .25, .3 + i * .02, .1); put('snare', 88 + i / 4, 0, 1, .04 + i * .012, .2); }); [88, 89, 90, 91].forEach(b => put('pluck', b, 48, .8, .5));
  vol(1); theme(SCORE.C, SEC.C, true); FILL.forEach(([b, m, d]) => { put('brass', b, m, d * .8, .4, .35); put('brass', b, m - 5, d * .8, .24, -.4); });
  for (let i = 0; i < 16; i++) { put('vln', 132 + i / 4, i % 2 ? 76 : 64, .25, .3 + i * .015, i % 2 ? .3 : -.3); put('snare', 132 + i / 4, 0, 1, .06 + i * .013, .2); } [40, 44, 47, 40].forEach((m, i) => { put('brass', 132 + i, m + 12, .8, .3); put('pluck', 132 + i, m, .8, .6); });
  march(SCORE.D, SEC.D, true);
  // 尾奏
  const hit = (b, ms, d, v) => ms.forEach((m, k) => { put('brass', b, m, d, v, k / ms.length - .4); put('vln', b, m + 12, d, v * .8, .4 - k / ms.length, .4); });
  CODA.forEach(([b, m, d]) => { hit(b, d >= 2 ? [45, 57, 61, 64, 69] : [57, 61, 64], d * .85, d >= 2 ? .26 : .22); put('vln', b, m, d * .85, .55, .1); put('piano', b, m, d * .8, .4); put('timp', b, 45, 1, .5); });
  put('crash', 168, 0, 3, .5); put('crash', 172, 0, 3, .5); put('crash', 174, 0, 4, .7); for (let k = 0; k < 8; k++) put('timp', 173 + k / 8, 45, .2, .16 + k * .03); [81, 85, 88, 93].forEach((m, k) => put('bell', 174 + k * .25, m, 3, .22, .3, .6));
}

/* ==================== 命運 ==================== */
// 由總譜資料（fate.js、mozart40.js、winter.js）讀出節奏譜與各聲部
function scoreMap(D, diff) {
  const s = D.charts[diff], div = D.div || 4, notes = []; let t = 0;
  for (let i = 0; i < s.length; i += 2) { t += FCODE.indexOf(s[i]); notes.push({ time: Math.round(t / div * BEAT * 1000), lane: +s[i + 1], type: 'tap' }); }
  return { songId: SONG.id, difficulty: diff, offset: 0, notes };
}
function playScore(D, P, put) {
  const div = D.div || 4;
  for (const k in P) { const [inst, g, pan, short] = P[k], s = D.score[k]; let t = 0; for (let i = 0; i < s.length; i += 4) { t += FCODE.indexOf(s[i]); const v = +s[i + 3], d = FCODE.indexOf(s[i + 2]) / div; if (v) put(short && d < .3 ? short : inst, t / div, FCODE.indexOf(s[i + 1]) + 26, d * .94, g * v / 8, pan, .3); } }
}
function mozartScore({ put, vol }) {
  vol(.62);
  for (let i = 4; i < 8; i++) put('wood', i, 0, 1, i === 4 ? .8 : .58);
  // 前奏：中提琴的不安律動先出現
  for (let i = 0; i < 16; i++) { const hi = i % 4 > 1; put('vln', i / 4, hi ? 58 : 55, .22, .2 + i * .008, .2); put('vln', i / 4, hi ? 67 : 58, .22, .18 + i * .008, .2); } put('pluck', 0, 43, .8, .6); put('pluck', 2, 55, .8, .5);
  playScore(MOZART40, { v1: ['vs', .56, -.35], v2: ['vs', .36, -.1], va: ['vln', .26, .25], vc: ['vs', .5, .35], cl: ['flute', .32, .1] }, put);
  for (const [a, b] of [[8 + 31, 8 + 39], [62, 90], [8 + 125.5, 8 + 138], [8 + 152, 8 + 158], [8 + 168, 8 + 200]]) for (let t = Math.ceil(a); t < b; t++) put('timp', t, t % 2 ? 41 : 46, .6, t % 2 ? .2 : .36);
  for (const b of [62, 138, 202]) put('crash', b, 0, 3, .3, .3);
  put('timp', 208, 43, 2, .8);
}
function winterScore({ put, vol }) {
  vol(.62);
  for (let i = 0; i < 40; i++) put('shake', i / 10, 0, .1, .05 + i * .004, Math.sin(i / 5) * .7); [84, 80, 77, 72].forEach((m, i) => put('bell', i, m, 1, .16, .3 - i * .2, .6));
  for (let i = 4; i < 8; i++) put('wood', i, 0, 1, i === 4 ? .8 : .58);
  playScore(WINTER, { so: ['vs', .56, 0, 'vln'], v1: ['vs', .34, -.45, 'vln'], v2: ['vs', .32, -.2, 'vln'], va: ['vs', .32, .25, 'vln'], vc: ['vs', .44, .4, 'vln'], cb: ['vs', .34, .4, 'vln'] }, put);
  // 冷風裡的鐘琴與跺腳的鼓
  for (let b = 8; b < 52; b += 4) put('bell', b, [77, 80, 82, 84][(b / 4) % 4], 2, .1, .4, .6);
  for (const [a, b] of [[94, 112], [144, 176]]) for (let t = a; t < b; t++) { put('timp', t, t % 2 ? 36 : 41, .6, t % 2 ? .22 : .4); put('shake', t + .5, 0, .3, .2, .4); }
  for (const b of [52, 112, 144, 172]) put('crash', b, 0, 3, .3, .3);
}
if (typeof module !== 'undefined') module.exports = { beatPhase, SONGS, setSong, now: () => ({ SONG, BEAT }), SEC, SCORE, makeBeatmap, familyMap, renderSong, SR };

// 〈閃耀街頭〉每一拍的時間（毫秒差）：後半速度有起伏
const NEON1_GRID = 'cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cx cy cx cx cx cx cx cx cx cx cx cx cx cy cx at cs cr cq cu cz cy cv cp cn co ct cw cw cx cw cy cx cy cx cy cx cx cx cw cw ct cp cm cm co cq cq cr cq cq co cp ct cv cv cv cv cw cw cw cx cx cx cv cv cv cu cy d0 d0 cy cx cv cv ct cn ci cj cm cq ct ct cu ct cu ct cu cu cu cv cw cw cw cw cx cw cx cx cw cw cw cv cv cu ct cs cq co cl cm cn cr ct cs ct cu cu cv cu cu cv cv cw cw cw cw cx cx cw cv cv cu cu cu cu ct cu ct cu ct cu ct cu ct cu ct cu cu ct cu ct cu ct cu ct cu ct cu ct cu cu ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct ct'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]);
/* 霓虹幻舞城：作者提供的四首音樂檔，完整長度 */
SONGS.neon_1 = {
  id: 'neon_1', title: '閃耀街頭', from: 'Dancing on Shining Streets', kingdom: 'electronic', slot: 'stage1', bpm: 129.4, meter: 4, beats: 389, familyGap: 2, phaseBpm: 129.01, grid: NEON1_GRID,
  audio: 'music/dancing_on_shining_streets.mp3', audioOffset: 78.0, phase: 199.0, source: '作者提供的音樂檔', license: 'author',
  difficulties: { easy: { level: 4 }, normal: { level: 7 }, hard: { level: 10 }, expert: { level: 12 } },
  foes: [['nd_bat', '電音飛碟 DJ 蝠', 8], ['nd_bunny', '節奏音階跳跳兔', 164]], hot: [[132, 196], [262, 322]],
  map: () => ({ notes: [] })
};
SONGS.neon_2 = {
  id: 'neon_2', title: '失重弧線', from: 'The Weightless Curve', kingdom: 'electronic', slot: 'stage2', bpm: 133, meter: 4, beats: 395, familyGap: 2,
  audio: 'music/the_weightless_curve.mp3', audioOffset: -1180.4, phase: 175.0, source: '作者提供的音樂檔', license: 'author',
  difficulties: { easy: { level: 4 }, normal: { level: 7 }, hard: { level: 10 }, expert: { level: 12 } },
  foes: [['nd_sprite', '雷射幻彩精靈', 8], ['nd_bear', '炫光低音音響獸', 204]], hot: [[76, 140], [204, 268], [304, 336]],
  map: () => ({ notes: [] })
};
SONGS.neon_3 = {
  id: 'neon_3', title: '螢幕之外', from: 'Beyond the Screen', kingdom: 'electronic', slot: 'stage3', bpm: 132, meter: 4, beats: 396, familyGap: 2,
  audio: 'music/beyond_the_screen.mp3', audioOffset: 100.0, phase: 103.9, source: '作者提供的音樂檔', license: 'author',
  difficulties: { easy: { level: 5 }, normal: { level: 8 }, hard: { level: 11 }, expert: { level: 13 } },
  foes: [['nd_bat', '電音飛碟 DJ 蝠', 8], ['nd_bunny', '節奏音階跳跳兔', 104], ['nd_bear', '炫光低音音響獸', 200], ['nd_sprite', '雷射幻彩精靈', 280]], hot: [[136, 196], [248, 312], [344, 374]],
  map: () => ({ notes: [] })
};
SONGS.neon_boss = {
  id: 'neon_boss', title: '強制關機', from: 'Hard Shutdown', kingdom: 'electronic', slot: 'boss', bpm: 150, meter: 4, beats: 448, phases: [8, 164, 292], familyGap: 2,
  audio: 'music/hard_shutdown.mp3', audioOffset: -276.0, phase: 132.0, source: '作者提供的音樂檔', license: 'author',
  difficulties: { easy: { level: 5 }, normal: { level: 8 }, hard: { level: 11 }, expert: { level: 14 } },
  foes: [['nd_boss', '電音幻彩領主', 8]], hot: [[100, 132], [164, 196], [228, 260], [364, 416]],
  map: () => ({ notes: [] })
};

/* 萬聲原野：作者提供的四首世界音樂（日本、非洲、中東、中國），完整長度 */
// 〈緋紅山門〉中途有短暫停頓，另存每一拍的時間（毫秒差）
const GRID_FOLK_1 = 'dc dc db dc dc db db da da d9 da da db db db db db db db da db db db dc dc dc dc dd dc dd dc dd dd dc dd dc dc dc dd dc dc dc dc dc dc db dc dc dc db db db db db dc db db dc dc dc dc dc dc dc dc dd dc dd dc dd dc dc dc dd dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc bg da d9 d9 d8 d9 d9 d9 db db db dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc db dc dc dc db db db da da da da db da dc dc dd de df dg df df df de de dd dd dd dc dc db dc db da da da d9 d8 d9 d9 da da da db db db da db db dc db dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dd dc dd dc dd dc dc dc dd dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]);
// 〈遠古脈動〉中途有短暫停頓，另存每一拍的時間（毫秒差）
const GRID_FOLK_3 = 'dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc db dc db db da da db da da db db db db dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc b8 dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc db dc db db db db db db dc dc dc dc dc dc dd dc dd dc dd dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dd dc dd dc dd dc dc dd dc dc dc dc db dc db db db db db b6 dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]);
SONGS.folk_1 = {
  id: 'folk_1', title: '緋紅山門', from: 'Gate of the Crimson Peak・日本風格', kingdom: 'folk', slot: 'stage1', bpm: 125, meter: 4, beats: 259, familyGap: 2, grid: GRID_FOLK_1,
  audio: 'music/gate_of_the_crimson_peak.mp3', audioOffset: -1259.6, phase: 69.0, source: '作者提供的音樂檔', license: 'author',
  difficulties: { easy: { level: 4 }, normal: { level: 7 }, hard: { level: 10 }, expert: { level: 12 } },
  foes: [['wd_m1', '和風竹音妖', 8]], hot: [[100, 164], [200, 246]],
  map: () => ({ notes: [] })
};
SONGS.folk_2 = {
  id: 'folk_2', title: '高草之舞', from: 'Dance of the Tall Grass・非洲風格', kingdom: 'folk', slot: 'stage2', bpm: 118, meter: 4, beats: 291, familyGap: 2,
  audio: 'music/dance_of_the_tall_grass.mp3', audioOffset: 104.0, phase: 362.3, source: '作者提供的音樂檔', license: 'author',
  difficulties: { easy: { level: 4 }, normal: { level: 7 }, hard: { level: 10 }, expert: { level: 12 } },
  foes: [['wd_m2', '咒鼓薩瓦納獸', 8]], hot: [[128, 184], [244, 274]],
  map: () => ({ notes: [] })
};
SONGS.folk_3 = {
  id: 'folk_3', title: '遠古脈動', from: 'The Ancient Pulse・中東風格', kingdom: 'folk', slot: 'stage3', bpm: 125, meter: 4, beats: 253, familyGap: 2, grid: GRID_FOLK_3,
  audio: 'music/the_ancient_pulse.mp3', audioOffset: 140.0, phase: 52.0, source: '作者提供的音樂檔', license: 'author',
  difficulties: { easy: { level: 5 }, normal: { level: 8 }, hard: { level: 11 }, expert: { level: 13 } },
  foes: [['wd_m3', '流沙弦音石像', 8]], hot: [[88, 148], [200, 244]],
  map: () => ({ notes: [] })
};
SONGS.folk_boss = {
  id: 'folk_boss', title: '巨靈最終圍攻', from: 'Titan’s Final Siege', kingdom: 'folk', slot: 'boss', bpm: 131, meter: 4, beats: 262, phases: [8, 120, 184], familyGap: 2,
  audio: 'music/titans_final_siege.mp3', audioOffset: 630.3, phase: 178.0, source: '作者提供的音樂檔', license: 'author',
  difficulties: { easy: { level: 5 }, normal: { level: 8 }, hard: { level: 11 }, expert: { level: 14 } },
  ally: 'wd_m4', foes: [['wd_boss', '遠古混沌巨靈', 8]], hot: [[88, 116], [152, 180], [216, 248]],
  map: () => ({ notes: [] })
};
/* ==================== 森巴狂歡島：四首拉丁歌（作者提供的完整原檔） ==================== */
const GRID_LATIN_1 = 'dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc db dc db dc db dc db db dc db dc db dc db dc dc dc dc dc dc dc dc dc dc dc dc dc dc dd dc dc dd dc dd dc dd dc dc dc dc dc dc db dc dc dc db dd dc dc dc dd dc dc dc dc dc dc dc dc dc dc dc dc b4 dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dd dc dc dd dc dd dc dc dc dc db dc db dc dc db dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dd dc dd dc de dd dd de dd de de dd de de de dd dc dc db db da d9 da d9 da da db da db dc db dc dc dc db dc dc db dc dd dc dc dc dd dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dd dc dd dd dd dd dc dd dc dc db dc dc db dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]);
SONGS.latin_1 = {
  id: 'latin_1', title: '馭浪之火', from: 'Ride the Ocean Fire', kingdom: 'latin', slot: 'stage1', bpm: 125.0, meter: 4, beats: 373, familyGap: 2, grid: GRID_LATIN_1,
  audio: 'music/ride_the_ocean_fire.mp3', audioOffset: 132.0, phase: 52.0, source: '作者提供的音樂檔', license: 'author',
  difficulties: { easy: { level: 4 }, normal: { level: 7 }, hard: { level: 10 }, expert: { level: 12 } },
  foes: [], hot: [[100, 156], [164, 216], [320, 344]],
  map: () => ({ notes: [] })
};
const GRID_LATIN_2 = 'dc dd dc dc dd dc dc dd dc dc dc dc db dc dc dc dc db dc dd dc dc dc db dc dc dc dc dd dc dc dc dc dc dc dc dc dc dc dc dc dc db dc dc dc dc dc dc dc dd dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc db dc dc dc dc dc dc dc dc dc dc dc dd dc dc dc dc dc dc dc dc dc dc dc dc dd dc dc dc dc dc bg dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc db dc dc db dc dc dc dc dc dc dd dc dc dd dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc db dc dc db dc db dc db dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc dc db dc dc dc db dc dc dd dc dc dc dd dc dc dc dc dc dc dc dc dc dc dc dc dc db dc db dc db dc dc db dc dc dc dc dc dc dc dc dc dc'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]);
SONGS.latin_2 = {
  id: 'latin_2', title: '火焰森巴', from: 'Samba de Fuego', kingdom: 'latin', slot: 'stage2', bpm: 125.0, meter: 4, beats: 372, familyGap: 2, grid: GRID_LATIN_2,
  audio: 'music/samba_de_fuego.mp3', audioOffset: 477.2, phase: 417.0, source: '作者提供的音樂檔', license: 'author',
  difficulties: { easy: { level: 4 }, normal: { level: 7 }, hard: { level: 10 }, expert: { level: 12 } },
  foes: [], hot: [[100, 148], [256, 300], [316, 352]],
  map: () => ({ notes: [] })
};
const GRID_LATIN_3 = 'cj ck cj cj ck cj ck cj cj cj ci ch cg cf cf cg cg ch ci cj ck cj cl ck ck cl ck cl ck cl cl cm cl cm cm cm cl cl ck ck ck ck cj ck ck ck ck cl cl cm cm cm cn cn cn cn cm cl cl cl ck cj cj ck cj ck cj ck ck ck ck ck ck ck ck ck cj ck ck ck ck ck cl ck ck cl ck ck cl ck ck cj cj cj ci ci ch ci ci ci ch ci ch ch ch ch ch ci ci cj cj cj cj cj cj ck cj cj ck cj cj cj ck cj cj ci ch ch cf ce cd cc cb cc cd cf cg ch ch cj cj cj cj ck cj cj cj cj cj cj cj cj ci cj cj cj ck cj ck ck cl cm cn co cp cp co co cn cm cm cl cl cl cl cm cl cm cl cm cl cl cl cl cl ck ck cj ck cj ck ck ck ck cj ck ck cj cj ck cj ck ck ck ck cl ck ck ck ck ck cj ck cj cj ck cj cj cj cj cj ci ci ci ch ch cg ch cg cg cg ch ci ci ci cj cj cj cj ck cj cj cj ck cj cj cj ck ci cj ci cg cg ce cd cd cc cd ce ce cg ch ch ci ci ci cj cj cj cj cj ck cj cj cj ck cj cj ck cj cj ck ck cl cm cn cp cq cr cs cr cr cq cp cn cn cm cl ck cl ck ck ck cl ck ck cl ck cj ck cj ck cj cj cj ci cj ci ci cj ci cj cj cj cj cj ck cj cj cj cj cj cj cj cj cj cj ci cj ck cj cj cj ck cj ck ck cj ck ck ck cj ck ck cj ck ck ck ck cl ck ck ck ck ck cj ck cj ck ck ck ck ck cl ck ck ck cj ck cj ck cj cj ck cj cj cj ck cj cj ck cj cj ck cj cj cj'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]);
SONGS.latin_3 = {
  id: 'latin_3', title: '烈火之魂', from: 'Almas Bajo Fuego', kingdom: 'latin', slot: 'stage3', bpm: 132.95, meter: 4, beats: 393, familyGap: 2, grid: GRID_LATIN_3,
  audio: 'music/almas_bajo_fuego.mp3', audioOffset: 112.8, phase: 150.1, source: '作者提供的音樂檔', license: 'author',
  difficulties: { easy: { level: 5 }, normal: { level: 8 }, hard: { level: 11 }, expert: { level: 13 } },
  foes: [], hot: [[104, 160], [232, 288], [324, 352]],
  map: () => ({ notes: [] })
};
SONGS.latin_boss = {
  id: 'latin_boss', title: '恐懼之主', from: 'El Dueño del Miedo', kingdom: 'latin', slot: 'boss', bpm: 140.0, meter: 4, beats: 389, phases: [8, 136, 272], familyGap: 2,
  audio: 'music/el_dueno_del_miedo.mp3', audioOffset: 75.0, phase: 79.9, source: '作者提供的音樂檔', license: 'author',
  difficulties: { easy: { level: 5 }, normal: { level: 8 }, hard: { level: 11 }, expert: { level: 14 } },
  foes: [['ld_boss', '暗黑黃金戰王', 8]], hot: [[136, 200], [208, 264], [328, 340]],
  map: () => ({ notes: [] })
};

/* 冥界城堡：五座浮台與兩段決戰。每一關都是首領戰 */
const GRID_UW_1 = 'au au av av aw aw aw av ax aw ay ay ay az ay az b0 az b0 b0 b0 az b0 az az az az az ax ax aw aw aw av av av av au at au at au au au au av aw aw aw ax ay ay az b0 b0 b0 b1 b0 b1 b1 b2 b2 b2 b2 b2 b3 b2 b3 b3 b4 b4 b4 b4 b3 b2 b2 b2 b0 b1 b0 b0 az b0 b0 b0 az b0 b0 b0 b0 b1 b1 b2 b1 b1 b1 b0 b0 b0 b0 b1 b1 b1 b2 b2 b2 b2 b2 b3 b2 b3 b3 b3 b3 b3 b2 b2 b0 b1 b0 b0 b0 b1 b1 b1 b0 b1 b0 b1 b0 b1 b1 b2 b1 b1 b0 b1 b0 b0 b1 b0 b1 b1 b1 b1 b1 b0 b0 b0 b0 b0 b0 b1 az b0 az az az az ay az az az az az ay ay ay ay az ay ay az az az az b0 az b0 b1 b0 b1 b1 b1 b1 b1 b1 b1 b1 b2 b1 b1 b1 b1 b0 b1 b1 b2 b1 b2 b1 b1 b1 b2 b1 b1 b2 b2 b2 b2 b1 b2 b1 b2 b1 b2 b1 b1 b2 b1 b0 b1 b0 b1 b1 b0 b1 b1 b0 b1 b0 b0 b1 b0 b1 b1 b1 b0 b2 b2 b1 b1 b1 b1 b2 b1 b1 b1 b1 b1 b0 b0 b0 az b1 b1 b0 b2 b2 b1 b2 b3 b2 b2 b3 b2 b2 b2 b2 b2 b1 b2 b1 b1 b1 b1 b1 b2 b1 b2 b3 b2 b3 b3 b3 b5 b5 b4 b5 b4 b4 b4 b4 b3 b3 b2 b2 b1 b0 b1 b0 b0 b0 b1 b0 b1 b1 b2 b3 b2 b3 b3 b3 b3 b3 b3 b3 b3 b3 b2 b2 b2 b1 b0 b1 b0 b1 b0 b1 b2 b1 b2 b2 b2 b2 b3 b4 b4 b4 b5 b4 b4 b3 b3 b4 b2 b2 b2 b1 b1 b1 b1 b1 b2 b2 b2 b2 b3 b3 b3 b2 b2 b2 b2 b2 b1 b2 b1 b1 b1 b1 b2 b1 b2 b2 b2 b2 b2 b2 b2 b2 b1 b2 b1 b2 b2 b1 b2 b2 b2 b2 b2 b2 b2 b2 b2 b2 b3 b2 b3 b3 b2 b2 b3 b2 b3 b2 b2 b2 b2 b2 b1 b1 b1 b2 b2 b2 b3 b2 b3 b3 b2 b3 b3 b3 b4 b3 b3 b3 b3 b3 b2 b3 b2 b3 b2 b2 b2 b2 b1 b2 b2 b2 b2 b2 b3 b3 b4 b4 b3 b4 b5 b3 b5 b5 b4 b4 b4 b3 b3 b3 b3 b3 b3 b3 b4 b3 b2 b3 b2 b4 b3 b3 b2 b2 b1 b2 b0 b0 b0 az az ay az ay ay ay ay ax ay az ay ay az az ay az ay'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]);
SONGS.uw_1 = {
  id: 'uw_1', title: '末日聖堂', from: 'Apocalyptic Cathedral', kingdom: 'underworld', slot: 'boss', bpm: 151.1, meter: 4, beats: 496, phases: [8, 200, 376], familyGap: 2, grid: GRID_UW_1,
  audio: 'music/apocalyptic_cathedral.mp3', audioOffset: 197, phase: 324.1, source: '作者提供的音樂檔', license: 'author',
  difficulties: { easy: { level: 5 }, normal: { level: 9 }, hard: { level: 12 }, expert: { level: 15 } },
  foes: [['uz1', '安魂管風琴師・安東尼奧', 8]], hot: [[120, 152], [200, 224], [248, 272], [296, 344], [392, 420], [448, 492]],
  map: () => ({ notes: [] })
};
SONGS.uw_2 = {
    id: 'uw_2', title: '鋼鐵律令', from: 'The Iron Decree', kingdom: 'underworld', slot: 'boss', bpm: 150.0, meter: 4, beats: 439, familyGap: 2, phases: [8, 156, 296], grid: 'b4 b4 b4 b4 b4 b4 b4 b3 b3 b3 b4 b3 b4 b3 b4 b3 b4 b3 b3 b3 b3 b4 b3 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b3 b4 b5 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b3 b5 b4 b4 b4 b4 b5 b5 b5 b5 b4 b5 b4 b4 b4 b4 b3 b4 b3 b3 b3 b3 b3 b3 b3 b3 b3 b3 b4 b3 b4 b4 b4 b5 b4 b4 b5 b4 b5 b4 b4 b5 b4 b5 b4 b4 b5 b4 b4 b5 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b3 b4 b3 b4 b3 b3 b3 b4 b3 b4 b3 b4 b4 b3 b4 b4 b4 b5 b4 b5 b5 b4 b5 b5 b4 b5 b5 b4 b4 b5 b4 b4 b4 b4 b3 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b5 b4 b5 b4 b3 b4 b4 b5 b4 b4 b4 b4 b5 b3 b4 b4 b3 b3 b4 b3 b4 b4 b4 b4 b4 b5 b4 b4 b3 b4 b5 b4 b4 b5 b4 b4 b5 b4 b5 b4 b4 b4 b4 b4 b3 b4 b3 b4 b3 b4 b4 b4 b3 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b3 b4 b4 b5 b4 b4 b5 b4 b4 b5 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b3 b4 b3 b4 b3 b4 b4 b4 b4 b4 b5 b4 b4 b4 b5 b4 b4 b4 b5 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]),
    audio: 'music/the_iron_decree.mp3', audioOffset: 94, phase: 94, source: '作者提供的音樂檔', license: 'author',
    difficulties: { easy: { level: 5 }, normal: { level: 9 }, hard: { level: 12 }, expert: { level: 15 } },
    foes: [['uz2', '熔岩交響戰斧手・托爾瓦', 8]], hot: [[108, 136], [136, 156], [192, 208], [208, 224], [324, 344], [344, 368], [368, 412]],
    map: () => ({ notes: [] })
  };
SONGS.uw_5 = {
    id: 'uw_5', title: '森巴疾速', from: 'Samba Feroz', kingdom: 'underworld', slot: 'boss', bpm: 149.99, meter: 4, beats: 443, familyGap: 2, phases: [8, 148, 300], grid: 'b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b3 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b5 b4 b4 b4 b4 b5 b4 b4 b4 b4 b5 b4 b4 b5 b4 b4 b5 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b3 b4 b3 b4 b3 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b3 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b3 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b5 b4 b5 b5 b5 b4 b4 b4 b5 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b5 b4 b5 b4 b5 b4 b4 b5 b4 b4 b4 b4 b5 b3 b4 b4 b4 b3 b3 b4 b3 b4 b3 b4 b4 b3 b4 b4 b4 b3 b4 b3 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b5 b3 b4 b5 b4 b4 b4 b4 b5 b4 b4 b3 b4 b5 b4 b3 b4 b4 b4 b3 b4 b4 b4 b4 b3 b4 b4 b4 b5 b4 b4 b5 b5 b5 b4 b5 b4 b5 b4 b5 b5 b4 b5 b4 b5 b4 b5 b3 b4 b3 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b3 b4 b4 b4 b3 b4 b4 b4 b5 b4 b5 b4 b4 b5 b4 b4 b4 b4 b4 b4 b5 b4 b4 b3 b4 b3 b4 b4 b4 b4 b3 b4 b4 b4 b3 b3 b4 b3 b4 b3 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b5 b4 b5 b4 b4 b4 b5 b4 b4 b3 b4 b4 b3 b4 b4 b4'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]),
    audio: 'music/samba_feroz.mp3', audioOffset: 75, phase: 85.0, source: '作者提供的音樂檔', license: 'author',
    difficulties: { easy: { level: 5 }, normal: { level: 9 }, hard: { level: 12 }, expert: { level: 15 } },
    foes: [['uz5', '狂舞獸使・卡波耶拉', 8]], hot: [[124, 148], [148, 180], [212, 248], [284, 300], [300, 316], [316, 340]],
    map: () => ({ notes: [] })
  };
// 作者提供的使徒與決戰曲，完整長度
SONGS.uw_3 = {
    id: 'uw_3', title: '一人帝國', from: 'Empire of One', kingdom: 'underworld', slot: 'boss', bpm: 150.0, meter: 4, beats: 414, familyGap: 2, phases: [8, 152, 284], grid: 'b6 b6 b5 b6 b5 b5 b4 b5 b5 b5 b4 b5 b4 b4 b5 b4 b4 b4 b5 b3 b4 b4 b3 b4 b3 b3 b3 b4 b3 b3 b2 b3 b3 b3 b3 b3 b4 b3 b3 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b5 b4 b5 b4 b5 b5 b4 b5 b4 b5 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b3 b4 b4 b3 b4 b4 b4 b4 b5 b5 b4 b5 b5 b5 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b5 b4 b4 b4 b4 b4 b5 b4 b4 b4 b5 b4 b4 b3 b4 b4 b3 b4 b4 b4 b4 b3 b4 b5 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b5 b3 b4 b4 b4 b4 b4 b4 b3 b4 b4 b3 b4 b4 b4 b3 b4 b4 b3 b4 b4 b4 b3 b4 b4 b3 b4 b4 b3 b4 b4 b3 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b5 b4 b5 b4 b5 b5 b5 b4 b5 b5 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b5 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b3 b4 b3 b3 b4 b3 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b3 b4 b4 b5 b4 b4 b4 b4 b5 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b5 b4 b4 b4 b3 b4 b4 b4 b4 b4 b5 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b5 b4 b4 b4 b5 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]),
    audio: 'music/empire_of_one.mp3', audioOffset: 117, phase: 130, source: '作者提供的音樂檔', license: 'author',
    difficulties: { easy: { level: 5 }, normal: { level: 9 }, hard: { level: 12 }, expert: { level: 15 } },
    foes: [['uz3', '電音叛逆姬・瓦爾基麗', 8]], hot: [[72, 100], [128, 152], [152, 176], [240, 260], [312, 352], [384, 413]],
    map: () => ({ notes: [] })
  };
SONGS.uw_4 = {
    id: 'uw_4', title: '森林之魂', from: 'Anam na Coille', kingdom: 'underworld', slot: 'boss', bpm: 149.99, meter: 4, beats: 436, familyGap: 2, phases: [8, 160, 292], grid: 'b5 b4 b5 b4 b4 b3 b4 b5 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b5 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b5 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b5 b4 b3 b4 b4 b3 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b5 b4 b4 b4 b4 b5 b4 b4 b5 b4 b5 b5 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b3 b3 b4 b3 b3 b4 b3 b3 b4 b4 b3 b4 b4 b4 b4 b3 b4 b5 b4 b4 b4 b5 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b3 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b5 b4 b5 b4 b4 b5 b4 b5 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b5 b4 b5 b4 b4 b4 b4 b4 b4 b4 b5 b4 b3 b4 b4 b3 b4 b3 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b5 b4 b4 b4 b3 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b5 b4 b4 b5 b4 b5 b6 b5 b5 b5 b4 b5 b5 b4 b4 b4 b4 b4 b4 b4 b3 b4 b3 b3 b3 b3 b4 b3 b3 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b5 b5 b4 b5 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b3 b4 b4 b3 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b5 b4 b4 b4 b3 b4 b4 b3 b4 b4 b4 b5 b4 b5 b5 b4 b5 b4 b4 b5 b4 b5 b4 b5 b5 b4 b4 b4 b3 b3 b3 b3 b2 b3 b3 b3 b3 b3 b3 b3 b3 b3 b4 b3 b4 b4 b4 b4 b4 b5 b4'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]),
    audio: 'music/anam_na_coille.mp3', audioOffset: 88, phase: 103.0, source: '作者提供的音樂檔', license: 'author',
    difficulties: { easy: { level: 5 }, normal: { level: 9 }, hard: { level: 12 }, expert: { level: 15 } },
    foes: [['uz4', '枯木吟遊祭司・奧菲恩', 8]], hot: [[128, 160], [224, 256], [320, 356], [356, 376], [376, 392], [392, 416]],
    map: () => ({ notes: [] })
  };
SONGS.uw_boss = {
    id: 'uw_boss', title: '黑鋼王冠', from: 'Crown of Black Steel', kingdom: 'underworld', slot: 'boss', bpm: 150.0, meter: 4, beats: 424, familyGap: 2, phases: [8, 152, 288], grid: 'b4 b5 b4 b4 b5 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b5 b5 b5 b4 b5 b4 b5 b4 b4 b4 b5 b4 b5 b5 b4 b5 b4 b4 b4 b4 b3 b4 b4 b4 b4 b5 b4 b4 b4 b4 b3 b3 b4 b3 b3 b4 b3 b3 b4 b3 b4 b3 b4 b3 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b5 b4 b5 b4 b5 b4 b5 b4 b5 b4 b5 b4 b5 b5 b5 b4 b4 b4 b3 b4 b3 b3 b3 b4 b3 b4 b3 b4 b3 b4 b3 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b5 b4 b4 b5 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b3 b5 b4 b4 b4 b4 b5 b4 b4 b4 b5 b4 b5 b4 b5 b5 b4 b5 b4 b4 b5 b4 b4 b4 b4 b4 b4 b3 b4 b4 b3 b3 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b5 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b3 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b3 b4 b4 b4 b5 b4 b4 b4 b4 b5 b5 b4 b4 b5 b4 b4 b5 b4 b4 b5 b4 b4 b5 b4 b4 b3 b4 b4 b4 b3 b4 b4 b3 b4 b3 b4 b3 b4 b4 b3 b4 b4 b4 b4 b4 b3 b4 b5 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b5 b4 b4 b5 b3 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b3 b5 b3 b4 b4 b4 b4 b4 b3 b4 b4 b5 b4 b4 b4 b3 b4 b4 b3 b4 b4 b4 b4 b4 b5 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b5 b6 b5 b6 b5 b6 b6 b6'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]),
    audio: 'music/crown_of_black_steel.mp3', audioOffset: 72, phase: 87.0, source: '作者提供的音樂檔', license: 'author',
    difficulties: { easy: { level: 5 }, normal: { level: 9 }, hard: { level: 12 }, expert: { level: 15 } },
    foes: [['uz6', '法師穆西法', 8]], hot: [[192, 228], [228, 256], [288, 320], [320, 336], [336, 352], [352, 368], [368, 384]],
    map: () => ({ notes: [] })
  };
SONGS.uw_boss2 = {
    id: 'uw_boss2', title: '五冠歸寂', from: 'Five Crowns, One Silence', kingdom: 'underworld', slot: 'boss', bpm: 150.0, meter: 4, beats: 397, familyGap: 2, phases: [8, 140, 288], grid: 'b5 b5 b4 b5 b4 b5 b5 b4 b5 b4 b5 b4 b4 b5 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b5 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b3 b4 b4 b4 b3 b4 b3 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b5 b3 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b3 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b5 b4 b4 b4 b4 b4 b4 b4 b5 b5 b4 b4 b5 b4 b4 b5 b4 b4 b5 b4 b4 b4 b5 b3 b4 b4 b4 b3 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b3 b4 b4 b4 b5 b4 b3 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b5 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b5 b4 b4 b5 b4 b4 b4 b5 b4 b4 b4 b4 b4 b4 b4 b4 b4 b3 b4 b4 b3 b4 b4 b4 b3 b4 b4 b4 b4 b4 b3 b4 b4 b4 b4 b4 b5 b4 b3 b4 b3 b2 b3 b2 b2 b3 b2 b3 b2 b2 b3 b2'.split(' ').reduce((a, x) => (a.push(a[a.length - 1] + parseInt(x, 36) / 1000), a), [0]),
    audio: 'music/five_crowns_one_silence.mp3', audioOffset: 69, phase: 83, source: '作者提供的音樂檔', license: 'author',
    difficulties: { easy: { level: 5 }, normal: { level: 9 }, hard: { level: 12 }, expert: { level: 15 } },
    foes: [['uz7', '墮落交響巨獸・穆西法', 8]], hot: [[188, 212], [212, 228], [228, 256], [312, 352], [352, 380]],
    map: () => ({ notes: [] })
  };
