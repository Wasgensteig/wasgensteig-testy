// WKWebView: swift tlac-safari2.swift <url> <vystup.pdf> <sirka okna>; pred tlačou ukazVsetko(), po tlači vypíše window.__log
import Cocoa
import WebKit
final class Tlac: NSObject, WKNavigationDelegate {
  let out: URL; let web: WKWebView; let win: NSWindow
  init(url: URL, out: URL, sirka: CGFloat) {
    self.out = out
    let conf = WKWebViewConfiguration()
    if #available(macOS 13.3, *) { conf.preferences.shouldPrintBackgrounds = true }
    web = WKWebView(frame: NSRect(x: 0, y: 0, width: sirka, height: 844), configuration: conf)
    win = NSWindow(contentRect: NSRect(x: 0, y: 0, width: sirka, height: 844), styleMask: [.titled], backing: .buffered, defer: false)
    super.init()
    win.contentView = web; win.orderFrontRegardless()
    web.navigationDelegate = self
    web.load(URLRequest(url: url))
  }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    DispatchQueue.main.asyncAfter(deadline: .now() + 2.0) {
      w.evaluateJavaScript("window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko(); window.__m0 = (window.__log||[]).length; 'ok'") { _, _ in
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self.tlac() }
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
    DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
      self.web.evaluateJavaScript("JSON.stringify(window.__log)") { r, _ in
        print("TLAČ \(self.out.lastPathComponent): \(success ? "hotovo" : "zlyhalo"); udalosti: \(r ?? "nič")")
        NSApp.terminate(nil)
      }
    }
  }
}
let a = CommandLine.arguments
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let t = Tlac(url: URL(string: a[1])!, out: URL(fileURLWithPath: a[2]), sirka: CGFloat(Double(a[3]) ?? 390))
app.run()
