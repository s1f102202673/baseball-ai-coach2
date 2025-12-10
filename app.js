import React, { useState, useRef, useEffect } from 'react';
import { Send, Settings, Users, BarChart3, Shield, MessageSquare, X, Plus, Trash2, Edit2, Save } from 'lucide-react';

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
    batting: '右',
    throwing: '右',
    speed: 'C',
    power: 'C',
    contact: 'C',
    defense: 'C',
    arm: 'C'
  });

  const [fieldPositions, setFieldPositions] = useState({});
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

  useEffect(() => {
    const saved = localStorage.getItem('baseball_players');
    if (saved) {
      const loadedPlayers = JSON.parse(saved);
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
    setPlayerForm(players[index]);
    setShowPlayerForm(true);
  };

  const handleDeletePlayer = (index) => {
    if (window.confirm('この選手を削除しますか？')) {
      const updated = players.filter((_, i) => i !== index);
      setPlayers(updated);
      setBenchPlayers(updated);
    }
  };

  const handleAutoPosition = async () => {
    if (!apiKey) {
      alert('設定からOpenAI APIキーを入力してください');
      setShowSettings(true);
      return;
    }

    if (players.length < 9) {
      alert('9人以上の選手を登録してください');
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
              content: `選手リスト:\n${players.map((p, i) => `${i}: ${p.name} - ${p.position}, 守備:${p.defense}, 肩:${p.arm}, 俊敏性:${p.speed}`).join('\n')}\n\nJSON形式で回答: {"P": 0, "C": 1, "1B": 2, "2B": 3, "3B": 4, "SS": 5, "LF": 6, "CF": 7, "RF": 8}`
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
          if (players[idx]) {
            newFieldPositions[pos] = players[idx];
            usedIndices.add(idx);
          }
        });

        setFieldPositions(newFieldPositions);
        setBenchPlayers(players.filter((_, i) => !usedIndices.has(i)));
      }
    } catch (error) {
      console.error('Error:', error);
      alert('自動配置に失敗しました');
    } finally {
      setLoading(false);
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">ポジション</label>
                  <select value={playerForm.position} onChange={(e) => setPlayerForm({...playerForm, position: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                    {positions.map(pos => <option key={pos} value={pos}>{pos}</option>)}
                  </select>
                </div>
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
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">選手管理</h2>
              <button onClick={() => setShowPlayerForm(true)} className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center gap-2">
                <Plus className="w-5 h-5" />
                選手登録
              </button>
            </div>

            <div className="grid gap-4">
              {players.map((player, idx) => (
                <div key={player.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-800">{player.name}</h3>
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">{player.position}</span>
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
                    <div className="flex gap-2">
                      <button onClick={() => handleEditPlayer(idx)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 className="w-5 h-5" /></button>
                      <button onClick={() => handleDeletePlayer(idx)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-5 h-5" /></button>
                    </div>
                  </div>
                </div>
              ))}
              {players.length === 0 && <div className="text-center py-12 text-gray-500">選手を登録してください</div>}
            </div>
          </div>
        )}

        {activeTab === 'defense' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">守備シフト</h2>
              <button onClick={handleAutoPosition} disabled={loading || players.length < 9} className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 disabled:opacity-50">
                {loading ? '配置中...' : 'AI自動配置'}
              </button>
            </div>

            <div className="grid lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 bg-green-600 rounded-lg p-4" style={{aspectRatio: '1/1'}}>
                <svg viewBox="0 0 400 400" className="w-full h-full">
                  <path d="M 200 350 L 50 200 L 200 50 L 350 200 Z" fill="#d4a574" stroke="#fff" strokeWidth="2"/>
                  <circle cx="200" cy="200" r="180" fill="rgba(34,139,34,0.3)" stroke="#fff" strokeWidth="2"/>
                  <line x1="200" y1="350" x2="20" y2="20" stroke="#fff" strokeWidth="2"/>
                  <line x1="200" y1="350" x2="380" y2="20" stroke="#fff" strokeWidth="2"/>
                  
                  {fieldPositionData.map(position => (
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
                  {benchPlayers.map(player => (
                    <div
                      key={player.id}
                      draggable
                      onDragStart={() => handleDragStart(player)}
                      className="bg-gray-50 p-3 rounded-lg cursor-move hover:bg-gray-100 border border-gray-200"
                    >
                      <div className="font-bold text-sm">{player.name}</div>
                      <div className="text-xs text-gray-600">{player.position} | {player.throwing}投{player.batting}打</div>
                      <div className="text-xs text-gray-500 mt-1">守備:{player.defense} 肩:{player.arm}</div>
                    </div>
                  ))}
                  {benchPlayers.length === 0 && <div className="text-center py-8 text-gray-400 text-sm">全員配置済み</div>}
                </div>
              </div>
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

export default BaseballAICoach;