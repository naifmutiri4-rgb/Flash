import SwiftUI
import WebKit
import CryptoKit

extension Notification.Name {
    static let ffReload = Notification.Name("ff.reload")
    static let ffLogout = Notification.Name("ff.logout")
}

enum Theme {
    static let bg = Color(red: 11/255, green: 10/255, blue: 18/255)
    static let pink = Color(red: 1.0, green: 61/255, blue: 127/255)
    static let teal = Color(red: 0, green: 229/255, blue: 212/255)
}

@main
struct FinanceApp: App {
    var body: some Scene {
        WindowGroup { RootView().preferredColorScheme(.dark) }
    }
}

// MARK: - Stored settings (keys stay on this device)

enum Cfg {
    static let keys = ["sallaAccess", "sallaRefresh", "sallaClientId", "sallaSecret", "tiktokToken", "supUrl"]
    static func get(_ k: String) -> String { UserDefaults.standard.string(forKey: "cfg." + k) ?? "" }
    static func set(_ k: String, _ v: String) {
        UserDefaults.standard.set(v.trimmingCharacters(in: .whitespacesAndNewlines), forKey: "cfg." + k)
    }
    static let defaultApi = "https://flash-platform.naifmutiri1.workers.dev"
    static var apiBase: String {
        get { let v = get("apiBase"); return v.isEmpty ? defaultApi : v }
        set { set("apiBase", newValue.trimmingCharacters(in: CharacterSet(charactersIn: "/ \n"))) }
    }
    static var token: String { get { get("token") } set { set("token", newValue) } }
    static var userName: String { get { get("userName") } set { set("userName", newValue) } }
    static var directSalla: Bool { !get("sallaAccess").isEmpty }
    static var configured: Bool { !get("sallaAccess").isEmpty || !get("tiktokToken").isEmpty || !get("supUrl").isEmpty }
}

/// The PIN lives on this device only (salted hash).
enum PinStore {
    private static let key = "finance.pin.v1"
    static var exists: Bool { UserDefaults.standard.string(forKey: key) != nil }
    private static func hash(_ pin: String, salt: String) -> String {
        SHA256.hash(data: Data((salt + ":" + pin).utf8)).map { String(format: "%02x", $0) }.joined()
    }
    static func save(_ pin: String) {
        let salt = UUID().uuidString
        UserDefaults.standard.set(salt + ":" + hash(pin, salt: salt), forKey: key)
    }
    static func check(_ pin: String) -> Bool {
        guard let s = UserDefaults.standard.string(forKey: key) else { return false }
        let parts = s.components(separatedBy: ":")
        return parts.count == 2 && hash(pin, salt: parts[0]) == parts[1]
    }
}

// MARK: - Flash platform account (login, signup, webhook info)

enum Platform {
    struct Failure: Error { let message: String }

    static func call(_ method: String, _ path: String, _ body: [String: Any]? = nil, auth: Bool = false) async throws -> [String: Any] {
        guard let url = URL(string: Cfg.apiBase + path), !Cfg.apiBase.isEmpty else { throw Failure(message: "اكتب رابط السيرفر أول") }
        var r = URLRequest(url: url)
        r.httpMethod = method
        r.timeoutInterval = 25
        if auth { r.setValue("Bearer " + Cfg.token, forHTTPHeaderField: "Authorization") }
        if let b = body {
            r.setValue("application/json", forHTTPHeaderField: "Content-Type")
            r.httpBody = try? JSONSerialization.data(withJSONObject: b)
        }
        let data: Data, resp: URLResponse
        do { (data, resp) = try await URLSession.shared.data(for: r) }
        catch { throw Failure(message: "ما وصلت للسيرفر، تأكد من النت والرابط") }
        let j = (try? JSONSerialization.jsonObject(with: data) as? [String: Any]) ?? [:]
        let code = (resp as? HTTPURLResponse)?.statusCode ?? 0
        if code == 401 && auth { NotificationCenter.default.post(name: .ffLogout, object: nil) }
        if code >= 400 || (j["ok"] as? Bool) == false { throw Failure(message: (j["message"] as? String) ?? "صار خطأ (\(code))") }
        return j
    }
}

