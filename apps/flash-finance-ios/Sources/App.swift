import SwiftUI
import WebKit
import CryptoKit
import LocalAuthentication

extension Notification.Name {
    static let ffReload = Notification.Name("ff.reload")
    static let ffLogout = Notification.Name("ff.logout")
    static let ffOpenSettings = Notification.Name("ff.open-settings")
}

enum Theme {
    static let bg = Color(red: 10/255, green: 14/255, blue: 21/255)
    static let card = Color(red: 18/255, green: 24/255, blue: 36/255)
    static let field = Color(red: 24/255, green: 32/255, blue: 48/255)
    static let line = Color.white.opacity(0.08)
    static let brand = Color(red: 210/255, green: 74/255, blue: 124/255)
    static let brandDeep = Color(red: 150/255, green: 52/255, blue: 92/255)
    static let muted = Color(red: 123/255, green: 134/255, blue: 152/255)
    static let danger = Color(red: 229/255, green: 72/255, blue: 77/255)
    static let ok = Color(red: 59/255, green: 174/255, blue: 134/255)
    static let warn = Color(red: 201/255, green: 154/255, blue: 69/255)
    static let uiBg = UIColor(red: 10/255, green: 14/255, blue: 21/255, alpha: 1)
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
        if svc == "open-settings" {
            NotificationCenter.default.post(name: .ffOpenSettings, object: nil)
            replyHandler("{}", nil); return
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
                FinanceWebView().ignoresSafeArea(.container, edges: .bottom)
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
        .onReceive(NotificationCenter.default.publisher(for: .ffOpenSettings)) { _ in showSettings = true }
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
        .tint(Theme.brand)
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

// MARK: - Shared brand pieces

struct BrandMark: View {
    var size: CGFloat = 72
    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: size * 0.28, style: .continuous)
                .fill(LinearGradient(colors: [Theme.brand, Theme.brandDeep], startPoint: .topLeading, endPoint: .bottomTrailing))
            Image(systemName: "bolt.fill").font(.system(size: size * 0.44, weight: .bold)).foregroundColor(.white)
        }
        .frame(width: size, height: size)
        .accessibilityHidden(true)
    }
}

struct Glow: View {
    var body: some View {
        LinearGradient(colors: [Color.white.opacity(0.035), .clear], startPoint: .top, endPoint: .center)
            .ignoresSafeArea()
            .allowsHitTesting(false)
    }
}


/* Flash mascot: eyes follow what you type, hands cover them on the password */
struct Mascot: View {
    var look: CGFloat = 0
    var cover = false
    var peek = false
    var happy = false
    @State private var blink = false
    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 30, style: .continuous)
                .fill(LinearGradient(colors: [Theme.brand, Theme.brandDeep], startPoint: .top, endPoint: .bottom))
                .frame(width: 96, height: 96)
            Image(systemName: "bolt.fill").font(.system(size: 15, weight: .bold)).foregroundColor(.white.opacity(0.85)).offset(y: -32)
            HStack(spacing: 18) { eye; eye }.offset(y: -2)
            Capsule().fill(Color.white.opacity(0.9))
                .frame(width: happy ? 26 : 16, height: happy ? 8 : 4)
                .offset(y: 26)
            HStack(spacing: peek ? 30 : 4) {
                hand.rotationEffect(.degrees(cover ? -12 : 0))
                hand.rotationEffect(.degrees(cover ? 12 : 0)).offset(y: peek ? 16 : 0)
            }
            .offset(y: cover ? -2 : 70)
            .opacity(cover ? 1 : 0)
        }
        .frame(width: 120, height: 110)
        .clipShape(Rectangle())
        .animation(.spring(response: 0.38, dampingFraction: 0.72), value: cover)
        .animation(.spring(response: 0.38, dampingFraction: 0.72), value: peek)
        .animation(.easeOut(duration: 0.18), value: look)
        .onAppear { Timer.scheduledTimer(withTimeInterval: 3.4, repeats: true) { _ in
            withAnimation(.easeInOut(duration: 0.1)) { blink = true }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.14) { withAnimation(.easeInOut(duration: 0.1)) { blink = false } }
        } }
        .accessibilityHidden(true)
    }
    private var eye: some View {
        ZStack {
            Circle().fill(Color.white).frame(width: 24, height: 24)
            Circle().fill(Theme.bg).frame(width: 11, height: 11).offset(x: look * 5, y: look == 0 ? 0 : 3)
        }
        .scaleEffect(x: 1, y: blink ? 0.1 : 1)
    }
    private var hand: some View {
        RoundedRectangle(cornerRadius: 14, style: .continuous)
            .fill(Color(red: 245/255, green: 225/255, blue: 233/255))
            .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).stroke(Theme.brandDeep.opacity(0.4), lineWidth: 1))
            .frame(width: 40, height: 34)
    }
}

