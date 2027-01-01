const { useState, useRef, useEffect } = React;

// Lucide風アイコン（ブラウザでそのまま動くよう、外部モジュールに頼らずSVGで定義）
const makeIcon = (children) => ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const Send = makeIcon(<><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>);
const Settings = makeIcon(<><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></>);
const Users = makeIcon(<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>);
const Shield = makeIcon(<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />);
const MessageSquare = makeIcon(<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />);
const X = makeIcon(<><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>);
const Menu = makeIcon(<><path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" /></>);
const Plus = makeIcon(<><path d="M5 12h14" /><path d="M12 5v14" /></>);
const CalendarDays = makeIcon(<><path d="M8 2v4" /><path d="M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" /><path d="M8 14h.01" /><path d="M12 14h.01" /><path d="M16 14h.01" /><path d="M8 18h.01" /><path d="M12 18h.01" /></>);
const Trash2 = makeIcon(<><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M10 11v6" /><path d="M14 11v6" /></>);
const Edit2 = makeIcon(<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />);
const Save = makeIcon(<><path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" /><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" /><path d="M7 3v4a1 1 0 0 0 1 1h7" /></>);
const Sparkles = makeIcon(<><path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2L12 3z" /><path d="M19 15l.9 2.6L22 18.5l-2.1.9L19 22l-.9-2.6L16 18.5l2.1-.9L19 15z" /></>);

const Trophy = makeIcon(<><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></>);

// --- 純粋関数（v2：並べ替え・成績集計・データ入出力） ---
const numOr0 = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };
const round3 = (v) => Math.round(v * 1000) / 1000;
const fmtRate = (v) => { const t = (Math.round(v * 1000) / 1000).toFixed(3); return t.indexOf('0.') === 0 ? t.slice(1) : t; };

const moveItemInArray = (arr, from, to) => {
  if (!Array.isArray(arr)) return arr;
  if (from === to || from < 0 || to < 0 || from >= arr.length || to >= arr.length) return [...arr];
  const next = [...arr];
  const item = next.splice(from, 1)[0];
  next.splice(to, 0, item);
  return next;
};

// 打順の並べ替え：移動後に打順番号（1番・2番…）を振り直す
const reorderLineup = (lineup, from, to) => moveItemInArray(lineup, from, to).map((l, i) => ({ ...l, order: (i + 1) + '番' }));

// 守備位置の入れ替え（相手が空なら移動）
const swapFieldPositions = (fieldPositions, posA, posB) => {
  const next = { ...fieldPositions };
  const a = next[posA];
  const b = next[posB];
  if (b) next[posA] = b; else delete next[posA];
  if (a) next[posB] = a; else delete next[posB];
  return next;
};

const normalizeResult = (r) => ({
  playerId: r.playerId,
  ab: numOr0(r.ab), h: numOr0(r.h), doubles: numOr0(r.doubles), triples: numOr0(r.triples),
  hr: numOr0(r.hr), rbi: numOr0(r.rbi), bb: numOr0(r.bb), sb: numOr0(r.sb),
  ip: numOr0(r.ip), er: numOr0(r.er), so: numOr0(r.so)
});

const normalizeGame = (g) => ({
  id: g && g.id ? g.id : Date.now(),
  date: (g && g.date) || '',
  opponent: (g && g.opponent) || '',
  ourScore: numOr0(g && g.ourScore),
  oppScore: numOr0(g && g.oppScore),
  memo: (g && g.memo) || '',
  results: g && Array.isArray(g.results) ? g.results.filter(r => r && r.playerId !== undefined && r.playerId !== null).map(normalizeResult) : [],
  scorebook: g && g.scorebook ? normalizeScorebook(g.scorebook) : null,
  snapshot: g && g.snapshot ? normalizeSnapshot(g.snapshot) : null
});

const gameResultLabel = (g) => (g.ourScore > g.oppScore ? '勝' : g.ourScore < g.oppScore ? '負' : '分');

// --- 予定・出欠 ---
const EVENT_TYPES = ['試合', '練習', 'その他'];
const ATTENDANCE_STATUSES = ['参加', '欠席', '未定'];

const normalizeEvent = (ev) => {
  const responses = {};
  if (ev && ev.responses && typeof ev.responses === 'object') {
    Object.keys(ev.responses).forEach(k => {
      const r = ev.responses[k] || {};
      responses[k] = { status: ATTENDANCE_STATUSES.includes(r.status) ? r.status : '未定', comment: typeof r.comment === 'string' ? r.comment : '' };
    });
  }
  return {
    id: ev && ev.id ? ev.id : Date.now(),
    date: (ev && ev.date) || '',
    time: (ev && ev.time) || '',
    type: ev && EVENT_TYPES.includes(ev.type) ? ev.type : '試合',
    title: (ev && ev.title) || '',
    place: (ev && ev.place) || '',
    memo: (ev && ev.memo) || '',
    responses,
    gameId: ev && ev.gameId ? ev.gameId : null,
    createdAt: ev && ev.createdAt ? ev.createdAt : 0
  };
};

// 予定の出欠を選手数で集計する（未回答は none）
const summarizeEventResponses = (ev, players) => {
  const counts = { join: 0, absent: 0, undecided: 0, none: 0 };
  (players || []).forEach(pl => {
    const r = ev && ev.responses ? ev.responses[pl.id] : null;
    if (!r) counts.none += 1;
    else if (r.status === '参加') counts.join += 1;
    else if (r.status === '欠席') counts.absent += 1;
    else counts.undecided += 1;
  });
  return counts;
};

// 選手ごとの通算成績を集計する（打率・出塁率・長打率・OPS・防御率）
const computePlayerStats = (games) => {
  const map = {};
  (games || []).forEach(g => {
    ((g && g.results) || []).forEach(r => {
      const key = r.playerId;
      if (!map[key]) map[key] = { games: 0, ab: 0, h: 0, doubles: 0, triples: 0, hr: 0, rbi: 0, bb: 0, sb: 0, ip: 0, er: 0, so: 0 };
      const st = map[key];
      st.games += 1;
      st.ab += numOr0(r.ab); st.h += numOr0(r.h); st.doubles += numOr0(r.doubles); st.triples += numOr0(r.triples);
      st.hr += numOr0(r.hr); st.rbi += numOr0(r.rbi); st.bb += numOr0(r.bb); st.sb += numOr0(r.sb);
      st.ip += numOr0(r.ip); st.er += numOr0(r.er); st.so += numOr0(r.so);
    });
  });
  Object.keys(map).forEach(key => {
    const st = map[key];
    const singles = Math.max(0, st.h - st.doubles - st.triples - st.hr);
    const tb = singles + st.doubles * 2 + st.triples * 3 + st.hr * 4;
    st.avg = st.ab > 0 ? round3(st.h / st.ab) : 0;
    st.obp = (st.ab + st.bb) > 0 ? round3((st.h + st.bb) / (st.ab + st.bb)) : 0;
    st.slg = st.ab > 0 ? round3(tb / st.ab) : 0;
    st.ops = round3(st.obp + st.slg);
    st.era = st.ip > 0 ? Math.round((st.er * 9 / st.ip) * 100) / 100 : 0;
  });
  return map;
};

// 対戦相手ごとの通算（勝敗・得失点・メモ）
const computeOpponentStats = (games) => {
  const map = {};
  (games || []).forEach(g => {
    const name = (g && g.opponent) || '（相手未入力）';
    if (!map[name]) map[name] = { opponent: name, games: 0, wins: 0, losses: 0, draws: 0, runsFor: 0, runsAgainst: 0, memos: [] };
    const o = map[name];
    o.games += 1;
    if (g.ourScore > g.oppScore) o.wins += 1; else if (g.ourScore < g.oppScore) o.losses += 1; else o.draws += 1;
    o.runsFor += numOr0(g.ourScore);
    o.runsAgainst += numOr0(g.oppScore);
    if (g.memo) o.memos.push({ date: g.date, memo: g.memo });
  });
  return Object.keys(map).map(k => map[k]).sort((a, b) => b.games - a.games);
};

// --- 成績グラフ用（既存の computePlayerStats の結果だけを使い、計算は二重に持たない） ---
const GRAPH_TOP_N = 10;

// 選手別の打撃グラフ行：打数がある選手だけをOPS順に並べる（同値は打率→打数の順）
const buildBattingChartRows = (statsByPlayer, players, limit) => {
  const n = (limit === undefined || limit === null) ? GRAPH_TOP_N : limit;
  const rows = (players || []).map(pl => {
    const st = (statsByPlayer || {})[pl.id];
    if (!st || st.ab <= 0) return null;
    return { playerId: pl.id, name: pl.name, avg: st.avg, ops: st.ops, ab: st.ab, h: st.h, hr: st.hr, rbi: st.rbi, games: st.games };
  }).filter(Boolean);
  rows.sort((a, b) => (b.ops - a.ops) || (b.avg - a.avg) || (b.ab - a.ab));
  return { rows: rows.slice(0, n), total: rows.length };
};

// チーム得点の推移：日付順（日付なしは末尾）に並べた試合ごとの得点
const buildRunsTrendSeries = (games) => {
  const list = (games || []).map((g, i) => ({
    idx: i, date: (g && g.date) || '', opponent: (g && g.opponent) || '（相手未入力）',
    ourScore: numOr0(g && g.ourScore), oppScore: numOr0(g && g.oppScore),
    result: gameResultLabel(g)
  }));
  list.sort((a, b) => {
    if (!a.date && !b.date) return a.idx - b.idx;
    if (!a.date) return 1;
    if (!b.date) return -1;
    return a.date < b.date ? -1 : a.date > b.date ? 1 : a.idx - b.idx;
  });
  return list;
};

// グラフの棒の長さ（％）：上限で割って100に丸め、0未満・上限超えを防ぐ
const barPct = (value, max) => {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return 0;
  return Math.max(0, Math.min(100, (value / max) * 100));
};

// --- デジタルスコアブック（打席単位の記録／イベント列から状態と成績を再計算する） ---
const SB_RESULTS = [
  { key: '1B', label: '安打', outs: 0 },
  { key: '2B', label: '二塁打', outs: 0 },
  { key: '3B', label: '三塁打', outs: 0 },
  { key: 'HR', label: '本塁打', outs: 0 },
  { key: 'BB', label: '四死球', outs: 0 },
  { key: 'SO', label: '三振', outs: 1 },
  { key: 'GO', label: 'ゴロ', outs: 1 },
  { key: 'FO', label: 'フライ', outs: 1 },
  { key: 'LO', label: 'ライナー', outs: 1 },
  { key: 'SF', label: '犠飛', outs: 1 },
  { key: 'SAC', label: '犠打', outs: 1, sub: 'バントで進塁' },
  { key: 'E', label: 'エラー出塁', outs: 0, sub: '守備のミスでセーフ' },
  { key: 'FC', label: '野手選択', outs: 1, sub: '走者を狙って打者セーフ' },
  { key: 'DP', label: '併殺', outs: 2, sub: 'ダブルプレー' }
];
const sbResultDef = (key) => SB_RESULTS.find(r => r.key === key) || { key, label: key, outs: 0 };
const SB_NO_AB = ['BB', 'SF', 'SAC'];

// スコアブック入力画面の統一スタイル。
// 主操作・選択中は青、未選択・副操作は白＋グレーの枠、走者まわりだけアンバー（意味の色）。
// タップ領域は44px以上を目安に揃える。
const SB_CLS = {
  card: 'bg-white rounded-lg p-4 shadow-sm border border-gray-200',
  heading: 'font-bold text-gray-800',
  label: 'text-sm font-bold text-gray-700',
  note: 'text-xs text-gray-500',
  primaryBtn: 'min-h-[44px] px-4 rounded-lg bg-blue-500 text-white text-sm font-bold transition active:scale-[0.98] hover:bg-blue-600 disabled:opacity-50',
  secondaryBtn: 'min-h-[44px] px-4 rounded-lg bg-white border border-gray-300 text-gray-700 text-sm font-bold transition active:scale-[0.98] disabled:opacity-50',
  chip: (on) => 'min-h-[44px] px-4 rounded-lg text-sm font-bold transition active:scale-[0.98] disabled:opacity-50 ' + (on ? 'bg-blue-500 text-white' : 'bg-white border border-gray-300 text-gray-700'),
  amberChip: (on) => 'min-h-[44px] px-4 rounded-lg text-sm font-bold transition active:scale-[0.98] disabled:opacity-50 ' + (on ? 'bg-amber-500 text-white' : 'bg-white border border-gray-300 text-gray-700'),
  amberGridChip: (on) => 'min-h-[44px] px-0.5 rounded-lg text-[13px] font-bold whitespace-nowrap transition active:scale-[0.98] disabled:opacity-50 ' + (on ? 'bg-amber-500 text-white' : 'bg-white border border-gray-300 text-gray-700'),
  stepBtn: 'w-11 h-11 shrink-0 rounded-lg bg-white border border-gray-300 text-lg font-bold text-gray-700 transition active:scale-95 disabled:opacity-50',
  stepVal: 'w-8 text-center text-lg font-bold text-gray-800',
  select: 'min-h-[44px] px-3 rounded-lg border border-gray-300 bg-white text-sm text-gray-800'
};

// くわしく記録（任意項目）の下書き → 打席イベントへ保存する形に整える純粋関数。
// 未入力の項目は保存しない。カウント入力時のみ、四死球はボール4・三振はストライク3へ結果優先で補正する。
const buildAtBatDetail = (resultKey, draft) => {
  const d = draft && typeof draft === 'object' ? draft : {};
  const detail = {};
  if (d.firstPitch === 'S' || d.firstPitch === 'B') detail.firstPitch = d.firstPitch;

  const draftCount = d.count && typeof d.count === 'object' ? d.count : {};
  const rawB = d.countB !== undefined ? d.countB : draftCount.b;
  const rawS = d.countS !== undefined ? d.countS : draftCount.s;
  const hasCount = rawB !== null && rawB !== undefined && rawB !== '' || rawS !== null && rawS !== undefined && rawS !== '';
  let count = null;
  if (hasCount) {
    const clampCount = (value, max) => {
      const n = Number(value);
      return Number.isFinite(n) ? Math.max(0, Math.min(max, Math.round(n))) : 0;
    };
    count = { b: clampCount(rawB, 3), s: clampCount(rawS, 2) };
    if (resultKey === 'BB') count.b = 4;
    if (resultKey === 'SO') count.s = 3;
    detail.count = count;
  }

  const rawPitches = Number(d.pitches);
  if (d.pitches !== null && d.pitches !== undefined && d.pitches !== '' && Number.isFinite(rawPitches) && rawPitches > 0) {
    let pitches = Math.max(1, Math.min(99, Math.round(rawPitches)));
    if (count) pitches = Math.max(pitches, count.b + count.s + 1);
    detail.pitches = pitches;
  }

  if (d.direction === 'L' || d.direction === 'C' || d.direction === 'R') detail.direction = d.direction;
  return detail;
};

const sbAtBatDetailLabel = (ev) => {
  if (!ev || typeof ev !== 'object') return '';
  const parts = [];
  if (ev.firstPitch === 'S') parts.push('初球ストライク');
  if (ev.firstPitch === 'B') parts.push('初球ボール');
  if (ev.count && typeof ev.count === 'object' && Number.isFinite(Number(ev.count.b)) && Number.isFinite(Number(ev.count.s))) {
    parts.push(Number(ev.count.b) + '-' + Number(ev.count.s));
  }
  if (Number.isFinite(Number(ev.pitches)) && Number(ev.pitches) > 0) parts.push(Math.round(Number(ev.pitches)) + '球');
  const directionLabel = { L: '左方向', C: '中方向', R: '右方向' }[ev.direction];
  if (directionLabel) parts.push(directionLabel);
  return parts.join('・');
};

const normalizeScorebook = (sb) => {
  if (!sb || typeof sb !== 'object') return null;
  return {
    version: 1,
    weBatFirst: !!sb.weBatFirst,
    pitcherId: sb.pitcherId !== undefined ? sb.pitcherId : null,
    order: Array.isArray(sb.order) ? sb.order.slice() : [],
    oppNames: Array.isArray(sb.oppNames) ? sb.oppNames.slice(0, 9) : [],
    events: Array.isArray(sb.events) ? sb.events.filter(e => e && typeof e === 'object') : [],
    finished: !!sb.finished
  };
};

// イベント列を再生して現在の試合状況を導出する（取り消し・削除はイベントを消すだけで整合する）
const deriveScorebookState = (sb) => {
  const st = {
    inning: 1, half: 'top', outs: 0, runners: [false, false, false],
    ourScore: 0, oppScore: 0,
    order: sb && Array.isArray(sb.order) ? [...sb.order] : [],
    ourIdx: 0, oppIdx: 0,
    pitcherId: sb ? sb.pitcherId : null
  };
  if (!sb) { st.battingSide = 'us'; st.currentBatterId = null; return st; }
  const battingSide = () => (st.half === 'top' ? (sb.weBatFirst ? 'us' : 'them') : (sb.weBatFirst ? 'them' : 'us'));
  const endHalf = () => {
    st.outs = 0;
    st.runners = [false, false, false];
    if (st.half === 'top') st.half = 'bottom'; else { st.half = 'top'; st.inning += 1; }
  };
  (sb.events || []).forEach(ev => {
    if (ev.type === 'atbat') {
      const side = ev.side === 'them' ? 'them' : 'us';
      if (side === 'us') { st.ourScore += numOr0(ev.runs); if (st.order.length) st.ourIdx = (st.ourIdx + 1) % st.order.length; }
      else { st.oppScore += numOr0(ev.runs); st.oppIdx = (st.oppIdx + 1) % 9; }
      st.outs += sbResultDef(ev.result).outs;
      if (st.outs >= 3) endHalf();
    } else if (ev.type === 'change') {
      endHalf();
    } else if (ev.type === 'runnerplay') {
      if (numOr0(ev.runs) > 0) { if (ev.side === 'them') st.oppScore += numOr0(ev.runs); else st.ourScore += numOr0(ev.runs); }
      if (ev.play === 'CS' || ev.play === 'PO') {
        st.outs += 1;
        if (st.outs >= 3) endHalf();
      }
    } else if (ev.type === 'runners') {
      st.runners = [!!(ev.runners && ev.runners[0]), !!(ev.runners && ev.runners[1]), !!(ev.runners && ev.runners[2])];
    } else if (ev.type === 'sub') {
      const idx = st.order.findIndex(id => String(id) === String(ev.outId));
      if (idx >= 0) st.order[idx] = ev.inId;
    } else if (ev.type === 'pitcher') {
      st.pitcherId = ev.pitcherId;
    }
  });
  st.battingSide = battingSide();
  st.currentBatterId = st.battingSide === 'us' && st.order.length ? st.order[st.ourIdx] : null;
  return st;
};

// スコアブックのイベント列から、既存形式の個人成績（results）を自動集計する
const resultsFromScorebook = (sb) => {
  if (!sb) return [];
  const bat = {};
  const pit = {};
  let pitcher = sb.pitcherId;
  (sb.events || []).forEach(ev => {
    if (ev.type === 'pitcher') { pitcher = ev.pitcherId; return; }
    if (ev.type === 'runnerplay') {
      if (ev.play === 'SB' && ev.side !== 'them' && ev.playerId !== null && ev.playerId !== undefined) {
        if (!bat[ev.playerId]) bat[ev.playerId] = { playerId: ev.playerId, ab: 0, h: 0, doubles: 0, triples: 0, hr: 0, rbi: 0, bb: 0, sb: 0 };
        bat[ev.playerId].sb += 1;
      }
      return;
    }
    if (ev.type !== 'atbat') return;
    if (ev.side === 'them') {
      const pid = ev.pitcherId !== undefined && ev.pitcherId !== null ? ev.pitcherId : pitcher;
      if (pid === null || pid === undefined) return;
      if (!pit[pid]) pit[pid] = { playerId: pid, outs: 0, er: 0, so: 0 };
      pit[pid].outs += sbResultDef(ev.result).outs;
      pit[pid].er += numOr0(ev.runs);
      if (ev.result === 'SO') pit[pid].so += 1;
    } else {
      const pid = ev.batterId;
      if (pid === null || pid === undefined) return;
      if (!bat[pid]) bat[pid] = { playerId: pid, ab: 0, h: 0, doubles: 0, triples: 0, hr: 0, rbi: 0, bb: 0, sb: 0 };
      const b = bat[pid];
      if (!SB_NO_AB.includes(ev.result)) b.ab += 1;
      if (ev.result === '1B') b.h += 1;
      if (ev.result === '2B') { b.h += 1; b.doubles += 1; }
      if (ev.result === '3B') { b.h += 1; b.triples += 1; }
      if (ev.result === 'HR') { b.h += 1; b.hr += 1; }
      if (ev.result === 'BB') b.bb += 1;
      b.rbi += numOr0(ev.rbi);
    }
  });
  const map = {};
  Object.values(bat).forEach(b => { map[b.playerId] = { ...normalizeResult(b), ip: 0, er: 0, so: 0 }; });
  Object.values(pit).forEach(p => {
    const base = map[p.playerId] || normalizeResult({ playerId: p.playerId });
    base.ip = Math.round((p.outs / 3) * 100) / 100;
    base.er = p.er;
    base.so = p.so;
    map[p.playerId] = base;
  });
  return Object.values(map);
};

const sbEventLabel = (ev, nameOf) => {
  if (!ev) return '';
  if (ev.type === 'atbat') {
    const who = ev.side === 'them' ? (ev.batterName || '相手打者') : nameOf(ev.batterId);
    const detailParts = [sbAtBatDetailLabel(ev), numOr0(ev.runs) > 0 ? '得点' + ev.runs : ''].filter(Boolean);
    return ev.inning + '回' + (ev.half === 'top' ? '表' : '裏') + ' ' + who + '：' + sbResultDef(ev.result).label + (detailParts.length ? '（' + detailParts.join('・') + '）' : '');
  }
  if (ev.type === 'change') return 'チェンジ（攻守交代）';
  if (ev.type === 'runnerplay') {
    const playLabel = { SB: '盗塁', CS: '盗塁死', PO: '牽制アウト', WP: '暴投・捕逸' }[ev.play] || '走者プレー';
    const who = ev.side === 'them' ? '相手走者' : (ev.playerId !== null && ev.playerId !== undefined ? nameOf(ev.playerId) : '走者');
    return ev.inning + '回' + (ev.half === 'top' ? '表' : '裏') + ' ' + playLabel + '：' + who + (numOr0(ev.runs) > 0 ? '（得点' + ev.runs + '）' : '');
  }
  if (ev.type === 'sub') return '交代：' + nameOf(ev.outId) + ' → ' + nameOf(ev.inId);
  if (ev.type === 'pitcher') return '投手交代：' + nameOf(ev.pitcherId);
  if (ev.type === 'runners') { const names = ['一塁', '二塁', '三塁'].filter((_, i) => ev.runners && ev.runners[i]); return '走者：' + (names.length ? names.join('・') : 'なし'); }
  return '';
};

// 試合に「その日の打順・守備配置」のスナップショットを残す（結果入力時の参照用）
const normalizeSnapshot = (s) => {
  if (!s || typeof s !== 'object') return null;
  const lineup = Array.isArray(s.lineup) ? s.lineup.filter(x => x && x.playerId !== undefined).map(x => ({ playerId: x.playerId, name: String(x.name || '') })) : [];
  const field = {};
  if (s.field && typeof s.field === 'object') {
    Object.keys(s.field).forEach(pos => {
      const v = s.field[pos];
      if (v && v.playerId !== undefined) field[pos] = { playerId: v.playerId, name: String(v.name || '') };
    });
  }
  if (!lineup.length && !Object.keys(field).length) return null;
  return { lineup, field, capturedAt: numOr0(s.capturedAt) };
};

const buildGameSnapshot = (lineup, fieldPositions) => normalizeSnapshot({
  lineup: (lineup || []).map(l => (l && l.player) ? { playerId: l.player.id, name: l.player.name } : null).filter(Boolean),
  field: Object.fromEntries(Object.entries(fieldPositions || {}).filter(([, pl]) => !!pl).map(([pos, pl]) => [pos, { playerId: pl.id, name: pl.name }])),
  capturedAt: Date.now()
});

// エクスポート形式（v2：選手＋試合記録）。インポートは旧形式（選手の配列のみ）も受け付ける
const buildExportData = (players, games) => ({ app: 'baseball-ai-coach', version: 2, players: players || [], games: games || [] });
const parseImportData = (data) => {
  if (Array.isArray(data)) return { players: data, games: [] };
  if (data && typeof data === 'object') {
    return { players: Array.isArray(data.players) ? data.players : [], games: Array.isArray(data.games) ? data.games : [] };
  }
  return { players: [], games: [] };
};

// --- Firebase連携の純粋関数（Phase 1/2） ---
// 設定がプレースホルダ（YOUR_...）のままなら「未設定」として扱い、ローカルモードで動かす
const isFirebaseConfigured = (cfg) => !!cfg
  && typeof cfg.apiKey === 'string' && cfg.apiKey.length > 0 && cfg.apiKey.indexOf('YOUR_') !== 0
  && typeof cfg.projectId === 'string' && cfg.projectId.length > 0 && cfg.projectId.indexOf('YOUR_') !== 0;

const slugifyTeamName = (name) => {
  const base = String(name || '').toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/g, '');
  if (base) return base;
  // 日本語のみの名前など英数字に変換できない場合は、名前から決定的に生成する
  const s = String(name || 'team');
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
  return 'team-' + Math.abs(h).toString(36);
};

const INVITE_CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const generateInviteCode = (rng) => {
  const rand = typeof rng === 'function' ? rng : Math.random;
  let code = '';
  for (let i = 0; i < 8; i++) code += INVITE_CODE_CHARS[Math.floor(rand() * INVITE_CODE_CHARS.length) % INVITE_CODE_CHARS.length];
  return code;
};

// 招待リンクの生成・読み取り（純粋関数）：リンクは https://baseball-ai-coach2.web.app/?invite=XXXXXXXX
// origin は表示中のサイト（本番では web.app、ローカル確認では localhost）を使う
const buildInviteLink = (code, origin) => {
  const c = String(code || '').trim().toUpperCase();
  if (!c) return '';
  let o = origin;
  if (!o && typeof window !== 'undefined' && window.location && window.location.origin) o = window.location.origin;
  if (!o) o = 'https://baseball-ai-coach2.web.app';
  return String(o).replace(/\/+$/, '') + '/?invite=' + encodeURIComponent(c);
};
const parseInviteCodeFromUrl = (url) => {
  try {
    const u = new URL(String(url || ''), 'http://localhost/');
    const v = u.searchParams.get('invite');
    if (v === null || v === undefined) return null;
    const code = String(v).trim().toUpperCase();
    return code || null;
  } catch (e) { return null; }
};

const normalizePlayerData = (pl) => ({
  ...pl,
  subPositions: Array.isArray(pl && pl.subPositions) ? pl.subPositions.filter(sp => sp !== pl.position) : [],
  status: ['参加', '欠席', '未定'].includes(pl && pl.status) ? pl.status : (pl && pl.available === false ? '欠席' : '参加')
});

// ローカルデータ→クラウド移行用の整形（IDを補い、形式を正規化する）
const buildMigrationPayload = (players, games) => ({
  players: (players || []).filter(pl => pl && pl.name).map((pl, i) => normalizePlayerData({ ...pl, id: pl.id || (Date.now() + i) })),
  games: (games || []).filter(g => g && typeof g === 'object').map((g, i) => normalizeGame({ ...g, id: g.id ? g.id : (Date.now() + i) }))
});

const buildTeamDoc = (name, ownerUid, inviteCode) => ({
  name: name,
  slug: slugifyTeamName(name),
  inviteCode: inviteCode,
  ownerUid: ownerUid,
  plan: 'free'
});

const getFirebaseConfig = () => (typeof window !== 'undefined' && window.FIREBASE_CONFIG) ? window.FIREBASE_CONFIG : null;

// Firebase SDK が実際に使える状態か（未設定・CDN未読込なら false → ローカルモード）
const isFirebaseSdkReady = () => {
  try {
    return isFirebaseConfigured(getFirebaseConfig())
      && typeof window !== 'undefined' && !!window.firebase
      && typeof window.firebase.initializeApp === 'function'
      && typeof window.firebase.auth === 'function'
      && typeof window.firebase.firestore === 'function';
  } catch (e) { return false; }
};

// Firestore のドキュメントID（文字列）をアプリ内のID（数値なら数値）へ戻す
const toAppId = (id) => (/^\d+$/.test(String(id)) ? Number(id) : id);

// キー順に依存しない比較用文字列化（クラウド同期の二重書き込み防止）
const stableStringify = (v) => {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map(stableStringify).join(',') + ']';
  return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + stableStringify(v[k])).join(',') + '}';
};

