'use strict';

// ============================================================
// 野球AIコーチ Cloud Functions（Phase 2: AIのサーバー経由化）
// ------------------------------------------------------------
// - フロントからは httpsCallable で呼ぶ: aiChat / aiStrategy / aiAutoLineup
// - OpenAI APIキーはサーバー側だけに置く:
//     firebase functions:secrets:set OPENAI_API_KEY
//   で登録したシークレット（または環境変数 OPENAI_API_KEY）から読む。
//   コードやリポジトリに実キーを書かないこと。
// - 未設定の場合は「AI未設定」という明確なエラーを返す。
// - 呼び出しには「ログイン済み」かつ「そのチームのメンバー」を必須とし、
//   チームごとの月間利用回数を数えて上限を超えたら止める。
// ============================================================

const functions = require('firebase-functions');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');
const logic = require('./aiLogic');

admin.initializeApp();
const db = admin.firestore();

const openaiApiKey = defineSecret('OPENAI_API_KEY');

const getOpenAiKey = () => {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;
  try {
    const v = openaiApiKey.value();
    if (v) return v;
  } catch (e) { /* シークレット未登録時は例外になる */ }
  return '';
};

const requireAiConfigured = () => {
  const key = getOpenAiKey();
  if (!key) {
    throw new functions.https.HttpsError(
      'failed-precondition',
      'AI未設定：管理者がサーバーにOpenAI APIキーを設定していません'
    );
  }
  return key;
};

const requireMember = async (teamId, uid) => {
  if (!teamId || typeof teamId !== 'string') {
    throw new functions.https.HttpsError('invalid-argument', 'teamId が必要です');
  }
  const memberSnap = await db.collection('teams').doc(teamId).collection('members').doc(uid).get();
  if (!memberSnap.exists) {
    throw new functions.https.HttpsError('permission-denied', 'このチームのメンバーではありません');
  }
};

// 月間カウンタを確認し、上限内なら1つ進める（トランザクション）
const consumeUsage = async (teamId) => {
  const usageRef = db.collection('teams').doc(teamId).collection('usage').doc(logic.usageDocId(new Date()));
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(usageRef);
    const count = snap.exists ? (snap.data().count || 0) : 0;
    if (logic.isOverLimit(count)) {
      throw new functions.https.HttpsError(
        'resource-exhausted',
        'AIの月間利用上限（' + logic.MONTHLY_AI_LIMIT + '回）に達しました'
      );
    }
    tx.set(usageRef, { count: count + 1, updatedAt: Date.now() }, { merge: true });
  });
};

// 共通の前処理: 認証 → APIキー確認 → メンバー確認 → 利用カウント
const prepare = async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'ログインが必要です');
  }
  const apiKey = requireAiConfigured();
  const teamId = data && data.teamId;
  await requireMember(teamId, context.auth.uid);
  await consumeUsage(teamId);
  return { apiKey, teamId };
};

const callOpenAI = async (apiKey, messages, maxTokens) => {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + apiKey
    },
    body: JSON.stringify({
      model: logic.AI_MODEL,
      messages,
      max_tokens: maxTokens || 1000
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (data && data.error && data.error.message) || ('OpenAI API error: ' + res.status);
    throw new functions.https.HttpsError('internal', msg);
  }
  const content = data && data.choices && data.choices[0] && data.choices[0].message
    ? data.choices[0].message.content : '';
  return content || '';
};

const runWithSecret = { secrets: [openaiApiKey] };

// AI相談
exports.aiChat = functions.runWith(runWithSecret).https.onCall(async (data, context) => {
  const { apiKey } = await prepare(data, context);
  const content = await callOpenAI(apiKey, logic.buildChatMessages(data && data.messages), 1000);
  return { content };
});

// 戦略分析
exports.aiStrategy = functions.runWith(runWithSecret).https.onCall(async (data, context) => {
  const { apiKey } = await prepare(data, context);
  const content = await callOpenAI(apiKey, logic.buildStrategyMessages(data && data.strategyType, data && data.situation), 1000);
  return { content };
});

// OpenAI版 自動配置（応答はJSON文字列。配置への変換はフロント側で行う）
exports.aiAutoLineup = functions.runWith(runWithSecret).https.onCall(async (data, context) => {
  const { apiKey } = await prepare(data, context);
  const content = await callOpenAI(apiKey, logic.buildAutoLineupMessages(data && data.players), 500);
  return { content };
});
