// 保存先：Firebase（Cloud Firestore ＋ Authentication）。画面は window.otoStore だけを使う。
import { firebaseConfig } from "./config.js";
import { mihon } from "./mihon.js";
import { initializeApp } from "./lib/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "./lib/firebase-auth.js";
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  collection, doc, onSnapshot, writeBatch, terminate, clearIndexedDbPersistence,
  disableNetwork, enableNetwork
} from "./lib/firebase-firestore.js";

// 家族で1つの利用者。合言葉がこの利用者のパスワードになる（firestore.rules と同じ文字にする）
const FAMILY = "otoshidama@example.com";

function firebaseStore(config) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  // 電波がない間も見られて、書いた記録は端末にためて後で届ける
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
  });
  const meta = s => ({ fresh: !s.metadata.fromCache, saving: s.metadata.hasPendingWrites });
  return {
    app, auth, db,
    onUser: cb => onAuthStateChanged(auth, u => cb(!!u)),
    login: pass => signInWithEmailAndPassword(auth, FAMILY, pass),
    async logout(wipe) {
      await signOut(auth);
      if (wipe) {
        await terminate(db);
        await clearIndexedDbPersistence(db).catch(() => {});
        location.reload();
      }
    },
    run(ops) { // まとめて書く。全部入るか、全部入らないか
      const b = writeBatch(db);
      for (const [path, data] of ops) data ? b.set(doc(db, path), data) : b.delete(doc(db, path));
      return b.commit();
    },
    listen(h) {
      const all = { includeMetadataChanges: true };
      // 電波が戻ったあと、つなぎ直しが黙って止まることがまれにある。長く落ち着かなければつなぎ直す
      const state = {};
      let timer = 0, wait = 8000;
      const watch = (key, m) => {
        state[key] = m;
        clearTimeout(timer);
        if (Object.values(state).every(x => x.fresh && !x.saving)) { wait = 8000; return m; }
        timer = setTimeout(() => {
          wait = Math.min(wait * 2, 64000);
          if (navigator.onLine !== false) disableNetwork(db).then(() => enableNetwork(db)).catch(() => {});
          else watch(key, state[key]);
        }, wait);
        return m;
      };
      const fail = e => h.fail(e.code);
      const rows = s => s.docs.map(d => ({ id: d.id, data: d.data() }));
      const offs = [
        onSnapshot(collection(db, "entries"), all, s => h.entries(rows(s), watch("entries", meta(s))), fail),
        onSnapshot(collection(db, "thanks"), all, s => h.thanks(rows(s), watch("thanks", meta(s))), fail),
        onSnapshot(doc(db, "settings/names"), all, s => h.names(s.exists() ? s.data() : null, watch("names", meta(s))), fail)
      ];
      return () => { clearTimeout(timer); offs.forEach(f => f()); };
    }
  };
}

window.otoStore = location.search === "?mihon" ? mihon() : firebaseConfig.apiKey
  ? firebaseStore(firebaseConfig)
  : { error: "まだ じゅんびちゅうです。" };