// MARK: - Sign in / sign up

struct AuthView: View {
    let onDone: () -> Void
    enum Field { case name, email, password }
    @State private var signup = false
    @State private var name = ""
    @State private var email = ""
    @State private var password = ""
    @State private var showPass = false
    @State private var busy = false
    @State private var message = ""
    @FocusState private var focus: Field?

    private var emailOk: Bool { email.range(of: #"^[^\s@]+@[^\s@]+\.[^\s@]+$"#, options: .regularExpression) != nil }
    private var rules: [(String, Bool)] {
        [("٨ أحرف أو أكثر", password.count >= 8),
         ("فيها حرف", password.rangeOfCharacter(from: .letters) != nil),
         ("فيها رقم", password.rangeOfCharacter(from: .decimalDigits) != nil)]
    }
    private var lookX: CGFloat {
        guard focus == .email || focus == .name else { return 0 }
        let n = CGFloat((focus == .email ? email : name).count)
        return 1 - min(2, n / 14)
    }
    private var strength: Int {
        var n = rules.filter { $0.1 }.count
        if password.count >= 12 || password.rangeOfCharacter(from: CharacterSet.alphanumerics.inverted) != nil { n += 1 }
        return min(4, password.isEmpty ? 0 : max(1, n))
    }
    private var strengthColor: Color { [Theme.danger, Theme.danger, Theme.warn, Theme.ok, Theme.ok][strength] }
    private var strengthLabel: String { ["", "كلمة سر ضعيفة", "تحتاج تقوية", "كلمة سر جيدة", "كلمة سر قوية"][strength] }
    private var canSubmit: Bool {
        if busy || !emailOk { return false }
        if signup { return !name.trimmingCharacters(in: .whitespaces).isEmpty && rules.allSatisfy { $0.1 } }
        return !password.isEmpty
    }

    var body: some View {
        ZStack {
            Theme.bg.ignoresSafeArea()
            Glow()
            ScrollView {
                VStack(alignment: .leading, spacing: 0) {
                    Mascot(look: lookX,
                           cover: focus == .password && !showPass,
                           peek: focus == .password && showPass,
                           happy: canSubmit)
                        .frame(maxWidth: .infinity).padding(.top, 36)
                    Text(signup ? "حساب جديد" : "أهلًا من جديد")
                        .font(.system(size: 30, weight: .heavy)).foregroundColor(.white).padding(.top, 22)
                    Text(signup ? "سوّ حسابك واربط متجرك في سلة خلال دقيقة." : "سجّل دخولك وشوف أرباح متجرك.")
                        .font(.system(size: 15)).foregroundColor(Theme.muted).padding(.top, 6)

                    segmented.padding(.top, 26)

                    VStack(spacing: 12) {
                        if signup {
                            input(icon: "person", placeholder: "الاسم", text: $name, field: .name)
                                .textContentType(.name)
                                .transition(.move(edge: .top).combined(with: .opacity))
                        }
                        input(icon: "envelope", placeholder: "الإيميل", text: $email, field: .email, keyboard: .emailAddress)
                            .textContentType(.emailAddress)
                        passwordInput
                    }
                    .padding(.top, 18)

                    if signup && !password.isEmpty {
                        VStack(alignment: .leading, spacing: 10) {
                            HStack(spacing: 6) {
                                ForEach(0..<4, id: \.self) { i in
                                    Capsule().fill(i < strength ? strengthColor : Theme.line).frame(height: 5)
                                }
                            }
                            Text(strengthLabel).font(.system(size: 13, weight: .bold)).foregroundColor(strengthColor)
                            ForEach(0..<rules.count, id: \.self) { i in
                                let r = rules[i]
                                HStack(spacing: 8) {
                                    Image(systemName: r.1 ? "checkmark.circle.fill" : "circle")
                                        .foregroundColor(r.1 ? Theme.ok : Theme.muted.opacity(0.6))
                                    Text(r.0).font(.system(size: 13, weight: .medium))
                                        .foregroundColor(r.1 ? .white : Theme.muted)
                                }
                            }
                        }
                        .animation(.easeOut(duration: 0.22), value: strength)
                        .padding(.top, 14)
                        .transition(.opacity)
                        .accessibilityElement(children: .combine)
                    }

                    if !message.isEmpty {
                        HStack(spacing: 8) {
                            Image(systemName: "exclamationmark.circle.fill")
                            Text(message)
                        }
                        .font(.system(size: 14, weight: .semibold)).foregroundColor(Theme.danger)
                        .padding(.top, 14)
                    }

                    Button(action: go) {
                        HStack(spacing: 8) {
                            if busy { ProgressView().tint(.white) }
                            Text(busy ? "لحظة…" : (signup ? "إنشاء الحساب" : "دخول"))
                        }
                        .font(.system(size: 17, weight: .bold)).foregroundColor(.white)
                        .frame(maxWidth: .infinity, minHeight: 54)
                        .background(
                            RoundedRectangle(cornerRadius: 16, style: .continuous)
                                .fill(Theme.brand)
                        )
                                                .opacity(canSubmit ? 1 : 0.45)
                    }
                    .disabled(!canSubmit)
                    .padding(.top, 22)

                    HStack(spacing: 4) {
                        Text(signup ? "عندك حساب؟" : "أول مرة؟").foregroundColor(Theme.muted)
                        Button(signup ? "سجّل دخول" : "سوّ حساب") { switchMode(!signup) }
                            .foregroundColor(Theme.brand)
                    }
                    .font(.system(size: 15, weight: .semibold))
                    .frame(maxWidth: .infinity).padding(.top, 18).padding(.bottom, 30)
                }
                .padding(.horizontal, 24)
                .frame(maxWidth: 460)
                .frame(maxWidth: .infinity)
            }
            .scrollDismissesKeyboardIfAvailable()
        }
        .environment(\.layoutDirection, .rightToLeft)
        .preferredColorScheme(.dark)
    }

    private var segmented: some View {
        HStack(spacing: 4) {
            segButton("دخول", on: !signup) { switchMode(false) }
            segButton("حساب جديد", on: signup) { switchMode(true) }
        }
        .padding(4)
        .background(RoundedRectangle(cornerRadius: 14, style: .continuous).fill(Theme.card))
        .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).stroke(Theme.line))
    }

