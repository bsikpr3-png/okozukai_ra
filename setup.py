#!/usr/bin/env python3
"""お年玉アプリの Firebase 設定（Cloud Shell で本人が実行する）

すること：自己登録の停止、家族用ユーザーの作成、Firestore の作成、ルールの反映、ウェブアプリの登録
しないこと：支払いの登録、有料プランへの変更、何かを消すこと
済んだ項目は飛ばすので、途中で止まっても同じ1行をもう一度実行すればよい。
合言葉とログイン情報は、画面にもファイルにも出さない。
"""
import getpass, json, subprocess, sys, time, urllib.error, urllib.parse, urllib.request, warnings

PROJECT = "okozukai-ra"
FAMILY = "otoshidama@example.com"  # store.js と firestore.rules と同じ文字
REGION = "asia-northeast1"         # 東京。あとから変えられない
APP = "otoshidama"

FIREBASE = "https://firebase.googleapis.com/v1beta1/"
AUTH = "https://identitytoolkit.googleapis.com/"
STORE = "https://firestore.googleapis.com/v1/"
RULES_API = "https://firebaserules.googleapis.com/v1/"

RULES = """\
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 合言葉で入った家族だけ
    function family() {
      return request.auth != null
        && request.auth.token.email == 'otoshidama@example.com'
        && request.auth.token.firebase.sign_in_provider == 'password';
    }
    function text(v, max) { return v is string && v.size() <= max; }

    match /entries/{id} {
      allow read, delete: if family();
      allow create, update: if family()
        && request.resource.data.keys().hasOnly(['kid', 'type', 'name', 'amount', 'date', 'at'])
        && request.resource.data.kid in ['a', 'b']
        && request.resource.data.type in ['got', 'use', 'in', 'out']
        && text(request.resource.data.name, 20)
        && request.resource.data.amount is int
        && request.resource.data.amount > 0 && request.resource.data.amount < 10000000
        && request.resource.data.date.matches('[0-9]{4}-[0-9]{2}-[0-9]{2}')
        && request.resource.data.at is number;
    }
    match /thanks/{id} {
      allow read, delete: if family();
      allow create, update: if family()
        && request.resource.data.keys().hasOnly(['year', 'name', 'orei', 'kaeshi'])
        && request.resource.data.year is int
        && text(request.resource.data.name, 20)
        && request.resource.data.orei is bool
        && request.resource.data.kaeshi in ['', 'done', 'none'];
    }
    match /settings/names {
      allow read: if family();
      allow write: if family()
        && request.resource.data.keys().hasOnly(['a', 'b'])
        && text(request.resource.data.a, 8) && text(request.resource.data.b, 8);
    }
    // ここに無い場所は、だれも読み書きできない
  }
}
"""


class Stop(Exception):
    """ここで止めて、理由を伝える"""


class ApiError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status, self.message = status, message


def run(*cmd):
    try:
        return subprocess.run(cmd, check=True, capture_output=True, text=True).stdout.strip()
    except FileNotFoundError:
        raise Stop("gcloud が見つかりません。Cloud Shell の中で実行してください。")
    except subprocess.CalledProcessError as e:
        raise Stop("gcloud が止まりました：\n" + (e.stderr or "").strip()[-600:])


def request(method, url, body=None, token=None):
    head = {"Content-Type": "application/json"}
    if token:
        head["Authorization"] = "Bearer " + token
    if token is TOKEN:
        head["X-Goog-User-Project"] = PROJECT
    data = None if body is None else json.dumps(body).encode()
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data, head, method=method), timeout=60) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        try:
            message = json.loads(e.read())["error"]["message"]
        except Exception:
            message = str(e.reason)
        raise ApiError(e.code, message) from None
    except urllib.error.URLError as e:
        raise ApiError(0, "通信できません：" + str(e.reason)) from None


TOKEN = None


def api(method, url, body=None, missing=False):
    """本人の権限で呼ぶ。使えるようにした直後の「まだ有効でない」は少し待ってやり直す"""
    for left in range(12, -1, -1):
        try:
            return request(method, url, body, TOKEN)
        except ApiError as e:
            if e.status == 404 and missing:
                return None
            if "billing" in e.message.lower():
                raise Stop("支払いの登録を求められたので、ここで止めました。登録はしていません。\n理由：" + e.message)
            if left and e.status == 403 and ("has not been used" in e.message or "is disabled" in e.message):
                time.sleep(10)
                continue
            raise


