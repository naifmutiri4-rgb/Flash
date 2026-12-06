import SwiftUI
import CoreText
import WebKit
import CryptoKit
import LocalAuthentication
import BackgroundTasks
import UserNotifications
import WidgetKit

extension Notification.Name {
    static let ffReload = Notification.Name("ff.reload")
    static let ffLogout = Notification.Name("ff.logout")
    static let ffOpenSettings = Notification.Name("ff.open-settings")
}

enum Theme {
    /* the old Flash palette */
    static let bg = Color(red: 11/255, green: 10/255, blue: 18/255)
    static let card = Color(red: 22/255, green: 20/255, blue: 42/255)
    static let field = Color(red: 28/255, green: 25/255, blue: 54/255)
    static let line = Color(red: 42/255, green: 37/255, blue: 80/255)
    static let ink = Color(red: 238/255, green: 235/255, blue: 1)
    static let brand = Color(red: 1, green: 61/255, blue: 127/255)
    static let brandDeep = Color(red: 217/255, green: 42/255, blue: 102/255)
    static let violet = Color(red: 124/255, green: 107/255, blue: 1)
    static let muted = Color(red: 142/255, green: 137/255, blue: 179/255)
    static let danger = Color(red: 1, green: 92/255, blue: 122/255)
    static let ok = Color(red: 0, green: 229/255, blue: 212/255)
    static let warn = Color(red: 242/255, green: 181/255, blue: 68/255)
    static let uiBg = UIColor(red: 11/255, green: 10/255, blue: 18/255, alpha: 1)

    /* thmanyah sans for the interface, thmanyah serif display for big titles.
       Falls back to the system font when the licensed files are not in the build. */
    static func f(_ size: CGFloat, _ w: Font.Weight = .regular) -> Font {
        let name: String
        switch w {
        case .black, .heavy: name = "thmanyahsans-Black"
        case .bold, .semibold: name = "thmanyahsans-Bold"
        case .medium: name = "thmanyahsans-Medium"
        default: name = "thmanyahsans-Regular"
        }
        return Fonts.ok ? .custom(name, size: size) : .system(size: size, weight: w)
    }
    static func title(_ size: CGFloat) -> Font {
        Fonts.ok ? .custom("thmanyahserifdisplay-Bold", size: size) : .system(size: size, weight: .bold)
    }
}

/* registers the bundled font files at launch */
enum Fonts {
    static var ok = false
    static func register() {
        guard let dir = Bundle.main.url(forResource: "Fonts", withExtension: nil),
              let files = try? FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil) else { return }
        for u in files where u.pathExtension == "otf" {
            CTFontManagerRegisterFontsForURL(u as CFURL, .process, nil)
        }
        ok = UIFont(name: "thmanyahsans-Regular", size: 12) != nil
    }
}

@main
struct FinanceApp: App {
    init() { Fonts.register(); Notifier.register() }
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

// MARK: - Background checks: new orders and low supplier balance, as local notifications

enum Notifier {
    static let taskId = "com.flashstore.finance.refresh"
    private static let d = UserDefaults.standard

    static func register() {
        BGTaskScheduler.shared.register(forTaskWithIdentifier: taskId, using: nil) { task in
            guard let task = task as? BGAppRefreshTask else { return }
            schedule()
            let work = Task { await check(notify: true); task.setTaskCompleted(success: true) }
            task.expirationHandler = { work.cancel() }
        }
    }

    static func schedule() {
        let r = BGAppRefreshTaskRequest(identifier: taskId)
        r.earliestBeginDate = Date(timeIntervalSinceNow: 15 * 60)
        try? BGTaskScheduler.shared.submit(r)
    }

    static func askPermission() {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { _, _ in }
    }

