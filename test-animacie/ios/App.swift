// iOS Simulator: WKWebView načíta stránku a vytlačí ju cez viewPrintFormatter (ako Safari na iPhone) do PDF.
import UIKit
import WebKit

@main
class AppDelegate: UIResponder, UIApplicationDelegate, WKNavigationDelegate {
  var window: UIWindow?
  var web: WKWebView!
  func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
    let args = ProcessInfo.processInfo.arguments
    let url = URL(string: args.count > 1 ? args[1] : "http://127.0.0.1:8921/ob/k-nic.html")!
    let w = UIWindow(frame: UIScreen.main.bounds)
    let vc = UIViewController()
    web = WKWebView(frame: UIScreen.main.bounds, configuration: WKWebViewConfiguration())
    web.navigationDelegate = self
    vc.view.addSubview(web)
    w.rootViewController = vc
    w.makeKeyAndVisible()
    window = w
    print("NACITAVAM \(url) obrazovka \(UIScreen.main.bounds.size)"); fflush(stdout)
    web.load(URLRequest(url: url))
    return true
  }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    DispatchQueue.main.asyncAfter(deadline: .now() + 3) {
      w.evaluateJavaScript("window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko(); 'ok'") { _, _ in
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self.tlac() }
      }
    }
  }
  func webView(_ w: WKWebView, didFail n: WKNavigation!, withError e: Error) { print("CHYBA \(e)"); fflush(stdout); exit(2) }
  func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) { print("CHYBA \(e)"); fflush(stdout); exit(2) }
  func tlac() {
    let r = UIPrintPageRenderer()
    r.addPrintFormatter(web.viewPrintFormatter(), startingAtPageAt: 0)
    let paper = CGRect(x: 0, y: 0, width: 595.28, height: 841.89)
    r.setValue(NSValue(cgRect: paper), forKey: "paperRect")
    r.setValue(NSValue(cgRect: paper.insetBy(dx: 36, dy: 36)), forKey: "printableRect")
    let data = NSMutableData()
    UIGraphicsBeginPDFContextToData(data, paper, nil)
    let n = r.numberOfPages
    r.prepare(forDrawingPages: NSRange(location: 0, length: n))
    for i in 0..<n { UIGraphicsBeginPDFPage(); r.drawPage(at: i, in: UIGraphicsGetPDFContextBounds()) }
    UIGraphicsEndPDFContext()
    let out = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("tlac.pdf")
    data.write(to: out, atomically: true)
    DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
      self.web.evaluateJavaScript("JSON.stringify(window.__log)") { res, _ in
        print("TLAC_HOTOVO strany=\(n) \(out.path)"); print("UDALOSTI \(res ?? "nič")"); fflush(stdout)
        exit(0)
      }
    }
  }
}