    private func segButton(_ t: String, on: Bool, _ act: @escaping () -> Void) -> some View {
        Button(action: act) {
            Text(t).font(.system(size: 15, weight: .bold))
                .foregroundColor(on ? .white : Theme.muted)
                .frame(maxWidth: .infinity, minHeight: 40)
                .background(RoundedRectangle(cornerRadius: 11, style: .continuous).fill(on ? Theme.field : .clear))
        }
        .accessibilityAddTraits(on ? .isSelected : [])
    }

    private func switchMode(_ v: Bool) {
        withAnimation(.spring(response: 0.35, dampingFraction: 0.85)) { signup = v; message = "" }
    }

    private func input(icon: String, placeholder: String, text: Binding<String>, field: Field, keyboard: UIKeyboardType = .default) -> some View {
        HStack(spacing: 12) {
            Image(systemName: icon).foregroundColor(focus == field ? Theme.brand : Theme.muted).frame(width: 22)
            TextField(placeholder, text: text)
                .keyboardType(keyboard)
                .textInputAutocapitalization(.never).disableAutocorrection(true)
                .focused($focus, equals: field)
                .submitLabel(.next)
                .onSubmit { focus = field == .name ? .email : .password }
                .foregroundColor(.white)
        }
        .padding(.horizontal, 16).frame(minHeight: 54)
        .background(RoundedRectangle(cornerRadius: 16, style: .continuous).fill(Theme.field))
        .overlay(RoundedRectangle(cornerRadius: 16, style: .continuous).stroke(focus == field ? Theme.brand : Theme.line, lineWidth: focus == field ? 1.5 : 1))
        .animation(.easeOut(duration: 0.15), value: focus)
    }

