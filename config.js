// Firebase の設定値。ここだけ書きかえれば動きます。
// この値は公開されても大丈夫なもの（鍵ではなく宛先）。守りは firestore.rules と合言葉がします。
// パスワード・合言葉・秘密鍵は、ぜったいにここへ書かないこと。
export const firebaseConfig = {
  apiKey: "AIzaSyBjfwQ_fOd6S5gOxH8jfwpXkZsscLladRc",
  authDomain: "okozukai-ra.firebaseapp.com",
  projectId: "okozukai-ra",
  storageBucket: "okozukai-ra.firebasestorage.app",
  messagingSenderId: "730331487311",
  appId: "1:730331487311:web:ebcfe6b0f503177083de3a"
};
