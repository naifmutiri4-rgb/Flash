import SwiftUI
import WebKit

@main
struct FinanceApp: App {
    var body: some Scene {
        WindowGroup {
            FinanceWebView().ignoresSafeArea()
        }
    }
}

struct FinanceWebView: UIViewRepresentable {
    static let url = URL(string: "https://claude.ai/artifact/NwgRY2CrFL6tzJ71ddYaop")!

    func makeUIView(context: Context) -> WKWebView {
        let cfg = WKWebViewConfiguration()
        cfg.allowsInlineMediaPlayback = true
        cfg.websiteDataStore = .default()
        let web = WKWebView(frame: .zero, configuration: cfg)
        web.allowsBackForwardNavigationGestures = true
        web.applicationNameForUserAgent = "Version/17.0 Mobile/15E148 Safari/604.1"
        web.load(URLRequest(url: Self.url))
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}