// DH割り当ての決定（純粋関数）：守備者9人とDH候補（守備につかない参加選手）から、DH人数分を決める
// manual[i] = { playerId, targetId, extra }（いずれも未指定なら自動）
// 自動のDH選手は打撃スコアの高い順、自動の対象（代わりに打つ守備者）は打撃スコアの低い順。extra=true のDHは「追加打者」で対象なし（全員が打つ）
const computeDhAssignments = ({ fielders, candidates, dhCount, manual, scoreFn }) => {
  const count = Math.max(0, Math.min(2, dhCount || 0));
  if (!count || !Array.isArray(fielders) || fielders.length === 0) return [];
  const score = typeof scoreFn === 'function' ? scoreFn : () => 0;
  const sortedCandidates = [...(candidates || [])].sort((a, b) => score(b) - score(a));
  const weakestFirst = [...fielders].sort((a, b) => score(a) - score(b));
  const usedPlayers = new Set();
  const usedTargets = new Set();
  const result = [];
  for (let i = 0; i < count; i++) {
    const m = (manual && manual[i]) || {};
    let player = null;
    if (m.playerId) player = sortedCandidates.find(pl => String(pl.id) === String(m.playerId) && !usedPlayers.has(pl.id)) || null;
    if (!player) player = sortedCandidates.find(pl => !usedPlayers.has(pl.id)) || null;
    if (!player) break;
    usedPlayers.add(player.id);
    let target = null;
    if (!m.extra) {
      if (m.targetId) target = fielders.find(pl => String(pl.id) === String(m.targetId) && !usedTargets.has(pl.id)) || null;
      if (!target) target = weakestFirst.find(pl => !usedTargets.has(pl.id)) || null;
      if (target) usedTargets.add(target.id);
    }
    result.push({ player, target });
  }
  return result;
};

// 保存済みDH人数の読み取り（旧 baseball_use_dh からの移行つき）
const readDhCount = () => {
  try {
    const v = localStorage.getItem('baseball_dh_count');
    if (v !== null && v !== undefined) return Math.max(0, Math.min(2, parseInt(v, 10) || 0));
    return localStorage.getItem('baseball_use_dh') === '1' ? 1 : 0;
  } catch (e) { return 0; }
};

// 打順・守備配置の共有用シリアライズ（純粋関数）：選手オブジェクトではなくIDだけを保存し、読み込み時に選手一覧と突き合わせる
const serializeLineup = (lineup) => Array.isArray(lineup) && lineup.length
  ? lineup.map(l => ({ order: l.order, playerId: l.player && l.player.id, reason: l.reason || '' })).filter(l => l.playerId !== undefined && l.playerId !== null)
  : null;
const deserializeLineup = (rows, players) => {
  if (!Array.isArray(rows) || !rows.length || !Array.isArray(players)) return null;
  const byId = {};
  players.forEach(pl => { byId[String(pl.id)] = pl; });
  const out = rows.map(r => { const pl = byId[String(r.playerId)]; return pl ? { order: r.order, player: pl, reason: r.reason || '' } : null; }).filter(Boolean);
  return out.length ? out : null;
};
const serializeField = (fieldPositions) => {
  const out = {};
  Object.entries(fieldPositions || {}).forEach(([pos, pl]) => { if (pl && pl.id !== undefined && pl.id !== null) out[pos] = pl.id; });
  return out;
};
const deserializeField = (map, players) => {
  const out = {};
  if (!map || typeof map !== 'object' || !Array.isArray(players)) return out;
  const byId = {};
  players.forEach(pl => { byId[String(pl.id)] = pl; });
  Object.entries(map).forEach(([pos, id]) => { const pl = byId[String(id)]; if (pl) out[pos] = pl; });
  return out;
};

// --- データ分析 Phase A（既存データだけ：選手マップとチーム傾向） ---
const MAP_MIN_AB = 10; // 打者マップで濃く表示する下限（打数）
const MAP_MIN_IP = 3; // 投手マップで濃く表示する下限（投球回）
const MAP_MIN_BF = 10; // 被出塁率マップで濃く表示する下限（対戦打者数）

// 打者マップ用の点：打数がある選手全員（規定未満は qualified=false で薄く表示する）
const buildBatterMapPoints = (statsByPlayer, players) => {
  const points = (players || []).map(pl => {
    const st = (statsByPlayer || {})[pl.id];
    if (!st || st.ab <= 0) return null;
    const pa = st.ab + st.bb;
    return {
      playerId: pl.id, name: pl.name, ab: st.ab, pa,
      avg: st.avg, slg: st.slg, obp: st.obp,
      bbRate: pa > 0 ? round3(st.bb / pa) : 0,
      qualified: st.ab >= MAP_MIN_AB
    };
  }).filter(Boolean);
  return { points, qualifiedCount: points.filter(p => p.qualified).length };
};

// 投手マップ用の点（防御率・9回あたり奪三振）：投球回がある選手全員
const buildPitcherMapPoints = (statsByPlayer, players) => {
  const points = (players || []).map(pl => {
    const st = (statsByPlayer || {})[pl.id];
    if (!st || st.ip <= 0) return null;
    return {
      playerId: pl.id, name: pl.name, ip: st.ip, er: st.er, so: st.so,
      era: st.era,
      k9: Math.round((st.so * 9 / st.ip) * 100) / 100,
      qualified: st.ip >= MAP_MIN_IP
    };
  }).filter(Boolean);
  return { points, qualifiedCount: points.filter(p => p.qualified).length };
};

// 投手の被出塁率・与四球率：集計済み成績（ip/er/so）には無いので、スコアブックの相手打席から導出する
const buildPitcherOnBasePoints = (games, players) => {
  const byPitcher = {};
  let gamesUsed = 0;
  (games || []).forEach(g => {
    const sb = g && g.scorebook;
    if (!sb || !Array.isArray(sb.events)) return;
    let pitcher = sb.pitcherId;
    let used = false;
    sb.events.forEach(ev => {
      if (!ev) return;
      if (ev.type === 'pitcher') { pitcher = ev.pitcherId; return; }
      if (ev.type !== 'atbat' || ev.side !== 'them') return;
      const pid = (ev.pitcherId !== undefined && ev.pitcherId !== null) ? ev.pitcherId : pitcher;
      if (pid === null || pid === undefined) return;
      used = true;
      if (!byPitcher[pid]) byPitcher[pid] = { playerId: pid, bf: 0, ab: 0, hits: 0, bb: 0 };
      const p = byPitcher[pid];
      p.bf += 1;
      if (!SB_NO_AB.includes(ev.result)) p.ab += 1;
      if (['1B', '2B', '3B', 'HR'].includes(ev.result)) p.hits += 1;
      if (ev.result === 'BB') p.bb += 1;
    });
    if (used) gamesUsed += 1;
  });
  const nameOf = {};
  (players || []).forEach(pl => { nameOf[pl.id] = pl.name; });
  const points = Object.values(byPitcher).map(p => {
    const denom = p.ab + p.bb;
    return {
      playerId: p.playerId, name: nameOf[p.playerId] || '（削除済みの選手）',
      bf: p.bf, hits: p.hits, bb: p.bb,
      obpAgainst: denom > 0 ? round3((p.hits + p.bb) / denom) : 0,
      bbRateAgainst: p.bf > 0 ? round3(p.bb / p.bf) : 0,
      qualified: p.bf >= MAP_MIN_BF
    };
  });
  return { points, qualifiedCount: points.filter(p => p.qualified).length, gamesUsed };
};

// チーム傾向：3失点以内に抑えた試合／4得点以上した試合の勝敗と勝率（勝率は引き分けを除く）
const buildTeamTendency = (games) => {
  const list = games || [];
  const tally = (pred) => {
    const t = { games: 0, wins: 0, losses: 0, draws: 0, winRate: null };
    list.forEach(g => {
      if (!pred(g)) return;
      t.games += 1;
      if (g.ourScore > g.oppScore) t.wins += 1;
      else if (g.ourScore < g.oppScore) t.losses += 1;
      else t.draws += 1;
    });
    const decided = t.wins + t.losses;
    t.winRate = decided > 0 ? round3(t.wins / decided) : null;
    return t;
  };
  return {
    games: list.length,
    lowRunsAgainst: tally(g => numOr0(g && g.oppScore) <= 3),
    highRunsFor: tally(g => numOr0(g && g.ourScore) >= 4)
  };
};

// 先頭打者の出塁と失点：スコアブックの守備イニング（相手の攻撃）ごとに集計する
const SB_REACHED = ['1B', '2B', '3B', 'HR', 'BB', 'E'];
const buildLeadoffStats = (games) => {
  const blank = () => ({ innings: 0, runs: 0, scoredInnings: 0, batters: 0 });
  const reached = blank(), retired = blank();
  let gamesUsed = 0;
  (games || []).forEach(g => {
    const sb = g && g.scorebook;
    if (!sb || !Array.isArray(sb.events)) return;
    const halves = {};
    const order = [];
    let used = false;
    sb.events.forEach(ev => {
      if (!ev) return;
      const isThemAtBat = ev.type === 'atbat' && ev.side === 'them';
      const isThemRunner = ev.type === 'runnerplay' && ev.side === 'them';
      if (!isThemAtBat && !isThemRunner) return;
      used = true;
      const key = ev.inning + '|' + ev.half;
      if (!halves[key]) { halves[key] = { batters: 0, outs: 0, runs: 0, leadoffResult: null }; order.push(key); }
      const h = halves[key];
      h.runs += numOr0(ev.runs);
      if (isThemAtBat) {
        if (h.batters === 0) h.leadoffResult = ev.result;
        h.batters += 1;
        h.outs += sbResultDef(ev.result).outs;
      } else if (ev.play === 'CS' || ev.play === 'PO') {
        h.outs += 1;
      }
    });
    if (used) gamesUsed += 1;
    order.forEach((key, i) => {
      const h = halves[key];
      // 記録途中のイニングは数えない（3アウト到達・次の守備イニングあり・試合終了のいずれか）
      const ended = h.outs >= 3 || i < order.length - 1 || !!sb.finished;
      if (!ended || h.batters === 0) return;
      const t = SB_REACHED.includes(h.leadoffResult) ? reached : retired;
      t.innings += 1;
      t.runs += h.runs;
      t.batters += h.batters;
      if (h.runs > 0) t.scoredInnings += 1;
    });
  });
  const finish = (t) => ({
    ...t,
    scoredRate: t.innings > 0 ? round3(t.scoredInnings / t.innings) : null,
    avgRuns: t.innings > 0 ? Math.round((t.runs / t.innings) * 100) / 100 : null,
    avgBatters: t.innings > 0 ? Math.round((t.batters / t.innings) * 100) / 100 : null
  });
  return { gamesUsed, reached: finish(reached), retired: finish(retired) };
};

// 散布図の座標と選手名ラベルの配置（点とラベルの重なりを避ける）
// points: [{ x, y, name, qualified }]、opts: { width, height, invertX, invertY, minSpanX, minSpanY }
const layoutScatter = (points, opts) => {
  const o = opts || {};
  const W = o.width || 320, H = o.height || 230;
  const PL = 36, PR = 16, PT = 18, PB = 32;
  const plot = { left: PL, right: W - PR, top: PT, bottom: H - PB };
  const list = points || [];
  if (list.length === 0) return { width: W, height: H, plot, items: [], xTicks: [], yTicks: [], xMidPx: null, yMidPx: null };
  const domain = (vals, minSpan) => {
    let lo = Math.min(...vals), hi = Math.max(...vals);
    if (hi - lo < minSpan) { const c = (lo + hi) / 2; lo = c - minSpan / 2; hi = c + minSpan / 2; }
    const pad = (hi - lo) * 0.14;
    return [lo - pad, hi + pad];
  };
  const [xLo, xHi] = domain(list.map(p => p.x), o.minSpanX || 0.1);
  const [yLo, yHi] = domain(list.map(p => p.y), o.minSpanY || 0.1);
  const sx = (v) => {
    const f = (v - xLo) / (xHi - xLo);
    return plot.left + (o.invertX ? 1 - f : f) * (plot.right - plot.left);
  };
  const sy = (v) => {
    const f = (v - yLo) / (yHi - yLo);
    return plot.top + (o.invertY ? f : 1 - f) * (plot.bottom - plot.top);
  };
  const median = (vals) => {
    const s = [...vals].sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  const qualified = list.filter(p => p.qualified);
  const base = qualified.length >= 2 ? qualified : list;
  const xMidPx = sx(median(base.map(p => p.x)));
  const yMidPx = sy(median(base.map(p => p.y)));
  const ticks = (lo, hi, scale) => [0, 0.5, 1].map(f => ({ value: lo + (hi - lo) * f, px: scale(lo + (hi - lo) * f) }));

  // 点の座標（ほぼ同じ位置の点は少しずらして重ねない）
  const placedPts = [];
  const items = list.map(p => {
    let cx = sx(p.x), cy = sy(p.y);
    for (let k = 0; k < 24 && placedPts.some(q => Math.hypot(q.cx - cx, q.cy - cy) < 11); k++) {
      const angle = k * 2.4, r = 8 + Math.floor(k / 6) * 6;
      cx = Math.max(plot.left + 4, Math.min(plot.right - 4, sx(p.x) + Math.cos(angle) * r));
      cy = Math.max(plot.top + 4, Math.min(plot.bottom - 4, sy(p.y) + Math.sin(angle) * r));
    }
    const item = { ...p, cx, cy };
    placedPts.push(item);
    return item;
  });

  // 名前ラベル：右・左・上・下の候補から、既存ラベルや点と重ならない位置を選ぶ（規定到達選手を先に配置）
  const labelBox = (item, cand) => {
    const w = String(item.name || '').length * 11 + 4, h = 13;
    if (cand.anchor === 'start') return { x1: cand.x, x2: cand.x + w, y1: cand.y - 10, y2: cand.y + 3 };
    if (cand.anchor === 'end') return { x1: cand.x - w, x2: cand.x, y1: cand.y - 10, y2: cand.y + 3 };
    return { x1: cand.x - w / 2, x2: cand.x + w / 2, y1: cand.y - 10, y2: cand.y + 3 };
  };
  const overlapArea = (a, b) => Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1)) * Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
  const placedBoxes = [];
  [...items].sort((a, b) => (b.qualified ? 1 : 0) - (a.qualified ? 1 : 0)).forEach(item => {
    const cands = [
      { x: item.cx + 8, y: item.cy + 4, anchor: 'start' },
      { x: item.cx - 8, y: item.cy + 4, anchor: 'end' },
      { x: item.cx, y: item.cy - 9, anchor: 'middle' },
      { x: item.cx, y: item.cy + 17, anchor: 'middle' }
    ];
    let best = null, bestScore = Infinity;
    cands.forEach(cand => {
      const box = labelBox(item, cand);
      let score = placedBoxes.reduce((sum, b) => sum + overlapArea(box, b), 0);
      items.forEach(q => { if (q !== item && q.cx >= box.x1 && q.cx <= box.x2 && q.cy >= box.y1 && q.cy <= box.y2) score += 60; });
      if (box.x1 < 2) score += (2 - box.x1) * 8;
      if (box.x2 > W - 2) score += (box.x2 - (W - 2)) * 8;
      if (box.y1 < 2) score += (2 - box.y1) * 8;
      if (box.y2 > plot.bottom + 2) score += (box.y2 - (plot.bottom + 2)) * 8;
      if (score < bestScore) { bestScore = score; best = { ...cand, box }; }
    });
    item.labelX = best.x; item.labelY = best.y; item.labelAnchor = best.anchor;
    placedBoxes.push(best.box);
  });

  return { width: W, height: H, plot, items, xTicks: ticks(xLo, xHi, sx), yTicks: ticks(yLo, yHi, sy), xMidPx, yMidPx };
};

if (typeof window !== 'undefined') {
  window.BaseballUtils = { moveItemInArray, reorderLineup, swapFieldPositions, computePlayerStats, computeOpponentStats, buildExportData, parseImportData, normalizeGame, normalizeResult, gameResultLabel, fmtRate, isFirebaseConfigured, slugifyTeamName, generateInviteCode, buildInviteLink, parseInviteCodeFromUrl, buildMigrationPayload, buildTeamDoc, normalizePlayerData, stableStringify, computeDhAssignments, serializeLineup, deserializeLineup, serializeField, deserializeField, normalizeScorebook, deriveScorebookState, resultsFromScorebook, sbEventLabel, buildAtBatDetail, sbAtBatDetailLabel, SB_RESULTS, buildGameSnapshot, normalizeSnapshot, normalizeEvent, summarizeEventResponses, EVENT_TYPES, ATTENDANCE_STATUSES, buildBattingChartRows, buildRunsTrendSeries, barPct, GRAPH_TOP_N, buildBatterMapPoints, buildPitcherMapPoints, buildPitcherOnBasePoints, buildTeamTendency, buildLeadoffStats, layoutScatter, MAP_MIN_AB, MAP_MIN_IP, MAP_MIN_BF };
}

// 選手別の打率・OPS棒グラフ（divの棒だけ、外部ライブラリなし。タップで内訳を開く）
const BattingChart = ({ rows, total, selectedId, onSelect }) => {
  if (!rows || rows.length === 0) {
    return <p className="text-sm text-gray-500">まだ打撃の記録がありません。試合記録で個人結果を入力すると、ここに打率・OPSのグラフが出ます。</p>;
  }
  const avgMax = Math.max(0.4, ...rows.map(r => r.avg));
  const opsMax = Math.max(1, ...rows.map(r => r.ops));
  return (
    <div>
      <div className="space-y-3">
        {rows.map(r => {
          const open = selectedId === r.playerId;
          return (
            <button key={r.playerId} type="button" onClick={() => onSelect(open ? null : r.playerId)} className={`block w-full text-left rounded-lg border px-3 py-2 ${open ? 'border-blue-400 bg-blue-50' : 'border-gray-200 bg-white'}`} data-chart-player={r.playerId}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-bold text-sm text-gray-800">{r.name}</span>
                <span className="text-xs text-gray-500">{r.ab}打数{r.h}安打</span>
              </div>
              <div className="mt-1.5 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-8 shrink-0 text-xs text-gray-600">打率</span>
                  <div className="flex-1 h-3 bg-gray-100 rounded"><div className="h-3 bg-blue-500 rounded" style={{ width: barPct(r.avg, avgMax) + '%' }} /></div>
                  <span className="w-12 shrink-0 text-right text-xs font-bold text-gray-800">{fmtRate(r.avg)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-8 shrink-0 text-xs text-gray-600">OPS</span>
                  <div className="flex-1 h-3 bg-gray-100 rounded"><div className="h-3 bg-green-500 rounded" style={{ width: barPct(r.ops, opsMax) + '%' }} /></div>
                  <span className="w-12 shrink-0 text-right text-xs font-bold text-gray-800">{fmtRate(r.ops)}</span>
                </div>
              </div>
              {open && <p className="mt-1.5 text-xs text-gray-600">通算{r.games}試合：{r.ab}打数{r.h}安打・本塁打{r.hr}・打点{r.rbi}／打率{fmtRate(r.avg)}・OPS{fmtRate(r.ops)}</p>}
            </button>
          );
        })}
      </div>
      {total > rows.length && <p className="text-xs text-gray-500 mt-2">上位{rows.length}人を表示（全{total}人）</p>}
    </div>
  );
};

// 試合ごとのチーム得点の推移（SVGの折れ線、外部ライブラリなし。点をタップでその試合の得点を表示）
const RunsTrendChart = ({ series, selectedIdx, onSelect }) => {
  if (!series || series.length === 0) {
    return <p className="text-sm text-gray-500">まだ試合記録がありません。試合を追加すると、ここにチーム得点の推移が出ます。</p>;
  }
  const W = 320, H = 150, PL = 26, PR = 8, PT = 10, PB = 22;
  const maxRun = Math.max(5, ...series.map(s => Math.max(s.ourScore, s.oppScore)));
  const x = (i) => series.length === 1 ? W / 2 : PL + (i * (W - PL - PR)) / (series.length - 1);
  const y = (v) => PT + (H - PT - PB) * (1 - v / maxRun);
  const line = (key) => series.map((s, i) => (i === 0 ? 'M' : 'L') + x(i).toFixed(1) + ' ' + y(s[key]).toFixed(1)).join(' ');
  const label = (s) => s.date ? s.date.slice(5).replace('-', '/') : '未入力';
  const sel = (selectedIdx === null || selectedIdx === undefined) ? null : series[selectedIdx];
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="試合ごとのチーム得点の推移グラフ">
        {[0, 0.5, 1].map(f => (
          <g key={f}>
            <line x1={PL} y1={y(maxRun * f)} x2={W - PR} y2={y(maxRun * f)} stroke="#e5e7eb" strokeWidth="1" />
            <text x={PL - 4} y={y(maxRun * f) + 3} textAnchor="end" fontSize="9" fill="#9ca3af">{Math.round(maxRun * f)}</text>
          </g>
        ))}
        <polyline points={line('oppScore')} fill="none" stroke="#93c5fd" strokeWidth="2" />
        <polyline points={line('ourScore')} fill="none" stroke="#ef4444" strokeWidth="2" />
        {series.map((s, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(s.oppScore)} r="4" fill="#3b82f6" />
            <circle cx={x(i)} cy={y(s.ourScore)} r="4" fill="#ef4444" />
            <circle cx={x(i)} cy={y(s.ourScore)} r="14" fill="transparent" onClick={() => onSelect(selectedIdx === i ? null : i)} data-trend-point={i} style={{ cursor: 'pointer' }} />
            <text x={x(i)} y={H - 6} textAnchor={i === 0 ? 'start' : i === series.length - 1 ? 'end' : 'middle'} fontSize="9" fill="#6b7280">{label(s)}</text>
          </g>
        ))}
      </svg>
      <div className="flex gap-4 text-xs text-gray-600 mt-1">
        <span><span className="inline-block w-3 h-1 bg-red-500 align-middle mr-1" />自チーム得点</span>
        <span><span className="inline-block w-3 h-1 bg-blue-400 align-middle mr-1" />相手得点</span>
      </div>
      {series.length === 1 && <p className="text-xs text-gray-500 mt-1">まだ1試合だけなので線にはなっていません。試合を重ねると推移が見えてきます。</p>}
      {sel && <p className="text-sm text-gray-700 mt-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">{sel.date || '日付未入力'} vs {sel.opponent}：{sel.ourScore} - {sel.oppScore}（{sel.result}）</p>}
    </div>
  );
};

// 選手マップ（散布図）：2つの指標で選手のタイプを見える化する。点線は規定到達選手の中央値
const PlayerMap = ({ points, xLabel, yLabel, invertX, invertY, minSpanX, minSpanY, formatX, formatY, quadrants, emptyText }) => {
  if (!points || points.length === 0) {
    return <p className="text-sm text-gray-500">{emptyText}</p>;
  }
  const lay = layoutScatter(points, { invertX, invertY, minSpanX, minSpanY });
  const { plot } = lay;
  const q = quadrants || {};
  return (
    <svg viewBox={`0 0 ${lay.width} ${lay.height}`} className="w-full" role="img" aria-label={`選手マップ ${xLabel}と${yLabel}`}>
      <rect x={plot.left} y={plot.top} width={plot.right - plot.left} height={plot.bottom - plot.top} fill="#f9fafb" stroke="#e5e7eb" />
      {q.tl && <text x={plot.left + 5} y={plot.top + 13} fontSize="10" fill="#9ca3af">{q.tl}</text>}
      {q.tr && <text x={plot.right - 5} y={plot.top + 13} textAnchor="end" fontSize="10" fill="#9ca3af">{q.tr}</text>}
      {q.bl && <text x={plot.left + 5} y={plot.bottom - 6} fontSize="10" fill="#9ca3af">{q.bl}</text>}
      {q.br && <text x={plot.right - 5} y={plot.bottom - 6} textAnchor="end" fontSize="10" fill="#9ca3af">{q.br}</text>}
      <line x1={lay.xMidPx} y1={plot.top} x2={lay.xMidPx} y2={plot.bottom} stroke="#d1d5db" strokeDasharray="4 3" />
      <line x1={plot.left} y1={lay.yMidPx} x2={plot.right} y2={lay.yMidPx} stroke="#d1d5db" strokeDasharray="4 3" />
      {lay.yTicks.map((t, i) => (
        <text key={'y' + i} x={plot.left - 4} y={t.px + 3} textAnchor="end" fontSize="9" fill="#9ca3af">{formatY(t.value)}</text>
      ))}
      {lay.xTicks.map((t, i) => (
        <text key={'x' + i} x={t.px} y={plot.bottom + 13} textAnchor="middle" fontSize="9" fill="#9ca3af">{formatX(t.value)}</text>
      ))}
      <text x={(plot.left + plot.right) / 2} y={lay.height - 3} textAnchor="middle" fontSize="10" fill="#6b7280">{xLabel}</text>
      <text x={11} y={(plot.top + plot.bottom) / 2} textAnchor="middle" fontSize="10" fill="#6b7280" transform={`rotate(-90 11 ${(plot.top + plot.bottom) / 2})`}>{yLabel}</text>
      {lay.items.map(p => (
        <g key={p.playerId} data-map-point={p.playerId}>
          <circle cx={p.cx} cy={p.cy} r={p.qualified ? 5 : 4} fill={p.qualified ? '#2563eb' : '#d1d5db'} fillOpacity={p.qualified ? 0.9 : 0.7} stroke="#ffffff" strokeWidth="1" />
          <text x={p.labelX} y={p.labelY} textAnchor={p.labelAnchor} fontSize="11" fontWeight={p.qualified ? 'bold' : 'normal'} fill={p.qualified ? '#1f2937' : '#9ca3af'}>{p.name}</text>
        </g>
      ))}
    </svg>
  );
};