    /* notify=false just records what the user has already seen in the app */
    static func check(notify: Bool) async {
        guard !Cfg.token.isEmpty else { return }
        if let me = try? await Platform.call("GET", "/api/me", nil, auth: true), let n = me["orders"] as? Int {
            let seen = d.object(forKey: "ff.seenOrders") as? Int
            if notify, let s = seen, n > s {
                let k = n - s
                post("ff-orders", k == 1 ? "طلب جديد 🎉" : "\(k) طلبات جديدة 🎉", "افتح فلاش المالية وشوف الصافي.")
            }
            d.set(n, forKey: "ff.seenOrders")
        }
        guard notify, !Cfg.get("supUrl").isEmpty else { return }
        let req = #"{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"supplier_balance","arguments":{}}}"#
        let out = await ApiBridge.perform(svc: "sup", body: ["json": req])
        guard let low = lowBalances(out), !low.isEmpty else { return }
        let last = d.double(forKey: "ff.lowAt")
        if Date().timeIntervalSince1970 - last < 12 * 3600 { return }
        d.set(Date().timeIntervalSince1970, forKey: "ff.lowAt")
        post("ff-low", "رصيد المزود منخفض", low.joined(separator: " · ") + " اشحن عشان الطلبات تتنفذ.")
    }

    /* the supplier reply is JSON-RPC, possibly wrapped as an event stream */
    private static func lowBalances(_ bridgeReply: String) -> [String]? {
        guard let outer = try? JSONSerialization.jsonObject(with: Data(bridgeReply.utf8)) as? [String: Any],
              var text = outer["text"] as? String else { return nil }
        if let line = text.split(separator: "\n").first(where: { $0.hasPrefix("data:") }) { text = String(line.dropFirst(5)) }
        guard let rpc = try? JSONSerialization.jsonObject(with: Data(text.utf8)) as? [String: Any],
              let res = rpc["result"] as? [String: Any] else { return nil }
        var data = res["structuredContent"] as? [String: Any]
        if data == nil, let c = (res["content"] as? [[String: Any]])?.first?["text"] as? String {
            data = try? JSONSerialization.jsonObject(with: Data(c.utf8)) as? [String: Any]
        }
        let limit = Double(Cfg.get("lowBal")) ?? 50
        let list = (data?["balances"] as? [[String: Any]]) ?? []
        return list.compactMap { b in
            let v = (b["balance_sar"] as? Double) ?? (b["balance_sar"] as? NSNumber)?.doubleValue ?? .infinity
            let name = (b["label"] as? String) ?? (b["supplier"] as? String) ?? "مورد"
            return v < limit ? "\(name) \(String(format: "%.2f", v)) ر.س" : nil
        }
    }

    private static func post(_ id: String, _ title: String, _ body: String) {
        let c = UNMutableNotificationContent()
        c.title = title; c.body = body; c.sound = .default
        UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: id + "-\(Date().timeIntervalSince1970)", content: c, trigger: nil))
    }
}

enum Shared { static let group = "group.com.flashstore.finance" }

