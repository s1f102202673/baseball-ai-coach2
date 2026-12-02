// ============================================================
// Firebase 設定
// ------------------------------------------------------------
// 2026-12-02 に Firebase プロジェクト「baseball-ai-coach2」を作成し、
// ウェブアプリ登録時の設定値を貼り付け済み。
// YOUR_ のまま（未設定）の場合は、アプリは自動的に「ローカルモード」
// （この端末の localStorage のみ）で動作し、クラウド機能は無効になります。
//
// ※ この apiKey は Firebase の公開識別子で、OpenAI のような秘密キー
//    ではありません。データの保護は firestore.rules 側で行います。
// ============================================================
window.FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDD1lEX23pZn-qZFAusSpj2UZjd4bfrwCQ',
  authDomain: 'baseball-ai-coach2.firebaseapp.com',
  projectId: 'baseball-ai-coach2',
  appId: '1:734864996783:web:1ec1baf91605b62d51d75a'
};
