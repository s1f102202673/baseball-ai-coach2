const { useState, useRef, useEffect } = React;

// Lucide風アイコン（ブラウザでそのまま動くよう、外部モジュールに頼らずSVGで定義）
const makeIcon = (children) => ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const Send = makeIcon(<><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>);
const Settings = makeIcon(<><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></>);
const Users = makeIcon(<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>);
const BarChart3 = makeIcon(<><path d="M3 3v18h18" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" /></>);
const Shield = makeIcon(<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />);
const MessageSquare = makeIcon(<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />);
const X = makeIcon(<><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>);
const Plus = makeIcon(<><path d="M5 12h14" /><path d="M12 5v14" /></>);
const Trash2 = makeIcon(<><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M10 11v6" /><path d="M14 11v6" /></>);
const Edit2 = makeIcon(<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />);
const Save = makeIcon(<><path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" /><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" /><path d="M7 3v4a1 1 0 0 0 1 1h7" /></>);
const Sparkles = makeIcon(<><path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2L12 3z" /><path d="M19 15l.9 2.6L22 18.5l-2.1.9L19 22l-.9-2.6L16 18.5l2.1-.9L19 15z" /></>);

const BaseballAICoach = () => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'こんにちは！野球AIコーチです。練習メニュー、戦略、守備シフトなど、何でもご相談ください。⚾'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showSettings, setShowSettings] = useState(false);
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
  const [dhPlayer, setDhPlayer] = useState(null);
  const [teamMode, setTeamMode] = useState(() => { try { return localStorage.getItem('baseball_team_mode') || '本気'; } catch (e) { return '本気'; } });
  const [useDH, setUseDH] = useState(() => { try { return localStorage.getItem('baseball_use_dh') === '1'; } catch (e) { return false; } });
  const importFileRef = useRef(null);
  const [benchPlayers, setBenchPlayers] = useState([]);
  const [draggedPlayer, setDraggedPlayer] = useState(null);

  const [strategyType, setStrategyType] = useState('機動力野球型');
  const [situation, setSituation] = useState({
    inning: 1,
    outs: 0,
    score_diff: 0,
    runners: { first: false, second: false, third: false }
  });

  const positions = ['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'];
  const grades = ['S', 'A', 'B', 'C', 'D'];
  const strategyTypes = [
    '機動力野球型',
    '長打力重視型（パワー野球）',
    'コンパクト野球型',
    '出塁率重視型（セイバーメトリクス型）',
    '相手対応型（メタ戦略）',
    '役割特化型'
  ];

  const normalizePlayer = (pl) => ({
    ...pl,
    subPositions: Array.isArray(pl.subPositions) ? pl.subPositions.filter(sp => sp !== pl.position) : [],
    status: ['参加', '欠席', '未定'].includes(pl.status) ? pl.status : (pl.available === false ? '欠席' : '参加')
  });
  const eligiblePlayers = players.filter(pl => (pl.status || '参加') === '参加');

  useEffect(() => {
    try { localStorage.setItem('baseball_team_mode', teamMode); } catch (e) {}
  }, [teamMode]);

  useEffect(() => {
    try { localStorage.setItem('baseball_use_dh', useDH ? '1' : '0'); } catch (e) {}
  }, [useDH]);

  useEffect(() => {
    const saved = localStorage.getItem('baseball_players');
    if (saved) {
      const loadedPlayers = JSON.parse(saved).map(normalizePlayer);
      setPlayers(loadedPlayers);
      setBenchPlayers(loadedPlayers);
    }
  }, []);

  useEffect(() => {
    if (players.length > 0) {
      localStorage.setItem('baseball_players', JSON.stringify(players));
    }
  }, [players]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    
    if (!apiKey) {
      alert('設定からOpenAI APIキーを入力してください');
      setShowSettings(true);
      return;
    }

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: 'あなたは経験豊富な野球の監督・コーチです。練習メニューの提案、戦略立案、守備シフトの最適化など、チーム強化のための具体的なアドバイスを提供してください。'
            },
            ...messages,
            userMessage
          ],
          max_tokens: 1000
        })
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message);
      }

      const assistantMessage = {
        role: 'assistant',
        content: data.choices[0].message.content
      };
      
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `エラーが発生しました: ${error.message}`
      }]);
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
    setDhPlayer(null);
    setLineup(null);
    setLineupText('');
  };

  const handleExportPlayers = () => {
    try {
      const blob = new Blob([JSON.stringify(players, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'baseball-players.json';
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
        if (!Array.isArray(data)) throw new Error('invalid format');
        const loaded = data.filter(pl => pl && pl.name).map((pl, i) => normalizePlayer({ ...pl, id: pl.id || (Date.now() + i) }));
        setPlayers(loaded);
        setBenchPlayers(loaded);
        setFieldPositions({});
        alert(loaded.length + '人の選手を読み込みました');
      } catch (err) {
        alert('読み込みに失敗しました。JSONファイルを確認してください');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // --- 守備隊形の提案（打者の左右・傾向と場面から／キー不要） ---
  const getFormation = () => {
    if (defenseScene === 'バント警戒場面') {
      return { name: 'バント警戒', description: '一塁手・三塁手が大きく前進し、投手・捕手もバント処理に即応します。外野は浅めに構えます。', offsets: { '1B': { dx: -18, dy: 55 }, '3B': { dx: 18, dy: 55 }, '2B': { dx: 0, dy: 30 }, SS: { dx: 0, dy: 30 }, P: { dx: 0, dy: 15 }, LF: { dx: 0, dy: 12 }, CF: { dx: 0, dy: 12 }, RF: { dx: 0, dy: 12 } } };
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
      fielders = [...eligiblePlayers].sort((a, b) => battingScore(b, { contact: 0.4, power: 0.3, speed: 0.3 }) - battingScore(a, { contact: 0.4, power: 0.3, speed: 0.3 })).slice(0, 9);
    }
    const fielderIds = new Set(fielders.map(pl => pl.id));
    let dhUsed = null;
    let battingNine = [...fielders];
    if (useDH) {
      const pitcherEntry = assignedEntries.find(([pos, pl]) => pos === 'P');
      const pitcher = pitcherEntry ? pitcherEntry[1] : fielders.find(pl => pl.position === 'P');
      const extrasPool = eligiblePlayers.filter(pl => !fielderIds.has(pl.id))
        .sort((a, b) => battingScore(b, { contact: 0.5, power: 0.5, speed: 0 }) - battingScore(a, { contact: 0.5, power: 0.5, speed: 0 }));
      if (pitcher && extrasPool.length > 0) {
        dhUsed = extrasPool[0];
        battingNine = fielders.filter(pl => pl.id !== pitcher.id).concat([dhUsed]);
      }
    }
    setDhPlayer(dhUsed);
    const battingIds = new Set(battingNine.map(pl => pl.id));
    const extras = teamMode === '草野球' ? eligiblePlayers.filter(pl => !battingIds.has(pl.id) && !fielderIds.has(pl.id)) : [];
    const pool = [...battingNine];
    const pick = (w) => {
      let best = null;
      let bs = -1;
      pool.forEach(pl => { const s = battingScore(pl, w); if (s > bs) { bs = s; best = pl; } });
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
    const result = slotDefs.map(d => { const pl = pick(d.w); return { order: d.order, player: pl, reason: d.why(pl) }; });
    let weakest = null;
    let ws = Infinity;
    pool.forEach(pl => { const s = battingScore(pl, { contact: 0.5, power: 0.5, speed: 0 }); if (s < ws) { ws = s; weakest = pl; } });
    pool.splice(pool.indexOf(weakest), 1);
    result.push({ order: '8番', player: weakest, reason: useDH ? '投手の代わりに打線の厚みを保つ8番' : '打力より守備負担の大きさを優先する8番' });
    const last = pool[0];
    result.push({ order: '9番', player: last, reason: 'ミート' + last.contact + '・俊敏性' + last.speed + 'で上位打線へつなぐ9番' });
    if (dhUsed) {
      result.forEach(r => {
        if (r.player.id === dhUsed.id) r.reason += '。DHとして起用：守備にはつかず、打撃（長打' + dhUsed.power + '・ミート' + dhUsed.contact + '）に専念';
      });
    }
    extras.sort((a, b) => battingScore(b, { contact: 0.4, power: 0.3, speed: 0.3 }) - battingScore(a, { contact: 0.4, power: 0.3, speed: 0.3 }));
    extras.forEach((pl, i) => {
      result.push({ order: (10 + i) + '番', player: pl, reason: '全員出場のための打順。' + (4 + (i % 3)) + '回からの交代出場が目安' });
    });
    setLineup(result);
  };

  // --- スタメン表テキスト（LINE等で共有する用） ---
  const buildLineupText = () => {
    const posOf = {};
    Object.entries(fieldPositions).forEach(([pos, pl]) => { if (pl) posOf[pl.id] = pos; });
    if (dhPlayer) posOf[dhPlayer.id] = 'DH';
    const lines = ['【スタメン表】野球AIコーチ', 'モード：' + teamMode + '／DH：' + (useDH ? 'あり' : 'なし'), '守備隊形：' + getFormation().name];
    if (lineup && lineup.length >= 9) {
      lines.push('＜打順・守備＞');
      lineup.forEach(l => lines.push(l.order + ' （' + (posOf[l.player.id] || '交代') + '） ' + l.player.name));
    } else {
      lines.push('＜守備配置＞');
      ['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'].forEach(pos => { if (fieldPositions[pos]) lines.push(pos + ' ' + fieldPositions[pos].name); });
      if (dhPlayer) lines.push('DH ' + dhPlayer.name);
    }
    const assignedIds = new Set(Object.values(fieldPositions).filter(Boolean).map(pl => pl.id));
    if (dhPlayer) assignedIds.add(dhPlayer.id);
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
    if (!apiKey) {
      alert('設定からOpenAI APIキーを入力してください');
      setShowSettings(true);
      return;
    }

    const availPlayers = players.filter(pl => (pl.status || '参加') === '参加');
    if (availPlayers.length < 9) {
      alert('参加の選手が9人以上必要です（欠席・未定の選手は対象外）');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: '選手の能力を分析し、最適な守備位置を提案してください。JSONフォーマットで回答してください。'
            },
            {
              role: 'user',
              content: `選手リスト:\n${availPlayers.map((p, i) => `${i}: ${p.name} - ${p.position}, 守備:${p.defense}, 肩:${p.arm}, 俊敏性:${p.speed}`).join('\n')}\n\nJSON形式で回答: {"P": 0, "C": 1, "1B": 2, "2B": 3, "3B": 4, "SS": 5, "LF": 6, "CF": 7, "RF": 8}`
            }
          ],
          max_tokens: 500
        })
      });

      const data = await response.json();
      const content = data.choices[0].message.content;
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
      alert('自動配置に失敗しました');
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
    let dhCand = null;
    if (useDH) {
      const rest = eligiblePlayers.filter(pl => !usedPlayers.has(pl.id))
        .sort((a, b) => battingScore(b, { contact: 0.5, power: 0.5, speed: 0 }) - battingScore(a, { contact: 0.5, power: 0.5, speed: 0 }));
      dhCand = rest.length ? rest[0] : null;
    }
    setDhPlayer(dhCand);
    if (teamMode === '草野球') {
      const scoreMap = {};
      reasons.forEach(r => { scoreMap[r.pos] = r.score; });
      const benchP = eligiblePlayers.filter(pl => !usedPlayers.has(pl.id) && !(dhCand && pl.id === dhCand.id));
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

  const generateStrategy = async () => {
    if (!apiKey) {
      alert('設定からOpenAI APIキーを入力してください');
      setShowSettings(true);
      return;
    }

    setLoading(true);

    const runnersText = Object.entries(situation.runners)
      .filter(([_, on]) => on)
      .map(([base]) => base === 'first' ? '一塁' : base === 'second' ? '二塁' : '三塁')
      .join('、') || 'なし';

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: `あなたは${strategyType}を専門とする野球の戦略コーチです。`
            },
            {
              role: 'user',
              content: `状況: ${situation.inning}回、${situation.outs}アウト、点差${situation.score_diff}、走者${runnersText}\n\n${strategyType}に基づく作戦（バント、盗塁、ヒットエンドランなど）を3つ提案してください。`
            }
          ],
          max_tokens: 1000
        })
      });

      const data = await response.json();
      setMessages([{
        role: 'assistant',
        content: data.choices[0].message.content
      }]);
      setActiveTab('chat');
    } catch (error) {
      console.error('Error:', error);
      alert('戦略生成に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { label: '練習メニュー', prompt: '今週の練習メニューを提案してください' },
    { label: '守備シフト', prompt: '守備シフトを提案してください' },
    { label: '戦略立案', prompt: '攻撃戦略を教えてください' },
    { label: '選手育成', prompt: '選手育成プランを提案してください' }
  ];

  const fieldPositionData = [
    { pos: 'P', x: 200, y: 280, label: '投' },
    { pos: 'C', x: 200, y: 330, label: '捕' },
    { pos: '1B', x: 270, y: 260, label: '一' },
    { pos: '2B', x: 250, y: 200, label: '二' },
    { pos: '3B', x: 130, y: 260, label: '三' },
    { pos: 'SS', x: 150, y: 200, label: '遊' },
    { pos: 'LF', x: 80, y: 120, label: '左' },
    { pos: 'CF', x: 200, y: 80, label: '中' },
    { pos: 'RF', x: 320, y: 120, label: '右' }
  ];

  const formation = getFormation();
  const displayFieldData = fieldPositionData.map(fp => {
    const o = (formation.offsets && formation.offsets[fp.pos]) || { dx: 0, dy: 0 };
    return { ...fp, x: fp.x + o.dx, y: fp.y + o.dy };
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xl">⚾</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">野球AIコーチ</h1>
              <p className="text-xs text-gray-500">Baseball AI Assistant</p>
            </div>
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Settings className="w-6 h-6 text-gray-600" />
          </button>
        </div>
      </header>

      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">設定</h2>
              <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">OpenAI APIキー</label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <button onClick={() => setShowSettings(false)} className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600">
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {showPlayerForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full p-6 my-8">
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

      <main className="max-w-6xl mx-auto px-4 pb-24">
        <div className="flex gap-2 py-4 overflow-x-auto">
          {[
            { id: 'chat', icon: MessageSquare, label: 'AI相談' },
            { id: 'players', icon: Users, label: '選手管理' },
            { id: 'defense', icon: Shield, label: '守備シフト' },
            { id: 'strategy', icon: BarChart3, label: '戦略分析' }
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
            <span className="text-xs text-gray-500">{teamMode === '草野球' ? '全員に出場機会を作る運用：交代提案と参加者全員分の打順を出します' : '適性最優先でポジションを固定する運用：最適配置を提示します'}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap mt-2">
            <span className="text-sm font-bold text-gray-700">DH設定</span>
            {[false, true].map(v => (
              <button key={String(v)} onClick={() => setUseDH(v)} className={`px-3 py-1.5 rounded-lg text-sm font-bold ${useDH === v ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{v ? 'DHあり' : 'DHなし'}</button>
            ))}
            <span className="text-xs text-gray-500">{useDH ? '投手は打たず、打撃が強い選手をDHに指名します' : '投手も打順に入る従来型です'}</span>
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
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-800">{player.name}</h3>
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">{player.position}（メイン）</span>
                        {(player.subPositions || []).map(sp => <span key={sp} className="px-2 py-1 bg-teal-50 text-teal-700 text-xs rounded">{sp}（サブ）</span>)}
                        <span className={`px-2 py-1 text-xs rounded ${player.status === '欠席' ? 'bg-red-100 text-red-700' : player.status === '未定' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>{player.status || '参加'}</span>
                        <span className="text-sm text-gray-600">{player.throwing}投{player.batting}打</span>
                      </div>
                      <div className="grid grid-cols-5 gap-3 text-sm">
                        <div><span className="text-gray-500">俊敏性</span><span className="ml-2 font-bold text-blue-600">{player.speed}</span></div>
                        <div><span className="text-gray-500">長打力</span><span className="ml-2 font-bold text-blue-600">{player.power}</span></div>
                        <div><span className="text-gray-500">ミート</span><span className="ml-2 font-bold text-blue-600">{player.contact}</span></div>
                        <div><span className="text-gray-500">守備力</span><span className="ml-2 font-bold text-blue-600">{player.defense}</span></div>
                        <div><span className="text-gray-500">肩</span><span className="ml-2 font-bold text-blue-600">{player.arm}</span></div>
                      </div>
                    </div>
                    <div className="flex gap-2 items-start">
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

            {dhPlayer && (
              <div className="bg-white rounded-lg p-4 shadow-sm border border-indigo-200">
                <h3 className="font-bold text-gray-800">DH（指名打者）</h3>
                <p className="text-sm text-gray-700 mt-1"><span className="font-bold">{dhPlayer.name}</span> — 守備にはつかず、打撃に専念します（ベンチとは別枠です）</p>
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

            <div className="grid lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 bg-green-600 rounded-lg p-4" style={{aspectRatio: '1/1'}}>
                <svg viewBox="0 0 400 400" className="w-full h-full">
                  <path d="M 200 350 L 50 200 L 200 50 L 350 200 Z" fill="#d4a574" stroke="#fff" strokeWidth="2"/>
                  <circle cx="200" cy="200" r="180" fill="rgba(34,139,34,0.3)" stroke="#fff" strokeWidth="2"/>
                  <line x1="200" y1="350" x2="20" y2="20" stroke="#fff" strokeWidth="2"/>
                  <line x1="200" y1="350" x2="380" y2="20" stroke="#fff" strokeWidth="2"/>
                  
                  {displayFieldData.map(position => (
                    <g key={position.pos}>
                      <circle
                        cx={position.x}
                        cy={position.y}
                        r="30"
                        fill={fieldPositions[position.pos] ? '#3b82f6' : 'rgba(255,255,255,0.3)'}
                        stroke="#fff"
                        strokeWidth="2"
                        className="cursor-pointer hover:opacity-80"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDrop(position.pos)}
                        onClick={() => fieldPositions[position.pos] && handleRemoveFromField(position.pos)}
                      />
                      <text x={position.x} y={position.y - 35} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">{position.label}</text>
                      {fieldPositions[position.pos] ? (
                        <>
                          <text x={position.x} y={position.y} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">{fieldPositions[position.pos].name}</text>
                          <text x={position.x} y={position.y + 12} textAnchor="middle" fill="#fff" fontSize="9">{fieldPositions[position.pos].position}</text>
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
                      className="bg-gray-50 p-3 rounded-lg cursor-move hover:bg-gray-100 border border-gray-200"
                    >
                      <div className="font-bold text-sm">{player.name}{dhPlayer && player.id === dhPlayer.id && <span className="ml-2 px-1.5 py-0.5 bg-indigo-100 text-indigo-700 text-xs rounded">DH</span>}{player.status === '欠席' && <span className="ml-2 px-1.5 py-0.5 bg-red-100 text-red-700 text-xs rounded">欠席</span>}{player.status === '未定' && <span className="ml-2 px-1.5 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded">未定</span>}</div>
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
                <h3 className="font-bold text-gray-800">打順AI提案（キー不要{useDH ? '・DHあり' : ''}）</h3>
                <button onClick={handleSuggestLineup} className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">打順を提案</button>
              </div>
              {lineup ? (
                <ul className="mt-3 space-y-1 text-sm text-gray-700">
                  {lineup.map(l => (
                    <li key={l.order}><span className="font-bold">{l.order}：{l.player.name}</span> — {l.reason}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500 mt-2">守備配置が決まっていればその9人で、なければ参加選手の上位9人で打順を組みます。{teamMode === '草野球' && '草野球モードでは参加者全員分の打順を出します。'}{useDH && 'DHありでは投手の代わりにDHが打順に入ります。'}</p>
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

        {activeTab === 'strategy' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800">戦略分析ダッシュボード</h2>
            
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-800 mb-4">戦略タイプ選択</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {strategyTypes.map(type => (
                  <button
                    key={type}
                    onClick={() => setStrategyType(type)}
                    className={`p-3 rounded-lg text-sm font-medium ${strategyType === type ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-800 mb-4">試合状況</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">イニング</label>
                  <input type="number" min="1" max="12" value={situation.inning} onChange={(e) => setSituation({...situation, inning: parseInt(e.target.value)})} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">アウトカウント</label>
                  <div className="flex gap-2">
                    {[0, 1, 2].map(out => (
                      <button
                        key={out}
                        onClick={() => setSituation({...situation, outs: out})}
                        className={`flex-1 py-2 rounded-lg font-bold ${situation.outs === out ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      >
                        {out}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">点差</label>
                  <input type="number" value={situation.score_diff} onChange={(e) => setSituation({...situation, score_diff: parseInt(e.target.value)})} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="正:リード 負:ビハインド" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">走者</label>
                  <div className="flex gap-2">
                    {['first', 'second', 'third'].map(base => (
                      <button
                        key={base}
                        onClick={() => setSituation({...situation, runners: {...situation.runners, [base]: !situation.runners[base]}})}
                        className={`flex-1 py-2 rounded-lg font-bold text-sm ${situation.runners[base] ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      >
                        {base === 'first' ? '一塁' : base === 'second' ? '二塁' : '三塁'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button onClick={generateStrategy} disabled={loading} className="w-full mt-6 bg-green-500 text-white py-3 rounded-lg hover:bg-green-600 disabled:opacity-50 font-bold">
                {loading ? '生成中...' : '作戦提案を生成'}
              </button>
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