/* HTML report → A4 PDF → share sheet (save to Files, WhatsApp, mail…) */
enum PDFExport {
    static func share(html: String, name: String) {
        let fmt = UIMarkupTextPrintFormatter(markupText: html)
        let r = UIPrintPageRenderer()
        r.addPrintFormatter(fmt, startingAtPageAt: 0)
        let page = CGRect(x: 0, y: 0, width: 595.2, height: 841.8)
        r.setValue(page, forKey: "paperRect")
        r.setValue(page.insetBy(dx: 28, dy: 32), forKey: "printableRect")
        let data = NSMutableData()
        UIGraphicsBeginPDFContextToData(data, page, nil)
        for i in 0..<max(1, r.numberOfPages) { UIGraphicsBeginPDFPage(); r.drawPage(at: i, in: UIGraphicsGetPDFContextBounds()) }
        UIGraphicsEndPDFContext()
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(name + ".pdf")
        try? data.write(to: url)
        guard let top = UIApplication.shared.connectedScenes.compactMap({ ($0 as? UIWindowScene)?.keyWindow }).first?.rootViewController else { return }
        var vc = top; while let p = vc.presentedViewController { vc = p }
        let a = UIActivityViewController(activityItems: [url], applicationActivities: nil)
        a.popoverPresentationController?.sourceView = vc.view
        a.popoverPresentationController?.sourceRect = CGRect(x: vc.view.bounds.midX, y: vc.view.bounds.maxY - 40, width: 1, height: 1)
        vc.present(a, animated: true)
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
        if svc == "snapshot" {
            if let v = b["data"] as? String {
                UserDefaults(suiteName: Shared.group)?.set(v, forKey: "snap")
                WidgetCenter.shared.reloadAllTimelines()
            }
            replyHandler("{}", nil); return
        }
        if svc == "pdf" {
            let html = b["html"] as? String ?? ""
            let name = (b["name"] as? String ?? "flash-report").replacingOccurrences(of: "/", with: "-")
            DispatchQueue.main.async { PDFExport.share(html: html, name: name) }
            replyHandler("{}", nil); return
        }
        if svc == "prefs" {
            if let v = b["lowBal"] as? String { Cfg.set("lowBal", v) }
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
    @State private var splash = true
    @State private var veil = false

    var body: some View {
        ZStack {
            Theme.bg.ignoresSafeArea()
            if started && signedIn {
                FinanceWebView().ignoresSafeArea(.container, edges: .bottom)
            }
            if splash {
                SplashView(onDone: { splash = false })
            } else if !signedIn {
                AuthView(onDone: { signedIn = true; unlocked = false; started = false })
            } else if !unlocked {
                LockView(onUnlock: {
                    veil = true
                    Notifier.askPermission()
                    Task { await Notifier.check(notify: false) }
                    started = true
                    unlocked = true
                    /* the curtain lifts once the dashboard has had a moment to draw */
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
                        withAnimation(.easeOut(duration: 0.55)) { veil = false }
                    }
                })
            }
            if veil { FlashFill().ignoresSafeArea().transition(.opacity).allowsHitTesting(false) }
        }
        .sheet(isPresented: $showSettings) { SettingsView() }
        .onReceive(NotificationCenter.default.publisher(for: .ffOpenSettings)) { _ in showSettings = true }
        .onReceive(NotificationCenter.default.publisher(for: .ffLogout)) { _ in
            Cfg.token = ""; try? FileManager.default.removeItem(at: LocalStore.fileURL); started = false; unlocked = false; showSettings = false; signedIn = false
        }
        .onChange(of: phase) { newPhase in
            if newPhase == .background {
                leftAt = Date()
                Notifier.schedule()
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
                    .font(Theme.f(17, .bold))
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

/* Curved header that can grow to cover the whole screen (the "curtain").
   depth = how far the deep side reaches, as a fraction of the height. */
struct Wave: Shape {
    var depth: CGFloat
    var animatableData: CGFloat { get { depth } set { depth = newValue } }
    func path(in r: CGRect) -> Path {
        let deep = r.height * depth, shallow = max(deep * 0.25, deep - r.height * 0.35)
        var p = Path()
        p.move(to: .zero)
        p.addLine(to: CGPoint(x: r.width, y: 0))
        p.addLine(to: CGPoint(x: r.width, y: deep))
        p.addCurve(to: CGPoint(x: 0, y: shallow),
                   control1: CGPoint(x: r.width * 0.42, y: deep),
                   control2: CGPoint(x: r.width * 0.3, y: shallow))
        p.closeSubpath()
        return p
    }
}

/* Flash surface: deep plum with the pink and violet glow of the old Flash header */
struct FlashFill: View {
    var body: some View {
        ZStack {
            Theme.card
            RadialGradient(colors: [Theme.brand.opacity(0.6), .clear], center: UnitPoint(x: 0.85, y: 0), startRadius: 0, endRadius: 420)
            RadialGradient(colors: [Theme.violet.opacity(0.3), .clear], center: UnitPoint(x: 0, y: 1), startRadius: 0, endRadius: 420)
        }
    }
}

struct Curtain: View {
    var depth: CGFloat
    var body: some View {
        FlashFill()
            .clipShape(Wave(depth: depth))
            .overlay(Wave(depth: depth).stroke(Theme.brand.opacity(0.5), lineWidth: 1))
            .ignoresSafeArea()
            .allowsHitTesting(false)
    }
}

struct BrandMark: View {
    var size: CGFloat = 72
    var body: some View {
        Image("Logo").resizable().scaledToFit()
            .frame(width: size, height: size)
            .clipShape(RoundedRectangle(cornerRadius: size * 0.24, style: .continuous))
            .accessibilityHidden(true)
    }
}

/* Launch: wordmark fades in letter-spaced, holds, fades out */
struct SplashView: View {
    let onDone: () -> Void
    @State private var shown = false
    @State private var gone = false
    var body: some View {
        ZStack {
            FlashFill().ignoresSafeArea()
            VStack(spacing: 14) {
                Image("Wordmark").resizable().scaledToFit().frame(width: 230)
                    .shadow(color: Theme.brand.opacity(0.4), radius: 18, y: 8)
                    .scaleEffect(shown ? 1 : 0.86)
                    .blur(radius: shown ? 0 : 8)
                Text("كل أرباح متجرك في مكان واحد")
                    .font(Theme.f(13, .medium)).kerning(0.6)
                    .foregroundColor(Theme.ink.opacity(0.7))
                    .offset(y: shown ? 0 : 8)
            }
            .opacity(gone ? 0 : (shown ? 1 : 0))
            .accessibilityElement(children: .combine)
        }
        .onAppear {
            withAnimation(.easeOut(duration: 0.9)) { shown = true }
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.9) {
                withAnimation(.easeIn(duration: 0.45)) { gone = true }
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 2.4) { onDone() }
        }
    }
}

/* Primary button: shrinks to a pill with bouncing dots while it works */
struct MorphButton: View {
    let title: String
    let busy: Bool
    let enabled: Bool
    let action: () -> Void
    @State private var bounce = false
    var body: some View {
        Button(action: action) {
            ZStack {
                Text(title).font(Theme.f(17, .bold)).opacity(busy ? 0 : 1)
                HStack(spacing: 6) {
                    ForEach(0..<3, id: \.self) { i in
                        Circle().fill(Color.white).frame(width: 8, height: 8)
                            .offset(y: bounce ? -5 : 3)
                            .animation(.easeInOut(duration: 0.38).repeatForever().delay(Double(i) * 0.12), value: bounce)
                    }
                }
                .opacity(busy ? 1 : 0)
            }
            .foregroundColor(.white)
            .frame(width: busy ? 96 : nil, height: 54)
            .frame(maxWidth: busy ? 96 : .infinity)
            .background(Capsule().fill(Theme.brand))
            .shadow(color: Theme.brand.opacity(enabled ? 0.45 : 0), radius: 16, y: 8)
            .opacity(enabled || busy ? 1 : 0.45)
        }
        .frame(maxWidth: .infinity)
        .disabled(!enabled || busy)
        .animation(.spring(response: 0.45, dampingFraction: 0.78), value: busy)
        .onChange(of: busy) { b in bounce = b }
        .accessibilityLabel(busy ? "لحظة" : title)
    }
}

/* Labeled field: label sits above, border lights pink on focus */
struct FlashField<F: Hashable>: View {
    let label: String
    let placeholder: String
    @Binding var text: String
    var secure = false
    var keyboard: UIKeyboardType = .default
    var focus: FocusState<F?>.Binding
    let me: F
    var onSubmit: () -> Void = {}
    @State private var show = false
    var body: some View {
        let on = focus.wrappedValue == me
        VStack(alignment: .leading, spacing: 7) {
            Text(label).font(Theme.f(13, .semibold)).foregroundColor(on ? Theme.ink : Theme.muted)
            HStack(spacing: 10) {
                Group {
                    if secure && !show { SecureField(placeholder, text: $text) }
                    else { TextField(placeholder, text: $text).keyboardType(keyboard) }
                }
                .textInputAutocapitalization(.never).disableAutocorrection(true)
                .focused(focus, equals: me)
                .onSubmit(onSubmit)
                .foregroundColor(Theme.ink)
                .font(Theme.f(16, .regular))
                if secure {
                    Button(action: { show.toggle() }) {
                        Image(systemName: show ? "eye.slash" : "eye").foregroundColor(Theme.muted).frame(width: 40, height: 44)
                    }
                    .accessibilityLabel(show ? "إخفاء كلمة السر" : "إظهار كلمة السر")
                }
            }
            .padding(.leading, 16).padding(.trailing, secure ? 4 : 16).frame(minHeight: 52)
            .background(RoundedRectangle(cornerRadius: 14, style: .continuous).fill(Theme.card))
            .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).stroke(on ? Theme.brand : Theme.line, lineWidth: on ? 1.5 : 1))
            .shadow(color: Theme.brand.opacity(on ? 0.25 : 0), radius: 8)
        }
        .animation(.easeOut(duration: 0.18), value: on)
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
    @State private var busy = false
    @State private var message = ""
    @State private var depth: CGFloat = 1.35
    @State private var shown = false
    @State private var shake: CGFloat = 0
    @State private var showForgot = false
    @FocusState private var focus: Field?

    private var emailOk: Bool { email.range(of: #"^[^\s@]+@[^\s@]+\.[^\s@]+$"#, options: .regularExpression) != nil }
    private var checks: [(String, Bool)] {
        [("٨ أحرف أو أكثر", password.count >= 8),
         ("حرف إنجليزي كبير", password.range(of: "[A-Z]", options: .regularExpression) != nil),
         ("رقم واحد على الأقل", password.rangeOfCharacter(from: .decimalDigits) != nil),
         ("رمز خاص مثل ! @ #", password.range(of: "[^A-Za-z0-9\\p{Arabic}]", options: .regularExpression) != nil)]
    }
    private var score: Int { checks.filter { $0.1 }.count }
    private var meterColor: Color { [Theme.line, Theme.danger, Theme.danger, Theme.warn, Theme.ok][score] }
    private var meterLabel: String { ["اكتب كلمة السر", "كلمة سر ضعيفة", "كلمة سر ضعيفة", "كلمة سر جيدة", "كلمة سر قوية"][score] }
    private var canSubmit: Bool {
        if busy || !emailOk { return false }
        if signup { return !name.trimmingCharacters(in: .whitespaces).isEmpty && password.count >= 8 }
        return !password.isEmpty
    }

    var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .top) {
                Theme.bg.ignoresSafeArea()
                ScrollView(showsIndicators: false) {
                    VStack(alignment: .leading, spacing: 0) {
                        header.frame(height: geo.size.height * 0.33, alignment: .top)
                        form
                    }
                    .padding(.horizontal, 24)
                    .frame(maxWidth: 460).frame(maxWidth: .infinity)
                }
                .scrollDismissesKeyboardIfAvailable()
                .background(Curtain(depth: depth))
            }
        }
        .sheet(isPresented: $showForgot) {
            ForgotView(email: email) { tok, nm in
                Cfg.token = tok; Cfg.userName = nm; showForgot = false
                withAnimation(.easeIn(duration: 0.25)) { shown = false }
                withAnimation(.timingCurve(0.7, 0, 0.2, 1, duration: 0.8)) { depth = 1.35 }
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.85) { onDone() }
            }
        }
        .environment(\.layoutDirection, .rightToLeft)
        .preferredColorScheme(.dark)
        .onAppear {
            withAnimation(.timingCurve(0.7, 0, 0.2, 1, duration: 0.9)) { depth = 0.29 }
            withAnimation(.easeOut(duration: 0.5).delay(0.55)) { shown = true }
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 6) {
            Image("Wordmark").resizable().scaledToFit().frame(height: 40)
            Text(signup ? "أهلًا فيك! سوّ حسابك في دقيقة" : "أهلًا من جديد! سجّل دخولك وكمّل")
                .font(Theme.f(13, .medium)).foregroundColor(Theme.ink.opacity(0.8))
                .id(signup).transition(.opacity)
        }
        .padding(.top, 34)
        .opacity(shown ? 1 : 0)
    }

    private var form: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text(signup ? "حساب جديد" : "دخول")
                .font(Theme.title(30)).foregroundColor(Theme.ink)
                .id("t\(signup)").transition(.asymmetric(insertion: .move(edge: .trailing).combined(with: .opacity), removal: .opacity))
            if signup {
                FlashField(label: "الاسم", placeholder: "اسمك", text: $name, focus: $focus, me: .name, onSubmit: { focus = .email })
                    .textContentType(.name)
                    .transition(.move(edge: .top).combined(with: .opacity))
            }
            FlashField(label: "الإيميل", placeholder: "name@mail.com", text: $email, keyboard: .emailAddress, focus: $focus, me: .email, onSubmit: { focus = .password })
                .textContentType(.emailAddress)
            FlashField(label: "كلمة السر", placeholder: "••••••••", text: $password, secure: true, focus: $focus, me: .password, onSubmit: { if canSubmit { go() } })
                .textContentType(signup ? .newPassword : .password)
            if !signup {
                Button("نسيت كلمة السر؟") { showForgot = true }
                    .font(Theme.f(14, .semibold)).foregroundColor(Theme.muted)
                    .frame(maxWidth: .infinity, alignment: .trailing)
                    .padding(.top, -6)
            }
            if signup { strengthBlock.transition(.opacity.combined(with: .move(edge: .top))) }
            if !message.isEmpty {
                Label(message, systemImage: "exclamationmark.circle.fill")
                    .font(Theme.f(14, .semibold)).foregroundColor(Theme.danger)
                    .transition(.opacity)
            }
            MorphButton(title: signup ? "إنشاء الحساب" : "دخول", busy: busy, enabled: canSubmit, action: go)
                .padding(.top, 6)
            HStack(spacing: 4) {
                Text(signup ? "عندك حساب؟" : "ما عندك حساب؟").foregroundColor(Theme.muted)
                Button(signup ? "سجّل دخول" : "سوّ حساب") { switchMode(!signup) }.foregroundColor(Theme.brand)
            }
            .font(Theme.f(15, .semibold))
            .frame(maxWidth: .infinity).padding(.top, 8).padding(.bottom, 30)
        }
        .modifier(Shake(amount: shake))
        .opacity(shown ? 1 : 0)
        .offset(y: shown ? 0 : 30)
    }

    /* Live strength: 4 bars colour-coded, rules tick as they pass */
    private var strengthBlock: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 6) {
                ForEach(0..<4, id: \.self) { i in
                    Capsule().fill(i < score ? meterColor : Theme.line).frame(height: 5)
                        .shadow(color: i < score ? meterColor.opacity(0.6) : .clear, radius: 6)
                        .animation(.spring(response: 0.35, dampingFraction: 0.7).delay(Double(i) * 0.04), value: score)
                }
            }
            Text(meterLabel).font(Theme.f(13, .bold)).foregroundColor(score == 0 ? Theme.muted : meterColor)
            ForEach(0..<checks.count, id: \.self) { i in
                let c = checks[i]
                HStack(spacing: 8) {
                    Image(systemName: c.1 ? "checkmark" : "circle.fill")
                        .font(.system(size: c.1 ? 12 : 5, weight: .bold))
                        .foregroundColor(c.1 ? Theme.ok : Theme.muted)
                        .frame(width: 14)
                    Text(c.0).font(Theme.f(13, .medium)).foregroundColor(c.1 ? Theme.ink : Theme.muted)
                }
                .animation(.spring(response: 0.3, dampingFraction: 0.6), value: c.1)
            }
            if score == 4 {
                Text("كلمة السر جاهزة وقوية")
                    .font(Theme.f(12, .bold)).foregroundColor(Theme.bg)
                    .padding(.horizontal, 12).padding(.vertical, 6)
                    .background(Capsule().fill(Theme.ok))
                    .transition(.scale.combined(with: .opacity))
            }
        }
        .animation(.spring(response: 0.35, dampingFraction: 0.75), value: score)
        .accessibilityElement(children: .combine)
    }

    private func switchMode(_ v: Bool) {
        withAnimation(.spring(response: 0.45, dampingFraction: 0.85)) { signup = v; message = "" }
    }

    private func go() {
        guard canSubmit else { return }
        message = ""; focus = nil; busy = true
        Task {
            do {
                let em = email.trimmingCharacters(in: .whitespaces).lowercased()
                let body: [String: Any] = signup ? ["name": name.trimmingCharacters(in: .whitespaces), "email": em, "password": password] : ["email": em, "password": password]
                let r = try await Platform.call("POST", signup ? "/api/signup" : "/api/login", body)
                Cfg.token = (r["token"] as? String) ?? ""
                Cfg.userName = (r["name"] as? String) ?? ""
                UINotificationFeedbackGenerator().notificationOccurred(.success)
                withAnimation(.easeIn(duration: 0.25)) { shown = false }
                withAnimation(.timingCurve(0.7, 0, 0.2, 1, duration: 0.8)) { depth = 1.35 }
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.85) { onDone() }
            } catch {
                busy = false
                withAnimation { message = (error as? Platform.Failure)?.message ?? "ما قدرت أوصل للسيرفر، تأكد من النت" }
                withAnimation(.linear(duration: 0.4)) { shake += 1 }
                UINotificationFeedbackGenerator().notificationOccurred(.error)
            }
        }
    }
}

