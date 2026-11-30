// iOS Simulator (Safari na iPhone a iPade = WKWebView), od balíka 1.28: načíta testovaciu stránku, zmeria polohy sadzby (JS z argumentu), urobí dve snímky
// (WKWebView.takeSnapshot do Documents/obrazovkaN.png a cez simctl pri značkách OBRAZOVKA1/2) a vytlačí stránku
// cez viewPrintFormatter do PDF. Okno cez UIScene (iOS 26 bez neho okno neukáže).
import UIKit
import WebKit

final class Beh: NSObject, WKNavigationDelegate {
  static let shared = Beh()
  var web: WKWebView!
  let vc = UIViewController()
  var js = "() => 'bez merania'"
  var posun1 = "document.querySelector('.text-telo').scrollIntoView(); 'ok'"
  var posun2 = "document.querySelectorAll('.text-telo .strofa')[3].scrollIntoView(); 'ok'"
  let docs = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
  func start(bounds: CGRect) {
    let args = ProcessInfo.processInfo.arguments
    let url = URL(string: args[1])!
    if args.count > 2 { js = args[2] }
    if args.count > 3 { posun1 = args[3] }
    if args.count > 4 { posun2 = args[4] }
    web = WKWebView(frame: bounds, configuration: WKWebViewConfiguration())
    web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    web.scrollView.contentInsetAdjustmentBehavior = .never   // výrez stránky = celé okno (súradnice snímky = súradnice stránky)
    web.navigationDelegate = self
    vc.view.addSubview(web)
    print("NACITAVAM \(url) obrazovka \(bounds.size)"); fflush(stdout)
    web.load(URLRequest(url: url))
  }
  func snimka(_ n: Int, potom: @escaping () -> Void) {
    web.takeSnapshot(with: nil) { img, err in
      if let d = img?.pngData() { try? d.write(to: self.docs.appendingPathComponent("obrazovka\(n).png")) }
      print("OBRAZOVKA\(n) \(img.map { "\($0.size) x\($0.scale)" } ?? "bez snímky \(String(describing: err))")"); fflush(stdout)
      DispatchQueue.main.asyncAfter(deadline: .now() + 2.5) { potom() }
    }
  }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    DispatchQueue.main.asyncAfter(deadline: .now() + 3) {
      w.evaluateJavaScript("JSON.stringify((" + self.js + ")())") { res, err in
        if let r = res as? String { print("MERANIE " + r) } else { print("CHYBA_JS \(String(describing: err))") }; fflush(stdout)
        w.evaluateJavaScript(self.posun1) { _, _ in
          DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) {
            self.snimka(1) {
              w.evaluateJavaScript(self.posun2) { _, _ in
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) { self.snimka(2) { self.tlac() } }
              }
            }
          }
        }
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
    let out = docs.appendingPathComponent("tlac.pdf")
    data.write(to: out, atomically: true)
    print("TLAC_HOTOVO strany=\(n) \(out.path)"); fflush(stdout)
    DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { exit(0) }
  }
}

@objc(SceneDelegate)
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?
  func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
    guard let ws = scene as? UIWindowScene else { return }
    let w = UIWindow(windowScene: ws)
    w.rootViewController = Beh.shared.vc
    w.makeKeyAndVisible()
    window = w
    Beh.shared.start(bounds: ws.coordinateSpace.bounds)
  }
}

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool { true }
  func application(_ application: UIApplication, configurationForConnecting s: UISceneSession, options: UIScene.ConnectionOptions) -> UISceneConfiguration {
    let c = UISceneConfiguration(name: "Default", sessionRole: s.role)
    c.delegateClass = SceneDelegate.self
    return c
  }
}
