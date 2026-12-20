// Safari na Macu (WKWebView, systémový WebKit) pre skúšku lomky 1.46, podľa podoba-textu/safari-davka-vyska.swift: úlohy zo
// súboru JSON [{url, sirka, vyska, snimka?}] za sebou; po načítaní čaká, kým stránka nezapíše window.__lomka (najviac 120 s),
// vypíše „VYSLEDOK i <json>“ (alebo „CHYBA i …“) a uloží snímku. swift safari-lomka.swift ulohy.json
import Cocoa
import WebKit
struct Uloha: Decodable { let url: String; let sirka: Double; let vyska: Double; let snimka: String? }
final class Davka: NSObject, WKNavigationDelegate {
  let ulohy: [Uloha]; var i = 0; var web: WKWebView?; var win: NSWindow?; var t0 = Date()
  init(_ u: [Uloha]) { ulohy = u; super.init() }
  func dalsia() {
    guard i < ulohy.count else { NSApp.terminate(nil); return }
    let u = ulohy[i], r = NSRect(x: 0, y: 0, width: u.sirka, height: u.vyska)
    let w = WKWebView(frame: r, configuration: WKWebViewConfiguration())
    let o = NSWindow(contentRect: r, styleMask: [.borderless], backing: .buffered, defer: false)
    o.contentView = w; o.orderFrontRegardless()
    w.navigationDelegate = self; web = w; win = o
    w.load(URLRequest(url: URL(string: u.url)!))
  }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) { t0 = Date(); skus(w) }
  func skus(_ w: WKWebView) {
    w.evaluateJavaScript("window.__lomka ? JSON.stringify(window.__lomka) : ''") { res, err in
      let s = res as? String ?? ""
      if s.isEmpty && Date().timeIntervalSince(self.t0) < 120 {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self.skus(w) }; return
      }
      if s.isEmpty { print("CHYBA \(self.i) bez výsledku \(String(describing: err))") } else { print("VYSLEDOK \(self.i) " + s) }
      fflush(stdout)
      let hotovo = { self.win?.orderOut(nil); self.i += 1; self.dalsia() }
      guard let cesta = self.ulohy[self.i].snimka else { hotovo(); return }
      DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) {
        w.takeSnapshot(with: WKSnapshotConfiguration()) { img, _ in
          if let img = img, let t = img.tiffRepresentation, let rep = NSBitmapImageRep(data: t),
             let png = rep.representation(using: .png, properties: [:]) { try? png.write(to: URL(fileURLWithPath: cesta)) }
          hotovo()
        }
      }
    }
  }
}
let data = try! Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1]))
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let davka = Davka(try! JSONDecoder().decode([Uloha].self, from: data))
DispatchQueue.main.async { davka.dalsia() }
app.run()
