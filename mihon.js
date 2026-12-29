// 見本：URL の終わりに ?mihon を付けると、記録を残さずに さわって試せる（閉じると元に戻る。名前も金額も作りもの）
export function mihon() {
  const y = new Date().getFullYear(), d = { "settings/names": { a: "ひつじ", b: "ライオン" } };
  const add = (id, type, name, amount, date, at) => { d["entries/" + id] = { kid: "a", type, name, amount, date, at }; };
  add("s1", "got", "おじさん", 5000, y + "-01-01", 1);
  add("s2", "use", "おもちゃ", 1500, y + "-01-02", 2);
  add("s3", "in", "", 3000, y + "-01-03", 3);
  let h = null;
  const m = { fresh: true, saving: false };
  const rows = c => Object.entries(d).filter(([p]) => p.startsWith(c + "/")).map(([p, data]) => ({ id: p.slice(c.length + 1), data }));
  const send = () => { h?.names(d["settings/names"], m); h?.thanks(rows("thanks"), m); h?.entries(rows("entries"), m); };
  return {
    banner: "見本：記録は残りません",
    onUser: f => f(true), login: async () => {}, logout: async () => {},
    run: async ops => { for (const [p, v] of ops) v ? d[p] = v : delete d[p]; send(); },
    listen: x => { h = x; send(); return () => { h = null; }; }
  };
}
