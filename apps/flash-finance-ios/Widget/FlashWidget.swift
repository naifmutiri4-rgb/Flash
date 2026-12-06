import WidgetKit
import SwiftUI

/* Home-screen widget: today's net, orders, time since the last order and any low supplier balance.
   The app writes a small snapshot into the shared app group every time the dashboard draws. */

struct Snap {
    var net = 0.0, orders = 0, month = 0.0, last = 0.0, low = "", at = 0.0
    static func load() -> Snap? {
        guard let s = UserDefaults(suiteName: "group.com.flashstore.finance")?.string(forKey: "snap"),
              let j = try? JSONSerialization.jsonObject(with: Data(s.utf8)) as? [String: Any] else { return nil }
        func d(_ k: String) -> Double { (j[k] as? NSNumber)?.doubleValue ?? 0 }
        return Snap(net: d("net"), orders: Int(d("orders")), month: d("month"), last: d("last"), low: j["low"] as? String ?? "", at: d("at"))
    }
}

struct Entry: TimelineEntry { let date: Date; let snap: Snap? }

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> Entry { Entry(date: Date(), snap: Snap(net: 412.5, orders: 6, month: 8240, last: Date().timeIntervalSince1970 * 1000 - 3_600_000)) }
    func getSnapshot(in context: Context, completion: @escaping (Entry) -> Void) { completion(Entry(date: Date(), snap: Snap.load() ?? placeholder(in: context).snap)) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
        let now = Date()
        /* redraw every 15 minutes so "آخر طلب قبل" stays right */
        let entries = (0..<8).map { Entry(date: now.addingTimeInterval(Double($0) * 900), snap: Snap.load()) }
        completion(Timeline(entries: entries, policy: .atEnd))
    }
}

private let bg = Color(red: 11/255, green: 10/255, blue: 18/255)
private let card = Color(red: 22/255, green: 20/255, blue: 42/255)
private let ink = Color(red: 238/255, green: 235/255, blue: 1)
private let muted = Color(red: 142/255, green: 137/255, blue: 179/255)
private let pink = Color(red: 1, green: 61/255, blue: 127/255)
private let teal = Color(red: 0, green: 229/255, blue: 212/255)
private let amber = Color(red: 242/255, green: 181/255, blue: 68/255)
private let bad = Color(red: 1, green: 92/255, blue: 122/255)

func money(_ v: Double) -> String {
    let f = NumberFormatter(); f.numberStyle = .decimal; f.maximumFractionDigits = abs(v) >= 1000 ? 0 : 2; f.minimumFractionDigits = 0
    f.locale = Locale(identifier: "en_US")
    return f.string(from: NSNumber(value: v)) ?? "\(v)"
}
func ago(_ ms: Double, _ now: Date) -> String {
    guard ms > 0 else { return "ما فيه طلبات" }
    let m = max(0, Int((now.timeIntervalSince1970 * 1000 - ms) / 60000))
    if m < 60 { return "قبل \(m) د" }
    let h = m / 60; if h < 24 { return "قبل \(h) س" }
    return "قبل \(h / 24) يوم"
}

struct FlashWidgetView: View {
    @Environment(\.widgetFamily) var family
    let e: Entry
    var body: some View {
        Group {
            if let s = e.snap { content(s) } else {
                VStack(spacing: 6) {
                    Image(systemName: "bolt.fill").foregroundColor(pink)
                    Text("افتح فلاش المالية مرة عشان تطلع أرقامك").font(.system(size: 12, weight: .semibold)).foregroundColor(ink).multilineTextAlignment(.center)
                }
            }
        }
        .environment(\.layoutDirection, .rightToLeft)
        .widgetBackground(LinearGradient(colors: [card, bg], startPoint: .topTrailing, endPoint: .bottomLeading))
    }

    @ViewBuilder func content(_ s: Snap) -> some View {
        let stale = s.last > 0 && e.date.timeIntervalSince1970 * 1000 - s.last > 86_400_000
        VStack(alignment: .leading, spacing: 4) {
            HStack(spacing: 4) {
                Image(systemName: "bolt.fill").font(.system(size: 11, weight: .bold)).foregroundColor(pink)
                Text("صافي اليوم").font(.system(size: 12, weight: .semibold)).foregroundColor(muted)
                Spacer(minLength: 0)
            }
            Text(money(s.net)).font(.system(size: family == .systemSmall ? 28 : 32, weight: .bold, design: .rounded))
                .foregroundColor(s.net < 0 ? bad : ink).minimumScaleFactor(0.6).lineLimit(1)
            Text("\(s.orders) \(s.orders == 1 ? "طلب" : "طلبات") · ر.س").font(.system(size: 12, weight: .medium)).foregroundColor(muted)
            Spacer(minLength: 2)
            HStack(spacing: 4) {
                Image(systemName: "clock").font(.system(size: 10))
                Text("آخر طلب " + ago(s.last, e.date)).font(.system(size: 11, weight: .semibold)).lineLimit(1)
            }
            .foregroundColor(stale ? amber : teal)
            if family != .systemSmall {
                HStack {
                    Text("الشهر: \(money(s.month)) ر.س").font(.system(size: 11, weight: .medium)).foregroundColor(muted)
                    Spacer()
                }
            }
            if !s.low.isEmpty {
                Text("⚠️ اشحن: " + s.low).font(.system(size: 10, weight: .bold)).foregroundColor(bad).lineLimit(family == .systemSmall ? 1 : 2)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

extension View {
    @ViewBuilder func widgetBackground<B: View>(_ b: B) -> some View {
        if #available(iOSApplicationExtension 17.0, *) { self.containerBackground(for: .widget) { b } }
        else { self.padding().background(b) }
    }
}

@main
struct FlashWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "FlashWidget", provider: Provider()) { FlashWidgetView(e: $0) }
            .configurationDisplayName("فلاش المالية")
            .description("صافي اليوم وآخر طلب ورصيد المزودين.")
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}
