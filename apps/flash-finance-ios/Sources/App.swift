import SwiftUI
import WebKit

@main
struct FinanceApp: App {
    var body: some Scene {
        WindowGroup {
            ZStack {
                Color(red: 11/255, green: 10/255, blue: 18/255).ignoresSafeArea()
                FinanceWebView()
            }
            .preferredColorScheme(.dark)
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
    func makeUIView(context: Context) -> WKWebView {
        let cfg = WKWebViewConfiguration()
        cfg.allowsInlineMediaPlayback = true
        cfg.userContentController.addScriptMessageHandler(LocalStore(), contentWorld: .page, name: "store")
        let web = WKWebView(frame: .zero, configuration: cfg)
        web.isOpaque = false
        let bg = UIColor(red: 11/255, green: 10/255, blue: 18/255, alpha: 1)
        web.backgroundColor = bg
        web.scrollView.backgroundColor = bg
        web.allowsBackForwardNavigationGestures = false
        if let page = Bundle.main.url(forResource: "index", withExtension: "html") {
            web.loadFileURL(page, allowingReadAccessTo: Bundle.main.bundleURL)
        }
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}
