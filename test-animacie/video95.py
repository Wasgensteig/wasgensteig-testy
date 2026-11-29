"""Video animácie opráv testovacieho textu: snímky 30/s cez WasgensteigAnimacia.pretoc, mobil 390 px."""
import functools, http.server, io, os, subprocess, sys, threading, shutil
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
eng, root, out = sys.argv[1], sys.argv[2], sys.argv[3]
port = int(sys.argv[4]) if len(sys.argv) > 4 else 8901
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Q, directory=root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
try:
    import imageio_ffmpeg; FF = imageio_ffmpeg.get_ffmpeg_exe()
except Exception:
    FF = shutil.which("ffmpeg")
d = "/tmp/video-snimky"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
fp = next((f for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf", "/Library/Fonts/Arial.ttf") if os.path.exists(f)), None)
font = ImageFont.truetype(fp, 36) if fp else ImageFont.load_default()
with sync_playwright() as p:
    b = getattr(p, eng).launch(); ctx = b.new_context(viewport={"width": 390, "height": 900}, device_scale_factor=3, reduced_motion="reduce"); pg = ctx.new_page()
    pg.goto(f"http://127.0.0.1:{port}/anim/t95.html"); pg.wait_for_function("() => window.WasgensteigAnimacia && document.fonts.status === 'loaded'"); pg.wait_for_timeout(1200)
    pg.evaluate("WasgensteigAnimacia.ukazVsetko()")
    dlzka = pg.evaluate("WasgensteigAnimacia.plan(document.querySelector('[data-animacia]'), true).dlzka")
    n = int(round((dlzka / 1000 + 3.0) * 30)) + 1
    bb = pg.locator("article").bounding_box()
    clip = {"x": 0, "y": max(0, bb["y"] - 16), "width": 390, "height": min(900, bb["height"] + 40)}
    for i in range(n):
        t = i * 1000 / 30
        pg.evaluate("async (t) => { WasgensteigAnimacia.pretoc(document.querySelector('[data-animacia]'), t); if (WasgensteigAnimacia.nacitane) await WasgensteigAnimacia.nacitane(); }", t)
        im = Image.open(io.BytesIO(pg.screenshot(clip=clip))).convert("RGB")
        w, h = im.size; im = im.crop((0, 0, w - w % 2, h - h % 2))
        dr = ImageDraw.Draw(im); dr.text((im.width - 210, im.height - 48), f"{t/1000:5.2f} s".replace(".", ","), fill=(150, 150, 150), font=font)
        im.save(f"{d}/s{i:04d}.png")
    pg.evaluate("WasgensteigAnimacia.ukazVsetko()"); b.close()
srv.shutdown()
subprocess.run([FF, "-y", "-loglevel", "error", "-framerate", "30", "-i", f"{d}/s%04d.png", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], check=True)
print(eng, "snímok", n, "->", out)
