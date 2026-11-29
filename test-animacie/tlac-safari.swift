// Tlač zo Safari (WKWebView, systémový WebKit) do PDF: swift tlac-safari.swift <url> <vystup.pdf> <zastavit: 1|0> <cakat s> <pozadia: 1|0>
import Cocoa
import WebKit

final class Tlac: NSObject, WKNavigationDelegate {
  let out: URL; let zastavit: Bool; let cakat: Double; let pozadia: Bool
  let web: WKWebView; let win: NSWindow
  init(url: URL, out: URL, zastavit: Bool, cakat: Double, pozadia: Bool) {
    self.out = out; self.zastavit = zastavit; self.cakat = cakat; self.pozadia = pozadia
    let conf = WKWebViewConfiguration()
    if #available(macOS 13.3, *) { conf.preferences.shouldPrintBackgrounds = pozadia }
    web = WKWebView(frame: NSRect(x: 0, y: 0, width: 900, height: 1200), configuration: conf)
    win = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 900, height: 1200), styleMask: [.titled], backing: .buffered, defer: false)
    super.init()
    win.contentView = web
    win.orderFrontRegardless()
    web.navigationDelegate = self
    web.load(URLRequest(url: url))
  }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    DispatchQueue.main.asyncAfter(deadline: .now() + cakat) {
      let js = (self.out.lastPathComponent.hasPrefix("safari-priehladnost") || self.out.lastPathComponent.hasPrefix("safari-varianty")) ? "'kontrola'" : self.zastavit ? "window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko(); 'ok'" : "document.querySelectorAll('article [style]').length + ' prvkov so zásahom'"
      w.evaluateJavaScript(js) { r, _ in
        print("stav pred tlačou: \(String(describing: r))")
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { self.tlac() }
      }
    }
  }
  func tlac() {
    let pi = NSPrintInfo.shared.copy() as! NSPrintInfo
    pi.paperSize = NSSize(width: 595.28, height: 841.89)
    pi.topMargin = 36; pi.bottomMargin = 36; pi.leftMargin = 36; pi.rightMargin = 36
    pi.horizontalPagination = .fit; pi.verticalPagination = .automatic
    pi.jobDisposition = .save
    pi.dictionary().setObject(out, forKey: NSPrintInfo.AttributeKey.jobSavingURL as NSCopying)
    let op = web.printOperation(with: pi)
    op.showsPrintPanel = false; op.showsProgressPanel = false
    op.view?.frame = NSRect(x: 0, y: 0, width: 523, height: 770)
    op.runModal(for: win, delegate: self, didRun: #selector(hotovo(_:success:contextInfo:)), contextInfo: nil)
  }
  @objc func hotovo(_ op: NSPrintOperation, success: Bool, contextInfo: UnsafeMutableRawPointer?) {
    print("TLAČ safari \(out.lastPathComponent): \(success ? "hotovo" : "zlyhalo")")
    NSApp.terminate(nil)
  }
}
let a = CommandLine.arguments
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let t = Tlac(url: URL(string: a[1])!, out: URL(fileURLWithPath: a[2]), zastavit: a[3] == "1", cakat: Double(a[4]) ?? 1.5, pozadia: a.count > 5 && a[5] == "1")
app.run()
