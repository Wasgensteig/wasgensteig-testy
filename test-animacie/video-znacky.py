"""Natočí skutočný beh animácie skúšobnej stránky (Playwright video, 2x) a zmeria body oblúčikov v každej snímke.
   python video-znacky.py <engine> <koreň> <port> <výstup> <url> [bez]   (bez = web obrázky oblúčikov nepripraví vopred, skript Grafiky ich načíta až pri použití)"""
import functools, http.server, threading, sys, glob, os, subprocess, json
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
ENG, ROOT, PORT, OUT, URL = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4], sys.argv[5]
BEZ = len(sys.argv) > 6 and sys.argv[6] == "bez"
os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = getattr(p, ENG).launch()
    ctx = b.new_context(viewport={"width": 430, "height": 640}, device_scale_factor=2, record_video_dir=OUT, record_video_size={"width": 430, "height": 640})
    pg = ctx.new_page()
    pg.add_init_script(("document.addEventListener('DOMContentLoaded', () => { if (window.WasgensteigVsuvka) WasgensteigVsuvka.oblucikyPriprav = () => Promise.resolve(); });" if BEZ else "") + "window.__snimky = []; (function f(t){ window.__snimky.push(t); requestAnimationFrame(f); })(0);")
    pg.goto(f"http://127.0.0.1:{PORT}/{URL}")
    pg.wait_for_timeout(13500)
    r = pg.evaluate("""() => { const a = window.__snimky, d = []; for (let i = 1; i < a.length; i++) d.push(a[i] - a[i-1]);
      const box = [...document.querySelectorAll('.slabiky')].map(e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; });
      return {n: a.length, dlhe: d.filter(x => x > 34).length, max: Math.max(...d.slice(5)), box}; }""")
    json.dump(r, open(OUT + "/box.json", "w"))
    ctx.close(); b.close()
v = glob.glob(OUT + "/*.webm")[0]
subprocess.run(["ffmpeg", "-loglevel", "error", "-i", v, "-vf", "fps=50", OUT + "/f%04d.png"], check=True)
fs = sorted(glob.glob(OUT + "/f*.png"))
rows = []
for f in fs:
    a = np.asarray(Image.open(f).convert("RGB")).astype(int)
    red = (a[..., 0] - a[..., 1] > 30) & (a[..., 0] - a[..., 2] > 25)
    rows.append([int(red[int(t):int(b) + 14, int(l) - 3:int(r) + 3].sum()) for (l, t, r, b) in r_box] if False else None)
    rows[-1] = [int(red[int(t):int(b) + 14, int(l) - 3:int(r) + 3].sum()) for (l, t, r, b) in r["box"]]
rows = np.array(rows)
np.save(OUT + "/rows.npy", rows)
tag = f"{ENG}{' bez prípravy' if BEZ else ''}"
print(tag, "rAF snímok", r["n"], "dlhých (>34 ms)", r["dlhe"], "najdlhšia", round(r["max"]), "video snímok", len(fs), flush=True)
for k in range(rows.shape[1]):
    s_ = rows[:, k]; mx = s_.max()
    # blikanie: pokles o viac ako 25 % maxima a návrat (snímka i nižšia ako i-1 aj i+1)
    blik = [i for i in range(1, len(s_) - 1) if s_[i] < s_[i - 1] - 0.25 * mx and s_[i] < s_[i + 1] - 0.25 * mx]
    print(tag, "oblúčiky", k, "max", int(mx), "bliknutí", len(blik), "snímky", blik[:15], flush=True)
