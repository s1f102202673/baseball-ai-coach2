// ============================================================
// Firebase 設定（記入例）
// ------------------------------------------------------------
// 手順書 FIREBASE_SETUP.md の手順で Firebase プロジェクトを作り、
// ウェブアプリ登録時に表示される設定値をここへ貼り付けてください。
// YOUR_ のまま（未設定）の場合は、アプリは自動的に「ローカルモード」
// （この端末の localStorage のみ）で動作し、クラウド機能は無効になります。
//
// ※ この apiKey は Firebase の公開識別子で、OpenAI のような秘密キー
//    ではありません。データの保護は firestore.rules 側で行います。
// ============================================================
window.FIREBASE_CONFIG = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  appId: 'YOUR_APP_ID'
};
