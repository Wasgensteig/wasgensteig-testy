// Safari na Macu (WKWebView, systémový WebKit): načíta stránku v šírke <sirka> bodov, po <cakat> s vyhodnotí JS
// (funkcia, vráti JSON) a uloží snímku stránky. swift meraj-safari.swift <url> <sirka> <js> <snimka.png> [cakat s]
import Cocoa
import WebKit

final class Meraj: NSObject, WKNavigationDelegate {
  let web: WKWebView; let win: NSWindow; let js: String; let out: URL; let cakat: Double
  init(url: URL, sirka: CGFloat, js: String, out: URL, cakat: Double) {
    self.js = js; self.out = out; self.cakat = cakat
    let r = NSRect(x: 0, y: 0, width: sirka, height: 1400)
    web = WKWebView(frame: r, configuration: WKWebViewConfiguration())
    win = NSWindow(contentRect: r, styleMask: [.borderless], backing: .buffered, defer: false)
    super.init()
    win.contentView = web
    win.orderFrontRegardless()
    web.navigationDelegate = self
    web.load(URLRequest(url: url))
  }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    DispatchQueue.main.asyncAfter(deadline: .now() + cakat) {
      w.evaluateJavaScript("JSON.stringify((" + self.js + ")())") { res, err in
        if let r = res as? String { print("MERANIE " + r) } else { print("CHYBA_JS \(String(describing: err))") }; fflush(stdout)
        let c = WKSnapshotConfiguration()
        w.takeSnapshot(with: c) { img, e in
          if let img = img, let tiff = img.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff),
             let png = rep.representation(using: .png, properties: [:]) {
            try? png.write(to: self.out)
            print("SNIMKA \(rep.pixelsWide)x\(rep.pixelsHigh) pre \(Int(img.size.width))x\(Int(img.size.height))")
          } else { print("SNIMKA zlyhala \(String(describing: e))") }
          fflush(stdout)
          NSApp.terminate(nil)
        }
      }
    }
  }
}
let a = CommandLine.arguments
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let m = Meraj(url: URL(string: a[1])!, sirka: CGFloat(Double(a[2]) ?? 390), js: a[3], out: URL(fileURLWithPath: a[4]), cakat: a.count > 5 ? (Double(a[5]) ?? 2) : 2)
app.run()
