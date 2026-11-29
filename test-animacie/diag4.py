"""WebKit: rozšírenie rámika vsuvky do strán výplňou alebo súmernou šírkou, s maskou aj bez nej."""
import functools, http.server, io, sys, threading
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT, PORT, ENGINE = sys.argv[1], int(sys.argv[2]), sys.argv[3]


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()

# v = [spôsob do strán: 'vypln' | 'sirka' | 'ziadny', maska: bool]
NASTAV = """([sposob, maska]) => { document.querySelectorAll('article ins.vsuvka').forEach(i => {
  const s = i.style;
  if (i.__pov === undefined) i.__pov = s.cssText;
  s.cssText = i.__pov; i.classList.remove('animacia-ramik');
  if (sposob === 'nic') return;
  const cs = getComputedStyle(i), H = 15, D = 25, W = 120;
  i.classList.add('animacia-ramik');
  s.setProperty('padding-top', H + 'px'); s.setProperty('margin-top', 'calc(' + cs.marginTop + ' - ' + H + 'px)');
  s.setProperty('padding-bottom', D + 'px'); s.setProperty('margin-bottom', 'calc(' + cs.marginBottom + ' - ' + D + 'px)');
  s.setProperty('--anim-pt', H + 'px');
  let L = 0;
  if (sposob === 'vypln') { L = W / 2;
    s.setProperty('padding-left', L + 'px'); s.setProperty('margin-left', 'calc(' + cs.marginLeft + ' - ' + L + 'px)');
    s.setProperty('padding-right', L + 'px'); s.setProperty('margin-right', 'calc(' + cs.marginRight + ' - ' + L + 'px)'); }
  if (sposob === 'sirka') { L = W / 2;
    s.setProperty('width', W + 'px');
    s.setProperty('margin-left', 'calc(' + cs.marginLeft + ' - ' + L + 'px)'); s.setProperty('margin-right', 'calc(' + cs.marginRight + ' - ' + L + 'px)'); }
  s.setProperty('--anim-pl', L + 'px');
  if (maska) {
    const img = 'linear-gradient(to right, #000 100000px, transparent 100001px)';
    for (const pre of ['', '-webkit-']) { s.setProperty(pre + 'mask-image', img); s.setProperty(pre + 'mask-size', '100% 100%'); s.setProperty(pre + 'mask-repeat', 'no-repeat'); }
  }
}); }"""


def snimka(page):
    return np.asarray(Image.open(io.BytesIO(page.locator("article").screenshot(animations="disabled"))).convert("RGB")).astype(np.int16)


with sync_playwright() as p:
    br = getattr(p, ENGINE).launch()
    for dpr in (1.0, 2.0, 2.75, 3.0):
        page = br.new_context(viewport={"width": 390, "height": 1600}, device_scale_factor=dpr, reduced_motion="reduce").new_page()
        riadok = []
        for c in (19, 32):
            page.goto(f"http://127.0.0.1:{PORT}/anim/t{c}.html")
            page.wait_for_function("() => window.WasgensteigAnimacia && document.fonts.status === 'loaded'")
            page.wait_for_timeout(900)
            F = snimka(page)
            for v in (["ziadny", False], ["ziadny", True], ["vypln", False], ["vypln", True], ["sirka", False], ["sirka", True]):
                page.evaluate(NASTAV, v); S = snimka(page)
                r = "výška!" if S.shape != F.shape else str(int((np.abs(F - S).max(axis=2) > 0).sum()))
                riadok.append(f"t{c} {v[0]}{'+maska' if v[1] else ''}: {r}")
                page.evaluate(NASTAV, ["nic", False])
        print(f"hustota {dpr:g}: " + " | ".join(riadok), flush=True)
    br.close()
srv.shutdown()