// MARK: - Direct connections (Salla, TikTok, suppliers). Keys never reach the web page.

actor Refresher {
    private var task: Task<Bool, Never>?
    func run(_ work: @escaping () async -> Bool) async -> Bool {
        if let t = task { return await t.value }
        let t = Task { await work() }
        task = t
        let r = await t.value
        task = nil
        return r
    }
}

final class ApiBridge: NSObject, WKScriptMessageHandlerWithReply {
    static let refresher = Refresher()

    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard let b = message.body as? [String: Any], let svc = b["svc"] as? String else {
            replyHandler(nil, "bad message"); return
        }
        if svc == "auth-expired" {
            NotificationCenter.default.post(name: .ffLogout, object: nil)
            replyHandler("{}", nil); return
        }
        Task {
            let out = await ApiBridge.perform(svc: svc, body: b)
            await MainActor.run { replyHandler(out, nil) }
        }
    }

    static func reply(_ d: [String: Any]) -> String {
        guard let data = try? JSONSerialization.data(withJSONObject: d),
              let s = String(data: data, encoding: .utf8) else {
            return "{\"ok\":false,\"code\":\"tool_error\",\"message\":\"encode\"}"
        }
        return s
    }
    static func fail(_ code: String, _ msg: String) -> String { reply(["ok": false, "code": code, "message": msg]) }
    static func done(_ status: Int, _ text: String) -> String { reply(["ok": true, "status": status, "text": text]) }

    static func send(_ req: URLRequest) async -> (Int, String) {
        do {
            let (d, r) = try await URLSession.shared.data(for: req)
            return ((r as? HTTPURLResponse)?.statusCode ?? 0, String(data: d, encoding: .utf8) ?? "")
        } catch {
            return (0, error.localizedDescription)
        }
    }

    static func refreshSalla() async -> Bool {
        await refresher.run {
            let rt = Cfg.get("sallaRefresh"), id = Cfg.get("sallaClientId"), sec = Cfg.get("sallaSecret")
            guard !rt.isEmpty, !id.isEmpty, !sec.isEmpty, let url = URL(string: "https://accounts.salla.sa/oauth2/token") else { return false }
            var r = URLRequest(url: url)
            r.httpMethod = "POST"
            r.timeoutInterval = 30
            r.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
            let form = ["grant_type": "refresh_token", "client_id": id, "client_secret": sec, "refresh_token": rt]
            let enc = { (s: String) in s.addingPercentEncoding(withAllowedCharacters: .alphanumerics) ?? "" }
            r.httpBody = form.map { "\($0.key)=\(enc($0.value))" }.joined(separator: "&").data(using: .utf8)
            let (code, text) = await send(r)
            guard code == 200, let d = text.data(using: .utf8),
                  let j = try? JSONSerialization.jsonObject(with: d) as? [String: Any],
                  let a = j["access_token"] as? String else { return false }
            Cfg.set("sallaAccess", a)
            if let n = j["refresh_token"] as? String { Cfg.set("sallaRefresh", n) }
            return true
        }
    }

    static func perform(svc: String, body b: [String: Any]) async -> String {
        let path = b["path"] as? String ?? ""
        let query = (b["query"] as? [String: Any]) ?? [:]
        let items: [URLQueryItem] = query
            .compactMap { (k, v) -> URLQueryItem? in v is NSNull ? nil : URLQueryItem(name: k, value: "\(v)") }
            .sorted { $0.name < $1.name }

        switch svc {
        case "salla":
            guard !Cfg.get("sallaAccess").isEmpty else { return fail("server_not_connected", "ما انحفظ مفتاح سلة") }
            guard var comps = URLComponents(string: "https://api.salla.dev/admin/v2" + path) else { return fail("tool_error", "bad url") }
            if !items.isEmpty { comps.queryItems = items }
            guard let url = comps.url else { return fail("tool_error", "bad url") }
            func make() -> URLRequest {
                var r = URLRequest(url: url)
                r.timeoutInterval = 40
                r.setValue("Bearer " + Cfg.get("sallaAccess"), forHTTPHeaderField: "Authorization")
                r.setValue("application/json", forHTTPHeaderField: "Accept")
                return r
            }
            var (code, text) = await send(make())
            if code == 401, await refreshSalla() { (code, text) = await send(make()) }
            return done(code, text)

        case "tiktok":
            guard !Cfg.get("tiktokToken").isEmpty else { return fail("server_not_connected", "ما انحفظ مفتاح تيك توك") }
            guard var comps = URLComponents(string: "https://business-api.tiktok.com/open_api/v1.3" + path) else { return fail("tool_error", "bad url") }
            if !items.isEmpty { comps.queryItems = items }
            guard let url = comps.url else { return fail("tool_error", "bad url") }
            var r = URLRequest(url: url)
            r.timeoutInterval = 40
            r.setValue(Cfg.get("tiktokToken"), forHTTPHeaderField: "Access-Token")
            let (code, text) = await send(r)
            return done(code, text)

        case "sup":
            guard let url = URL(string: Cfg.get("supUrl")), !Cfg.get("supUrl").isEmpty else {
                return fail("server_not_connected", "ما انحفظ رابط المزودين")
            }
            var r = URLRequest(url: url)
            r.httpMethod = "POST"
            r.timeoutInterval = 40
            r.setValue("application/json", forHTTPHeaderField: "Content-Type")
            r.setValue("application/json, text/event-stream", forHTTPHeaderField: "Accept")
            r.httpBody = (b["json"] as? String ?? "{}").data(using: .utf8)
            let (code, text) = await send(r)
            return done(code, text)

        default:
            return fail("tool_error", "unknown service")
        }
    }
}