    private var passwordInput: some View {
        HStack(spacing: 12) {
            Image(systemName: "lock").foregroundColor(focus == .password ? Theme.brand : Theme.muted).frame(width: 22)
            Group {
                if showPass { TextField("كلمة السر", text: $password) } else { SecureField("كلمة السر", text: $password) }
            }
            .textInputAutocapitalization(.never).disableAutocorrection(true)
            .textContentType(signup ? .newPassword : .password)
            .focused($focus, equals: .password)
            .submitLabel(.go)
            .onSubmit { if canSubmit { go() } }
            .foregroundColor(.white)
            Button(action: { showPass.toggle() }) {
                Image(systemName: showPass ? "eye.slash" : "eye").foregroundColor(Theme.muted).frame(width: 44, height: 44)
            }
            .accessibilityLabel(showPass ? "إخفاء كلمة السر" : "إظهار كلمة السر")
        }
        .padding(.leading, 16).padding(.trailing, 4).frame(minHeight: 54)
        .background(RoundedRectangle(cornerRadius: 16, style: .continuous).fill(Theme.field))
        .overlay(RoundedRectangle(cornerRadius: 16, style: .continuous).stroke(focus == .password ? Theme.brand : Theme.line, lineWidth: focus == .password ? 1.5 : 1))
        .animation(.easeOut(duration: 0.15), value: focus)
    }

    private func go() {
        guard canSubmit else { return }
        message = ""; focus = nil; busy = true
        Task {
            defer { busy = false }
            do {
                let em = email.trimmingCharacters(in: .whitespaces).lowercased()
                let body: [String: Any] = signup ? ["name": name.trimmingCharacters(in: .whitespaces), "email": em, "password": password] : ["email": em, "password": password]
                let r = try await Platform.call("POST", signup ? "/api/signup" : "/api/login", body)
                Cfg.token = (r["token"] as? String) ?? ""
                Cfg.userName = (r["name"] as? String) ?? ""
                UINotificationFeedbackGenerator().notificationOccurred(.success)
                onDone()
            } catch let e as Platform.Failure { message = e.message; UINotificationFeedbackGenerator().notificationOccurred(.error) }
            catch { message = "ما قدرت أوصل للسيرفر، تأكد من النت" }
        }
    }
}

extension View {
    @ViewBuilder func scrollDismissesKeyboardIfAvailable() -> some View {
        if #available(iOS 16.0, *) { self.scrollDismissesKeyboard(.interactively) } else { self }
    }
}

// MARK: - PIN lock

struct LockView: View {
    let onUnlock: () -> Void
    @State private var entry = ""
    @State private var firstEntry: String? = nil
    @State private var message = ""
    @State private var fails = 0
    @State private var lockedUntil = Date.distantPast
    @State private var shake: CGFloat = 0
    @State private var triedBio = false
    @State private var ok = false
    @State private var stacked = false

    /* phone-keypad order: 1 2 3 left to right, whatever the language */
    private let keys: [[String]] = [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["bio", "0", "del"]]