const BaseballAICoach = () => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'こんにちは！野球AIコーチです。練習メニュー、戦略、守備シフトなど、何でもご相談ください。⚾'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showNavMenu, setShowNavMenu] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
  const messagesEndRef = useRef(null);

  const [players, setPlayers] = useState([]);
  const [showPlayerForm, setShowPlayerForm] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);
  const [playerForm, setPlayerForm] = useState({
    name: '',
    position: 'P',
    subPositions: [],
    status: '参加',
    batting: '右',
    throwing: '右',
    speed: 'C',
    power: 'C',
    contact: 'C',
    defense: 'C',
    arm: 'C'
  });

  const [fieldPositions, setFieldPositions] = useState({});
  const [shiftSuggestion, setShiftSuggestion] = useState(null);
  const [lineup, setLineup] = useState(null);
  const [lineupText, setLineupText] = useState('');
  const [copied, setCopied] = useState(false);
  const [batterHand, setBatterHand] = useState('右');
  const [batterTendency, setBatterTendency] = useState('通常');
  const [defenseScene, setDefenseScene] = useState('通常');
  const [rotationPlan, setRotationPlan] = useState(null);
  const [dhAssignments, setDhAssignments] = useState([]);
  const [dhManual, setDhManual] = useState([]);
  const [teamMode, setTeamMode] = useState(() => { try { return localStorage.getItem('baseball_team_mode') || '本気'; } catch (e) { return '本気'; } });
  const [dhCount, setDhCount] = useState(() => readDhCount());
  const useDH = dhCount > 0;
  const importFileRef = useRef(null);
  const [benchPlayers, setBenchPlayers] = useState([]);
  const [draggedPlayer, setDraggedPlayer] = useState(null);

  const [games, setGames] = useState([]);
  const gamesLoadedRef = useRef(false);
  const [gameForm, setGameForm] = useState(() => ({ date: new Date().toISOString().slice(0, 10), opponent: '', ourScore: '', oppScore: '', memo: '' }));
  const [events, setEvents] = useState([]);
  const eventsLoadedRef = useRef(false);
  const [eventForm, setEventForm] = useState(() => ({ date: new Date().toISOString().slice(0, 10), time: '', type: '試合', title: '', place: '', memo: '' }));
  const [editingEventId, setEditingEventId] = useState(null);
  const [expandedEventId, setExpandedEventId] = useState(null);
  const [expandedGameId, setExpandedGameId] = useState(null);
  const [snapshotGameId, setSnapshotGameId] = useState(null);
  const [chartPlayerId, setChartPlayerId] = useState(null);
  const [trendIdx, setTrendIdx] = useState(null);
  const [mapType, setMapType] = useState('batAvgSlg');
  const [sbGameId, setSbGameId] = useState(null);
  const [sbRunsDraft, setSbRunsDraft] = useState(0);
  const emptySbDetailDraft = () => ({ firstPitch: null, countB: null, countS: null, pitches: null, direction: null });
  const [sbDetailDraft, setSbDetailDraft] = useState(emptySbDetailDraft);
  const [sbDetailEnabled, setSbDetailEnabled] = useState(() => {
    try { return localStorage.getItem('baseball_sb_detail_enabled') !== '0'; } catch (e) { return true; }
  });
  const [sbSetup, setSbSetup] = useState({ weBatFirst: false, pitcherId: '' });
  const [sbSetupOrder, setSbSetupOrder] = useState(null);
  const [sbSetupAddId, setSbSetupAddId] = useState('');
  const [sbSubInId, setSbSubInId] = useState('');
  const [sbPitcherId, setSbPitcherId] = useState('');
  const [sbRunnerPlay, setSbRunnerPlay] = useState(null);
  const [sbRunnerPlayerId, setSbRunnerPlayerId] = useState('');
  const [resultForm, setResultForm] = useState({ playerId: '', ab: '', h: '', doubles: '', triples: '', hr: '', rbi: '', bb: '', sb: '', ip: '', er: '', so: '' });
  // --- Firebase連携（Phase 1/2）の state ---
  const [fbEnabled] = useState(() => isFirebaseSdkReady());
  const [fbUser, setFbUser] = useState(null);
  const [fbTeams, setFbTeams] = useState([]);
  const [currentTeamId, setCurrentTeamId] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authInfo, setAuthInfo] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [teamFormName, setTeamFormName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [teamError, setTeamError] = useState('');
  // 招待リンク（?invite=コード）からの参加
  const [pendingInviteCode, setPendingInviteCode] = useState(null);
  const [inviteConfirm, setInviteConfirm] = useState(null);
  const [inviteError, setInviteError] = useState('');
  const [inviteNotice, setInviteNotice] = useState('');
  const [inviteBusy, setInviteBusy] = useState(false);
  const [inviteCopied, setInviteCopied] = useState(false);
  const inviteLinkInputRef = useRef(null);
  const inviteResolvingRef = useRef(null);
  const fbDbRef = useRef(null);
  const fbAuthRef = useRef(null);
  const storageModeRef = useRef('local');
  const cloudReadyRef = useRef(false);
  const cloudJsonRef = useRef({ players: '', games: '', settings: '', events: '' });
  const playersRef = useRef([]);
  const sharedBoardRef = useRef(null); // クラウドから届いた打順・守備配置（生データ）。選手一覧が揃ってから反映する
  const boardLoadedRef = useRef(false); // 打順・守備配置の読み込みが終わるまで保存しない（初回描画で保存済みデータを消さないため）
  useEffect(() => { playersRef.current = players; }, [players]);
  const aiAvailable = fbEnabled && !!fbUser && !!currentTeamId;
  const currentTeam = fbTeams.find(tm => tm.id === currentTeamId) || null;
  const AI_NOT_CONFIGURED_MESSAGE = 'AI機能は未設定です（管理者の設定待ちです）。守備シフト・打順の提案、試合記録など、キー不要の機能はそのまま使えます。';

  const [draggingKey, setDraggingKey] = useState(null);
  const [dragOverKey, setDragOverKey] = useState(null);
  const dragInfoRef = useRef(null);
  const suppressClickRef = useRef(false);

  const positions = ['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'];
  const grades = ['S', 'A', 'B', 'C', 'D'];
  const normalizePlayer = (pl) => normalizePlayerData(pl);
  const eligiblePlayers = players.filter(pl => (pl.status || '参加') === '参加');
  // DH手動指定（UI形式 {playerId, mode:'auto'|'extra'|'F:<選手ID>'}）→ 計算用 {playerId, targetId, extra}
  const dhManualSpec = [0, 1].map(i => {
    const m = dhManual[i] || {};
    return { playerId: m.playerId || '', extra: m.mode === 'extra', targetId: (m.mode && m.mode.indexOf('F:') === 0) ? m.mode.slice(2) : '' };
  });
  const statsByPlayer = computePlayerStats(games);
  const opponentStats = computeOpponentStats(games);
  const battingChart = buildBattingChartRows(statsByPlayer, players);
  const runsTrend = buildRunsTrendSeries(games);
  const batterMap = buildBatterMapPoints(statsByPlayer, players);
  const pitcherMap = buildPitcherMapPoints(statsByPlayer, players);
  const pitcherOnBaseMap = buildPitcherOnBasePoints(games, players);
  const teamTendency = buildTeamTendency(games);
  const leadoffStats = buildLeadoffStats(games);
  const STATS_MIN_AB = 10;
  const statsAdjustmentFor = (pl) => {
    const st = statsByPlayer[pl.id];
    if (!st || st.ab < STATS_MIN_AB) return null;
    return { st, obpScore: Math.min(5, st.obp * 10), slgScore: Math.min(5, st.slg * 8) };
  };

  useEffect(() => {
    if (storageModeRef.current === 'cloud') { saveSettingsToCloud(); return; }
    try { localStorage.setItem('baseball_team_mode', teamMode); } catch (e) {}
  }, [teamMode]);

  useEffect(() => {
    if (storageModeRef.current === 'cloud') { saveSettingsToCloud(); return; }
    try { localStorage.setItem('baseball_dh_count', String(dhCount)); localStorage.setItem('baseball_use_dh', dhCount > 0 ? '1' : '0'); } catch (e) {}
  }, [dhCount]);

  // くわしく記録の表示設定：ローカルでは端末に保存。クラウドではトグル操作時に settings へ明示保存する
  // （クラウド受信で state が変わっただけのときに、古い打順などで settings を上書きしないため）
  useEffect(() => {
    if (storageModeRef.current === 'cloud') return;
    try { localStorage.setItem('baseball_sb_detail_enabled', sbDetailEnabled ? '1' : '0'); } catch (e) {}
  }, [sbDetailEnabled]);

  // 打順・守備配置の保存：クラウドではチームの settings に載せて全員と共有、ローカルでは端末に保存（再読込でも残る）
  useEffect(() => {
    if (!boardLoadedRef.current) return;
    if (storageModeRef.current === 'cloud') { saveSettingsToCloud(); return; }
    try {
      localStorage.setItem('baseball_lineup', JSON.stringify(serializeLineup(lineup)));
      localStorage.setItem('baseball_field', JSON.stringify(serializeField(fieldPositions)));
    } catch (e) {}
  }, [lineup, fieldPositions, currentTeamId]);

  // クラウドから届いた打順・守備配置を、選手一覧が揃ったタイミングで反映する
  useEffect(() => {
    if (storageModeRef.current !== 'cloud' || !sharedBoardRef.current || !players.length) return;
    const l = deserializeLineup(sharedBoardRef.current.lineup, players);
    const f = deserializeField(sharedBoardRef.current.field, players);
    if (l && stableStringify(l) !== stableStringify(lineup)) setLineup(l);
    if (stableStringify(f) !== stableStringify(fieldPositions)) {
      setFieldPositions(f);
      setBenchPlayers(players.filter(pl => !Object.values(f).some(fp => fp && fp.id === pl.id)));
    }
  }, [players]);

  useEffect(() => {
    const saved = localStorage.getItem('baseball_players');
    if (saved) {
      const loadedPlayers = JSON.parse(saved).map(normalizePlayer);
      setPlayers(loadedPlayers);
      let f = {};
      try { f = deserializeField(JSON.parse(localStorage.getItem('baseball_field') || 'null'), loadedPlayers); } catch (e) {}
      setFieldPositions(f);
      setBenchPlayers(loadedPlayers.filter(pl => !Object.values(f).some(fp => fp && fp.id === pl.id)));
      try {
        const l = deserializeLineup(JSON.parse(localStorage.getItem('baseball_lineup') || 'null'), loadedPlayers);
        if (l) setLineup(l);
      } catch (e) {}
    }
    boardLoadedRef.current = true;
  }, []);

  useEffect(() => {
    try {
      const savedGames = localStorage.getItem('baseball_games');
      if (savedGames) setGames(JSON.parse(savedGames).map(normalizeGame));
    } catch (e) {}
    gamesLoadedRef.current = true;
  }, []);

  useEffect(() => {
    if (!gamesLoadedRef.current) return;
    if (storageModeRef.current === 'cloud') { syncGamesToCloud(); return; }
    try { localStorage.setItem('baseball_games', JSON.stringify(games)); } catch (e) {}
  }, [games]);

  useEffect(() => {
    try {
      const savedEvents = localStorage.getItem('baseball_events');
      if (savedEvents) setEvents(JSON.parse(savedEvents).map(normalizeEvent));
    } catch (e) {}
    eventsLoadedRef.current = true;
  }, []);

  useEffect(() => {
    if (!eventsLoadedRef.current) return;
    if (storageModeRef.current === 'cloud') { syncEventsToCloud(); return; }
    try { localStorage.setItem('baseball_events', JSON.stringify(events)); } catch (e) {}
  }, [events]);

  useEffect(() => {
    if (storageModeRef.current === 'cloud') { syncPlayersToCloud(); return; }
    if (players.length > 0) {
      localStorage.setItem('baseball_players', JSON.stringify(players));
    }
  }, [players]);

  // ===== Firebase連携（Phase 1: 認証・チーム・クラウド保存 / Phase 2: AI中継） =====
  const loadUserTeams = async (user) => {
    const db = fbDbRef.current;
    if (!db || !user) { setFbTeams([]); return []; }
    const userRef = db.collection('users').doc(user.uid);
    const userSnap = await userRef.get();
    if (!userSnap.exists) await userRef.set({ email: user.email || '', teams: [] });
    const teamIds = userSnap.exists && Array.isArray(userSnap.data().teams) ? userSnap.data().teams : [];
    const list = [];
    for (const tid of teamIds) {
      const tSnap = await db.collection('teams').doc(tid).get();
      if (!tSnap.exists) continue;
      let role = 'member';
      try {
        const mSnap = await db.collection('teams').doc(tid).collection('members').doc(user.uid).get();
        if (mSnap.exists && mSnap.data().role) role = mSnap.data().role;
      } catch (e) {}
      list.push({ id: tid, ...tSnap.data(), role });
    }
    setFbTeams(list);
    return list;
  };

  // Firebase 初期化とログイン状態の監視
  useEffect(() => {
    if (!fbEnabled) return;
    let db = null;
    let auth = null;
    try {
      if (!(window.firebase.apps && window.firebase.apps.length)) window.firebase.initializeApp(getFirebaseConfig());
      auth = window.firebase.auth();
      db = window.firebase.firestore();
      fbAuthRef.current = auth;
      fbDbRef.current = db;
    } catch (e) { console.error('Firebaseの初期化に失敗しました', e); return; }
    const unsub = auth.onAuthStateChanged(async (user) => {
      setFbUser(user || null);
      if (!user) { setFbTeams([]); setCurrentTeamId(null); return; }
      try {
        const list = await loadUserTeams(user);
        let last = null;
        try { last = localStorage.getItem('baseball_current_team'); } catch (e) {}
        if (list.length) setCurrentTeamId(last && list.some(tm => tm.id === last) ? last : list[0].id);
      } catch (e) { console.error('チーム情報の取得に失敗しました', e); }
    });
    return () => { try { unsub(); } catch (e) {} };
  }, [fbEnabled]);

  // 招待リンク（?invite=コード）の受け取り：URLから取り出して state と sessionStorage に保持し、URLからは消す
  // （再読み込みでの再参加を防ぐ。ログイン途中で再読み込みしても sessionStorage から復帰できる）
  useEffect(() => {
    let code = null;
    try { code = parseInviteCodeFromUrl(window.location.href); } catch (e) {}
    if (!code) {
      try {
        const saved = sessionStorage.getItem('baseball_pending_invite');
        if (saved) code = String(saved).trim().toUpperCase() || null;
      } catch (e) {}
    }
    if (!code) return;
    setPendingInviteCode(code);
    try { sessionStorage.setItem('baseball_pending_invite', code); } catch (e) {}
    try {
      const u = new URL(window.location.href);
      u.searchParams.delete('invite');
      window.history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) {}
  }, []);

  // 招待リンクの解決：未ログインならログイン画面を開き、ログイン済みならチーム名を確認して参加確認を出す
  // （勝手に参加させない。コードが無効な場合はその旨を表示する）
  useEffect(() => {
    if (!pendingInviteCode) return;
    if (!fbEnabled) {
      setInviteError('招待リンクを使うには、インターネットに接続した状態で開き直してください。');
      clearPendingInvite();
      return;
    }
    if (!fbUser) { setShowAuthModal(true); setAuthMode('login'); return; }
    setShowAuthModal(false);
    if (inviteConfirm && inviteConfirm.code === pendingInviteCode) return;
    if (inviteResolvingRef.current === pendingInviteCode) return;
    inviteResolvingRef.current = pendingInviteCode;
    (async () => {
      const db = fbDbRef.current;
      if (!db) { inviteResolvingRef.current = null; return; }
      try {
        const codeSnap = await db.collection('inviteCodes').doc(pendingInviteCode).get();
        if (!codeSnap.exists) {
          setInviteError('招待リンクが無効です。リンクが間違っているか、招待コードが再発行されて古くなっています。チームのオーナーに新しいリンクをもらってください。');
          clearPendingInvite();
          return;
        }
        const teamId = codeSnap.data().teamId;
        let teamName = 'チーム';
        try {
          const tSnap = await db.collection('teams').doc(teamId).get();
          if (tSnap.exists && tSnap.data().name) teamName = tSnap.data().name;
        } catch (e) {}
        try {
          const mSnap = await db.collection('teams').doc(teamId).collection('members').doc(fbUser.uid).get();
          if (mSnap.exists) {
            setInviteNotice('すでにチーム「' + teamName + '」に参加しています。');
            clearPendingInvite();
            return;
          }
        } catch (e) {}
        setInviteConfirm({ code: pendingInviteCode, teamId, teamName });
      } catch (e) {
        setInviteError('招待リンクの確認に失敗しました。通信状況を確認して、もう一度リンクを開いてください。');
        clearPendingInvite();
      } finally {
        inviteResolvingRef.current = null;
      }
    })();
  }, [fbUser, pendingInviteCode, fbEnabled]);

  useEffect(() => {
    try { if (currentTeamId) localStorage.setItem('baseball_current_team', currentTeamId); } catch (e) {}
  }, [currentTeamId]);

  const reloadLocalData = () => {
    try {
      const saved = localStorage.getItem('baseball_players');
      const loadedPlayers = saved ? JSON.parse(saved).map(normalizePlayerData) : [];
      setPlayers(loadedPlayers);
      setBenchPlayers(loadedPlayers);
    } catch (e) {}
    try {
      const savedGames = localStorage.getItem('baseball_games');
      setGames(savedGames ? JSON.parse(savedGames).map(normalizeGame) : []);
    } catch (e) {}
    try {
      const savedEvents = localStorage.getItem('baseball_events');
      setEvents(savedEvents ? JSON.parse(savedEvents).map(normalizeEvent) : []);
    } catch (e) {}
    try {
      setTeamMode(localStorage.getItem('baseball_team_mode') || '本気');
      setDhCount(readDhCount());
      setSbDetailEnabled(localStorage.getItem('baseball_sb_detail_enabled') !== '0');
    } catch (e) {}
    try {
      const loadedPlayers = JSON.parse(localStorage.getItem('baseball_players') || '[]').map(normalizePlayerData);
      const l = deserializeLineup(JSON.parse(localStorage.getItem('baseball_lineup') || 'null'), loadedPlayers);
      const f = deserializeField(JSON.parse(localStorage.getItem('baseball_field') || 'null'), loadedPlayers);
      setFieldPositions(f);
      setBenchPlayers(loadedPlayers.filter(pl => !Object.values(f).some(fp => fp && fp.id === pl.id)));
      setLineup(l);
    } catch (e) {
      setFieldPositions({});
      setLineup(null);
    }
    boardLoadedRef.current = true;
    setShiftSuggestion(null);
    setDhAssignments([]);
    setRotationPlan(null);
  };

  // チーム選択中は Firestore を購読してクラウドモードにする。未選択・ログアウト時はローカルへ戻す
  useEffect(() => {
    const wasCloud = storageModeRef.current === 'cloud';
    if (!fbEnabled || !fbUser || !currentTeamId || !fbDbRef.current) {
      storageModeRef.current = 'local';
      cloudReadyRef.current = false;
      sharedBoardRef.current = null;
      if (wasCloud) reloadLocalData();
      return;
    }
    storageModeRef.current = 'cloud';
    cloudReadyRef.current = false;
    sharedBoardRef.current = null;
    cloudJsonRef.current = { players: '', games: '', settings: '', events: '' };
    const db = fbDbRef.current;
    const teamRef = db.collection('teams').doc(currentTeamId);
    const unsubs = [];
    unsubs.push(teamRef.collection('players').onSnapshot(snap => {
      const list = [];
      snap.forEach(d => list.push(normalizePlayerData({ ...d.data(), id: toAppId(d.id) })));
      cloudJsonRef.current.players = stableStringify(list);
      setPlayers(list);
      setBenchPlayers(list);
      cloudReadyRef.current = true;
    }, err => console.error('選手データの取得に失敗しました', err)));
    unsubs.push(teamRef.collection('games').onSnapshot(snap => {
      const list = [];
      snap.forEach(d => list.push(normalizeGame({ ...d.data(), id: toAppId(d.id) })));
      cloudJsonRef.current.games = stableStringify(list);
      setGames(list);
    }, err => console.error('試合データの取得に失敗しました', err)));
    unsubs.push(teamRef.collection('events').onSnapshot(snap => {
      const list = [];
      snap.forEach(d => list.push(normalizeEvent({ ...d.data(), id: toAppId(d.id) })));
      cloudJsonRef.current.events = stableStringify(list);
      setEvents(list);
    }, err => console.error('予定データの取得に失敗しました', err)));
    unsubs.push(teamRef.collection('settings').doc('app').onSnapshot(doc => {
      if (!doc.exists) return;
      const d = doc.data() || {};
      const dc = (d.dhCount === 0 || d.dhCount === 1 || d.dhCount === 2) ? d.dhCount : (d.useDH ? 1 : 0);
      const next = { teamMode: d.teamMode === '草野球' ? '草野球' : '本気', useDH: dc > 0, dhCount: dc, sbDetailEnabled: d.sbDetailEnabled !== false, lineup: Array.isArray(d.lineup) ? d.lineup : null, field: (d.field && typeof d.field === 'object') ? d.field : {} };
      cloudJsonRef.current.settings = stableStringify(next);
      setTeamMode(next.teamMode);
      setDhCount(next.dhCount);
      setSbDetailEnabled(next.sbDetailEnabled);
      sharedBoardRef.current = { lineup: next.lineup, field: next.field };
      if (playersRef.current.length) {
        const l = deserializeLineup(next.lineup, playersRef.current);
        const f = deserializeField(next.field, playersRef.current);
        if (l) setLineup(l);
        setFieldPositions(f);
        setBenchPlayers(playersRef.current.filter(pl => !Object.values(f).some(fp => fp && fp.id === pl.id)));
      }
    }, err => console.error('設定の取得に失敗しました', err)));
    return () => { unsubs.forEach(u => { try { u(); } catch (e) {} }); };
  }, [fbEnabled, fbUser, currentTeamId]);

  const syncCollectionToCloud = async (teamId, colName, items) => {
    const db = fbDbRef.current;
    if (!db || !teamId) return;
    try {
      const colRef = db.collection('teams').doc(teamId).collection(colName);
      const snap = await colRef.get();
      const batch = db.batch();
      const ids = new Set(items.map(it => String(it.id)));
      snap.forEach(d => { if (!ids.has(d.id)) batch.delete(d.ref); });
      items.forEach(it => batch.set(colRef.doc(String(it.id)), JSON.parse(JSON.stringify(it))));
      await batch.commit();
    } catch (e) { console.error('クラウド保存に失敗しました', e); }
  };

  const syncPlayersToCloud = () => {
    if (!cloudReadyRef.current || !currentTeamId) return;
    const json = stableStringify(players);
    if (cloudJsonRef.current.players === json) return;
    cloudJsonRef.current.players = json;
    syncCollectionToCloud(currentTeamId, 'players', players);
  };

  const syncGamesToCloud = () => {
    if (!cloudReadyRef.current || !currentTeamId) return;
    const json = stableStringify(games);
    if (cloudJsonRef.current.games === json) return;
    cloudJsonRef.current.games = json;
    syncCollectionToCloud(currentTeamId, 'games', games);
  };

  const syncEventsToCloud = () => {
    if (!cloudReadyRef.current || !currentTeamId) return;
    const json = stableStringify(events);
    if (cloudJsonRef.current.events === json) return;
    cloudJsonRef.current.events = json;
    syncCollectionToCloud(currentTeamId, 'events', events);
  };

  const saveSettingsToCloud = (overrides) => {
    if (!cloudReadyRef.current || !currentTeamId || !fbDbRef.current) return;
    const data = { teamMode, useDH: dhCount > 0, dhCount, sbDetailEnabled, lineup: serializeLineup(lineup), field: serializeField(fieldPositions), ...(overrides || {}) };
    const json = stableStringify(data);
    if (cloudJsonRef.current.settings === json) return;
    cloudJsonRef.current.settings = json;
    fbDbRef.current.collection('teams').doc(currentTeamId).collection('settings').doc('app')
      .set(data, { merge: true }).catch(e => console.error('設定の保存に失敗しました', e));
  };

  const authErrorMessage = (e) => {
    switch (e && e.code) {
      case 'auth/invalid-email': return 'メールアドレスの形式が正しくありません';
      case 'auth/user-not-found': case 'auth/wrong-password': case 'auth/invalid-credential': return 'メールアドレスまたはパスワードが違います';
      case 'auth/email-already-in-use': return 'このメールアドレスはすでに登録されています';
      case 'auth/weak-password': return 'パスワードは6文字以上にしてください';
      default: return 'エラーが発生しました：' + (e && e.message ? e.message : String(e));
    }
  };

  const handleAuthSubmit = async () => {
    const auth = fbAuthRef.current;
    if (!auth) return;
    if (!authEmail.trim() || !authPassword) { setAuthError('メールアドレスとパスワードを入力してください'); return; }
    setAuthBusy(true);
    setAuthError('');
    try {
      if (authMode === 'register') {
        const cred = await auth.createUserWithEmailAndPassword(authEmail.trim(), authPassword);
        try { await fbDbRef.current.collection('users').doc(cred.user.uid).set({ email: authEmail.trim(), teams: [] }); } catch (e) {}
      } else {
        await auth.signInWithEmailAndPassword(authEmail.trim(), authPassword);
      }
      setShowAuthModal(false);
      setAuthPassword('');
    } catch (e) {
      setAuthError(authErrorMessage(e));
    } finally { setAuthBusy(false); }
  };

  const handlePasswordReset = async () => {
    const auth = fbAuthRef.current;
    if (!auth) return;
    const email = authEmail.trim();
    if (!email) { setAuthError('先にメールアドレスを入力してください'); setAuthInfo(''); return; }
    setAuthBusy(true);
    setAuthError('');
    setAuthInfo('');
    try {
      await auth.sendPasswordResetEmail(email);
      setAuthInfo('パスワード再設定用のメールを ' + email + ' に送信しました。メール内のリンクから新しいパスワードを設定してください（リンクの有効期限は約1時間です）。');
    } catch (e) {
      if (e && e.code === 'auth/user-not-found') setAuthError('このメールアドレスのアカウントが見つかりません');
      else setAuthError(authErrorMessage(e));
    } finally { setAuthBusy(false); }
  };

  const handleLogout = async () => {
    try { if (fbAuthRef.current) await fbAuthRef.current.signOut(); } catch (e) {}
    setShowTeamModal(false);
  };

  const handleCreateTeam = async () => {
    const db = fbDbRef.current;
    const user = fbUser;
    if (!db || !user) return;
    const name = teamFormName.trim();
    if (!name) { setTeamError('チーム名を入力してください'); return; }
    setTeamError('');
    try {
      const code = generateInviteCode();
      const teamRef = await db.collection('teams').add(buildTeamDoc(name, user.uid, code));
      await teamRef.collection('members').doc(user.uid).set({ role: 'owner', joinedAt: Date.now() });
      await db.collection('inviteCodes').doc(code).set({ teamId: teamRef.id });
      await db.collection('users').doc(user.uid).update({ teams: window.firebase.firestore.FieldValue.arrayUnion(teamRef.id) });
      await loadUserTeams(user);
      setCurrentTeamId(teamRef.id);
      setTeamFormName('');
    } catch (e) { setTeamError('チームの作成に失敗しました：' + (e.message || e)); }
  };

  // 招待コードでチームに参加する（手入力参加と招待リンク参加の共通処理）。
  // すでに参加済みでも merge / arrayUnion のためエラーにならない。
  // 戻り値 { ok: true, teamId } / { ok: false, error }
  const joinTeamByCode = async (rawCode) => {
    const db = fbDbRef.current;
    const user = fbUser;
    if (!db || !user) return { ok: false, error: 'ログインしてから参加してください' };
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return { ok: false, error: '招待コードを入力してください' };
    setTeamError('');
    try {
      const codeSnap = await db.collection('inviteCodes').doc(code).get();
      if (!codeSnap.exists) return { ok: false, error: '招待コードが見つかりませんでした' };
      const teamId = codeSnap.data().teamId;
      await db.collection('teams').doc(teamId).collection('members').doc(user.uid).set({ role: 'member', joinedAt: Date.now() }, { merge: true });
      await db.collection('users').doc(user.uid).update({ teams: window.firebase.firestore.FieldValue.arrayUnion(teamId) });
      await loadUserTeams(user);
      setCurrentTeamId(teamId);
      return { ok: true, teamId };
    } catch (e) { return { ok: false, error: '参加に失敗しました：' + (e.message || e) }; }
  };

  const handleJoinTeam = async () => {
    const code = joinCode.trim().toUpperCase();
    if (!code) { setTeamError('招待コードを入力してください'); return; }
    const res = await joinTeamByCode(code);
    if (res.ok) setJoinCode('');
    else setTeamError(res.error || '参加に失敗しました');
  };

  // 招待リンクをコピーする（clipboard が使えない環境では input 選択＋execCommand にフォールバック）
  const handleCopyInviteLink = async () => {
    if (!currentTeam || !currentTeam.inviteCode) return;
    const link = buildInviteLink(currentTeam.inviteCode);
    if (!link) return;
    let ok = false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(link);
        ok = true;
      }
    } catch (e) {}
    if (!ok) {
      try {
        const el = inviteLinkInputRef.current;
        if (el) { el.focus(); el.select(); ok = document.execCommand('copy'); }
      } catch (e) {}
    }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = link;
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus(); ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      } catch (e) {}
    }
    if (ok) {
      setInviteCopied(true);
      setTimeout(() => setInviteCopied(false), 3000);
    } else {
      setTeamError('コピーできませんでした。リンクを長押ししてコピーしてください');
    }
  };

  const clearPendingInvite = () => {
    setPendingInviteCode(null);
    try { sessionStorage.removeItem('baseball_pending_invite'); } catch (e) {}
  };

  const handleConfirmInviteJoin = async () => {
    if (!inviteConfirm || inviteBusy) return;
    setInviteBusy(true);
    const teamName = inviteConfirm.teamName;
    const res = await joinTeamByCode(inviteConfirm.code);
    setInviteBusy(false);
    if (res.ok) {
      setInviteConfirm(null);
      clearPendingInvite();
      setShowTeamModal(true);
    } else {
      setInviteConfirm(null);
      clearPendingInvite();
      setTeamError(res.error || '参加に失敗しました');
      setShowTeamModal(true);
    }
  };

  const handleCancelInviteJoin = () => {
    setInviteConfirm(null);
    clearPendingInvite();
  };

  const handleRegenerateInvite = async () => {
    const db = fbDbRef.current;
    if (!db || !currentTeam || currentTeam.role !== 'owner') return;
    try {
      const newCode = generateInviteCode();
      if (currentTeam.inviteCode) { try { await db.collection('inviteCodes').doc(currentTeam.inviteCode).delete(); } catch (e) {} }
      await db.collection('inviteCodes').doc(newCode).set({ teamId: currentTeam.id });
      await db.collection('teams').doc(currentTeam.id).update({ inviteCode: newCode });
      setFbTeams(prev => prev.map(tm => tm.id === currentTeam.id ? { ...tm, inviteCode: newCode } : tm));
      setInviteCopied(false);
    } catch (e) { setTeamError('招待コードの再発行に失敗しました：' + (e.message || e)); }
  };

  const handleMigrateToCloud = async () => {
    if (!currentTeamId || !currentTeam) return;
    let localPlayers = [];
    let localGames = [];
    let localEvents = [];
    try { localPlayers = JSON.parse(localStorage.getItem('baseball_players') || '[]'); } catch (e) {}
    try { localGames = JSON.parse(localStorage.getItem('baseball_games') || '[]'); } catch (e) {}
    try { localEvents = JSON.parse(localStorage.getItem('baseball_events') || '[]').map(normalizeEvent); } catch (e) {}
    const payload = buildMigrationPayload(localPlayers, localGames);
    if (!payload.players.length && !payload.games.length && !localEvents.length) { alert('この端末に移行できるデータがありません'); return; }
    if (!window.confirm('この端末のデータ（選手' + payload.players.length + '人・試合' + payload.games.length + '件・予定' + localEvents.length + '件）をチーム「' + currentTeam.name + '」にアップロードします。同じIDのデータは上書きされます。よろしいですか？')) return;
    await syncCollectionToCloud(currentTeamId, 'players', payload.players);
    await syncCollectionToCloud(currentTeamId, 'games', payload.games);
    if (localEvents.length) await syncCollectionToCloud(currentTeamId, 'events', localEvents);
    alert('アップロードが完了しました');
  };

  // Phase 2: AIは Cloud Functions 経由で呼ぶ（APIキーはサーバー側だけに置く）
  const callAiFunction = async (name, payload) => {
    if (!aiAvailable) throw new Error(AI_NOT_CONFIGURED_MESSAGE);
    if (!window.firebase || typeof window.firebase.functions !== 'function') throw new Error(AI_NOT_CONFIGURED_MESSAGE);
    const result = await window.firebase.functions().httpsCallable(name)({ teamId: currentTeamId, ...payload });
    return result.data || {};
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    if (!aiAvailable) {
      // AI未設定（未ログイン・Firebase未設定・Functions未デプロイ等）でもアプリは壊さず案内だけ出す
      setMessages(prev => [...prev, userMessage, { role: 'assistant', content: AI_NOT_CONFIGURED_MESSAGE }]);
      setInput('');
      return;
    }

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const history = [...messages, userMessage].map(m => ({ role: m.role, content: m.content }));
      const data = await callAiFunction('aiChat', { messages: history });
      setMessages(prev => [...prev, { role: 'assistant', content: data.content || '（応答が空でした）' }]);
    } catch (error) {
      console.error('Error:', error);
      const msg = error && error.message && error.message.includes('AI未設定') ? AI_NOT_CONFIGURED_MESSAGE : `エラーが発生しました: ${error.message || error}`;
      setMessages(prev => [...prev, { role: 'assistant', content: msg }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePlayer = () => {
    if (!playerForm.name.trim()) {
      alert('選手名を入力してください');
      return;
    }

    if (editingPlayer !== null) {
      const updated = [...players];
      updated[editingPlayer] = { ...playerForm, id: players[editingPlayer].id };
      setPlayers(updated);
      setBenchPlayers(updated);
    } else {
      const newPlayer = { ...playerForm, id: Date.now() };
      setPlayers([...players, newPlayer]);
      setBenchPlayers([...players, newPlayer]);
    }

    setShowPlayerForm(false);
    setEditingPlayer(null);
    setPlayerForm({
      name: '',
      position: 'P',
      subPositions: [],
      status: '参加',
      batting: '右',
      throwing: '右',
      speed: 'C',
      power: 'C',
      contact: 'C',
      defense: 'C',
      arm: 'C'
    });
  };

  const handleEditPlayer = (index) => {
    setEditingPlayer(index);
    setPlayerForm(normalizePlayer(players[index]));
    setShowPlayerForm(true);
  };

  const handleDeletePlayer = (index) => {
    if (window.confirm('この選手を削除しますか？')) {
      const updated = players.filter((_, i) => i !== index);
      setPlayers(updated);
      setBenchPlayers(updated);
    }
  };

  const handleCycleStatus = (index) => {
    const order = ['参加', '未定', '欠席'];
    const updated = players.map((pl, i) => {
      if (i !== index) return pl;
      const cur = order.includes(pl.status) ? pl.status : '参加';
      return { ...pl, status: order[(order.indexOf(cur) + 1) % order.length] };
    });
    setPlayers(updated);
    setBenchPlayers(updated);
  };

  const samplePlayers = [
    { name: '田中健太', position: 'P', subPositions: ['RF'], batting: '右', throwing: '右', speed: 'B', power: 'B', contact: 'C', defense: 'A', arm: 'S', status: '参加' },
    { name: '鈴木大輔', position: 'C', subPositions: ['1B'], batting: '右', throwing: '右', speed: 'C', power: 'B', contact: 'B', defense: 'S', arm: 'A', status: '参加' },
    { name: '佐藤翔太', position: '1B', subPositions: ['LF'], batting: '左', throwing: '左', speed: 'C', power: 'S', contact: 'B', defense: 'B', arm: 'C', status: '参加' },
    { name: '高橋悠真', position: '2B', subPositions: ['SS'], batting: '右', throwing: '右', speed: 'S', power: 'D', contact: 'A', defense: 'A', arm: 'B', status: '参加' },
    { name: '伊藤颯太', position: '3B', subPositions: ['SS'], batting: '右', throwing: '右', speed: 'B', power: 'A', contact: 'B', defense: 'B', arm: 'S', status: '参加' },
    { name: '渡辺蓮', position: 'SS', subPositions: ['2B', '3B'], batting: '両', throwing: '右', speed: 'A', power: 'C', contact: 'A', defense: 'S', arm: 'A', status: '参加' },
    { name: '山本航平', position: 'LF', subPositions: ['CF'], batting: '左', throwing: '左', speed: 'A', power: 'B', contact: 'B', defense: 'B', arm: 'B', status: '参加' },
    { name: '中村翼', position: 'CF', subPositions: ['LF', 'RF'], batting: '右', throwing: '右', speed: 'S', power: 'C', contact: 'B', defense: 'A', arm: 'B', status: '参加' },
    { name: '小林颯', position: 'RF', subPositions: ['1B'], batting: '右', throwing: '右', speed: 'B', power: 'A', contact: 'C', defense: 'B', arm: 'S', status: '参加' },
    { name: '加藤大和', position: '2B', subPositions: ['CF'], batting: '右', throwing: '右', speed: 'A', power: 'B', contact: 'B', defense: 'A', arm: 'A', status: '参加' },
    { name: '木村拓真', position: 'P', subPositions: [], batting: '左', throwing: '左', speed: 'C', power: 'C', contact: 'C', defense: 'B', arm: 'A', status: '参加' },
    { name: '林直樹', position: 'C', subPositions: ['3B'], batting: '右', throwing: '右', speed: 'D', power: 'A', contact: 'C', defense: 'B', arm: 'A', status: '参加' }
  ];

  const handleLoadSample = () => {
    if (players.length > 0 && !window.confirm('現在の選手データをサンプルデータで置き換えますか？')) return;
    const base = Date.now();
    const loaded = samplePlayers.map((pl, i) => normalizePlayer({ ...pl, id: base + i }));
    setPlayers(loaded);
    setBenchPlayers(loaded);
    setFieldPositions({});
    setShiftSuggestion(null);
    setRotationPlan(null);
    setDhAssignments([]);
    setLineup(null);
    setLineupText('');
  };

  const handleExportPlayers = () => {
    try {
      const blob = new Blob([JSON.stringify(buildExportData(players, games), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'baseball-data.json';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('エクスポートに失敗しました');
    }
  };

  const handleImportPlayers = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!Array.isArray(data) && (!data || typeof data !== 'object' || (!Array.isArray(data.players) && !Array.isArray(data.games)))) throw new Error('invalid format');
        const parsed = parseImportData(data);
        const loaded = parsed.players.filter(pl => pl && pl.name).map((pl, i) => normalizePlayer({ ...pl, id: pl.id || (Date.now() + i) }));
        const loadedGames = parsed.games.map((g, i) => normalizeGame({ ...g, id: g && g.id ? g.id : (Date.now() + i) }));
        setPlayers(loaded);
        setBenchPlayers(loaded);
        setFieldPositions({});
        setGames(loadedGames);
        alert(loaded.length + '人の選手と' + loadedGames.length + '件の試合記録を読み込みました');
      } catch (err) {
        alert('読み込みに失敗しました。JSONファイルを確認してください');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // --- 試合記録 ---
  const resultFields = [
    { key: 'ab', label: '打数' }, { key: 'h', label: '安打' }, { key: 'doubles', label: '二塁打' }, { key: 'triples', label: '三塁打' },
    { key: 'hr', label: '本塁打' }, { key: 'rbi', label: '打点' }, { key: 'bb', label: '四球' }, { key: 'sb', label: '盗塁' },
    { key: 'ip', label: '投球回', step: '0.1' }, { key: 'er', label: '失点' }, { key: 'so', label: '奪三振' }
  ];
  const blankResultForm = (playerId) => ({ playerId: playerId || '', ab: '', h: '', doubles: '', triples: '', hr: '', rbi: '', bb: '', sb: '', ip: '', er: '', so: '' });

  const handleAddGame = () => {
    if (!gameForm.opponent.trim()) {
      alert('対戦相手を入力してください');
      return;
    }
    const g = normalizeGame({ id: Date.now(), date: gameForm.date, opponent: gameForm.opponent.trim(), ourScore: gameForm.ourScore, oppScore: gameForm.oppScore, memo: gameForm.memo, results: [], snapshot: buildGameSnapshot(lineup, fieldPositions) });
    setGames(prev => [g, ...prev]);
    setGameForm({ date: new Date().toISOString().slice(0, 10), opponent: '', ourScore: '', oppScore: '', memo: '' });
  };

  const handleDeleteGame = (id) => {
    if (window.confirm('この試合記録を削除しますか？（個人結果も消えます）')) {
      setGames(prev => prev.filter(g => g.id !== id));
      if (expandedGameId === id) setExpandedGameId(null);
    }
  };

  // --- 予定・出欠 ---
  const blankEventForm = () => ({ date: new Date().toISOString().slice(0, 10), time: '', type: '試合', title: '', place: '', memo: '' });

  const handleSaveEvent = () => {
    if (!eventForm.date) { alert('日付を入力してください'); return; }
    if (editingEventId !== null) {
      setEvents(prev => prev.map(ev => ev.id === editingEventId ? normalizeEvent({ ...ev, date: eventForm.date, time: eventForm.time, type: eventForm.type, title: eventForm.title, place: eventForm.place, memo: eventForm.memo }) : ev));
      setEditingEventId(null);
    } else {
      setEvents(prev => [...prev, normalizeEvent({ ...eventForm, id: Date.now(), createdAt: Date.now() })]);
    }
    setEventForm(blankEventForm());
  };

  const handleEditEvent = (ev) => {
    setEventForm({ date: ev.date, time: ev.time, type: ev.type, title: ev.title, place: ev.place, memo: ev.memo });
    setEditingEventId(ev.id);
    window.scrollTo(0, 0);
  };

  const handleDeleteEvent = (id) => {
    if (window.confirm('この予定を削除しますか？（出欠の回答も消えます）')) {
      setEvents(prev => prev.filter(ev => ev.id !== id));
      if (expandedEventId === id) setExpandedEventId(null);
      if (editingEventId === id) { setEditingEventId(null); setEventForm(blankEventForm()); }
    }
  };

  const handleSetAttendance = (eventId, playerId, status) => {
    setEvents(prev => prev.map(ev => {
      if (ev.id !== eventId) return ev;
      const responses = { ...ev.responses };
      const cur = responses[playerId] || { status: '未定', comment: '' };
      responses[playerId] = { ...cur, status };
      return { ...ev, responses };
    }));
  };

  const handleSetAttendanceComment = (eventId, playerId, comment) => {
    setEvents(prev => prev.map(ev => {
      if (ev.id !== eventId) return ev;
      const responses = { ...ev.responses };
      const cur = responses[playerId] || { status: '未定', comment: '' };
      responses[playerId] = { ...cur, comment };
      return { ...ev, responses };
    }));
  };

  const handleApplyAttendanceToPlayers = (ev) => {
    if (!window.confirm('この予定の出欠を、選手の参加ステータスに反映します（参加→参加、欠席→欠席、未定→未定）。打順・守備の提案は「参加」の選手だけが対象になります。よろしいですか？')) return;
    const apply = (list) => list.map(pl => { const r = ev.responses[pl.id]; return r ? { ...pl, status: r.status } : pl; });
    setPlayers(prev => apply(prev));
    setBenchPlayers(prev => apply(prev));
    alert('反映しました。守備シフトのタブで打順提案を確認できます');
  };

  const handleCreateGameFromEvent = (ev) => {
    const g = normalizeGame({ id: Date.now(), date: ev.date, opponent: ev.type === '試合' ? ev.title : '', memo: ev.memo || '', results: [], snapshot: buildGameSnapshot(lineup, fieldPositions) });
    setGames(prev => [g, ...prev]);
    setEvents(prev => prev.map(x => x.id === ev.id ? { ...x, gameId: g.id } : x));
    setActiveTab('games');
  };

  const handleSelectResultPlayer = (game, playerId) => {
    const existing = (game.results || []).find(r => String(r.playerId) === String(playerId));
    if (existing) {
      const f = { playerId: String(playerId) };
      ['ab', 'h', 'doubles', 'triples', 'hr', 'rbi', 'bb', 'sb', 'ip', 'er', 'so'].forEach(k => { f[k] = String(existing[k]); });
      setResultForm(f);
    } else {
      setResultForm(blankResultForm(String(playerId)));
    }
  };

  const handleSaveResult = (gameId) => {
    if (!resultForm.playerId) {
      alert('選手を選んでください');
      return;
    }
    const pidNum = Number(resultForm.playerId);
    const pid = isNaN(pidNum) ? resultForm.playerId : pidNum;
    const entry = normalizeResult({ ...resultForm, playerId: pid });
    setGames(prev => prev.map(g => {
      if (g.id !== gameId) return g;
      const rest = (g.results || []).filter(r => String(r.playerId) !== String(pid));
      return { ...g, results: [...rest, entry] };
    }));
    setResultForm(blankResultForm(''));
  };

  const handleDeleteResult = (gameId, playerId) => {
    setGames(prev => prev.map(g => g.id === gameId ? { ...g, results: (g.results || []).filter(r => String(r.playerId) !== String(playerId)) } : g));
  };

  // --- デジタルスコアブック ---
  const sbGame = sbGameId !== null ? games.find(g => g.id === sbGameId) || null : null;

  useEffect(() => {
    setSbSetupOrder(null);
    setSbSetupAddId('');
    setSbSetup({ weBatFirst: false, pitcherId: '' });
    setSbRunnerPlay(null);
    setSbRunnerPlayerId('');
    setSbDetailDraft(emptySbDetailDraft());
  }, [sbGameId]);

  const updateGameScorebook = (gameId, nextSb) => {
    setGames(prev => prev.map(g => {
      if (g.id !== gameId) return g;
      if (!nextSb) return { ...g, scorebook: null };
      const st = deriveScorebookState(nextSb);
      return { ...g, scorebook: nextSb, results: resultsFromScorebook(nextSb), ourScore: st.ourScore, oppScore: st.oppScore };
    }));
  };

  const sbPushEvent = (ev) => {
    if (!sbGame || !sbGame.scorebook) return;
    updateGameScorebook(sbGame.id, { ...sbGame.scorebook, events: [...sbGame.scorebook.events, ev] });
    setSbRunsDraft(0);
  };

  const sbRemoveEvent = (index) => {
    if (!sbGame || !sbGame.scorebook) return;
    const events = sbGame.scorebook.events.filter((_, i) => i !== index);
    updateGameScorebook(sbGame.id, { ...sbGame.scorebook, events });
  };

  // スコアブック開始時の打順の初期値：試合のスナップショット → 現在の打順 → 参加選手の先頭9人
  const sbInitialOrder = (game) => {
    const snapIds = game && game.snapshot && Array.isArray(game.snapshot.lineup)
      ? game.snapshot.lineup.map(x => x.playerId).filter(id => players.some(pl => String(pl.id) === String(id)))
      : [];
    if (snapIds.length > 0) return snapIds;
    if (lineup && lineup.length > 0) return lineup.map(l => l.player.id);
    return eligiblePlayers.slice(0, 9).map(pl => pl.id);
  };

  const handleStartScorebook = () => {
    if (!sbGame) return;
    const orderIds = (sbSetupOrder && sbSetupOrder.length > 0) ? sbSetupOrder : sbInitialOrder(sbGame);
    if (orderIds.length === 0) { alert('打順に選手がいません。選手を追加してください'); return; }
    const snapPitcher = sbGame.snapshot && sbGame.snapshot.field && sbGame.snapshot.field.P ? sbGame.snapshot.field.P.playerId : null;
    const pitcherId = sbSetup.pitcherId !== '' ? toPlayerId(sbSetup.pitcherId) : (snapPitcher !== null ? snapPitcher : (fieldPositions.P ? fieldPositions.P.id : orderIds[0]));
    updateGameScorebook(sbGame.id, normalizeScorebook({
      weBatFirst: sbSetup.weBatFirst,
      pitcherId,
      order: orderIds,
      oppNames: ['', '', '', '', '', '', '', '', ''],
      events: [],
      finished: false
    }));
    if (!sbGame.snapshot) {
      const snap = buildGameSnapshot(lineup, fieldPositions);
      if (snap) setGames(prev => prev.map(g => g.id === sbGame.id && !g.snapshot ? { ...g, snapshot: snap } : g));
    }
  };

  const toggleSbDetailEnabled = () => {
    const next = !sbDetailEnabled;
    setSbDetailEnabled(next);
    if (storageModeRef.current === 'cloud') saveSettingsToCloud({ sbDetailEnabled: next });
    else {
      try { localStorage.setItem('baseball_sb_detail_enabled', next ? '1' : '0'); } catch (e) {}
    }
  };

  const sbDetailStep = (field, delta, min, max) => {
    setSbDetailDraft(prev => {
      // カウントが入っているときの球数の下限（ファウル分はこの下限を超えた分として数える）
      const pitchFloor = (d) => (d.countB !== null || d.countS !== null) ? (d.countB || 0) + (d.countS || 0) + 1 : null;
      const current = prev[field];
      let next;
      if (field === 'pitches') {
        const floor = pitchFloor(prev);
        if (current === null || current === undefined) next = delta > 0 ? Math.max(min, floor || 1) : null;
        else {
          next = current + delta;
          // 下限を下回る操作は「未入力に戻す」。表示と保存値がずれないようにする
          if (next < min || (floor !== null && next < floor)) next = null;
        }
        if (next !== null) next = Math.min(max, next);
        return { ...prev, pitches: next };
      }
      if (current === null || current === undefined) next = delta > 0 ? Math.max(min, 1) : (min === 0 ? 0 : null);
      else next = current + delta;
      if (next < min) next = null;
      if (next !== null) next = Math.min(max, next);
      const updated = { ...prev, [field]: next };
      // カウントを増やして球数が下限未満になったら、球数を下限まで自動で上げる
      const floor = pitchFloor(updated);
      if (floor !== null && updated.pitches !== null && updated.pitches < floor) updated.pitches = floor;
      return updated;
    });
  };

  const sbRecordAtBat = (resultKey) => {
    if (!sbGame || !sbGame.scorebook) return;
    const sb = sbGame.scorebook;
    const st = deriveScorebookState(sb);
    const runs = sbRunsDraft;
    const detail = sbDetailEnabled ? buildAtBatDetail(resultKey, sbDetailDraft) : {};
    const base = { type: 'atbat', result: resultKey, runs, inning: st.inning, half: st.half, outs: st.outs, runners: [...st.runners], ...detail };
    if (st.battingSide === 'us') {
      sbPushEvent({ ...base, side: 'us', batterId: st.currentBatterId, rbi: runs });
    } else {
      const name = (sb.oppNames && sb.oppNames[st.oppIdx]) || '';
      sbPushEvent({ ...base, side: 'them', batterName: name || ('相手' + (st.oppIdx + 1) + '番'), pitcherId: st.pitcherId, rbi: 0 });
    }
    setSbDetailDraft(emptySbDetailDraft());
  };

  const sbToggleRunner = (i) => {
    if (!sbGame || !sbGame.scorebook) return;
    const st = deriveScorebookState(sbGame.scorebook);
    const runners = [...st.runners];
    runners[i] = !runners[i];
    sbPushEvent({ type: 'runners', runners });
  };

  const sbRecordRunnerPlay = (play, playerId) => {
    if (!sbGame || !sbGame.scorebook) return;
    const st = deriveScorebookState(sbGame.scorebook);
    sbPushEvent({
      type: 'runnerplay', play, side: st.battingSide,
      playerId: playerId !== undefined && playerId !== null && playerId !== '' ? toPlayerId(playerId) : null,
      runs: sbRunsDraft, inning: st.inning, half: st.half
    });
    setSbRunnerPlay(null);
    setSbRunnerPlayerId('');
  };

  const playerNameById = (id) => {
    const pl = players.find(p => String(p.id) === String(id));
    return pl ? pl.name : '（削除済みの選手）';
  };

  // その試合の打順スナップショット順に選手を並べる（結果入力フォーム用）
  const orderedPlayersForGame = (g) => {
    const ids = g && g.snapshot && Array.isArray(g.snapshot.lineup) ? g.snapshot.lineup.map(x => x.playerId) : [];
    const first = ids.map(id => players.find(pl => String(pl.id) === String(id))).filter(Boolean);
    const rest = players.filter(pl => !ids.some(id => String(id) === String(pl.id)));
    return [...first, ...rest];
  };

  const handleCaptureSnapshot = (gameId) => {
    const snap = buildGameSnapshot(lineup, fieldPositions);
    if (!snap) { alert('現在の打順・守備配置がまだありません。守備シフトで提案を受けるか配置してから押してください'); return; }
    setGames(prev => prev.map(g => g.id === gameId ? { ...g, snapshot: snap } : g));
  };

  // --- 守備隊形の提案（打者の左右・傾向と場面から／キー不要） ---
  const getFormation = () => {
    if (defenseScene === 'バント警戒場面') {
      return { name: 'バント警戒', description: '一塁手・三塁手が大きく前進し、投手・捕手もバント処理に即応します。外野は浅めに構えます。', offsets: { '1B': { dx: -18, dy: 55 }, '3B': { dx: 18, dy: 55 }, '2B': { dx: 0, dy: 30 }, SS: { dx: 0, dy: 30 }, P: { dx: 0, dy: 6 }, LF: { dx: 0, dy: 12 }, CF: { dx: 0, dy: 12 }, RF: { dx: 0, dy: 12 } } };
    }
    if (defenseScene === '三塁走者を背負う場面') {
      return { name: '前進守備', description: '内野が前進して本塁封殺を狙い、外野も浅めに構えて犠牲フライでの失点を防ぎます。', offsets: { '1B': { dx: -8, dy: 35 }, '3B': { dx: 8, dy: 35 }, '2B': { dx: 0, dy: 32 }, SS: { dx: 0, dy: 32 }, LF: { dx: 0, dy: 15 }, CF: { dx: 0, dy: 15 }, RF: { dx: 0, dy: 15 } } };
    }
    if (batterTendency === '引っ張り') {
      const dir = batterHand === '右' ? -1 : 1;
      return { name: '引っ張り警戒シフト（' + batterHand + '打者）', description: batterHand + '打者の引っ張り方向へ内野・外野を寄せます。逆方向の流し打ちには弱くなるため、配球との連動が前提です。', offsets: { '3B': { dx: 15 * dir, dy: -4 }, SS: { dx: 22 * dir, dy: 0 }, '2B': { dx: 12 * dir, dy: 0 }, '1B': { dx: 6 * dir, dy: 0 }, LF: { dx: 22 * dir, dy: -12 }, CF: { dx: 15 * dir, dy: -8 }, RF: { dx: 8 * dir, dy: -4 } } };
    }
    if (batterTendency === '流し打ち') {
      const dir = batterHand === '右' ? 1 : -1;
      return { name: '流し打ち警戒シフト（' + batterHand + '打者）', description: batterHand + '打者の流し打ち方向へ守備を寄せます。引っ張り方向が手薄になる点に注意してください。', offsets: { '3B': { dx: 8 * dir, dy: -4 }, SS: { dx: 12 * dir, dy: 0 }, '2B': { dx: 22 * dir, dy: 0 }, '1B': { dx: 15 * dir, dy: -4 }, LF: { dx: 8 * dir, dy: -4 }, CF: { dx: 15 * dir, dy: -8 }, RF: { dx: 22 * dir, dy: -12 } } };
    }
    if (defenseScene === '終盤リードを守る場面' || defenseScene === '長打警戒場面') {
      return { name: '長打警戒', description: '外野が深めに構えて長打を防ぎます。単打で走者を進められるリスクとのトレードオフです。', offsets: { LF: { dx: -8, dy: -35 }, CF: { dx: 0, dy: -40 }, RF: { dx: 8, dy: -35 }, '2B': { dx: 0, dy: -8 }, SS: { dx: 0, dy: -8 } } };
    }
    return { name: '通常', description: '基本の守備隊形です。打者と場面を選ぶと、状況に合わせた隊形を提案します。', offsets: {} };
  };

  // --- 打順AI提案（ルールベース／キー不要、DH対応） ---
  const battingScore = (pl, w) => (gradeValue[pl.contact] || 2) * w.contact + (gradeValue[pl.power] || 2) * w.power + (gradeValue[pl.speed] || 2) * w.speed;

  // 実績補正つき打撃スコア：通算10打数以上の選手は、出塁率→ミート相当・長打率→長打相当としてグレードと半々でブレンド
  const battingScoreWithStats = (pl, w) => {
    const adj = statsAdjustmentFor(pl);
    if (!adj) return battingScore(pl, w);
    const contactEq = ((gradeValue[pl.contact] || 2) + adj.obpScore) / 2;
    const powerEq = ((gradeValue[pl.power] || 2) + adj.slgScore) / 2;
    return contactEq * w.contact + powerEq * w.power + (gradeValue[pl.speed] || 2) * w.speed;
  };

  const handleSuggestLineup = () => {
    if (eligiblePlayers.length < 9) {
      alert('参加の選手が9人必要です（欠席・未定の選手は対象外）');
      return;
    }
    const assignedEntries = Object.entries(fieldPositions).filter(([pos, pl]) => pl && (pl.status || '参加') === '参加');
    let fielders;
    if (assignedEntries.length === 9) {
      fielders = assignedEntries.map(([pos, pl]) => pl);
    } else {
      fielders = [...eligiblePlayers].sort((a, b) => battingScoreWithStats(b, { contact: 0.4, power: 0.3, speed: 0.3 }) - battingScoreWithStats(a, { contact: 0.4, power: 0.3, speed: 0.3 })).slice(0, 9);
    }
    const fielderIds = new Set(fielders.map(pl => pl.id));
    const dhScoreFn = (pl) => battingScoreWithStats(pl, { contact: 0.5, power: 0.5, speed: 0 });
    const assignments = computeDhAssignments({
      fielders,
      candidates: eligiblePlayers.filter(pl => !fielderIds.has(pl.id)),
      dhCount,
      manual: dhManualSpec,
      scoreFn: dhScoreFn
    });
    setDhAssignments(assignments);
    const dhTargetIds = new Set(assignments.filter(a => a.target).map(a => a.target.id));
    const battingCore = fielders.filter(pl => !dhTargetIds.has(pl.id)).concat(assignments.map(a => a.player));
    const pool = [...battingCore];
    const pick = (w) => {
      let best = null;
      let bs = -1;
      pool.forEach(pl => { const s = battingScoreWithStats(pl, w); if (s > bs) { bs = s; best = pl; } });
      pool.splice(pool.indexOf(best), 1);
      return best;
    };
    const slotDefs = [
      { order: '1番', w: { contact: 0.45, power: 0.05, speed: 0.5 }, why: (pl) => '俊敏性' + pl.speed + 'とミート' + pl.contact + 'で出塁し、足でかき回すトップバッター' },
      { order: '2番', w: { contact: 0.6, power: 0.15, speed: 0.25 }, why: (pl) => 'ミート' + pl.contact + 'の確実性で走者を進めるつなぎ役' },
      { order: '3番', w: { contact: 0.4, power: 0.4, speed: 0.2 }, why: (pl) => 'ミート' + pl.contact + '・長打' + pl.power + 'のバランスが良い中軸の起点' },
      { order: '4番', w: { contact: 0.3, power: 0.7, speed: 0 }, why: (pl) => '長打' + pl.power + 'が光る主砲' },
      { order: '5番', w: { contact: 0.45, power: 0.55, speed: 0 }, why: (pl) => '長打' + pl.power + 'で4番の後を打つポイントゲッター' },
      { order: '6番', w: { contact: 0.4, power: 0.35, speed: 0.25 }, why: (pl) => '総合力が高く、下位打線の起点にもなる6番' },
      { order: '7番', w: { contact: 0.4, power: 0.3, speed: 0.3 }, why: (pl) => '攻守のバランスを保つ7番' }
    ];
    const totalSlots = battingCore.length;
    const result = slotDefs.map(d => { const pl = pick(d.w); return { order: d.order, player: pl, reason: d.why(pl) }; });
    // 8番以降：最下位の1つ前は打力が最も低い選手、最後はつなぎ役、間は打力順（DH追加で10〜11人打順にも対応）
    const rest = [...pool];
    let weakest = null;
    let ws = Infinity;
    rest.forEach(pl => { const s = battingScoreWithStats(pl, { contact: 0.5, power: 0.5, speed: 0 }); if (s < ws) { ws = s; weakest = pl; } });
    rest.splice(rest.indexOf(weakest), 1);
    let connector = null;
    let cs = -1;
    rest.forEach(pl => { const s = battingScoreWithStats(pl, { contact: 0.5, power: 0, speed: 0.5 }); if (s > cs) { cs = s; connector = pl; } });
    rest.splice(rest.indexOf(connector), 1);
    const middles = rest.sort((a, b) => battingScoreWithStats(b, { contact: 0.5, power: 0.5, speed: 0 }) - battingScoreWithStats(a, { contact: 0.5, power: 0.5, speed: 0 }));
    middles.forEach(pl => result.push({ order: (result.length + 1) + '番', player: pl, reason: '攻守のバランスを保ちながら打線をつなぐ' + (result.length + 1) + '番' }));
    result.push({ order: (totalSlots - 1) + '番', player: weakest, reason: dhTargetIds.size > 0 ? '守備を担い、DHと入れ替わりで打線の厚みを保つ' + (totalSlots - 1) + '番' : '打力より守備負担の大きさを優先する' + (totalSlots - 1) + '番' });
    result.push({ order: totalSlots + '番', player: connector, reason: 'ミート' + connector.contact + '・俊敏性' + connector.speed + 'で上位打線へつなぐ' + totalSlots + '番' });
    assignments.forEach(a => {
      result.forEach(r => {
        if (r.player.id === a.player.id) {
          r.reason += a.target
            ? '。DHとして起用：' + a.target.name + 'の代わりに打順に入り、打撃（長打' + a.player.power + '・ミート' + a.player.contact + '）に専念'
            : '。DH（追加打者）として起用：守備にはつかず、打撃（長打' + a.player.power + '・ミート' + a.player.contact + '）に専念。全員が打順に入ります';
        }
      });
    });
    result.forEach(r => {
      const adj = statsAdjustmentFor(r.player);
      if (adj) r.reason += '。実績反映：打率' + fmtRate(adj.st.avg) + '・出塁率' + fmtRate(adj.st.obp) + '・OPS' + fmtRate(adj.st.ops) + '（通算' + adj.st.ab + '打数）';
    });
    setLineup(result);
  };

  // 打順の手動調整（ベンチスタートの選手は打順に入れず、必要なら追加する）
  const renumberLineup = (list) => list.map((l, i) => ({ ...l, order: (i + 1) + '番' }));
  const handleRemoveFromLineup = (playerId) => {
    setLineup(prev => prev ? renumberLineup(prev.filter(l => String(l.player.id) !== String(playerId))) : prev);
  };
  const handleAddToLineup = (player) => {
    setLineup(prev => renumberLineup([...(prev || []), { order: '', player, reason: 'ベンチから手動で追加' }]));
  };

  // --- スタメン表テキスト（LINE等で共有する用） ---
  const buildLineupText = () => {
    const posOf = {};
    Object.entries(fieldPositions).forEach(([pos, pl]) => { if (pl) posOf[pl.id] = pos; });
    dhAssignments.forEach(a => { posOf[a.player.id] = 'DH'; });
    const lines = ['【スタメン表】野球AIコーチ', 'モード：' + teamMode + '／DH：' + (dhCount > 0 ? dhCount + '人' : 'なし'), '守備隊形：' + getFormation().name];
    if (lineup && lineup.length >= 9) {
      lines.push('＜打順・守備＞');
      lineup.forEach(l => lines.push(l.order + ' （' + (posOf[l.player.id] || '交代') + '） ' + l.player.name));
    } else {
      lines.push('＜守備配置＞');
      ['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'].forEach(pos => { if (fieldPositions[pos]) lines.push(pos + ' ' + fieldPositions[pos].name); });
    }
    dhAssignments.forEach(a => lines.push('DH ' + a.player.name + (a.target ? '（' + a.target.name + 'の代わりに打つ）' : '（追加打者）')));
    dhAssignments.filter(a => a.target).forEach(a => lines.push('守備専任 ' + a.target.name + (posOf[a.target.id] ? '（' + posOf[a.target.id] + '）' : '')));
    const assignedIds = new Set(Object.values(fieldPositions).filter(Boolean).map(pl => pl.id));
    dhAssignments.forEach(a => assignedIds.add(a.player.id));
    const bench = players.filter(pl => (pl.status || '参加') === '参加' && !assignedIds.has(pl.id));
    if (bench.length) lines.push('ベンチ：' + bench.map(pl => pl.name).join('、'));
    const absent = players.filter(pl => pl.status === '欠席');
    if (absent.length) lines.push('欠席：' + absent.map(pl => pl.name).join('、'));
    const pending = players.filter(pl => pl.status === '未定');
    if (pending.length) lines.push('未定：' + pending.map(pl => pl.name).join('、'));
    return lines.join(String.fromCharCode(10));
  };

  const handleCreateLineupText = () => {
    setLineupText(buildLineupText());
    setCopied(false);
  };

  const handleCopyLineupText = async () => {
    const text = lineupText || buildLineupText();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch (e) {
      setCopied(false);
      alert('コピーできませんでした。表示されたテキストを選択してコピーしてください');
    }
  };

  const handleAutoPosition = async () => {
    if (!aiAvailable) {
      alert(AI_NOT_CONFIGURED_MESSAGE);
      return;
    }

    const availPlayers = players.filter(pl => (pl.status || '参加') === '参加');
    if (availPlayers.length < 9) {
      alert('参加の選手が9人以上必要です（欠席・未定の選手は対象外）');
      return;
    }

    setLoading(true);

    try {
      const data = await callAiFunction('aiAutoLineup', { players: availPlayers.map(p => ({ name: p.name, position: p.position, subPositions: p.subPositions || [], defense: p.defense, arm: p.arm, speed: p.speed })) });
      const content = data.content || '';
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const positions = JSON.parse(jsonMatch[0]);
        const newFieldPositions = {};
        const usedIndices = new Set();

        Object.entries(positions).forEach(([pos, idx]) => {
          if (availPlayers[idx]) {
            newFieldPositions[pos] = availPlayers[idx];
            usedIndices.add(idx);
          }
        });

        setFieldPositions(newFieldPositions);
        setBenchPlayers(players.filter(pl => !Object.values(newFieldPositions).some(fp => fp && fp.id === pl.id)));
      }
    } catch (error) {
      console.error('Error:', error);
      alert(error && error.message && error.message.includes('AI未設定') ? AI_NOT_CONFIGURED_MESSAGE : '自動配置に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  // --- 守備シフトAI提案（ルールベース／APIキー不要） ---
  const gradeValue = { S: 5, A: 4, B: 3, C: 2, D: 1 };
  const positionWeights = {
    P: { defense: 0.4, arm: 0.4, speed: 0.2 },
    C: { defense: 0.5, arm: 0.5, speed: 0.0 },
    '1B': { defense: 0.7, arm: 0.1, speed: 0.2 },
    '2B': { defense: 0.5, arm: 0.1, speed: 0.4 },
    '3B': { defense: 0.4, arm: 0.4, speed: 0.2 },
    SS: { defense: 0.45, arm: 0.3, speed: 0.25 },
    LF: { defense: 0.4, arm: 0.3, speed: 0.3 },
    CF: { defense: 0.3, arm: 0.2, speed: 0.5 },
    RF: { defense: 0.3, arm: 0.5, speed: 0.2 }
  };
  const positionLabels = { P: '投手', C: '捕手', '1B': '一塁手', '2B': '二塁手', '3B': '三塁手', SS: '遊撃手', LF: '左翼手', CF: '中堅手', RF: '右翼手' };

  const scoreForPosition = (player, pos) => {
    const w = positionWeights[pos];
    let score = (gradeValue[player.defense] || 2) * w.defense
      + (gradeValue[player.arm] || 2) * w.arm
      + (gradeValue[player.speed] || 2) * w.speed;
    if (player.position === pos) score += 1.5;
    else if ((player.subPositions || []).includes(pos)) score += 0.8;
    if (player.throwing === '左' && ['C', '2B', '3B', 'SS'].includes(pos)) score -= 3;
    return Math.round(score * 100) / 100;
  };

  const handleSuggestDefense = () => {
    if (eligiblePlayers.length < 9) {
      alert('参加の選手が9人以上必要です（欠席・未定の選手は提案対象外です）');
      return;
    }
    const pairs = [];
    Object.keys(positionWeights).forEach(pos => {
      eligiblePlayers.forEach(player => pairs.push({ pos, player, score: scoreForPosition(player, pos) }));
    });
    pairs.sort((a, b) => b.score - a.score);
    const usedPlayers = new Set();
    const usedPos = new Set();
    const assignment = {};
    const reasons = [];
    pairs.forEach(({ pos, player, score }) => {
      if (usedPlayers.has(player.id) || usedPos.has(pos)) return;
      usedPlayers.add(player.id);
      usedPos.add(pos);
      assignment[pos] = player;
      const w = positionWeights[pos];
      const topStat = [['守備力', w.defense], ['肩', w.arm], ['俊敏性', w.speed]].sort((a, b) => b[1] - a[1])[0][0];
      const subs = player.subPositions || [];
      const apt = player.position === pos ? 'メイン適性（+1.5）' : (subs.includes(pos) ? 'サブ適性（+0.8）' : `適性外（メイン:${player.position}${subs.length ? '／サブ:' + subs.join('・') : ''}）`);
      const modeNote = teamMode === '本気' ? '本気モード：適性最優先でこのポジションに固定' : '草野球モード：適性を見ながら出場機会も確保';
      reasons.push({ pos, player, score, reason: `${positionLabels[pos]}は${topStat}を重視。${apt}、適性スコア ${score}。${modeNote}` });
    });
    setFieldPositions(assignment);
    setBenchPlayers(players.filter(pl => !usedPlayers.has(pl.id)));
    setShiftSuggestion(reasons);
    const dhAssign = computeDhAssignments({
      fielders: Object.values(assignment),
      candidates: eligiblePlayers.filter(pl => !usedPlayers.has(pl.id)),
      dhCount,
      manual: dhManualSpec,
      scoreFn: (pl) => battingScoreWithStats(pl, { contact: 0.5, power: 0.5, speed: 0 })
    });
    setDhAssignments(dhAssign);
    if (teamMode === '草野球') {
      const scoreMap = {};
      reasons.forEach(r => { scoreMap[r.pos] = r.score; });
      const dhIds = new Set(dhAssign.map(a => a.player.id));
      const benchP = eligiblePlayers.filter(pl => !usedPlayers.has(pl.id) && !dhIds.has(pl.id));
      const plan = benchP.map((bp, i) => {
        let targetPos = null;
        if (assignment[bp.position]) targetPos = bp.position;
        if (!targetPos) {
          const sub = (bp.subPositions || []).find(sp => assignment[sp]);
          if (sub) targetPos = sub;
        }
        if (!targetPos) {
          let min = Infinity;
          Object.entries(scoreMap).forEach(([pos, s]) => { if (s < min) { min = s; targetPos = pos; } });
        }
        return { inning: (4 + (i % 3)) + '回', inPlayer: bp, outPlayer: assignment[targetPos], pos: targetPos };
      });
      setRotationPlan(plan);
    } else {
      setRotationPlan(null);
    }
  };

  const handleDragStart = (player) => {
    setDraggedPlayer(player);
  };

  const handleDrop = (position) => {
    if (!draggedPlayer) return;

    const newPositions = { ...fieldPositions };
    const oldPosition = Object.keys(newPositions).find(
      key => newPositions[key]?.id === draggedPlayer.id
    );

    if (oldPosition) {
      delete newPositions[oldPosition];
    }

    if (newPositions[position]) {
      setBenchPlayers([...benchPlayers.filter(p => p.id !== draggedPlayer.id), newPositions[position]]);
    } else {
      setBenchPlayers(benchPlayers.filter(p => p.id !== draggedPlayer.id));
    }

    newPositions[position] = draggedPlayer;
    setFieldPositions(newPositions);
    setDraggedPlayer(null);
  };

  const handleRemoveFromField = (position) => {
    const player = fieldPositions[position];
    if (player) {
      setBenchPlayers([...benchPlayers, player]);
      const newPositions = { ...fieldPositions };
      delete newPositions[position];
      setFieldPositions(newPositions);
    }
  };

  // --- ドラッグ＆ドロップ（Pointer Events／タッチ優先：ハンドルや選手をつかんで動かし始めたら即ドラッグ開始） ---
  const beginDrag = (e, info) => {
    try { if (e.currentTarget && e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
    dragInfoRef.current = { ...info, active: false, startX: e.clientX, startY: e.clientY };
  };

  const trackDrag = (e) => {
    const info = dragInfoRef.current;
    if (!info) return;
    if (!info.active) {
      // 5px以上動いたらドラッグ開始（タップとの誤判定を防ぐ最小限の遊び。長押しは不要）
      if (Math.abs(e.clientX - info.startX) > 5 || Math.abs(e.clientY - info.startY) > 5) {
        info.active = true;
        suppressClickRef.current = true;
        setDraggingKey(info.key);
      }
      return;
    }
    const el = document.elementFromPoint ? document.elementFromPoint(e.clientX, e.clientY) : null;
    const target = el && el.closest ? el.closest('[data-drop-key]') : null;
    setDragOverKey(target ? target.getAttribute('data-drop-key') : null);
  };

  const endDrag = (e) => {
    const info = dragInfoRef.current;
    dragInfoRef.current = null;
    setDraggingKey(null);
    let targetKey = dragOverKey;
    setDragOverKey(null);
    if (!info || !info.active) return;
    if (e && typeof e.clientX === 'number' && document.elementFromPoint) {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const t = el && el.closest ? el.closest('[data-drop-key]') : null;
      if (t) targetKey = t.getAttribute('data-drop-key');
    }
    if (targetKey) handlePointerDrop(info, targetKey);
    setTimeout(() => { suppressClickRef.current = false; }, 120);
  };

  const handlePointerDrop = (info, targetKey) => {
    if (info.kind === 'lineup' && targetKey.indexOf('lineup-') === 0) {
      const to = parseInt(targetKey.slice('lineup-'.length), 10);
      if (!isNaN(to) && to !== info.fromIndex) {
        setLineup(prev => (prev ? reorderLineup(prev, info.fromIndex, to) : prev));
      }
      return;
    }
    if (targetKey.indexOf('field-') === 0) {
      const pos = targetKey.slice('field-'.length);
      if (info.kind === 'field' && info.pos && info.pos !== pos) {
        setFieldPositions(prev => swapFieldPositions(prev, info.pos, pos));
      } else if (info.kind === 'bench' && info.player) {
        placePlayerAtPosition(info.player, pos);
      }
    }
  };

  const placePlayerAtPosition = (player, position) => {
    const newPositions = { ...fieldPositions };
    const oldPosition = Object.keys(newPositions).find(key => newPositions[key] && newPositions[key].id === player.id);
    if (oldPosition) delete newPositions[oldPosition];
    const displaced = newPositions[position];
    newPositions[position] = player;
    setFieldPositions(newPositions);
    setBenchPlayers(prev => {
      let next = prev.filter(p => p.id !== player.id);
      if (displaced && displaced.id !== player.id) next = [...next, displaced];
      return next;
    });
    setDraggedPlayer(null);
  };

  const quickActions = [
    { label: '練習メニュー', prompt: '今週の練習メニューを提案してください' },
    { label: '守備シフト', prompt: '守備シフトを提案してください' },
    { label: '戦略立案', prompt: '攻撃戦略を教えてください' },
    { label: '選手育成', prompt: '選手育成プランを提案してください' }
  ];

  const fieldPositionData = [
    { pos: 'P', x: 200, y: 268, label: '投' },
    { pos: 'C', x: 200, y: 336, label: '捕' },
    { pos: '1B', x: 270, y: 260, label: '一' },
    { pos: '2B', x: 250, y: 200, label: '二' },
    { pos: '3B', x: 130, y: 260, label: '三' },
    { pos: 'SS', x: 150, y: 200, label: '遊' },
    { pos: 'LF', x: 80, y: 120, label: '左' },
    { pos: 'CF', x: 200, y: 80, label: '中' },
    { pos: 'RF', x: 320, y: 120, label: '右' }
  ];

  const formation = getFormation();
  const sbState = sbGame && sbGame.scorebook ? deriveScorebookState(sbGame.scorebook) : null;
  const sbSetupOrderView = sbGame && !sbGame.scorebook ? (sbSetupOrder !== null ? sbSetupOrder : sbInitialOrder(sbGame)) : [];
  const sbSetupFromSnapshot = !!(sbGame && sbGame.snapshot && Array.isArray(sbGame.snapshot.lineup) && sbGame.snapshot.lineup.some(x => players.some(pl => String(pl.id) === String(x.playerId))));
  const toPlayerId = (v) => { const n = Number(v); return v === '' || isNaN(n) ? v : n; };
  const displayFieldData = fieldPositionData.map(fp => {
    const o = (formation.offsets && formation.offsets[fp.pos]) || { dx: 0, dy: 0 };
    return { ...fp, x: fp.x + o.dx, y: fp.y + o.dy };
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => setShowNavMenu(true)} className="p-2 -ml-2 hover:bg-gray-100 rounded-lg transition-colors" aria-label="メニューを開く">
              <Menu className="w-6 h-6 text-gray-700" />
            </button>
            <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200 bg-white flex-shrink-0">
              <img src={window.APP_ICON || 'icon.png'} alt="野球AIコーチ" className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800 whitespace-nowrap">野球AIコーチ</h1>
              <p className="text-xs text-gray-500 hidden sm:block">Baseball AI Assistant</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!fbEnabled ? (
              <span className="text-xs px-2 py-1 bg-gray-100 text-gray-500 rounded whitespace-nowrap hidden sm:inline-block">クラウド未設定（ローカルモード）</span>
            ) : !fbUser ? (
              <button onClick={() => { setAuthError(''); setAuthMode('login'); setShowAuthModal(true); }} className="px-3 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 whitespace-nowrap">ログイン</button>
            ) : (
              <>
                {fbTeams.length > 0 && (
                  <select value={currentTeamId || ''} onChange={(e) => setCurrentTeamId(e.target.value)} className="px-2 py-2 border border-gray-300 rounded-lg text-sm max-w-[10rem]">
                    {fbTeams.map(tm => <option key={tm.id} value={tm.id}>{tm.name}</option>)}
                  </select>
                )}
                <button onClick={() => { setTeamError(''); setShowTeamModal(true); }} className="px-3 py-2 bg-white border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 whitespace-nowrap">チーム管理</button>
              </>
            )}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Settings className="w-6 h-6 text-gray-600" />
            </button>
          </div>
        </div>
      </header>

      {showNavMenu && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowNavMenu(false)} />
          <div className="absolute left-0 top-0 bottom-0 bg-white w-72 max-w-[85vw] shadow-xl flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-200 bg-white flex-shrink-0">
                  <img src={window.APP_ICON || 'icon.png'} alt="" className="w-full h-full object-cover" />
                </div>
                <span className="font-bold text-gray-800">野球AIコーチ</span>
              </div>
              <button onClick={() => setShowNavMenu(false)} className="p-2 hover:bg-gray-100 rounded-lg" aria-label="メニューを閉じる">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-2 space-y-1">
              {[
                { id: 'chat', icon: MessageSquare, label: 'AI相談' },
                { id: 'players', icon: Users, label: '選手管理' },
                { id: 'events', icon: CalendarDays, label: '予定' },
                { id: 'defense', icon: Shield, label: '守備シフト' },
                { id: 'games', icon: Trophy, label: '試合記録' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); setShowNavMenu(false); window.scrollTo(0, 0); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-left ${activeTab === tab.id ? 'bg-blue-500 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  <tab.icon className="w-5 h-5" />
                  {tab.label}
                </button>
              ))}
            </nav>
            <div className="border-t border-gray-200 p-2 space-y-1 mt-auto">
              {fbEnabled && !fbUser && (
                <button onClick={() => { setShowNavMenu(false); setAuthError(''); setAuthMode('login'); setShowAuthModal(true); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-left text-gray-700 hover:bg-gray-100">
                  <Users className="w-5 h-5" />
                  ログイン／新規登録
                </button>
              )}
              {fbEnabled && fbUser && (
                <button onClick={() => { setShowNavMenu(false); setTeamError(''); setShowTeamModal(true); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-left text-gray-700 hover:bg-gray-100">
                  <Users className="w-5 h-5" />
                  チーム管理{currentTeam ? '（' + currentTeam.name + '）' : ''}
                </button>
              )}
              <button onClick={() => { setShowNavMenu(false); setShowSettings(true); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-left text-gray-700 hover:bg-gray-100">
                <Settings className="w-5 h-5" />
                設定
              </button>
            </div>
          </div>
        </div>
      )}

      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 modal-panel overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">設定</h2>
              <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">AI機能（AI相談・AI自動配置）</label>
                {aiAvailable ? (
                  <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">利用できます。AIはサーバー（Cloud Functions）経由で呼び出すため、APIキーの入力は不要です。</p>
                ) : (
                  <p className="text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">{AI_NOT_CONFIGURED_MESSAGE}</p>
                )}
                <p className="text-xs text-gray-500 mt-2">守備シフト・打順のルールベース提案は、AI設定がなくてもそのまま使えます。</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">データの保存先</label>
                <p className="text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                  {!fbEnabled ? 'クラウド未設定（ローカルモード）：データはこの端末にのみ保存されます'
                    : !fbUser ? '未ログイン：データはこの端末にのみ保存されます。ログインするとチームで共有できます'
                    : currentTeam ? 'クラウド保存中：チーム「' + currentTeam.name + '」と共有されています'
                    : 'ログイン中：チームを選ぶとクラウド保存に切り替わります'}
                </p>
              </div>
              <button onClick={() => setShowSettings(false)} className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600">
                閉じる
              </button>
            </div>
          </div>
        </div>
      )}

      {showAuthModal && fbEnabled && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 modal-panel overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">{authMode === 'register' ? '新規登録' : 'ログイン'}</h2>
              <button onClick={() => setShowAuthModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex gap-2 mb-4">
              <button onClick={() => { setAuthMode('login'); setAuthError(''); setAuthInfo(''); }} className={`flex-1 py-2 rounded-lg font-bold ${authMode === 'login' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>ログイン</button>
              <button onClick={() => { setAuthMode('register'); setAuthError(''); setAuthInfo(''); }} className={`flex-1 py-2 rounded-lg font-bold ${authMode === 'register' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>新規登録</button>
            </div>
            {pendingInviteCode && (
              <p className="text-sm text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 mb-3">招待リンクから来ました。ログインすると、チームへの参加確認が表示されます。</p>
            )}
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">メールアドレス</label>
                <input type="email" data-auth-field="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="example@mail.com" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">パスワード</label>
                <input type="password" data-auth-field="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder="6文字以上" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
              </div>
              {authError && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{authError}</p>}
              {authInfo && <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">{authInfo}</p>}
              <button onClick={handleAuthSubmit} disabled={authBusy} className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50">
                {authBusy ? '処理中...' : (authMode === 'register' ? '登録する' : 'ログインする')}
              </button>
              {authMode === 'login' && (
                <button onClick={handlePasswordReset} disabled={authBusy} className="w-full text-sm text-blue-600 hover:underline disabled:opacity-50">パスワードをお忘れの方はこちら（再設定メールを送信）</button>
              )}
              <p className="text-xs text-gray-500">登録すると、チームを作って選手や試合のデータをクラウドに保存し、メンバーと共有できます。</p>
            </div>
          </div>
        </div>
      )}

      {showTeamModal && fbEnabled && fbUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 modal-panel overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">チーム管理</h2>
              <button onClick={() => setShowTeamModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-gray-600">ログイン中：{fbUser.email}</p>
                <button onClick={handleLogout} className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg whitespace-nowrap">ログアウト</button>
              </div>

              {currentTeam ? (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 space-y-2">
                  <p className="text-sm text-gray-800">現在のチーム：<span className="font-bold">{currentTeam.name}</span>（{currentTeam.role === 'owner' ? 'オーナー' : 'メンバー'}）</p>
                  {currentTeam.role === 'owner' ? (
                    <div>
                      <p className="text-xs text-gray-600">招待コード（メンバーに伝えてください）</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-mono font-bold text-lg tracking-widest bg-white border border-gray-300 rounded-lg px-3 py-1">{currentTeam.inviteCode || '----'}</span>
                        <button onClick={handleRegenerateInvite} className="px-3 py-1.5 text-sm bg-white border border-gray-300 hover:bg-gray-50 rounded-lg">再発行</button>
                      </div>
                      <p className="text-xs text-gray-600 mt-3">招待リンク（リンクをLINEなどに貼るだけで参加できます）</p>
                      <div className="flex items-center gap-2 mt-1">
                        <input ref={inviteLinkInputRef} readOnly value={buildInviteLink(currentTeam.inviteCode)} data-invite-link="link" onFocus={(e) => e.target.select()} className="flex-1 min-w-0 px-3 py-2 text-xs bg-white border border-gray-300 rounded-lg truncate" />
                        <button onClick={handleCopyInviteLink} data-invite-copy="copy" className="px-4 py-2.5 bg-green-500 text-white text-sm font-bold rounded-lg hover:bg-green-600 whitespace-nowrap min-h-[44px]">招待リンクをコピー</button>
                      </div>
                      {inviteCopied && <p className="text-sm text-green-700 mt-1">コピーしました</p>}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500">招待コードの確認・再発行はオーナーのみ可能です。</p>
                  )}
                  <button onClick={handleMigrateToCloud} className="w-full mt-1 bg-white border border-blue-300 text-blue-700 py-2 rounded-lg hover:bg-blue-100 text-sm font-bold">この端末のデータをチームにアップロード</button>
                  <p className="text-xs text-gray-500">端末に残っている選手・試合データを、現在のチームのクラウド保存へ取り込みます。</p>
                </div>
              ) : (
                <p className="text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">まだチームに参加していません。下のどちらかでチームを使い始めてください。</p>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">チームを作成する</label>
                <div className="flex gap-2">
                  <input type="text" data-team-field="name" value={teamFormName} onChange={(e) => setTeamFormName(e.target.value)} placeholder="例：レッドファルコンズ" className="flex-1 px-3 py-2 border border-gray-300 rounded-lg" />
                  <button onClick={handleCreateTeam} className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 whitespace-nowrap">作成</button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">招待コードで参加する</label>
                <div className="flex gap-2">
                  <input type="text" data-team-field="joinCode" value={joinCode} onChange={(e) => setJoinCode(e.target.value)} placeholder="8文字のコード" className="flex-1 px-3 py-2 border border-gray-300 rounded-lg" />
                  <button onClick={handleJoinTeam} className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 whitespace-nowrap">参加</button>
                </div>
              </div>

              {teamError && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{teamError}</p>}
            </div>
          </div>
        </div>
      )}

      {inviteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 modal-panel">
            <h2 className="text-xl font-bold text-gray-800 mb-3">チームへの招待</h2>
            <p className="text-sm text-gray-700 mb-1">チーム「<span className="font-bold">{inviteConfirm.teamName}</span>」に参加しますか？</p>
            <p className="text-xs text-gray-500 mb-4">参加すると、このチームの選手・試合・予定をメンバーと共有できます。</p>
            <div className="flex gap-2">
              <button onClick={handleConfirmInviteJoin} disabled={inviteBusy} data-invite-confirm="join" className="flex-1 py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 disabled:opacity-50 min-h-[44px]">{inviteBusy ? '参加中...' : '参加する'}</button>
              <button onClick={handleCancelInviteJoin} disabled={inviteBusy} data-invite-confirm="cancel" className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-lg hover:bg-gray-200 disabled:opacity-50 min-h-[44px]">キャンセル</button>
            </div>
          </div>
        </div>
      )}

      {(inviteError || inviteNotice) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 modal-panel">
            <h2 className="text-xl font-bold text-gray-800 mb-3">{inviteError ? '招待リンクが無効です' : 'お知らせ'}</h2>
            <p className="text-sm text-gray-700 mb-4">{inviteError || inviteNotice}</p>
            <button onClick={() => { setInviteError(''); setInviteNotice(''); }} data-invite-message="close" className="w-full py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 min-h-[44px]">閉じる</button>
          </div>
        </div>
      )}

      {showPlayerForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full p-6 modal-panel overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">{editingPlayer !== null ? '選手編集' : '選手登録'}</h2>
              <button onClick={() => { setShowPlayerForm(false); setEditingPlayer(null); }} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">選手名</label>
                  <input type="text" value={playerForm.name} onChange={(e) => setPlayerForm({...playerForm, name: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">メインポジション</label>
                  <select value={playerForm.position} onChange={(e) => setPlayerForm({...playerForm, position: e.target.value, subPositions: (playerForm.subPositions || []).filter(sp => sp !== e.target.value)})} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                    {positions.map(pos => <option key={pos} value={pos}>{pos}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">サブポジション（複数選択可）</label>
                <div className="flex flex-wrap gap-2">
                  {positions.filter(pos => pos !== playerForm.position).map(pos => {
                    const checked = (playerForm.subPositions || []).includes(pos);
                    return (
                      <button type="button" key={pos} onClick={() => setPlayerForm({...playerForm, subPositions: checked ? playerForm.subPositions.filter(sp => sp !== pos) : [...(playerForm.subPositions || []), pos]})} className={`px-3 py-2 rounded-lg font-bold text-sm ${checked ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                        {pos}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">今日の出欠</label>
                <div className="flex gap-2">
                  {['参加', '未定', '欠席'].map(st => (
                    <button type="button" key={st} onClick={() => setPlayerForm({...playerForm, status: st})} className={`flex-1 py-2 rounded-lg font-bold ${playerForm.status === st ? (st === '参加' ? 'bg-green-500 text-white' : st === '欠席' ? 'bg-red-500 text-white' : 'bg-yellow-500 text-white') : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{st}</button>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-1">守備・打順の提案は「参加」の選手だけで組みます</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">投げ</label>
                  <select value={playerForm.throwing} onChange={(e) => setPlayerForm({...playerForm, throwing: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                    <option value="右">右投げ</option>
                    <option value="左">左投げ</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">打ち</label>
                  <select value={playerForm.batting} onChange={(e) => setPlayerForm({...playerForm, batting: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                    <option value="右">右打ち</option>
                    <option value="左">左打ち</option>
                    <option value="両">両打ち</option>
                  </select>
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-bold text-gray-800 mb-3">能力値</h3>
                <div className="space-y-3">
                  {[
                    { key: 'speed', label: '俊敏性' },
                    { key: 'power', label: '長打力' },
                    { key: 'contact', label: 'ミート力' },
                    { key: 'defense', label: '守備力' },
                    { key: 'arm', label: '肩の強さ' }
                  ].map(stat => (
                    <div key={stat.key}>
                      <label className="block text-sm font-medium text-gray-700 mb-2">{stat.label}</label>
                      <div className="flex gap-2">
                        {grades.map(grade => (
                          <button
                            key={grade}
                            onClick={() => setPlayerForm({...playerForm, [stat.key]: grade})}
                            className={`flex-1 py-2 rounded-lg font-bold ${playerForm[stat.key] === grade ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                          >
                            {grade}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button onClick={handleSavePlayer} className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 flex items-center justify-center gap-2">
                <Save className="w-5 h-5" />
                {editingPlayer !== null ? '更新' : '登録'}
              </button>
            </div>
          </div>
        </div>
      )}

      {sbGame && (
        <div className="fixed inset-0 z-50 bg-gray-50 overflow-y-auto">
          <div className="max-w-2xl mx-auto p-4 pb-24">
            <div className="flex items-center gap-3 mb-3">
              <button onClick={() => setSbGameId(null)} className={SB_CLS.secondaryBtn + ' shrink-0 whitespace-nowrap'}>← 試合記録に戻る</button>
              <div className="flex-1 min-w-0">
                <div className={SB_CLS.heading}>スコアブック</div>
                <div className="text-xs text-gray-500 truncate">{sbGame.date} vs {sbGame.opponent}</div>
              </div>
            </div>

            {!sbGame.scorebook ? (
              <div className={SB_CLS.card + ' space-y-4'}>
                <h3 className={SB_CLS.heading}>記録をはじめる前に</h3>
                <div>
                  <label className={'block mb-2 ' + SB_CLS.label}>自チームは</label>
                  <div className="flex gap-2">
                    <button onClick={() => setSbSetup({ ...sbSetup, weBatFirst: true })} aria-pressed={sbSetup.weBatFirst} className={SB_CLS.chip(sbSetup.weBatFirst)}>先攻</button>
                    <button onClick={() => setSbSetup({ ...sbSetup, weBatFirst: false })} aria-pressed={!sbSetup.weBatFirst} className={SB_CLS.chip(!sbSetup.weBatFirst)}>後攻</button>
                  </div>
                </div>
                <div>
                  <label className={'block mb-1 ' + SB_CLS.label}>先発投手</label>
                  <select value={sbSetup.pitcherId} onChange={(e) => setSbSetup({ ...sbSetup, pitcherId: e.target.value })} className={'w-full ' + SB_CLS.select}>
                    <option value="">自動（試合のスナップショット／現在の守備配置の投手）</option>
                    {eligiblePlayers.map(pl => <option key={pl.id} value={pl.id}>{pl.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={'block mb-1 ' + SB_CLS.label}>打順（当日の打順に合わせてから開始してください）</label>
                  {sbSetupFromSnapshot && <p className="text-xs text-blue-600 mb-1">この試合に保存された打順（スナップショット）を初期値にしています。</p>}
                  <ol className="text-sm text-gray-700 list-none space-y-1">
                    {sbSetupOrderView.map((pid, i) => (
                      <li key={pid} className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5">
                        <span className="font-bold w-9 shrink-0">{i + 1}番</span>
                        <span className="flex-1 min-w-0 font-medium truncate">{playerNameById(pid)}</span>
                        <button onClick={() => setSbSetupOrder(moveItemInArray(sbSetupOrderView, i, i - 1))} disabled={i === 0} className="w-10 h-10 shrink-0 bg-white border border-gray-300 rounded-lg font-bold text-gray-700 transition active:scale-95 disabled:opacity-40" aria-label="上へ">↑</button>
                        <button onClick={() => setSbSetupOrder(moveItemInArray(sbSetupOrderView, i, i + 1))} disabled={i === sbSetupOrderView.length - 1} className="w-10 h-10 shrink-0 bg-white border border-gray-300 rounded-lg font-bold text-gray-700 transition active:scale-95 disabled:opacity-40" aria-label="下へ">↓</button>
                        <button onClick={() => setSbSetupOrder(sbSetupOrderView.filter((_, j) => j !== i))} className="h-10 shrink-0 px-3 bg-red-50 text-red-600 rounded-lg text-sm font-bold transition active:scale-95">外す</button>
                      </li>
                    ))}
                    {sbSetupOrderView.length === 0 && <li className="text-gray-400 py-2">打順が空です。下から選手を追加してください。</li>}
                  </ol>
                  <div className="flex gap-2 mt-2">
                    <select value={sbSetupAddId} onChange={(e) => setSbSetupAddId(e.target.value)} className={'flex-1 min-w-0 ' + SB_CLS.select}>
                      <option value="">打順に入っていない選手</option>
                      {players.filter(pl => !sbSetupOrderView.some(id => String(id) === String(pl.id))).map(pl => <option key={pl.id} value={pl.id}>{pl.name}（{pl.position}）</option>)}
                    </select>
                    <button onClick={() => { if (sbSetupAddId !== '') { setSbSetupOrder([...sbSetupOrderView, toPlayerId(sbSetupAddId)]); setSbSetupAddId(''); } }} disabled={sbSetupAddId === ''} className={SB_CLS.primaryBtn + ' shrink-0'}>追加</button>
                  </div>
                  <p className={SB_CLS.note + ' mt-1'}>過去の試合を入力するときは、まずここで当日の打順を再現してください。記録を始めたあとの交代は代打で行います。</p>
                </div>
                <button onClick={handleStartScorebook} className="w-full min-h-[52px] bg-blue-500 text-white rounded-lg text-base font-bold transition active:scale-[0.99] hover:bg-blue-600">記録をはじめる</button>
                <p className={SB_CLS.note}>記録はこの試合に保存され、ログイン中はチーム全員が閲覧・編集できます。成績（打率・OPS・投手成績）は記録から自動で集計されます。</p>
              </div>
            ) : (
              <>
                <div className={SB_CLS.card}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-lg font-bold text-gray-800 whitespace-nowrap">
                      {sbState.inning}回{sbState.half === 'top' ? '表' : '裏'}
                      <span className="ml-2 text-sm font-medium text-gray-600">{sbState.battingSide === 'us' ? '自チームの攻撃' : '相手の攻撃'}</span>
                    </div>
                    <div className="font-bold text-gray-800 whitespace-nowrap">自 {sbState.ourScore} - {sbState.oppScore} 相手</div>
                  </div>
                  <div className="flex items-center gap-1 mt-2" aria-label="アウトカウント">
                    {[0, 1, 2].map(i => <span key={i} className={`w-3.5 h-3.5 rounded-full ${i < sbState.outs ? 'bg-red-500' : 'bg-gray-200'}`} />)}
                    <span className="text-xs text-gray-500 ml-1">{sbState.outs}アウト</span>
                    {sbGame.scorebook.finished ? (
                      <button onClick={() => updateGameScorebook(sbGame.id, { ...sbGame.scorebook, finished: false })} className={SB_CLS.secondaryBtn + ' ml-auto'}>記録を再開</button>
                    ) : (
                      <button onClick={() => updateGameScorebook(sbGame.id, { ...sbGame.scorebook, finished: true })} className="ml-auto min-h-[44px] px-4 rounded-lg bg-gray-800 text-white text-sm font-bold transition active:scale-[0.98]">試合終了</button>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    <span className={'w-16 shrink-0 ' + SB_CLS.label}>走者</span>
                    {['一塁', '二塁', '三塁'].map((label, i) => (
                      <button key={label} onClick={() => sbToggleRunner(i)} disabled={sbGame.scorebook.finished} aria-pressed={sbState.runners[i]} className={SB_CLS.amberChip(sbState.runners[i])}>{label}</button>
                    ))}
                  </div>
                  <p className={SB_CLS.note + ' mt-1'}>走者はタップで変更できます。</p>
                </div>

                <div className={SB_CLS.card + ' mt-3'}>
                  {sbState.battingSide === 'us' ? (
                    <>
                      <div className="text-sm text-gray-500">打者</div>
                      <div className="text-2xl font-bold text-gray-800">{sbState.ourIdx + 1}番 {playerNameById(sbState.currentBatterId)}</div>
                      <div className="flex gap-2 mt-3">
                        <select value={sbSubInId} onChange={(e) => setSbSubInId(e.target.value)} className={'flex-1 min-w-0 ' + SB_CLS.select}>
                          <option value="">代打を選ぶ</option>
                          {eligiblePlayers.filter(pl => !sbState.order.some(id => String(id) === String(pl.id))).map(pl => <option key={pl.id} value={pl.id}>{pl.name}</option>)}
                        </select>
                        <button onClick={() => { if (sbSubInId !== '') { sbPushEvent({ type: 'sub', outId: sbState.currentBatterId, inId: toPlayerId(sbSubInId) }); setSbSubInId(''); } }} disabled={sbGame.scorebook.finished || sbSubInId === ''} className={SB_CLS.primaryBtn + ' shrink-0'}>代打</button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-sm text-gray-500">相手の打者（{sbState.oppIdx + 1}番）／ 投手：{playerNameById(sbState.pitcherId)}</div>
                      <input type="text" value={(sbGame.scorebook.oppNames && sbGame.scorebook.oppNames[sbState.oppIdx]) || ''} onChange={(e) => { const names = [...(sbGame.scorebook.oppNames || [])]; while (names.length < 9) names.push(''); names[sbState.oppIdx] = e.target.value; updateGameScorebook(sbGame.id, { ...sbGame.scorebook, oppNames: names }); }} placeholder={'相手' + (sbState.oppIdx + 1) + '番の名前（任意）'} className={'w-full mt-1 ' + SB_CLS.select} />
                      <div className="flex gap-2 mt-3">
                        <select value={sbPitcherId} onChange={(e) => setSbPitcherId(e.target.value)} className={'flex-1 min-w-0 ' + SB_CLS.select}>
                          <option value="">投手交代を選ぶ</option>
                          {eligiblePlayers.filter(pl => String(pl.id) !== String(sbState.pitcherId)).map(pl => <option key={pl.id} value={pl.id}>{pl.name}</option>)}
                        </select>
                        <button onClick={() => { if (sbPitcherId !== '') { sbPushEvent({ type: 'pitcher', pitcherId: toPlayerId(sbPitcherId) }); setSbPitcherId(''); } }} disabled={sbGame.scorebook.finished || sbPitcherId === ''} className={SB_CLS.primaryBtn + ' shrink-0'}>投手交代</button>
                      </div>
                    </>
                  )}

                  <div className="flex items-center gap-2 mt-4">
                    <span className={'w-16 shrink-0 ' + SB_CLS.label}>得点</span>
                    <button aria-label="得点を減らす" onClick={() => setSbRunsDraft(Math.max(0, sbRunsDraft - 1))} className={SB_CLS.stepBtn}>−</button>
                    <span className={SB_CLS.stepVal}>{sbRunsDraft}</span>
                    <button aria-label="得点を増やす" onClick={() => setSbRunsDraft(Math.min(4, sbRunsDraft + 1))} className={SB_CLS.stepBtn}>＋</button>
                    <span className={SB_CLS.note}>入った点</span>
                  </div>

                  <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-sm font-bold text-gray-800">くわしく記録（任意）</div>
                      <button onClick={toggleSbDetailEnabled} aria-pressed={sbDetailEnabled} className={SB_CLS.secondaryBtn + ' shrink-0'}>
                        {sbDetailEnabled ? '隠す' : '表示する'}
                      </button>
                    </div>
                    <p className={SB_CLS.note + ' mt-1'}>初球・カウント・球数・打球方向を、結果ボタンを押す前に選べます。選ばなくても今まで通り記録できます。</p>
                    {sbDetailEnabled && (
                      <div className="mt-3 space-y-3">
                        <div className="flex items-center gap-2">
                          <span className={'w-16 shrink-0 ' + SB_CLS.label}>初球</span>
                          {[['S', 'ストライク'], ['B', 'ボール']].map(([value, label]) => (
                            <button key={value} disabled={sbGame.scorebook.finished} aria-pressed={sbDetailDraft.firstPitch === value} onClick={() => setSbDetailDraft(prev => ({ ...prev, firstPitch: prev.firstPitch === value ? null : value }))} className={SB_CLS.chip(sbDetailDraft.firstPitch === value)}>{label}</button>
                          ))}
                        </div>
                        <div className="flex items-start gap-2">
                          <span className={'w-16 shrink-0 pt-2.5 ' + SB_CLS.label}>カウント</span>
                          <div className="space-y-2">
                            <span className="flex items-center gap-1.5">
                              <span className="w-16 shrink-0 text-xs font-bold text-gray-600">ボール</span>
                              <button aria-label="ボールカウントを減らす" disabled={sbGame.scorebook.finished} onClick={() => sbDetailStep('countB', -1, 0, 3)} className={SB_CLS.stepBtn}>−</button>
                              <span className={SB_CLS.stepVal}>{sbDetailDraft.countB === null ? '—' : sbDetailDraft.countB}</span>
                              <button aria-label="ボールカウントを増やす" disabled={sbGame.scorebook.finished} onClick={() => sbDetailStep('countB', 1, 0, 3)} className={SB_CLS.stepBtn}>＋</button>
                            </span>
                            <span className="flex items-center gap-1.5">
                              <span className="w-16 shrink-0 text-xs font-bold text-gray-600">ストライク</span>
                              <button aria-label="ストライクカウントを減らす" disabled={sbGame.scorebook.finished} onClick={() => sbDetailStep('countS', -1, 0, 2)} className={SB_CLS.stepBtn}>−</button>
                              <span className={SB_CLS.stepVal}>{sbDetailDraft.countS === null ? '—' : sbDetailDraft.countS}</span>
                              <button aria-label="ストライクカウントを増やす" disabled={sbGame.scorebook.finished} onClick={() => sbDetailStep('countS', 1, 0, 2)} className={SB_CLS.stepBtn}>＋</button>
                            </span>
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={'w-16 shrink-0 ' + SB_CLS.label}>球数</span>
                            <button aria-label="球数を減らす" disabled={sbGame.scorebook.finished} onClick={() => sbDetailStep('pitches', -1, 1, 30)} className={SB_CLS.stepBtn}>−</button>
                            <span className={SB_CLS.stepVal}>{sbDetailDraft.pitches === null ? '—' : sbDetailDraft.pitches}</span>
                            <button aria-label="球数を増やす" disabled={sbGame.scorebook.finished} onClick={() => sbDetailStep('pitches', 1, 1, 30)} className={SB_CLS.stepBtn}>＋</button>
                          </div>
                          <p className={SB_CLS.note + ' mt-1 ml-[72px]'}>
                            ファウル（カット）は球数に含めてください。カウントは2ストライクのままです。
                            {(sbDetailDraft.countB !== null || sbDetailDraft.countS !== null) && (
                              <span>このカウントなら最低{(sbDetailDraft.countB || 0) + (sbDetailDraft.countS || 0) + 1}球です。</span>
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={'w-16 shrink-0 ' + SB_CLS.label}>打球方向</span>
                          {[['L', '左'], ['C', '中'], ['R', '右']].map(([value, label]) => (
                            <button key={value} disabled={sbGame.scorebook.finished} aria-pressed={sbDetailDraft.direction === value} onClick={() => setSbDetailDraft(prev => ({ ...prev, direction: prev.direction === value ? null : value }))} className={SB_CLS.chip(sbDetailDraft.direction === value)}>{label}</button>
                          ))}
                        </div>
                        {Object.values(sbDetailDraft).some(v => v !== null) && (
                          <div className="flex justify-end">
                            <button disabled={sbGame.scorebook.finished} onClick={() => setSbDetailDraft(emptySbDetailDraft())} className={SB_CLS.secondaryBtn + ' whitespace-nowrap'}>入力を消す</button>
                          </div>
                        )}
                        <p className={SB_CLS.note}>カウントは打席が終わった時点のボール−ストライクです。四死球・三振では結果に合わせて自動で直します。もう一度タップすると選択を外せます。</p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-4 gap-2 mt-3">
                    {SB_RESULTS.map(r => (
                      <button key={r.key} onClick={() => sbRecordAtBat(r.key)} disabled={sbGame.scorebook.finished} className="h-16 px-0.5 rounded-lg bg-blue-500 text-white font-bold text-[13px] whitespace-nowrap flex flex-col items-center justify-center transition active:scale-[0.98] hover:bg-blue-600 disabled:opacity-50">{r.label}{r.sub && <span className="block text-[10px] leading-tight font-normal opacity-90 mt-0.5 whitespace-normal">{r.sub}</span>}</button>
                    ))}
                  </div>

                  <div className="flex gap-2 mt-3">
                    <button onClick={() => sbRemoveEvent(sbGame.scorebook.events.length - 1)} disabled={sbGame.scorebook.events.length === 0} className={SB_CLS.secondaryBtn + ' flex-1 whitespace-nowrap'}>1つ戻る</button>
                    <button onClick={() => sbPushEvent({ type: 'change' })} disabled={sbGame.scorebook.finished} className={SB_CLS.secondaryBtn + ' flex-1 whitespace-nowrap'}>チェンジ（攻守交代）</button>
                  </div>

                  <div className="mt-4 border-t border-gray-200 pt-3">
                    <div className={SB_CLS.label + ' mb-2'}>打席以外のプレー（走者）</div>
                    <div className="grid grid-cols-4 gap-2">
                      {[['SB', '盗塁'], ['CS', '盗塁死'], ['PO', '牽制アウト'], ['WP', '暴投・捕逸']].map(([play, label]) => (
                        <button key={play} disabled={sbGame.scorebook.finished} aria-pressed={sbRunnerPlay === play} onClick={() => {
                          if (play === 'WP' || sbState.battingSide === 'them') sbRecordRunnerPlay(play, null);
                          else setSbRunnerPlay(sbRunnerPlay === play ? null : play);
                        }} className={SB_CLS.amberGridChip(sbRunnerPlay === play)}>{label}</button>
                      ))}
                    </div>
                    {sbRunnerPlay && sbState.battingSide === 'us' && (
                      <div className="flex gap-2 mt-2">
                        <select value={sbRunnerPlayerId} onChange={(e) => setSbRunnerPlayerId(e.target.value)} className={'flex-1 min-w-0 ' + SB_CLS.select}>
                          <option value="">走者を選ぶ（任意）</option>
                          {sbState.order.map(id => <option key={id} value={id}>{playerNameById(id)}</option>)}
                        </select>
                        <button onClick={() => sbRecordRunnerPlay(sbRunnerPlay, sbRunnerPlayerId)} className="min-h-[44px] px-4 rounded-lg bg-amber-500 text-white text-sm font-bold transition active:scale-[0.98] shrink-0">記録</button>
                        <button onClick={() => { setSbRunnerPlay(null); setSbRunnerPlayerId(''); }} className={SB_CLS.secondaryBtn + ' shrink-0'}>やめる</button>
                      </div>
                    )}
                    <p className={SB_CLS.note + ' mt-2'}>盗塁は選んだ選手の個人成績（盗塁数）にも反映されます。盗塁死・牽制アウトはアウトカウントに加算されます。進塁後の走者の位置は、上の走者チップで合わせてください。得点が入った場合は、先に上の「得点」を合わせてから記録してください。</p>
                  </div>
                </div>

                <div className={SB_CLS.card + ' mt-3'}>
                  <h3 className={SB_CLS.heading + ' mb-2'}>記録ログ</h3>
                  {sbGame.scorebook.events.length === 0 ? (
                    <p className="text-sm text-gray-500">まだ記録がありません</p>
                  ) : (
                    <ul className="space-y-1 text-sm text-gray-700">
                      {[...sbGame.scorebook.events].map((ev, i) => ({ ev, i })).reverse().map(({ ev, i }) => (
                        <li key={i} className="flex items-center justify-between gap-2">
                          <span>{sbEventLabel(ev, playerNameById)}</span>
                          <button onClick={() => sbRemoveEvent(i)} className="shrink-0 px-2 py-2 text-xs font-bold text-red-500 whitespace-nowrap">削除</button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="text-xs text-gray-500 mt-2">打席結果から個人成績（打率・出塁率・長打率・OPS・盗塁）と投手成績（投球回・失点・奪三振）が自動集計され、試合記録タブの通算成績に反映されます。失点はその時点で投げていた投手の失点として数える目安です。</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 pb-24">
        <div className="flex gap-2 py-4 overflow-x-auto">
          {[
            { id: 'chat', icon: MessageSquare, label: 'AI相談' },
            { id: 'players', icon: Users, label: '選手管理' },
            { id: 'events', icon: CalendarDays, label: '予定' },
            { id: 'defense', icon: Shield, label: '守備シフト' },
            { id: 'games', icon: Trophy, label: '試合記録' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap ${activeTab === tab.id ? 'bg-blue-500 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-lg p-3 mb-4 shadow-sm border border-gray-200">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-gray-700">チームモード</span>
            {['草野球', '本気'].map(m => (
              <button key={m} onClick={() => setTeamMode(m)} className={`px-3 py-1.5 rounded-lg text-sm font-bold ${teamMode === m ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{m}モード</button>
            ))}
            <span className="text-xs text-gray-500">{teamMode === '草野球' ? '全員に出場機会を作る運用：交代・ローテーション提案で全員の出番を作ります（打順は9人＋DHが基本）' : '適性最優先でポジションを固定する運用：最適配置を提示します'}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap mt-2">
            <span className="text-sm font-bold text-gray-700">DH設定</span>
            {[0, 1, 2].map(v => (
              <button key={v} onClick={() => setDhCount(v)} className={`px-3 py-1.5 rounded-lg text-sm font-bold ${dhCount === v ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{v === 0 ? 'DHなし' : 'DH' + v + '人'}</button>
            ))}
            <span className="text-xs text-gray-500">{dhCount === 0 ? '投手も打順に入る従来型です' : 'DHは投手以外も対象にでき、「追加打者」として全員が打つ形（DH2人なら11人で打順を回す）も選べます。対象の指定は守備シフトのDH欄で'}</span>
          </div>
        </div>

        {activeTab === 'chat' && (
          <>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {quickActions.map((action, idx) => (
                <button key={idx} onClick={() => setInput(action.prompt)} className="bg-white p-3 rounded-lg text-sm text-left hover:shadow-md border border-gray-200">
                  {action.label}
                </button>
              ))}
            </div>

            <div className="space-y-4 mb-4">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-4 rounded-2xl ${msg.role === 'user' ? 'bg-blue-500 text-white' : 'bg-white text-gray-800 shadow-sm border border-gray-200'}`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200">
                    <div className="flex gap-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </>
        )}

        {activeTab === 'players' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <h2 className="text-2xl font-bold text-gray-800">選手管理</h2>
              <div className="flex gap-2 flex-wrap">
                <button onClick={handleLoadSample} className="bg-white text-gray-700 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50">サンプル選手を投入</button>
                <button onClick={handleExportPlayers} className="bg-white text-gray-700 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50">エクスポート</button>
                <button onClick={() => importFileRef.current && importFileRef.current.click()} className="bg-white text-gray-700 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50">インポート</button>
                <input type="file" accept="application/json,.json" ref={importFileRef} onChange={handleImportPlayers} className="hidden" />
                <button onClick={() => { setPlayerForm({ name: '', position: 'P', subPositions: [], status: '参加', batting: '右', throwing: '右', speed: 'C', power: 'C', contact: 'C', defense: 'C', arm: 'C' }); setEditingPlayer(null); setShowPlayerForm(true); }} className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  選手登録
                </button>
              </div>
            </div>

            <div className="grid gap-4">
              {players.map((player, idx) => (
                <div key={player.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="text-lg font-bold text-gray-800 whitespace-nowrap">{player.name}</h3>
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded whitespace-nowrap">{player.position}（メイン）</span>
                        {(player.subPositions || []).map(sp => <span key={sp} className="px-2 py-1 bg-teal-50 text-teal-700 text-xs rounded whitespace-nowrap">{sp}（サブ）</span>)}
                        <span className={`px-2 py-1 text-xs rounded whitespace-nowrap ${player.status === '欠席' ? 'bg-red-100 text-red-700' : player.status === '未定' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>{player.status || '参加'}</span>
                        <span className="text-sm text-gray-600 whitespace-nowrap">{player.throwing}投{player.batting}打</span>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                        <div className="whitespace-nowrap"><span className="text-gray-500">俊敏性</span><span className="ml-1 sm:ml-2 font-bold text-blue-600">{player.speed}</span></div>
                        <div className="whitespace-nowrap"><span className="text-gray-500">長打力</span><span className="ml-1 sm:ml-2 font-bold text-blue-600">{player.power}</span></div>
                        <div className="whitespace-nowrap"><span className="text-gray-500">ミート</span><span className="ml-1 sm:ml-2 font-bold text-blue-600">{player.contact}</span></div>
                        <div className="whitespace-nowrap"><span className="text-gray-500">守備力</span><span className="ml-1 sm:ml-2 font-bold text-blue-600">{player.defense}</span></div>
                        <div className="whitespace-nowrap"><span className="text-gray-500">肩</span><span className="ml-1 sm:ml-2 font-bold text-blue-600">{player.arm}</span></div>
                      </div>
                      {(() => { const st = statsByPlayer[player.id]; return st && (st.ab > 0 || st.ip > 0) ? (
                        <div className="text-xs text-gray-600 mt-2">通算成績（{st.games}試合）：{st.ab > 0 && <span>打率{fmtRate(st.avg)}・OPS{fmtRate(st.ops)}・{st.hr}本塁打・{st.rbi}打点・{st.sb}盗塁</span>}{st.ip > 0 && <span>／投球回{st.ip}・防御率{st.era}・奪三振{st.so}</span>}{st.ab >= STATS_MIN_AB && <span className="ml-1 px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded">打順提案に実績反映中</span>}</div>
                      ) : null; })()}
                    </div>
                    <div className="flex gap-2 items-start shrink-0">
                      <button onClick={() => handleCycleStatus(idx)} className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-lg whitespace-nowrap">出欠を変更</button>
                      <button onClick={() => handleEditPlayer(idx)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 className="w-5 h-5" /></button>
                      <button onClick={() => handleDeletePlayer(idx)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-5 h-5" /></button>
                    </div>
                  </div>
                </div>
              ))}
              {players.length === 0 && <div className="text-center py-12 text-gray-500">選手を登録してください。「サンプル選手を投入」ですぐに試せます</div>}
            </div>
          </div>
        )}

        {activeTab === 'defense' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <h2 className="text-2xl font-bold text-gray-800">守備シフト</h2>
              <div className="flex gap-2 flex-wrap">
                <button onClick={handleSuggestDefense} disabled={eligiblePlayers.length < 9} className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 disabled:opacity-50 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  AI提案（キー不要）
                </button>
                <button onClick={handleAutoPosition} disabled={loading || eligiblePlayers.length < 9} className="bg-white text-gray-700 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 disabled:opacity-50">
                  {loading ? '配置中...' : 'AI自動配置（OpenAI）'}
                </button>
              </div>
            </div>

            <p className="text-xs text-gray-500">{fbUser && currentTeam ? 'チーム共有中：この打順・守備配置はチーム全員に表示されます。誰かが変えると全員の画面に反映されます（同時に編集した場合は後から保存した方が残ります）' : '打順・守備配置はこの端末に保存されます。ログインしてチームを選ぶと、メンバー全員と共有できます'}</p>

            {shiftSuggestion && (
              <div className="bg-white rounded-lg p-4 shadow-sm border border-green-200">
                <h3 className="font-bold text-gray-800 mb-2">AI提案の内訳（ルールベース）</h3>
                <ul className="space-y-1 text-sm text-gray-700">
                  {shiftSuggestion.map(r => (
                    <li key={r.pos}><span className="font-bold">{r.pos}：{r.player.name}</span> — {r.reason}</li>
                  ))}
                </ul>
                <p className="text-xs text-gray-500 mt-2">登録した能力値・メイン/サブ適性・利き腕から計算した提案です（参加の選手のみ対象）。相手打者や試合状況に合わせて、ドラッグで最終調整してください。</p>
              </div>
            )}

            {dhCount > 0 && (
              <div className="bg-white rounded-lg p-4 shadow-sm border border-indigo-200">
                <h3 className="font-bold text-gray-800">DH（指名打者）{dhCount}人</h3>
                <p className="text-xs text-gray-500 mt-1">DHにする選手と、代わりに打つ守備者を指定できます。「追加（全員打つ）」を選ぶと守備者全員も打順に入り、DH{dhCount}人で合計{9 + dhCount}人の打順になります。未指定は自動（DHは打撃が強い順、対象は打撃が弱い守備者）です。</p>
                <div className="space-y-3 mt-3">
                  {[0, 1].slice(0, dhCount).map(i => {
                    const m = dhManual[i] || { playerId: '', mode: 'auto' };
                    const fielderList = ['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'].map(pos => fieldPositions[pos]).filter(Boolean);
                    const fielderIds = new Set(fielderList.map(f => f.id));
                    const candList = eligiblePlayers.filter(pl => !fielderIds.has(pl.id));
                    const setM = (patch) => setDhManual(prev => { const next = [...prev]; next[i] = { ...(prev[i] || { playerId: '', mode: 'auto' }), ...patch }; return next; });
                    return (
                      <div key={i} className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">DH{i + 1}の選手</label>
                          <select value={m.playerId} onChange={(e) => setM({ playerId: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                            <option value="">自動（打撃が強い順）</option>
                            {candList.map(pl => <option key={pl.id} value={pl.id}>{pl.name}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">打つ形</label>
                          <select value={m.mode} onChange={(e) => setM({ mode: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                            <option value="auto">自動（打撃が弱い守備者の代わり）</option>
                            <option value="extra">追加（全員打つ）</option>
                            {fielderList.map(f => <option key={f.id} value={'F:' + f.id}>{f.name}の代わり</option>)}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {dhAssignments.length > 0 && (
                  <ul className="mt-3 space-y-1 text-sm text-gray-700">
                    {dhAssignments.map((a, i) => (
                      <li key={i}><span className="font-bold">{a.player.name}</span> — {a.target ? a.target.name + 'の代わりに打順に入ります' : '追加打者として打順に入ります（守備者全員も打ちます）'}</li>
                    ))}
                  </ul>
                )}
                <p className="text-xs text-gray-500 mt-2">指定は「AI提案」か「打順を提案」を押したときに反映されます。</p>
              </div>
            )}

            {rotationPlan && (
              <div className="bg-white rounded-lg p-4 shadow-sm border border-teal-200">
                <h3 className="font-bold text-gray-800 mb-2">交代・ローテーション提案（草野球モード）</h3>
                {rotationPlan.length === 0 ? (
                  <p className="text-sm text-gray-600">参加者全員がスタメンに入っています。</p>
                ) : (
                  <ul className="space-y-1 text-sm text-gray-700">
                    {rotationPlan.map((r, i) => (
                      <li key={i}><span className="font-bold">{r.inning}から</span>：{r.outPlayer.name}（{r.pos}）に代えて {r.inPlayer.name} を投入</li>
                    ))}
                  </ul>
                )}
                <p className="text-xs text-gray-500 mt-2">全員に出場機会を作るための目安です。体調や希望に合わせて調整してください。</p>
              </div>
            )}

            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-800 mb-3">守備隊形の提案（打者・場面から）</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-gray-700 w-14">打者</span>
                  {['右', '左'].map(h => (
                    <button key={h} onClick={() => setBatterHand(h)} className={`px-3 py-1.5 rounded-lg text-sm font-bold ${batterHand === h ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{h}打者</button>
                  ))}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-gray-700 w-14">傾向</span>
                  {['通常', '引っ張り', '流し打ち'].map(td => (
                    <button key={td} onClick={() => setBatterTendency(td)} className={`px-3 py-1.5 rounded-lg text-sm font-bold ${batterTendency === td ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{td}</button>
                  ))}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-gray-700 w-14">場面</span>
                  {['通常', '終盤リードを守る場面', '三塁走者を背負う場面', 'バント警戒場面', '長打警戒場面'].map(sc => (
                    <button key={sc} onClick={() => setDefenseScene(sc)} className={`px-3 py-1.5 rounded-lg text-sm font-bold ${defenseScene === sc ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{sc}</button>
                  ))}
                </div>
              </div>
              <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="font-bold text-green-800">推奨隊形：{formation.name}</div>
                <p className="text-sm text-gray-700 mt-1">{formation.description}</p>
              </div>
            </div>

            <p className="text-xs text-gray-500">フィールド上の選手は、円をつかんで動かすと別の位置と入れ替えできます。ベンチの選手は右端の「≡」をつかんで動かすと配置できます（マウスでは従来のドラッグ＆ドロップも使えます。配置済みの選手をタップすると外れます）。</p>
            <div className="grid lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 bg-green-600 rounded-lg p-4" style={{aspectRatio: '1/1'}}>
                <svg viewBox="0 0 400 400" className="w-full h-full">
                  <path d="M 200 350 L 50 200 L 200 50 L 350 200 Z" fill="#d4a574" stroke="#fff" strokeWidth="2"/>
                  <circle cx="200" cy="200" r="180" fill="rgba(34,139,34,0.3)" stroke="#fff" strokeWidth="2"/>
                  <line x1="200" y1="350" x2="20" y2="20" stroke="#fff" strokeWidth="2"/>
                  <line x1="200" y1="350" x2="380" y2="20" stroke="#fff" strokeWidth="2"/>
                  
                  {displayFieldData.map(position => (
                    <g key={position.pos} data-drop-key={'field-' + position.pos}
                      onPointerDown={(e) => { const pl = fieldPositions[position.pos]; if (pl) beginDrag(e, { kind: 'field', pos: position.pos, player: pl, key: 'field-' + position.pos }); }}
                      onPointerMove={trackDrag}
                      onPointerUp={endDrag}
                      onPointerCancel={endDrag}
                      style={{ opacity: draggingKey === 'field-' + position.pos ? 0.55 : 1, touchAction: 'none' }}
                    >
                      <circle
                        cx={position.x}
                        cy={position.y}
                        r="28"
                        fill={dragOverKey === 'field-' + position.pos ? '#22c55e' : (fieldPositions[position.pos] ? '#3b82f6' : 'rgba(255,255,255,0.3)')}
                        stroke="#fff"
                        strokeWidth="2"
                        className="cursor-pointer hover:opacity-80"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDrop(position.pos)}
                        onClick={() => { if (suppressClickRef.current) return; if (fieldPositions[position.pos]) handleRemoveFromField(position.pos); }}
                      />
                      {!fieldPositions[position.pos] && <text x={position.x} y={position.y - 35} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">{position.label}</text>}
                      {fieldPositions[position.pos] ? (
                        <>
                          <text x={position.x} y={position.y} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">{fieldPositions[position.pos].name}</text>
                          <text x={position.x} y={position.y + 12} textAnchor="middle" fill="#fff" fontSize="9">{position.pos}</text>
                        </>
                      ) : (
                        <text x={position.x} y={position.y + 5} textAnchor="middle" fill="#fff" fontSize="14" fontWeight="bold">{position.pos}</text>
                      )}
                    </g>
                  ))}
                </svg>
              </div>

              <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                <h3 className="font-bold text-gray-800 mb-3">ベンチ</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {benchPlayers.filter(player => (player.status || '参加') === '参加').map(player => (
                    <div
                      key={player.id}
                      draggable
                      onDragStart={() => handleDragStart(player)}
                      className={`bg-gray-50 p-3 rounded-lg hover:bg-gray-100 border ${draggingKey === 'bench-' + player.id ? 'opacity-60 ring-2 ring-blue-400 shadow-lg' : 'border-gray-200'}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-bold text-sm">{player.name}{dhAssignments.some(a => a.player.id === player.id) && <span className="ml-2 px-1.5 py-0.5 bg-indigo-100 text-indigo-700 text-xs rounded">DH</span>}{player.status === '欠席' && <span className="ml-2 px-1.5 py-0.5 bg-red-100 text-red-700 text-xs rounded">欠席</span>}{player.status === '未定' && <span className="ml-2 px-1.5 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded">未定</span>}</div>
                        <span
                          onPointerDown={(e) => beginDrag(e, { kind: 'bench', player, key: 'bench-' + player.id })}
                          onPointerMove={trackDrag}
                          onPointerUp={endDrag}
                          onPointerCancel={endDrag}
                          className="px-3 py-2 -mr-1 -mt-1 text-gray-400 cursor-grab select-none text-lg leading-none"
                          style={{ touchAction: 'none' }}
                          aria-label="ドラッグして配置"
                        >≡</span>
                      </div>
                      <div className="text-xs text-gray-600">{player.position}{(player.subPositions || []).length > 0 && `（サブ:${player.subPositions.join('・')}）`} | {player.throwing}投{player.batting}打</div>
                      <div className="text-xs text-gray-500 mt-1">守備:{player.defense} 肩:{player.arm}</div>
                    </div>
                  ))}
                  {benchPlayers.filter(player => (player.status || '参加') === '参加').length === 0 && <div className="text-center py-8 text-gray-400 text-sm">全員配置済み</div>}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <h3 className="font-bold text-gray-800">打順AI提案（キー不要{dhCount > 0 ? '・DH' + dhCount + '人' : ''}）</h3>
                <button onClick={handleSuggestLineup} className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">打順を提案</button>
              </div>
              {lineup ? (
                <>
                <ul className="mt-3 space-y-1 text-sm text-gray-700">
                  {lineup.map((l, idx) => (
                    <li key={l.player.id}
                      data-drop-key={'lineup-' + idx}
                      className={`p-2 rounded-lg border bg-white flex items-start gap-1 ${draggingKey === 'lineup-' + idx ? 'opacity-60 ring-2 ring-blue-400 shadow-lg' : dragOverKey === 'lineup-' + idx ? 'ring-2 ring-green-400 border-green-300' : 'border-gray-100'}`}
                    ><span
                        onPointerDown={(e) => beginDrag(e, { kind: 'lineup', fromIndex: idx, key: 'lineup-' + idx })}
                        onPointerMove={trackDrag}
                        onPointerUp={endDrag}
                        onPointerCancel={endDrag}
                        className="px-2.5 py-1.5 -ml-1 text-gray-400 cursor-grab select-none text-lg leading-none flex-shrink-0"
                        style={{ touchAction: 'none' }}
                        aria-label="ドラッグして並べ替え"
                      >≡</span><span className="flex-1"><span className="font-bold">{l.order}：{l.player.name}</span> — {l.reason}</span><button onClick={() => handleRemoveFromLineup(l.player.id)} className="px-2 py-1 text-xs bg-red-50 text-red-600 hover:bg-red-100 rounded-lg whitespace-nowrap flex-shrink-0">外す</button></li>
                  ))}
                </ul>
                <p className="text-xs text-gray-500 mt-2">現在の打順は{lineup.length}人です。打順は各行の左端の「≡」をつかんで動かすと並べ替えでき、右端の「外す」でベンチに戻せます。手直しした打順はスタメン表にも反映されます（「打順を提案」を押すとAI案で上書きされます）。試合記録で通算10打数以上の選手は、実績（打率・出塁率・長打率）も提案に反映されます。</p>
                {(() => {
                  const inLineup = new Set(lineup.map(l => String(l.player.id)));
                  const candidates = eligiblePlayers.filter(pl => !inLineup.has(String(pl.id)));
                  if (candidates.length === 0) return null;
                  return (
                    <div className="mt-3 border-t pt-3">
                      <div className="text-sm font-bold text-gray-700 mb-2">ベンチの選手を打順に追加</div>
                      <div className="flex flex-wrap gap-2">
                        {candidates.map(pl => (
                          <span key={pl.id} className="inline-flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg pl-3 pr-1.5 py-1.5 text-sm text-gray-700">
                            {pl.name}（{pl.position}）
                            <button onClick={() => handleAddToLineup(pl)} className="px-2 py-1 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600">追加</button>
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-gray-500 mt-2">ベンチスタートの選手は打順に入っていません。途中から出したくなったらここから追加できます。</p>
                    </div>
                  );
                })()}
                </>
              ) : (
                <p className="text-sm text-gray-500 mt-2">守備配置が決まっていればその9人で、なければ参加選手の上位9人で打順を組みます。{teamMode === '草野球' && '草野球モードでも打順は9人（＋DH）が基本で、ベンチスタートの選手は入りません。全員に出番を作る場合は交代・ローテーション提案を使ってください。'}{dhCount > 0 && 'DHは指定した形（代わりに打つ／追加で全員打つ）で打順に入ります。'}</p>
              )}
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <h3 className="font-bold text-gray-800">スタメン表（共有用テキスト）</h3>
                <div className="flex gap-2">
                  <button onClick={handleCreateLineupText} className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600">スタメン表を作成</button>
                  <button onClick={handleCopyLineupText} className="bg-white text-gray-700 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50">{copied ? 'コピーしました' : 'コピー'}</button>
                </div>
              </div>
              {lineupText && <pre className="mt-3 bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm whitespace-pre-wrap">{lineupText}</pre>}
              <p className="text-xs text-gray-500 mt-2">LINEやメールに貼り付けて、チーム全員に共有できます。</p>
            </div>
          </div>
        )}

        {activeTab === 'events' && (() => {
          const todayStr = new Date().toISOString().slice(0, 10);
          const sortedEvents = [...events].sort((a, b) => (a.date === b.date ? String(a.time || '').localeCompare(String(b.time || '')) : (a.date < b.date ? -1 : 1)));
          const upcomingEvents = sortedEvents.filter(ev => ev.date >= todayStr);
          const pastEvents = sortedEvents.filter(ev => ev.date < todayStr).reverse();
          const weekdayOf = (d) => d ? ['日', '月', '火', '水', '木', '金', '土'][new Date(d + 'T00:00:00').getDay()] : '';
          const renderEventCard = (ev) => {
            const counts = summarizeEventResponses(ev, players);
            const expanded = expandedEventId === ev.id;
            return (
              <div key={ev.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="font-bold text-gray-800">
                    {ev.date || '日付未入力'}{ev.date ? '（' + weekdayOf(ev.date) + '）' : ''}{ev.time ? ' ' + ev.time : ''}
                    <span className={`ml-2 px-2 py-0.5 text-xs rounded ${ev.type === '試合' ? 'bg-red-100 text-red-700' : ev.type === '練習' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'}`}>{ev.type}</span>
                    <span className="ml-2">{ev.title || '（タイトル未入力）'}</span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <button onClick={() => setExpandedEventId(expanded ? null : ev.id)} className="px-3 py-1.5 text-sm bg-indigo-500 text-white hover:bg-indigo-600 rounded-lg font-bold">出欠を入力</button>
                    <button onClick={() => handleEditEvent(ev)} className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg">編集</button>
                    {ev.type === '試合' && !ev.gameId && <button onClick={() => handleCreateGameFromEvent(ev)} className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg">試合記録を作る</button>}
                    {ev.gameId && <button onClick={() => setActiveTab('games')} className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg">試合記録を見る</button>}
                    <button onClick={() => handleDeleteEvent(ev.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                {ev.place && <p className="text-sm text-gray-600 mt-1">場所：{ev.place}</p>}
                {ev.memo && <p className="text-sm text-gray-600 mt-1">メモ：{ev.memo}</p>}
                <p className="text-sm text-gray-700 mt-1">参加 {counts.join}人／未定 {counts.undecided}人／欠席 {counts.absent}人／未回答 {counts.none}人</p>
                {expanded && (
                  <div className="mt-3 border-t pt-3 space-y-2">
                    {players.length === 0 && <p className="text-sm text-gray-500">選手がまだ登録されていません。選手管理で登録してください。</p>}
                    {players.map(pl => {
                      const r = ev.responses[pl.id] || null;
                      const cur = r ? r.status : null;
                      return (
                        <div key={pl.id} className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-gray-800 w-24 truncate">{pl.name}</span>
                          {ATTENDANCE_STATUSES.map(st => (
                            <button key={st} onClick={() => handleSetAttendance(ev.id, pl.id, st)} className={`px-3 py-1 rounded-lg text-sm font-bold ${cur === st ? (st === '参加' ? 'bg-green-500 text-white' : st === '欠席' ? 'bg-red-500 text-white' : 'bg-gray-500 text-white') : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{st}</button>
                          ))}
                          <input type="text" value={r ? r.comment : ''} onChange={(e) => handleSetAttendanceComment(ev.id, pl.id, e.target.value)} placeholder="ひとこと（任意）" className="flex-1 min-w-[120px] px-2 py-1 border border-gray-300 rounded-lg text-sm" />
                        </div>
                      );
                    })}
                    <div className="pt-2">
                      <button onClick={() => handleApplyAttendanceToPlayers(ev)} className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm font-bold">この出欠を打順・守備の提案に反映する</button>
                      <p className="text-xs text-gray-500 mt-1">反映すると、選手の参加ステータスがこの予定の出欠に置き換わり、打順・守備シフトの提案は「参加」の選手だけが対象になります。当日の出欠が決まったら押してください。</p>
                    </div>
                  </div>
                )}
              </div>
            );
          };
          return (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-800">予定・出欠</h2>
              <p className="text-sm text-gray-600">試合や練習の予定を作って、メンバーが出欠（参加／欠席／未定）を回答できます。出欠はチーム全員が入力・変更できます（ログイン時）。出欠が決まったら「提案に反映」で、その日の参加者だけを打順・守備の提案対象にできます。なお、通知や未回答への自動催促はこのWeb版にはありません。出欠の確認はこの画面でお願いします。</p>

              <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                <h3 className="font-bold text-gray-800 mb-3">{editingEventId !== null ? '予定を編集する' : '予定を追加する'}</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">日付</label>
                    <input type="date" data-event-field="date" value={eventForm.date} onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">開始時刻（任意）</label>
                    <input type="time" data-event-field="time" value={eventForm.time} onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">種類</label>
                    <select data-event-field="type" value={eventForm.type} onChange={(e) => setEventForm({ ...eventForm, type: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                      {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">タイトル</label>
                    <input type="text" data-event-field="title" value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} placeholder="例：○○クラブ戦" className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">場所（任意）</label>
                    <input type="text" data-event-field="place" value={eventForm.place} onChange={(e) => setEventForm({ ...eventForm, place: e.target.value })} placeholder="例：○○河川敷グラウンド" className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">メモ（任意）</label>
                    <input type="text" data-event-field="memo" value={eventForm.memo} onChange={(e) => setEventForm({ ...eventForm, memo: e.target.value })} placeholder="集合時間、持ち物など" className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <button onClick={handleSaveEvent} className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">{editingEventId !== null ? '予定を更新' : '予定を追加'}</button>
                  {editingEventId !== null && <button onClick={() => { setEditingEventId(null); setEventForm(blankEventForm()); }} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg">編集をやめる</button>}
                </div>
              </div>

              <div className="space-y-3">
                {upcomingEvents.map(renderEventCard)}
                {upcomingEvents.length === 0 && <div className="text-center py-8 text-gray-500 bg-white rounded-lg border border-gray-200">これからの予定はまだありません。次の試合や練習の予定を追加してみてください</div>}
              </div>

              {pastEvents.length > 0 && (
                <>
                  <h3 className="text-lg font-bold text-gray-700 pt-2">過去の予定</h3>
                  <div className="space-y-3">
                    {pastEvents.map(renderEventCard)}
                  </div>
                </>
              )}
            </div>
          );
        })()}

        {activeTab === 'games' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800">試合記録</h2>
            <p className="text-sm text-gray-600">その日の対戦相手・試合結果・選手の個人結果を記録できます。記録した実績は「学習」として打順AI提案に自動で反映されます（通算10打数以上の選手が対象）。これは機械学習ではなく、実績（出塁率・長打率）で能力値を補正するルールベースの仕組みです。</p>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-800 mb-3">試合を記録する</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">日付</label>
                  <input type="date" data-game-field="date" value={gameForm.date} onChange={(e) => setGameForm({ ...gameForm, date: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">対戦相手</label>
                  <input type="text" data-game-field="opponent" value={gameForm.opponent} onChange={(e) => setGameForm({ ...gameForm, opponent: e.target.value })} placeholder="例：○○野球クラブ" className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">自チーム得点</label>
                  <input type="number" min="0" data-game-field="ourScore" value={gameForm.ourScore} onChange={(e) => setGameForm({ ...gameForm, ourScore: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">相手得点</label>
                  <input type="number" min="0" data-game-field="oppScore" value={gameForm.oppScore} onChange={(e) => setGameForm({ ...gameForm, oppScore: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                </div>
              </div>
              <div className="mt-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">メモ（任意）</label>
                <input type="text" data-game-field="memo" value={gameForm.memo} onChange={(e) => setGameForm({ ...gameForm, memo: e.target.value })} placeholder="相手の特徴、次回への申し送りなど" className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
              </div>
              <button onClick={handleAddGame} className="mt-3 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">試合を追加</button>
            </div>

            <div className="space-y-3">
              {games.map(g => (
                <div key={g.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="font-bold text-gray-800">
                      {g.date || '日付未入力'} vs {g.opponent}
                      <span className={`ml-2 px-2 py-0.5 text-xs rounded ${gameResultLabel(g) === '勝' ? 'bg-red-100 text-red-700' : gameResultLabel(g) === '負' ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-700'}`}>{g.ourScore} - {g.oppScore} {gameResultLabel(g)}</span>
                    </div>
                    <div className="flex gap-2 items-center">
                      <button onClick={() => { setSbGameId(g.id); setSbRunsDraft(0); }} className="px-3 py-1.5 text-sm bg-indigo-500 text-white hover:bg-indigo-600 rounded-lg font-bold">スコアブック</button>
                      <button onClick={() => setSnapshotGameId(snapshotGameId === g.id ? null : g.id)} className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg">打順・守備</button>
                      <button onClick={() => setExpandedGameId(expandedGameId === g.id ? null : g.id)} className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg">個人結果を入力</button>
                      <button onClick={() => handleDeleteGame(g.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                  {snapshotGameId === g.id && (
                    <div className="mt-3 border-t pt-3">
                      {g.snapshot ? (
                        <div className="grid grid-cols-2 gap-4 text-sm text-gray-700">
                          <div>
                            <div className="font-bold text-gray-800 mb-1">打順</div>
                            <ol className="space-y-0.5">
                              {g.snapshot.lineup.map((x, i) => <li key={i}>{i + 1}番 {x.name}</li>)}
                              {g.snapshot.lineup.length === 0 && <li className="text-gray-400">未記録</li>}
                            </ol>
                          </div>
                          <div>
                            <div className="font-bold text-gray-800 mb-1">守備配置</div>
                            <ul className="space-y-0.5">
                              {['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'].filter(pos => g.snapshot.field[pos]).map(pos => (
                                <li key={pos}>{pos} {g.snapshot.field[pos].name}</li>
                              ))}
                              {Object.keys(g.snapshot.field).length === 0 && <li className="text-gray-400">未記録</li>}
                            </ul>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">この試合の打順・守備はまだ記録されていません。</p>
                      )}
                      <button onClick={() => handleCaptureSnapshot(g.id)} className="mt-3 px-3 py-1.5 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600">現在の打順・守備をこの試合に記録{g.snapshot ? 'し直す' : 'する'}</button>
                      <p className="text-xs text-gray-500 mt-1">試合を追加した時点（またはスコアブック開始時点）の打順・守備が自動で残ります。あとから直す場合は、守備シフトで現在の配置を合わせてから押し直してください。</p>
                    </div>
                  )}
                  {g.memo && <p className="text-sm text-gray-600 mt-1">メモ：{g.memo}</p>}
                  {g.scorebook && <p className="text-xs text-indigo-600 mt-1">スコアブックで記録{g.scorebook.finished ? '済み' : '中'}（{g.scorebook.events.filter(e => e.type === 'atbat').length}打席）— 成績は自動集計されます</p>}
                  {(g.results || []).length > 0 && (
                    <ul className="mt-2 space-y-1 text-sm text-gray-700">
                      {g.results.map(r => (
                        <li key={r.playerId} className="flex items-center justify-between gap-2 flex-wrap">
                          <span><span className="font-bold">{playerNameById(r.playerId)}</span>：{r.ab}打数{r.h}安打{r.doubles > 0 ? ' 二塁打' + r.doubles : ''}{r.triples > 0 ? ' 三塁打' + r.triples : ''}{r.hr > 0 ? ' 本塁打' + r.hr : ''} 打点{r.rbi} 四球{r.bb} 盗塁{r.sb}{r.ip > 0 ? ' ／ 投球回' + r.ip + ' 失点' + r.er + ' 奪三振' + r.so : ''}</span>
                          <button onClick={() => handleDeleteResult(g.id, r.playerId)} className="text-xs text-red-500 hover:underline">削除</button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {expandedGameId === g.id && (
                    <div className="mt-3 border-t pt-3">
                      {g.snapshot && (g.snapshot.lineup.length > 0 || Object.keys(g.snapshot.field).length > 0) && (
                        <div className="mb-3 text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 space-y-0.5">
                          {g.snapshot.lineup.length > 0 && <p>打順：{g.snapshot.lineup.map((x, i) => (i + 1) + '.' + x.name).join(' ')}</p>}
                          {Object.keys(g.snapshot.field).length > 0 && <p>守備：{['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'].filter(pos => g.snapshot.field[pos]).map(pos => pos + ' ' + g.snapshot.field[pos].name).join('／')}</p>}
                        </div>
                      )}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        <div className="col-span-2">
                          <label className="block text-xs font-medium text-gray-700 mb-1">選手（登録済みの結果を選ぶと編集できます）</label>
                          <select data-result-field="playerId" value={resultForm.playerId} onChange={(e) => handleSelectResultPlayer(g, e.target.value)} className="w-full px-2 py-1.5 border border-gray-300 rounded-lg">
                            <option value="">選手を選択</option>
                            {orderedPlayersForGame(g).map(pl => <option key={pl.id} value={pl.id}>{pl.name}</option>)}
                          </select>
                        </div>
                        {resultFields.map(f => (
                          <div key={f.key}>
                            <label className="block text-xs font-medium text-gray-700 mb-1">{f.label}</label>
                            <input type="number" min="0" step={f.step || '1'} data-result-field={f.key} value={resultForm[f.key]} onChange={(e) => setResultForm({ ...resultForm, [f.key]: e.target.value })} className="w-full px-2 py-1.5 border border-gray-300 rounded-lg" />
                          </div>
                        ))}
                      </div>
                      <button onClick={() => handleSaveResult(g.id)} className="mt-3 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600">結果を保存</button>
                    </div>
                  )}
                </div>
              ))}
              {games.length === 0 && <div className="text-center py-8 text-gray-500 bg-white rounded-lg border border-gray-200">まだ試合記録がありません。試合が終わったら結果を記録してみてください</div>}
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-800 mb-2">通算成績（選手別）</h3>
              {players.filter(pl => { const st = statsByPlayer[pl.id]; return st && (st.ab > 0 || st.ip > 0); }).length === 0 ? (
                <p className="text-sm text-gray-500">まだ個人結果が記録されていません</p>
              ) : (
                <ul className="space-y-1 text-sm text-gray-700">
                  {players.map(pl => {
                    const st = statsByPlayer[pl.id];
                    if (!st || (st.ab === 0 && st.ip === 0)) return null;
                    return (
                      <li key={pl.id}>
                        <span className="font-bold">{pl.name}</span>（{st.games}試合）
                        {st.ab > 0 && <span> 打率{fmtRate(st.avg)}（{st.ab}打数{st.h}安打） 出塁率{fmtRate(st.obp)} 長打率{fmtRate(st.slg)} OPS{fmtRate(st.ops)} 本塁打{st.hr} 打点{st.rbi} 盗塁{st.sb}</span>}
                        {st.ip > 0 && <span> ／ 投球回{st.ip} 防御率{st.era} 奪三振{st.so}</span>}
                        {st.ab >= STATS_MIN_AB && <span className="ml-1 px-1.5 py-0.5 bg-purple-100 text-purple-700 text-xs rounded">打順提案に実績反映中</span>}
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="text-xs text-gray-500 mt-2">出塁率は（安打＋四球）／（打数＋四球）、OPSは出塁率＋長打率の目安です。通算10打数以上の選手は、打順AI提案で能力値と実績を半々で見て並べ替えます。</p>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-800 mb-2">成績グラフ</h3>
              <h4 className="text-sm font-bold text-gray-700 mb-2">選手別の打率・OPS（OPSの高い順）</h4>
              <BattingChart rows={battingChart.rows} total={battingChart.total} selectedId={chartPlayerId} onSelect={setChartPlayerId} />
              <p className="text-xs text-gray-500 mt-2">打率は安打÷打数、OPSは出塁率＋長打率で「打つ力の総合的な目安」です。選手の行をタップすると通算の内訳が出ます。</p>
              <h4 className="text-sm font-bold text-gray-700 mt-5 mb-2">チーム得点の推移（試合ごと）</h4>
              <RunsTrendChart series={runsTrend} selectedIdx={trendIdx} onSelect={setTrendIdx} />
              <p className="text-xs text-gray-500 mt-2">赤が自チーム、青が相手の得点です。グラフの点をタップすると、その試合の相手とスコアが出ます。</p>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-800 mb-2">データ分析</h3>
              {games.length === 0 ? (
                <p className="text-sm text-gray-500">まだ試合記録がありません。試合を記録すると、チーム傾向と選手マップがここに出ます。</p>
              ) : (
                <div>
                  <h4 className="text-sm font-bold text-gray-700 mb-2">チーム傾向（全{teamTendency.games}試合）</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                      <p className="text-xs text-gray-600">3失点以内に抑えた試合</p>
                      <p className="text-sm text-gray-800"><span className="font-bold text-base">{teamTendency.lowRunsAgainst.winRate !== null ? '勝率' + fmtRate(teamTendency.lowRunsAgainst.winRate) : '勝敗なし'}</span>（{teamTendency.lowRunsAgainst.games}試合 {teamTendency.lowRunsAgainst.wins}勝{teamTendency.lowRunsAgainst.losses}敗{teamTendency.lowRunsAgainst.draws > 0 ? teamTendency.lowRunsAgainst.draws + '分' : ''}）</p>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                      <p className="text-xs text-gray-600">4得点以上した試合</p>
                      <p className="text-sm text-gray-800"><span className="font-bold text-base">{teamTendency.highRunsFor.winRate !== null ? '勝率' + fmtRate(teamTendency.highRunsFor.winRate) : '勝敗なし'}</span>（{teamTendency.highRunsFor.games}試合 {teamTendency.highRunsFor.wins}勝{teamTendency.highRunsFor.losses}敗{teamTendency.highRunsFor.draws > 0 ? teamTendency.highRunsFor.draws + '分' : ''}）</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">「守って勝つ」のか「打って勝つ」のか、どちらが勝ちにつながっているかを見る目安です。勝率は引き分けを除いて計算しています。</p>

                  <h4 className="text-sm font-bold text-gray-700 mt-5 mb-2">先頭打者と失点（スコアブック記録のある{leadoffStats.gamesUsed}試合）</h4>
                  {leadoffStats.gamesUsed === 0 ? (
                    <p className="text-sm text-gray-500">スコアブックで記録した試合が貯まると、先頭打者を出したイニングの失点のしやすさがここに出ます。</p>
                  ) : (
                    <div className="space-y-2 text-sm text-gray-700">
                      <p><span className="font-bold">先頭打者を出したイニング</span>（{leadoffStats.reached.innings}回）：失点した割合{leadoffStats.reached.scoredRate !== null ? Math.round(leadoffStats.reached.scoredRate * 100) + '%' : '—'}・平均失点{leadoffStats.reached.avgRuns !== null ? leadoffStats.reached.avgRuns + '点' : '—'}・平均対戦打者数{leadoffStats.reached.avgBatters !== null ? leadoffStats.reached.avgBatters + '人' : '—'}</p>
                      <p><span className="font-bold">先頭打者を切ったイニング</span>（{leadoffStats.retired.innings}回）：失点した割合{leadoffStats.retired.scoredRate !== null ? Math.round(leadoffStats.retired.scoredRate * 100) + '%' : '—'}・平均失点{leadoffStats.retired.avgRuns !== null ? leadoffStats.retired.avgRuns + '点' : '—'}・平均対戦打者数{leadoffStats.retired.avgBatters !== null ? leadoffStats.retired.avgBatters + '人' : '—'}</p>
                      <p className="text-xs text-gray-500">守備イニングの先頭打者を塁に出すかどうかで、その回の失点のしやすさと長さがどう変わるかを見ます。</p>
                    </div>
                  )}

                  <h4 className="text-sm font-bold text-gray-700 mt-5 mb-2">選手マップ</h4>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {[
                      { key: 'batAvgSlg', label: '打者：打率×長打率' },
                      { key: 'batBbObp', label: '打者：四球率×出塁率' },
                      { key: 'pitK9Era', label: '投手：奪三振×防御率' },
                      { key: 'pitBbObp', label: '投手：与四球×被出塁率' }
                    ].map(m => (
                      <button key={m.key} type="button" onClick={() => setMapType(m.key)} className={`px-3 py-1.5 rounded-full text-xs font-bold border ${mapType === m.key ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-600 border-gray-300'}`} data-map-chip={m.key}>{m.label}</button>
                    ))}
                  </div>
                  {mapType === 'batAvgSlg' && (
                    <div>
                      <PlayerMap
                        points={batterMap.points.map(p => ({ ...p, x: p.avg, y: p.slg }))}
                        xLabel="打率（右ほど高い）" yLabel="長打率（上ほど高い）"
                        minSpanX={0.15} minSpanY={0.25}
                        formatX={v => fmtRate(Math.max(0, v))} formatY={v => fmtRate(Math.max(0, v))}
                        quadrants={{ tr: '打率も長打も高い中心打者', tl: '長打が魅力', br: '確実性が高い', bl: 'これから伸びしろ' }}
                        emptyText="まだ打撃の記録がありません。試合記録で個人結果を入力すると、ここに打者のマップが出ます。"
                      />
                      <p className="text-xs text-gray-500 mt-2">長打率は「1打数あたり何塁進めるか」の目安で、長打が多いほど高くなります。点線は{MAP_MIN_AB}打数以上の選手の中央値、薄い点は{MAP_MIN_AB}打数未満の選手です（対象{batterMap.points.length}人・うち規定到達{batterMap.qualifiedCount}人）。</p>
                    </div>
                  )}
                  {mapType === 'batBbObp' && (
                    <div>
                      <PlayerMap
                        points={batterMap.points.map(p => ({ ...p, x: p.bbRate, y: p.obp }))}
                        xLabel="四球率（右ほど選べる）" yLabel="出塁率（上ほど高い）"
                        minSpanX={0.12} minSpanY={0.2}
                        formatX={v => Math.round(Math.max(0, v) * 100) + '%'} formatY={v => fmtRate(Math.max(0, v))}
                        quadrants={{ tr: '選球眼も出塁も高い', tl: '打って出塁する', br: '粘って四球を選ぶ', bl: 'これから伸びしろ' }}
                        emptyText="まだ打撃の記録がありません。試合記録で個人結果を入力すると、ここに打者のマップが出ます。"
                      />
                      <p className="text-xs text-gray-500 mt-2">四球率は「打席のうち四球で出塁した割合」で、ボール球を見極める力の目安です。点線は{MAP_MIN_AB}打数以上の選手の中央値、薄い点は{MAP_MIN_AB}打数未満の選手です（対象{batterMap.points.length}人・うち規定到達{batterMap.qualifiedCount}人）。</p>
                    </div>
                  )}
                  {mapType === 'pitK9Era' && (
                    <div>
                      <PlayerMap
                        points={pitcherMap.points.map(p => ({ ...p, x: p.k9, y: p.era }))}
                        xLabel="9回あたり奪三振（右ほど多い）" yLabel="防御率（上ほど低い＝良い）"
                        invertY minSpanX={3} minSpanY={3}
                        formatX={v => (Math.round(Math.max(0, v) * 10) / 10).toFixed(1)} formatY={v => (Math.round(Math.max(0, v) * 10) / 10).toFixed(1)}
                        quadrants={{ tr: '三振も取れて点もやらない', tl: '打たせて取る安定型', br: '三振は取れるが失点も', bl: 'これから伸びしろ' }}
                        emptyText="まだ投手の記録がありません。試合記録で投球回を入力すると、ここに投手のマップが出ます。"
                      />
                      <p className="text-xs text-gray-500 mt-2">防御率は「9回投げたら何点取られるか」の目安で、低いほど良い数字です。点線は{MAP_MIN_IP}投球回以上の選手の中央値、薄い点は{MAP_MIN_IP}投球回未満の選手です（対象{pitcherMap.points.length}人・うち規定到達{pitcherMap.qualifiedCount}人）。</p>
                    </div>
                  )}
                  {mapType === 'pitBbObp' && (
                    <div>
                      <PlayerMap
                        points={pitcherOnBaseMap.points.map(p => ({ ...p, x: p.bbRateAgainst, y: p.obpAgainst }))}
                        xLabel="与四球率（右ほど少ない＝良い）" yLabel="被出塁率（上ほど低い＝良い）"
                        invertX invertY minSpanX={0.12} minSpanY={0.2}
                        formatX={v => Math.round(Math.max(0, v) * 100) + '%'} formatY={v => fmtRate(Math.max(0, v))}
                        quadrants={{ tr: '走者を出さない安定型', tl: '四球は多いが打たれない', br: '四球は少ないが打たれる', bl: 'これから伸びしろ' }}
                        emptyText="スコアブックで相手打席を記録した試合がまだありません。記録が貯まると、ここに投手の被出塁率マップが出ます。"
                      />
                      <p className="text-xs text-gray-500 mt-2">被出塁率は「相手打者が塁に出る割合」で、低いほど走者を出しません。スコアブック記録のある{pitcherOnBaseMap.gamesUsed}試合の相手打席から計算しています。点線は対戦打者{MAP_MIN_BF}人以上の選手の中央値、薄い点はそれ未満の選手です（対象{pitcherOnBaseMap.points.length}人・うち規定到達{pitcherOnBaseMap.qualifiedCount}人）。</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-800 mb-2">対戦相手別の成績</h3>
              {opponentStats.length === 0 ? (
                <p className="text-sm text-gray-500">まだ対戦記録がありません</p>
              ) : (
                <ul className="space-y-2 text-sm text-gray-700">
                  {opponentStats.map(o => (
                    <li key={o.opponent}>
                      <span className="font-bold">{o.opponent}</span>：{o.games}試合 {o.wins}勝{o.losses}敗{o.draws > 0 ? o.draws + '分' : ''}（得点{o.runsFor}／失点{o.runsAgainst}）
                      {o.memos.length > 0 && <span className="block text-xs text-gray-500 mt-0.5">{o.memos.map((m, i) => <span key={i} className="block">・{m.date} {m.memo}</span>)}</span>}
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-gray-500 mt-2">次の対戦前に、相手との過去の成績とメモを見返せます。</p>
            </div>
          </div>
        )}

      </main>

      {activeTab === 'chat' && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="質問を入力してください..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500"
                disabled={loading}
              />
              <button onClick={sendMessage} disabled={loading || !input.trim()} className="bg-blue-500 text-white p-3 rounded-full hover:bg-blue-600 disabled:opacity-50">
                <Send className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(<BaseballAICoach />);