def wait(base, op):
    """時間のかかる作業が終わるまで待つ（最長5分）"""
    for _ in range(100):
        if op.get("done"):
            if "error" in op:
                raise ApiError(0, op["error"].get("message", "理由は不明"))
            return op.get("response", {})
        time.sleep(3)
        op = api("GET", base + op["name"])
    raise Stop("時間がかかっています。数分おいて、もう一度実行してください。")


def check_project():
    try:
        p = api("GET", FIREBASE + "projects/" + PROJECT)
    except ApiError as e:
        if e.status in (403, 404):
            raise Stop(f"{PROJECT} を開けません。Firebase を作ったアカウントか確かめてください。\n理由：" + e.message)
        raise
    if p.get("projectId") != PROJECT:
        raise Stop("別のプロジェクトが返ってきたので止めました。")


def close_signup():
    url = AUTH + f"v2/projects/{PROJECT}/config"
    c = api("GET", url)
    if not c.get("signIn", {}).get("email", {}).get("enabled"):
        raise Stop("「メール / パスワード」のログインがまだ有効ではありません。Authentication で有効にしてください。")
    if c.get("client", {}).get("permissions", {}).get("disabledUserSignup"):
        return "済んでいます"
    try:
        c = api("PATCH", url + "?updateMask=client.permissions.disabledUserSignup",
                {"client": {"permissions": {"disabledUserSignup": True}}})
    except ApiError as e:
        c, why = {}, e.message
    else:
        why = "反映されませんでした"
    if not c.get("client", {}).get("permissions", {}).get("disabledUserSignup"):
        return ("まだ止まっていません（" + why + "）。\n   記録は次のルールで守られるので、先へ進みます。"
                "あとで Authentication の「設定」→「ユーザー アクション」で「作成（登録）」を外してください。")
    return "止めました"


def ask_secret():
    print("\n   家族の合言葉を決めて入れてください。半角の英字・数字・記号で12文字以上です。")
    print("   入力しても画面には何も出ません。入れたら Enter を押してください。")
    warnings.simplefilter("error", getpass.GetPassWarning)  # 画面に出てしまう環境なら止める
    for _ in range(5):
        try:
            a = getpass.getpass("   合言葉：")
            if len(a) < 12:
                print("   12文字以上にしてください。")
            elif len(a) > 100:
                print("   100文字以内にしてください。")
            elif not all("!" <= ch <= "~" for ch in a):
                print("   全角文字と空白は使えません。半角で入れてください。")
            elif a != getpass.getpass("   もう一度："):
                print("   2回の入力が違いました。最初からお願いします。")
            else:
                return a
        except (getpass.GetPassWarning, EOFError):
            raise Stop("合言葉を隠して入力できない画面なので止めました。")
    raise Stop("合言葉が決まらなかったので止めました。もう一度実行してください。")


def family_user():
    found = api("POST", AUTH + f"v1/projects/{PROJECT}/accounts:lookup", {"email": [FAMILY]})
    if found.get("users"):
        return "済んでいます（合言葉は前に決めたまま）", None
    secret = ask_secret()
    api("POST", AUTH + f"v1/projects/{PROJECT}/accounts", {"email": FAMILY, "password": secret})
    return "作りました", secret


def database():
    url = STORE + f"projects/{PROJECT}/databases"
    db = api("GET", url + "/(default)", missing=True)
    if db is None:
        try:
            wait(STORE, api("POST", url + "?databaseId=(default)",
                            {"type": "FIRESTORE_NATIVE", "locationId": REGION, "databaseEdition": "STANDARD"}))
        except Stop as e:
            raise Stop(f"{e}\nFirebase の画面の Firestore Database で「データベースの作成」を押し、"
                       "Standard、asia-northeast1（東京）、本番環境モードで作ってから、もう一度実行してください。")
        return "東京に作りました"
    if db.get("type") != "FIRESTORE_NATIVE" or db.get("databaseEdition", "STANDARD") != "STANDARD":
        raise Stop("別の種類のデータベースがすでにあります。何も変えずに止めました。")
    return "済んでいます（場所：" + db.get("locationId", "不明") + "）"