    private var bioType: LABiometryType {
        let c = LAContext(); var e: NSError?
        return c.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &e) ? c.biometryType : .none
    }
    private var bioIcon: String { bioType == .faceID ? "faceid" : "touchid" }
    private var canBio: Bool { PinStore.exists && bioType != .none }

    private var title: String {
        if PinStore.exists { return Cfg.userName.isEmpty ? "أهلًا فيك" : "أهلًا \(Cfg.userName.split(separator: " ").first.map(String.init) ?? "")" }
        return firstEntry == nil ? "اختر رمزك السري" : "أكّد الرمز"
    }
    private var subtitle: String {
        PinStore.exists ? "ادخل رمزك عشان تكمل" : (firstEntry == nil ? "٤ أرقام تحمي بياناتك على هذا الجهاز" : "اكتب نفس الرمز مرة ثانية")
    }

    var body: some View {
        GeometryReader { geo in content(small: geo.size.height < 700) }
            .onAppear { if canBio && !triedBio { triedBio = true; DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) { bio() } } }
    }

    private func content(small: Bool) -> some View {
        let key: CGFloat = small ? 64 : 78
        return ZStack {
            Theme.bg.ignoresSafeArea()
            Glow()
            VStack(spacing: 0) {
                Spacer(minLength: 8)
                Mascot(cover: !message.isEmpty && !ok, happy: ok).scaleEffect(small ? 0.75 : 1).frame(height: small ? 84 : 110)
                Text(title).font(.system(size: small ? 22 : 26, weight: .heavy)).foregroundColor(.white).padding(.top, small ? 14 : 22)
                Text(subtitle).font(.system(size: 15)).foregroundColor(Theme.muted).padding(.top, 6)
                HStack(spacing: 12) {
                    ForEach(0..<4, id: \.self) { i in
                        let filled = i < entry.count || ok, current = i == entry.count && !ok
                        let w: CGFloat = small ? 50 : 56
                        let bad = !message.isEmpty
                        let tint = ok ? Theme.ok : bad ? Theme.danger : (current || filled ? Theme.brand : Theme.line)
                        RoundedRectangle(cornerRadius: 14, style: .continuous)
                            .fill(ok ? Theme.ok.opacity(0.16) : bad ? Theme.danger.opacity(0.12) : Theme.field)
                            .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).stroke(tint, lineWidth: current || ok ? 2 : 1))
                            .overlay(Group {
                                if ok { Image(systemName: "checkmark").font(.system(size: 20, weight: .bold)).foregroundColor(Theme.ok).opacity(stacked && i != 3 ? 0 : 1) }
                                else { Circle().fill(bad ? Theme.danger : Color.white).frame(width: 12, height: 12).scaleEffect(filled ? 1 : 0.01).opacity(filled ? 1 : 0) }
                            })
                            .frame(width: w, height: small ? 56 : 64)
                            .offset(x: stackX(i, w), y: stacked ? CGFloat(i - 3) * 3 : 0)
                            .rotationEffect(.degrees(stacked ? Double(i - 3) * 4 : 0))
                            .zIndex(Double(i))
                            .animation(.spring(response: 0.25, dampingFraction: 0.7), value: entry.count)
                            .animation(.spring(response: 0.45, dampingFraction: 0.75).delay(Double(i) * 0.04), value: stacked)
                            .animation(.easeOut(duration: 0.2).delay(Double(i) * 0.06), value: ok)
                    }
                }
                .environment(\.layoutDirection, .leftToRight)
                .modifier(Shake(amount: shake))
                .padding(.top, small ? 18 : 28)
                .accessibilityElement().accessibilityLabel("أدخلت \(entry.count) من ٤")
                Text(ok ? "تم التحقق" : (message.isEmpty ? " " : message)).font(.system(size: 14, weight: .semibold)).foregroundColor(ok ? Theme.ok : Theme.danger)
                    .frame(height: 22).padding(.top, 10)
                VStack(spacing: small ? 10 : 14) {
                    ForEach(keys, id: \.self) { row in
                        HStack(spacing: small ? 22 : 28) {
                            ForEach(row, id: \.self) { k in keyButton(k, size: key) }
                        }
                    }
                }
                .environment(\.layoutDirection, .leftToRight)
                .padding(.top, small ? 6 : 14)
                Spacer(minLength: 8)
            }
            .padding(.horizontal, 20)
        }
        .environment(\.layoutDirection, .rightToLeft)
        .preferredColorScheme(.dark)
    }

    @ViewBuilder private func keyButton(_ k: String, size: CGFloat) -> some View {
        switch k {
        case "bio":
            if canBio {
                Button(action: bio) {
                    Image(systemName: bioIcon).font(.system(size: size * 0.36)).foregroundColor(Theme.brand).frame(width: size, height: size)
                }.accessibilityLabel(bioType == .faceID ? "فتح ببصمة الوجه" : "فتح بالبصمة")
            } else { Color.clear.frame(width: size, height: size) }
        case "del":
            Button(action: { tap("del") }) {
                Image(systemName: "delete.left").font(.system(size: size * 0.3, weight: .medium)).foregroundColor(.white).frame(width: size, height: size)
            }
            .accessibilityLabel("حذف").opacity(entry.isEmpty ? 0.35 : 1).disabled(entry.isEmpty)
        default:
            Button(action: { tap(k) }) {
                Text(k).font(.system(size: size * 0.38, weight: .semibold, design: .rounded)).foregroundColor(.white)
                    .frame(width: size, height: size)
                    .background(Circle().fill(Theme.card))
                    .overlay(Circle().stroke(Theme.line))
            }
            .buttonStyle(KeyStyle())
        }
    }

    private func tap(_ k: String) {
        if ok { return }
        if !message.isEmpty { message = ""; entry = "" }
        if k == "del" { if !entry.isEmpty { entry.removeLast() }; return }
        guard entry.count < 4 else { return }
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
        entry += k
        if entry.count == 4 { DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) { submit() } }
    }

    private func stackX(_ i: Int, _ w: CGFloat) -> CGFloat {
        guard stacked else { return 0 }
        let fi = CGFloat(i)
        return (1.5 - fi) * (w + 12) + (fi - 3) * 4
    }

    private func success() {
        UINotificationFeedbackGenerator().notificationOccurred(.success)
        ok = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) { stacked = true }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.95) { onUnlock() }
    }

    private func fail(_ m: String) {
        UINotificationFeedbackGenerator().notificationOccurred(.error)
        message = m
        withAnimation(.linear(duration: 0.4)) { shake += 1 }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { entry = "" }
    }

    private func bio() {
        let c = LAContext(); c.localizedFallbackTitle = "استخدم الرمز"
        c.evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, localizedReason: "افتح فلاش المالية") { ok, _ in
            DispatchQueue.main.async { if ok { onUnlock() } }
        }
    }

    private func submit() {
        if PinStore.exists {
            if Date() < lockedUntil { fail("انتظر شوي وجرّب"); return }
            if PinStore.check(entry) {
                success()
            } else {
                fails += 1
                if fails >= 5 { lockedUntil = Date().addingTimeInterval(30); fails = 0; fail("محاولات كثيرة، انتظر ٣٠ ثانية") }
                else { fail("الرمز غلط") }
            }
        } else if firstEntry == nil {
            firstEntry = entry; entry = ""
        } else if firstEntry == entry {
            PinStore.save(entry); success()
        } else {
            firstEntry = nil; fail("الرمزين ما تطابقوا، جرّب من جديد")
        }
    }
}

struct KeyStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.92 : 1)
            .brightness(configuration.isPressed ? 0.08 : 0)
            .animation(.easeOut(duration: 0.12), value: configuration.isPressed)
    }
}

struct Shake: GeometryEffect {
    var amount: CGFloat
    var animatableData: CGFloat { get { amount } set { amount = newValue } }
    func effectValue(size: CGSize) -> ProjectionTransform {
        ProjectionTransform(CGAffineTransform(translationX: 10 * sin(amount * .pi * 6), y: 0))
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
        let ff: [String: Any] = ["api": Cfg.apiBase, "token": Cfg.token, "directSalla": Cfg.directSalla, "name": Cfg.userName]
        if let d = try? JSONSerialization.data(withJSONObject: ff), let js = String(data: d, encoding: .utf8) {
            cfg.userContentController.addUserScript(WKUserScript(source: "window.__FF=" + js + ";", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        let web = WKWebView(frame: .zero, configuration: cfg)
        web.isOpaque = false
        let bg = Theme.uiBg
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
