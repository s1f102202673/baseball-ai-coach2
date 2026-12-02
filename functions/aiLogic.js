'use strict';

// ============================================================
// AI ロジック（純粋関数）: 利用上限・プロンプト組み立て・応答解析
// Firebase や OpenAI に依存しない部分を切り出してテスト可能にしている。
// ============================================================

// 既定モデル（安価なモデルを既定にする。単価は変動するため目安）
const AI_MODEL = 'gpt-4o-mini';

// チームごとの月間AI利用上限（回）。変更する場合はここを書き換えて再デプロイ。
const MONTHLY_AI_LIMIT = 200;

// 利用カウンタのドキュメントID（YYYY-MM）
const usageDocId = (date) => {
  const d = date instanceof Date ? date : new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  return y + '-' + m;
};

// 上限チェック: 現在の利用回数が上限以上なら true
const isOverLimit = (currentCount, limit) => {
  const lim = typeof limit === 'number' && limit > 0 ? limit : MONTHLY_AI_LIMIT;
  return (Number(currentCount) || 0) >= lim;
};

const sanitizeHistory = (messages) => {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-20)
    .map(m => ({ role: m.role, content: m.content.slice(0, 4000) }));
};

const CHAT_SYSTEM_PROMPT = 'あなたは経験豊富な野球の監督・コーチです。練習メニューの提案、戦略立案、守備シフトの最適化など、チーム強化のための具体的なアドバイスを提供してください。';

const buildChatMessages = (history) => [
  { role: 'system', content: CHAT_SYSTEM_PROMPT },
  ...sanitizeHistory(history)
];

const buildStrategyMessages = (strategyType, situation) => {
  const s = situation || {};
  const runnersText = s.runnersText || 'なし';
  return [
    { role: 'system', content: 'あなたは' + (strategyType || '野球') + 'を専門とする野球の戦略コーチです。' },
    {
      role: 'user',
      content: '状況: ' + (s.inning || 1) + '回、' + (s.outs || 0) + 'アウト、点差' + (s.scoreDiff || 0) + '、走者' + runnersText + '\n\n'
        + (strategyType || '') + 'に基づく作戦（バント、盗塁、ヒットエンドランなど）を3つ提案してください。'
    }
  ];
};

const buildAutoLineupMessages = (players) => {
  const list = Array.isArray(players) ? players : [];
  const lines = list.map((p, i) => i + ': ' + (p.name || '') + ' - ' + (p.position || '')
    + ((p.subPositions || []).length ? '（サブ:' + p.subPositions.join('・') + '）' : '')
    + ', 守備:' + (p.defense || '') + ', 肩:' + (p.arm || '') + ', 俊敏性:' + (p.speed || '')).join('\n');
  return [
    { role: 'system', content: '選手の能力を分析し、最適な守備位置を提案してください。JSONフォーマットで回答してください。' },
    {
      role: 'user',
      content: '選手リスト:\n' + lines + '\n\nJSON形式で回答: {"P": 0, "C": 1, "1B": 2, "2B": 3, "3B": 4, "SS": 5, "LF": 6, "CF": 7, "RF": 8}'
    }
  ];
};

// AI応答から守備配置JSONを取り出す（フロント側でも同じ抽出を行う）
const parseLineupJson = (content) => {
  if (typeof content !== 'string') return null;
  const m = content.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch (e) { return null; }
};

module.exports = {
  AI_MODEL,
  MONTHLY_AI_LIMIT,
  usageDocId,
  isOverLimit,
  sanitizeHistory,
  buildChatMessages,
  buildStrategyMessages,
  buildAutoLineupMessages,
  parseLineupJson
};