def rules():
    release = f"projects/{PROJECT}/releases/cloud.firestore"
    now = api("GET", RULES_API + release, missing=True)
    if now:
        files = api("GET", RULES_API + now["rulesetName"]).get("source", {}).get("files", [])
        if [f.get("content") for f in files] == [RULES]:
            return "済んでいます"
    made = api("POST", RULES_API + f"projects/{PROJECT}/rulesets",
               {"source": {"files": [{"name": "firestore.rules", "content": RULES}]}})["name"]
    body = {"name": release, "rulesetName": made}
    if now:
        api("PATCH", RULES_API + release, {"release": body})
    else:
        api("POST", RULES_API + f"projects/{PROJECT}/releases", body)
    return "反映しました"


def web_app():
    url = FIREBASE + f"projects/{PROJECT}/webApps"
    apps = api("GET", url).get("apps", [])
    app = next((a for a in apps if a.get("displayName") == APP), apps[0] if apps else None)
    done = "済んでいます"
    if app is None:
        app, done = wait(FIREBASE, api("POST", url, {"displayName": APP})), "登録しました"
    got = api("GET", url + "/" + app["appId"] + "/config")
    keys = ("apiKey", "authDomain", "projectId", "storageBucket", "messagingSenderId", "appId")
    return done, {k: got[k] for k in keys if got.get(k)}


def guard(config, secret):
    """合言葉なしでは読めず、合言葉があれば読めることを、アプリと同じ入口で確かめる"""
    key = "?key=" + urllib.parse.quote(config["apiKey"])
    page = STORE + f"projects/{PROJECT}/databases/(default)/documents/entries" + key + "&pageSize=1"
    try:
        request("GET", page)
        raise Stop("合言葉なしで読めてしまいました。アプリはまだ使わず、この画面のことを知らせてください。")
    except ApiError as e:
        if e.status != 403:
            return "確かめられませんでした（" + e.message + "）"
    if not secret:
        return "合言葉なしでは読めません"
    try:
        me = request("POST", AUTH + "v1/accounts:signInWithPassword" + key,
                     {"email": FAMILY, "password": secret, "returnSecureToken": True})["idToken"]
    except ApiError as e:
        return "合言葉なしでは読めません。合言葉で入る確認はできませんでした（" + e.message + "）"
    for left in range(9, -1, -1):  # ルールが行きわたるまで少しかかる
        try:
            request("GET", page, token=me)
            return "合言葉なしでは読めず、合言葉があれば読めます"
        except ApiError as e:
            if not left:
                return "合言葉なしでは読めません。合言葉があっても読めませんでした（" + e.message + "）"
            time.sleep(6)


def main():
    global TOKEN
    print(f"お年玉アプリの Firebase 設定\n対象のプロジェクト：{PROJECT}\n")
    print("支払いの登録はせず、何も消しません。")
    if input("この内容で進めるなら y を入れて Enter：").strip().lower() not in ("y", "ｙ"):
        raise Stop("何も変えずに終わりました。")
    print("\n準備しています。「Cloud Shell の承認」が出たら「承認」を押してください。")
    TOKEN = run("gcloud", "auth", "print-access-token")
    check_project()
    run("gcloud", "services", "enable", "firestore.googleapis.com", "firebaserules.googleapis.com",
        "identitytoolkit.googleapis.com", "--project=" + PROJECT, "--quiet")
    say = lambda n, name, text: print(f"{n}/6 {name}：{text}", flush=True)
    say(1, "知らない人の自己登録", close_signup())
    text, secret = family_user()
    say(2, "家族用ユーザー", text)
    say(3, "データベース", database())
    say(4, "守りのルール", rules())
    text, config = web_app()
    say(5, "ウェブアプリ", text)
    say(6, "守りの確認", guard(config, secret))
    print("\n終わりました。下の { から } までをコピーして、Claude に送ってください。")
    print("（公開されてもよい値です。合言葉は入っていません）\n")
    print(json.dumps(config, indent=2))


if __name__ == "__main__":
    try:
        main()
    except Stop as e:
        sys.exit("\n止まりました。" + str(e))
    except ApiError as e:
        sys.exit(f"\n止まりました。\n理由：{e.message}（{e.status}）\n済んだ項目はそのままです。もう一度実行すると続きから始まります。")
    except (KeyboardInterrupt, EOFError):
        sys.exit("\n途中でやめました。もう一度実行すると続きから始まります。")
