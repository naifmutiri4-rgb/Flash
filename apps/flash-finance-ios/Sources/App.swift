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