/// Keeps the app's local database as one JSON file on the device.
final class LocalStore: NSObject, WKScriptMessageHandlerWithReply {
    static var fileURL: URL {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir.appendingPathComponent("finance-db.json")
    }

    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard let body = message.body as? [String: Any], let op = body["op"] as? String else {
            replyHandler(nil, "bad message"); return
        }
        if op == "get" {
            replyHandler(try? String(contentsOf: Self.fileURL, encoding: .utf8), nil)
        } else if op == "set", let data = body["data"] as? String {
            try? data.write(to: Self.fileURL, atomically: true, encoding: .utf8)
            replyHandler(nil, nil)
        } else {
            replyHandler(nil, "unknown op")
        }
    }
}

// MARK: - Screens

struct RootView: View {
    @Environment(\.scenePhase) private var phase
    @State private var unlocked = false
    @State private var started = false
    @State private var leftAt: Date? = nil
    @State private var showSettings = false
    @State private var signedIn = !Cfg.token.isEmpty

    var body: some View {
        ZStack {
            Theme.bg.ignoresSafeArea()
            if started && signedIn {
                FinanceWebView()
                VStack {
                    Spacer()
                    HStack {
                        Button(action: { showSettings = true }) {
                            Image(systemName: "link")
                                .font(.system(size: 16, weight: .semibold))
                                .foregroundColor(.white)
                                .frame(width: 40, height: 40)
                                .background(Color.white.opacity(0.14))
                                .clipShape(Circle())
                        }
                        .padding(14)
                        Spacer()
                    }
                }
            }
            if !signedIn {
                AuthView(onDone: { signedIn = true; unlocked = false; started = false })
            } else if !unlocked {
                LockView(onUnlock: {
                    started = true
                    unlocked = true
                })
            }
        }
        .sheet(isPresented: $showSettings) { SettingsView() }
        .onReceive(NotificationCenter.default.publisher(for: .ffLogout)) { _ in
            Cfg.token = ""; try? FileManager.default.removeItem(at: LocalStore.fileURL); started = false; unlocked = false; showSettings = false; signedIn = false
        }
        .onChange(of: phase) { newPhase in
            if newPhase == .background {
                leftAt = Date()
            } else if newPhase == .active {
                if let t = leftAt, Date().timeIntervalSince(t) > 120 { unlocked = false }
                leftAt = nil
            }
        }
    }
}

