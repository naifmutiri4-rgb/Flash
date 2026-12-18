import Foundation

/// Store settings. Edit here.
enum Config {
    static let store = "فشار"
    /// WhatsApp number in international format without "+", e.g. "9665xxxxxxxx". Empty = ordering off.
    static let whatsapp = ""
    /// Optional Salla product link per platform id. Takes priority over WhatsApp.
    static let orderLinks: [String: String] = [:]
    /// What each platform's plan includes, written by the store owner. Empty = nothing shown.
    static let features: [String: [String]] = [:]
    /// One guarantee line shown under the plans. Empty = hidden.
    static let guarantee = ""
}

struct Plan: Identifiable, Hashable {
    let id: String
    let duration: String
    let price: Int?   // SAR. nil = price on request
    var highlighted = false
}

extension Platform {
    var plans: [Plan] {
        func three(_ m: Int?, _ q: Int?, _ y: Int?) -> [Plan] {
            [Plan(id: id + "-1", duration: "شهر", price: m),
             Plan(id: id + "-3", duration: "٣ أشهر", price: q, highlighted: true),
             Plan(id: id + "-12", duration: "سنة", price: y)]
        }
        switch id {
        case "netflix": return three(11, 33, 132)
        case "shahid":  return three(10, 30, 120)
        case "osn":     return three(10, 30, 120)
        default:        return three(nil, nil, nil)
        }
    }

    func orderURL(for plan: Plan) -> URL? {
        if let s = Config.orderLinks[id], s.hasPrefix("https://"), let u = URL(string: s) { return u }
        let digits = Config.whatsapp.filter(\.isNumber)
        guard !digits.isEmpty else { return nil }
        let text = "السلام عليكم، أبغى اشتراك \(name) لمدة \(plan.duration)"
        var c = URLComponents(string: "https://wa.me/\(digits)")
        c?.queryItems = [URLQueryItem(name: "text", value: text)]
        return c?.url
    }
}
