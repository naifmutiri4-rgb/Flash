import SwiftUI
import WebKit
import CryptoKit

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

struct RootView: View {
    @Environment(\.scenePhase) private var phase
    @State private var unlocked = false
    @State private var started = false
    @State private var leftAt: Date? = nil

    var body: some View {
        ZStack {
            Theme.bg.ignoresSafeArea()
            if started { FinanceWebView() }
            if !unlocked {
                LockView(onUnlock: { started = true; unlocked = true })
            }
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

struct FinanceWebView: UIViewRepresentable {
    /// The finance page published on Claude. Data and connectors come from there.
    static let remote = URL(string: "https://claude.ai/artifact/NwgRY2CrFL6tzJ71ddYaop")!

    func makeCoordinator() -> Coordinator { Coordinator() }

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {
        var triedRemote = false

        func loadLocal(_ web: WKWebView) {
            if let page = Bundle.main.url(forResource: "index", withExtension: "html") {
                web.loadFileURL(page, allowingReadAccessTo: Bundle.main.bundleURL)
            }
        }

        // Offline or blocked: fall back to the bundled copy (no live data).
        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            if triedRemote, webView.url?.isFileURL != true { triedRemote = false; loadLocal(webView) }
        }

        // Links that want a new window open in the same view.
        func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                     for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
            if navigationAction.targetFrame == nil { webView.load(navigationAction.request) }
            return nil
        }
    }

    func makeUIView(context: Context) -> WKWebView {
        let cfg = WKWebViewConfiguration()
        cfg.allowsInlineMediaPlayback = true
        cfg.websiteDataStore = .default()   // keeps the Claude login between launches
        cfg.applicationNameForUserAgent = "Version/17.0 Mobile/15E148 Safari/604.1"
        cfg.userContentController.addScriptMessageHandler(LocalStore(), contentWorld: .page, name: "store")
        // The app already has its own PIN, so skip the page's second PIN screen.
        let skip = WKUserScript(source: "try{sessionStorage.setItem('ff-in','1')}catch(e){}", injectionTime: .atDocumentStart, forMainFrameOnly: false)
        cfg.userContentController.addUserScript(skip)
        // Cover Claude's toolbar: show only the finance page itself.
        let fullscreen = WKUserScript(source: """
(function(){
  function fit(){
    if(location.pathname.indexOf('/artifact/')!==0)return;
    var fs=[].slice.call(document.querySelectorAll('iframe')).sort(function(a,b){return b.offsetWidth*b.offsetHeight-a.offsetWidth*a.offsetHeight});
    var f=fs[0]; if(!f||f.getAttribute('data-ff-fit')==='1')return;
    f.setAttribute('data-ff-fit','1');
    f.style.cssText+=';position:fixed!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:100%!important;height:100%!important;z-index:2147483647!important;border:0!important;background:#0B0A12!important';
  }
  new MutationObserver(fit).observe(document.documentElement,{childList:true,subtree:true});
  setInterval(fit,1000); fit();
})();
""", injectionTime: .atDocumentEnd, forMainFrameOnly: true)
        cfg.userContentController.addUserScript(fullscreen)
        let web = WKWebView(frame: .zero, configuration: cfg)
        web.navigationDelegate = context.coordinator
        web.uiDelegate = context.coordinator
        web.isOpaque = false
        let bg = UIColor(red: 11/255, green: 10/255, blue: 18/255, alpha: 1)
        web.backgroundColor = bg
        web.scrollView.backgroundColor = bg
        web.allowsBackForwardNavigationGestures = true
        context.coordinator.triedRemote = true
        web.load(URLRequest(url: Self.remote))
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}