struct SettingsView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var v: [String: String] = Dictionary(uniqueKeysWithValues: Cfg.keys.map { ($0, Cfg.get($0)) })
    @State private var hook = ""
    @State private var info = ""
    @State private var hookSecret = ""
    @State private var copied = false

    var body: some View {
        NavigationView {
            Form {
                Section(header: Text("حسابي: \(Cfg.userName)")) {
                    Button("تسجيل الخروج", role: .destructive) {
                        Task { _ = try? await Platform.call("POST", "/api/logout", [:], auth: true) }
                        NotificationCenter.default.post(name: .ffLogout, object: nil)
                    }
                }
                Section(header: Text("ويب هوك سلة (الأسهل)"),
                        footer: Text("في سلة: التطبيقات ← ويب هوك ← أضف رابط. الصق الرابط واختر أحداث الطلبات (order.created وغيرها). الطلبات تنحفظ هنا وتطلع في الأرقام.")) {
                    Text(hook.isEmpty ? "جاري التحميل…" : hook).font(.system(size: 12, design: .monospaced)).textSelection(.enabled)
                    Button(copied ? "تم النسخ ✓" : "نسخ الرابط") {
                        UIPasteboard.general.string = hook; copied = true
                    }.disabled(hook.isEmpty)
                    SecureField("السر / التوكن حق الويب هوك (اختياري)", text: $hookSecret)
                        .textInputAutocapitalization(.never).disableAutocorrection(true)
                    if !info.isEmpty { Text(info).font(.caption).foregroundColor(.gray) }
                }
                Section(header: Text("سلة (ربط مباشر، اختياري)"), footer: Text("لو حطيت Access Token ما يستخدم الويب هوك. المفاتيح تنحفظ على جوالك فقط.")) {
                    field("Access Token", "sallaAccess", secure: true)
                    field("Refresh Token (للتجديد التلقائي)", "sallaRefresh", secure: true)
                    field("Client ID", "sallaClientId", secure: false)
                    field("Client Secret", "sallaSecret", secure: true)
                }
                Section(header: Text("تيك توك")) {
                    field("Access Token", "tiktokToken", secure: true)
                }
                Section(header: Text("المزودين")) {
                    field("رابط الموصل", "supUrl", secure: false)
                }
                Section {
                    Button("حفظ وتحديث الأرقام") {
                        for k in Cfg.keys { Cfg.set(k, v[k] ?? "") }
                        if !hookSecret.isEmpty { Task { _ = try? await Platform.call("PUT", "/api/webhook-secret", ["secret": hookSecret], auth: true) } }
                        NotificationCenter.default.post(name: .ffReload, object: nil)
                        dismiss()
                    }
                    .font(.system(size: 17, weight: .bold))
                }
            }
            .task {
                if let me = try? await Platform.call("GET", "/api/me", nil, auth: true) {
                    hook = (me["webhook"] as? String) ?? ""
                    let n = (me["orders"] as? Int) ?? 0
                    let last = (me["lastHook"] as? [String: Any])?["event"] as? String
                    info = "طلبات واصلة: \(n)" + (last.map { " · آخر حدث: \($0)" } ?? " · ما وصل شي للحين")
                    if (me["hasSecret"] as? Bool) == true { hookSecret = "" }
                }
            }
            .navigationTitle("الربط")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("إغلاق") { dismiss() } }
            }
        }
        .preferredColorScheme(.dark)
    }

    private func field(_ title: String, _ key: String, secure: Bool) -> some View {
        let binding = Binding<String>(get: { v[key] ?? "" }, set: { v[key] = $0 })
        return VStack(alignment: .leading, spacing: 4) {
            Text(title).font(.caption).foregroundColor(.gray)
            if secure {
                SecureField("الصقه هنا", text: binding)
                    .textInputAutocapitalization(.never).disableAutocorrection(true)
            } else {
                TextField("الصقه هنا", text: binding)
                    .textInputAutocapitalization(.never).disableAutocorrection(true)
            }
        }
    }
}

struct AuthView: View {
    let onDone: () -> Void
    @State private var signup = false
    @State private var name = ""
    @State private var email = ""
    @State private var password = ""
    @State private var server = Cfg.apiBase
    @State private var busy = false
    @State private var message = ""

