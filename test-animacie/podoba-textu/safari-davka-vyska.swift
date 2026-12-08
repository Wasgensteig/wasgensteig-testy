// Safari na Macu (WKWebView, systémový WebKit), podľa balik-132/safari-davka.swift s výškou okna: úlohy zo súboru JSON [{url, sirka, vyska?, js, snimka?, cakat?}] za sebou
// v jednom procese; pre každú vypíše „VYSLEDOK i <json>“ (alebo „CHYBA i …“) a uloží snímku. swift safari-davka.swift ulohy.json
import Cocoa
import WebKit
struct Uloha: Decodable { let url: String; let sirka: Double; let vyska: Double?; let js: String; let snimka: String?; let cakat: Double? }
final class Davka: NSObject, WKNavigationDelegate {
  let ulohy: [Uloha]; var i = 0; var web: WKWebView?; var win: NSWindow?
  init(_ u: [Uloha]) { ulohy = u; super.init() }
  func dalsia() {
    guard i < ulohy.count else { NSApp.terminate(nil); return }
    let u = ulohy[i], r = NSRect(x: 0, y: 0, width: u.sirka, height: u.vyska ?? 1400)
    let w = WKWebView(frame: r, configuration: WKWebViewConfiguration())
    let o = NSWindow(contentRect: r, styleMask: [.borderless], backing: .buffered, defer: false)
    o.contentView = w; o.orderFrontRegardless()
    w.navigationDelegate = self; web = w; win = o
    w.load(URLRequest(url: URL(string: u.url)!))
  }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    let u = ulohy[i]
    DispatchQueue.main.asyncAfter(deadline: .now() + (u.cakat ?? 2.0)) {
      w.evaluateJavaScript("JSON.stringify((" + u.js + ")())") { res, err in
        if let s = res as? String { print("VYSLEDOK \(self.i) " + s) } else { print("CHYBA \(self.i) \(String(describing: err))") }
        fflush(stdout)
        let hotovo = { self.win?.orderOut(nil); self.i += 1; self.dalsia() }
        guard let cesta = u.snimka else { hotovo(); return }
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
}
let data = try! Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1]))
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let davka = Davka(try! JSONDecoder().decode([Uloha].self, from: data))
DispatchQueue.main.async { davka.dalsia() }
app.run()