/* email → 6-digit code → new password */
struct ForgotView: View {
    @State var email: String
    let onDone: (String, String) -> Void
    enum F { case email, code, pass }
    @State private var step = 0
    @State private var code = ""
    @State private var pass = ""
    @State private var busy = false
    @State private var msg = ""
    @FocusState private var focus: F?
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        ZStack(alignment: .top) {
            Theme.bg.ignoresSafeArea()
            VStack(alignment: .leading, spacing: 16) {
                HStack {
                    Text(step == 0 ? "نسيت كلمة السر" : "رمز التحقق").font(Theme.title(26)).foregroundColor(Theme.ink)
                    Spacer()
                    Button(action: { dismiss() }) { Image(systemName: "xmark").foregroundColor(Theme.muted).frame(width: 44, height: 44) }
                        .accessibilityLabel("إغلاق")
                }
                Text(step == 0 ? "اكتب إيميلك ونرسل لك رمز من ٦ أرقام." : "أرسلنا الرمز لـ \(email). اكتبه مع كلمة السر الجديدة.")
                    .font(Theme.f(14, .regular)).foregroundColor(Theme.muted)
                if step == 0 {
                    FlashField(label: "الإيميل", placeholder: "name@mail.com", text: $email, keyboard: .emailAddress, focus: $focus, me: .email, onSubmit: send)
                } else {
                    FlashField(label: "الرمز", placeholder: "123456", text: $code, keyboard: .numberPad, focus: $focus, me: .code)
                        .textContentType(.oneTimeCode)
                    FlashField(label: "كلمة السر الجديدة", placeholder: "٨ أحرف أو أكثر", text: $pass, secure: true, focus: $focus, me: .pass, onSubmit: reset)
                        .textContentType(.newPassword)
                }
                if !msg.isEmpty {
                    Label(msg, systemImage: "exclamationmark.circle.fill").font(Theme.f(14, .semibold)).foregroundColor(Theme.danger)
                }
                MorphButton(title: step == 0 ? "أرسل الرمز" : "غيّر كلمة السر", busy: busy,
                            enabled: step == 0 ? email.contains("@") : (code.count == 6 && pass.count >= 8),
                            action: step == 0 ? send : reset)
                if step == 1 {
                    Button("ما وصلني، أرسل مرة ثانية") { step = 0; msg = "" }
                        .font(Theme.f(14, .semibold)).foregroundColor(Theme.brand).frame(maxWidth: .infinity)
                }
                Spacer()
            }
            .padding(24)
        }
        .environment(\.layoutDirection, .rightToLeft)
        .preferredColorScheme(.dark)
    }

    private func send() {
        busy = true; msg = ""
        Task {
            do {
                _ = try await Platform.call("POST", "/api/forgot", ["email": email.trimmingCharacters(in: .whitespaces).lowercased()])
                withAnimation { step = 1 }; focus = .code
            } catch { msg = (error as? Platform.Failure)?.message ?? "صار خطأ" }
            busy = false
        }
    }
    private func reset() {
        busy = true; msg = ""
        Task {
            do {
                let r = try await Platform.call("POST", "/api/reset", ["email": email.trimmingCharacters(in: .whitespaces).lowercased(), "code": code, "password": pass])
                UINotificationFeedbackGenerator().notificationOccurred(.success)
                onDone((r["token"] as? String) ?? "", (r["name"] as? String) ?? "")
            } catch { msg = (error as? Platform.Failure)?.message ?? "صار خطأ"; busy = false }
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
    @State private var depth: CGFloat = 1.35
    @State private var shown = false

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
        GeometryReader { geo in content(small: geo.size.height < 700, h: geo.size.height) }
            .onAppear {
                withAnimation(.timingCurve(0.7, 0, 0.2, 1, duration: 0.9)) { depth = 0.25 }
                withAnimation(.easeOut(duration: 0.5).delay(0.5)) { shown = true }
                if canBio && !triedBio { triedBio = true; DispatchQueue.main.asyncAfter(deadline: .now() + 0.9) { bio() } }
            }
    }

    private func content(small: Bool, h: CGFloat) -> some View {
        let key: CGFloat = small ? 62 : 74
        return ZStack(alignment: .top) {
            Theme.bg.ignoresSafeArea()
            Curtain(depth: depth)
            VStack(spacing: 0) {
                VStack(alignment: .leading, spacing: 6) {
                    Image("Wordmark").resizable().scaledToFit().frame(height: 36)
                    Text(subtitle).font(Theme.f(13, .medium)).foregroundColor(Theme.ink.opacity(0.8))
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.top, 30)
                .frame(height: h * 0.28, alignment: .top)
                Text(title).font(Theme.title(small ? 26 : 30)).foregroundColor(Theme.ink)
                    .frame(maxWidth: .infinity, alignment: .leading)
                HStack(spacing: 12) {
                    ForEach(0..<4, id: \.self) { i in
                        let filled = i < entry.count || ok, current = i == entry.count && !ok
                        let w: CGFloat = small ? 50 : 58
                        let bad = !message.isEmpty
                        let tint = ok ? Theme.ok : bad ? Theme.danger : (current || filled ? Theme.brand : Theme.line)
                        RoundedRectangle(cornerRadius: 16, style: .continuous)
                            .fill(ok ? Theme.ok.opacity(0.14) : bad ? Theme.danger.opacity(0.1) : Theme.card)
                            .overlay(RoundedRectangle(cornerRadius: 16, style: .continuous).stroke(tint, lineWidth: current || ok ? 2 : 1))
                            .shadow(color: current ? Theme.brand.opacity(0.35) : .clear, radius: 8)
                            .overlay(Group {
                                if ok { Image(systemName: "checkmark").font(.system(size: 20, weight: .bold)).foregroundColor(Theme.ok).opacity(stacked && i != 3 ? 0 : 1) }
                                else { Circle().fill(bad ? Theme.danger : Theme.ink).frame(width: 12, height: 12).scaleEffect(filled ? 1 : 0.01).opacity(filled ? 1 : 0) }
                            })
                            .frame(width: w, height: small ? 56 : 62)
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
                .padding(.top, small ? 16 : 24)
                .accessibilityElement().accessibilityLabel("أدخلت \(entry.count) من ٤")
                Text(ok ? "تم التحقق" : (message.isEmpty ? " " : message)).font(Theme.f(14, .semibold)).foregroundColor(ok ? Theme.ok : Theme.danger)
                    .frame(height: 22).padding(.top, 10)
                Spacer(minLength: 4)
                VStack(spacing: small ? 10 : 14) {
                    ForEach(keys, id: \.self) { row in
                        HStack(spacing: small ? 22 : 28) {
                            ForEach(row, id: \.self) { k in keyButton(k, size: key) }
                        }
                    }
                }
                .environment(\.layoutDirection, .leftToRight)
                .padding(.bottom, small ? 8 : 20)
            }
            .padding(.horizontal, 24)
            .opacity(shown ? 1 : 0)
            .offset(y: shown ? 0 : 30)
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
                Image(systemName: "delete.left").font(.system(size: size * 0.3, weight: .medium)).foregroundColor(Theme.ink).frame(width: size, height: size)
            }
            .accessibilityLabel("حذف").opacity(entry.isEmpty ? 0.35 : 1).disabled(entry.isEmpty)
        default:
            Button(action: { tap(k) }) {
                Text(k).font(Theme.f(size * 0.38, .semibold)).foregroundColor(Theme.ink)
                    .frame(width: size, height: size)
                    .background(Circle().fill(Theme.field))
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

    /* tick → cards stack → curtain falls over everything → dashboard */
    private func success() {
        UINotificationFeedbackGenerator().notificationOccurred(.success)
        ok = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) { stacked = true }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) {
            withAnimation(.easeIn(duration: 0.25)) { shown = false }
            withAnimation(.timingCurve(0.7, 0, 0.2, 1, duration: 0.75)) { depth = 1.35 }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.6) { onUnlock() }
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
            DispatchQueue.main.async { if ok { success() } }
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