    var body: some View {
        ZStack {
            Theme.bg.ignoresSafeArea()
            ScrollView {
                VStack(spacing: 14) {
                    Image("Logo").resizable().scaledToFit().frame(width: 84, height: 84).clipShape(RoundedRectangle(cornerRadius: 20)).padding(.top, 40)
                    Text("فلاش ستور المالية").font(.system(size: 24, weight: .heavy))
                    Text(signup ? "سوّ حسابك وابدأ" : "سجّل دخول").font(.system(size: 17, weight: .bold)).foregroundColor(.gray)
                    if signup { box("الاسم", $name) }
                    box("الإيميل", $email, keyboard: .emailAddress)
                    box("كلمة السر", $password, secure: true)
                    Text(message).font(.system(size: 14)).foregroundColor(Theme.pink).multilineTextAlignment(.center)
                    Button(action: go) {
                        Text(busy ? "لحظة…" : (signup ? "إنشاء الحساب" : "دخول")).font(.system(size: 18, weight: .bold)).foregroundColor(.white)
                            .frame(maxWidth: .infinity).padding(.vertical, 14).background(Theme.pink).clipShape(RoundedRectangle(cornerRadius: 14))
                    }.disabled(busy)
                    Button(signup ? "عندي حساب، دخول" : "مستخدم جديد؟ سوّ حساب") { signup.toggle(); message = "" }
                        .font(.system(size: 15)).foregroundColor(Theme.teal)
                }
                .padding(.horizontal, 22)
                .environment(\.layoutDirection, .rightToLeft)
            }
        }
    }

    private func box(_ title: String, _ text: Binding<String>, secure: Bool = false, keyboard: UIKeyboardType = .default) -> some View {
        Group {
            if secure { SecureField(title, text: text) } else { TextField(title, text: text).keyboardType(keyboard) }
        }
        .textInputAutocapitalization(.never).disableAutocorrection(true)
        .padding(14).background(Color.white.opacity(0.08)).clipShape(RoundedRectangle(cornerRadius: 12))
    }

    private func go() {
        message = ""
        Cfg.apiBase = server
        busy = true
        Task {
            defer { busy = false }
            do {
                let body: [String: Any] = signup ? ["name": name, "email": email, "password": password] : ["email": email, "password": password]
                let r = try await Platform.call("POST", signup ? "/api/signup" : "/api/login", body)
                Cfg.token = (r["token"] as? String) ?? ""
                Cfg.userName = (r["name"] as? String) ?? ""
                onDone()
            } catch let e as Platform.Failure { message = e.message }
            catch { message = "صار خطأ" }
        }
    }
}

struct LockView: View {
    let onUnlock: () -> Void
    @State private var entry = ""
    @State private var firstEntry: String? = nil
    @State private var message = ""
    @State private var fails = 0
    @State private var lockedUntil = Date.distantPast

    private let keys: [[String]] = [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["", "0", "⌫"]]

    private var title: String {
        if PinStore.exists { return "أهلًا فيك!" }
        return firstEntry == nil ? "اختر رمزك السري" : "أعد كتابة الرمز"
    }
    private var subtitle: String {
        PinStore.exists ? "ادخل رمزك عشان تكمل" : "٤ أرقام، تحميك بس على هذا الجهاز"
    }

    var body: some View {
        GeometryReader { geo in
            content(small: geo.size.height < 700)
        }
    }

    private func content(small: Bool) -> some View {
        ZStack {
            Theme.bg.ignoresSafeArea()
            VStack(spacing: small ? 8 : 18) {
                Spacer(minLength: 4)
                Image("Logo").resizable().scaledToFit().frame(width: small ? 56 : 96, height: small ? 56 : 96)
                    .clipShape(RoundedRectangle(cornerRadius: 22))
                Text("فلاش ستور المالية").font(.system(size: small ? 20 : 26, weight: .heavy))
                Text(title).font(.system(size: small ? 16 : 20, weight: .bold)).padding(.top, small ? 0 : 6)
                Text(subtitle).font(.system(size: 14)).foregroundColor(.gray)
                HStack(spacing: 14) {
                    ForEach(0..<4, id: \.self) { i in
                        Circle().fill(i < entry.count ? Theme.pink : Color.white.opacity(0.15))
                            .frame(width: 16, height: 16)
                    }
                }.padding(.vertical, 8)
                Text(message).font(.system(size: 14)).foregroundColor(Theme.pink).frame(height: 20)
                VStack(spacing: small ? 8 : 12) {
                    ForEach(keys, id: \.self) { row in
                        HStack(spacing: small ? 14 : 18) {
                            ForEach(row, id: \.self) { k in keyButton(k, size: small ? 54 : 76) }
                        }
                    }
                }
                Spacer(minLength: 4)
            }
            .environment(\.layoutDirection, .rightToLeft)
        }
    }

    @ViewBuilder private func keyButton(_ k: String, size: CGFloat) -> some View {
        if k.isEmpty {
            Color.clear.frame(width: size, height: size)
        } else {
            Button(action: { tap(k) }) {
                Text(k).font(.system(size: size * 0.37, weight: .semibold)).foregroundColor(.white)
                    .frame(width: size, height: size)
                    .background(Color.white.opacity(0.08)).clipShape(Circle())
            }
        }
    }

    private func tap(_ k: String) {
        message = ""
        if k == "⌫" { if !entry.isEmpty { entry.removeLast() }; return }
        guard entry.count < 4 else { return }
        entry += k
        if entry.count == 4 { DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) { submit() } }
    }

    private func submit() {
        let haptic = UINotificationFeedbackGenerator()
        if PinStore.exists {
            if Date() < lockedUntil {
                message = "انتظر شوي وجرّب"; entry = ""; return
            }
            if PinStore.check(entry) {
                haptic.notificationOccurred(.success); onUnlock()
            } else {
                haptic.notificationOccurred(.error); fails += 1
                if fails >= 5 { lockedUntil = Date().addingTimeInterval(30); fails = 0; message = "محاولات كثيرة، انتظر ٣٠ ثانية" }
                else { message = "الرمز غلط" }
            }
            entry = ""
        } else if firstEntry == nil {
            firstEntry = entry; entry = ""
        } else if firstEntry == entry {
            PinStore.save(entry); haptic.notificationOccurred(.success); onUnlock()
        } else {
            message = "الرمزين ما تطابقوا، جرّب من جديد"; firstEntry = nil; entry = ""
        }
    }
}

// MARK: - The finance page (bundled with the app, no Claude)

struct FinanceWebView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    final class Coordinator: NSObject {
        weak var web: WKWebView?
        var token: NSObjectProtocol?
        deinit { if let t = token { NotificationCenter.default.removeObserver(t) } }
    }

    func makeUIView(context: Context) -> WKWebView {
        let cfg = WKWebViewConfiguration()
        cfg.allowsInlineMediaPlayback = true
        cfg.userContentController.addScriptMessageHandler(LocalStore(), contentWorld: .page, name: "store")
        cfg.userContentController.addScriptMessageHandler(ApiBridge(), contentWorld: .page, name: "api")
        let ff: [String: Any] = ["api": Cfg.apiBase, "token": Cfg.token, "directSalla": Cfg.directSalla]
        if let d = try? JSONSerialization.data(withJSONObject: ff), let js = String(data: d, encoding: .utf8) {
            cfg.userContentController.addUserScript(WKUserScript(source: "window.__FF=" + js + ";", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        let web = WKWebView(frame: .zero, configuration: cfg)
        web.isOpaque = false
        let bg = UIColor(red: 11/255, green: 10/255, blue: 18/255, alpha: 1)
        web.backgroundColor = bg
        web.scrollView.backgroundColor = bg
        context.coordinator.web = web
        context.coordinator.token = NotificationCenter.default.addObserver(forName: .ffReload, object: nil, queue: .main) { [weak web] _ in
            web?.reload()
        }
        if let page = Bundle.main.url(forResource: "index", withExtension: "html") {
            web.loadFileURL(page, allowingReadAccessTo: Bundle.main.bundleURL)
        }
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}
