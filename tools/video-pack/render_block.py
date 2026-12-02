"""Render one free 3D block for the paid video pack (owner 2026-12-02: '3D Icon Video Pack' on Whop, $5).

Frame-exact: the kit's player draws any moment with still(t); its loop is 6 s. Each frame is a transparent screenshot
of the canvas plus the label overlay, so labels are included. Outputs, per block:
  <id>-transparent.webm   VP9 with alpha, 1080x1080, 30 fps, one seamless 6 s loop
  <id>-greenscreen.mp4    H.264 on #00FF00 for chroma key (CapCut, Premiere, DaVinci, any editor)
  <id>.png                transparent still at 2048x2048
Usage: python render_block.py --id glass-laptop --base http://127.0.0.1:8080 --out out/
(serve the repo's public/ folder at --base first).
"""
import argparse, asyncio, pathlib, subprocess, tempfile
from playwright.async_api import async_playwright

LOOP, FPS = 6.0, 30
SETUP = """async ([id, size]) => {
  document.documentElement.classList.add('clear');
  document.querySelector('.s')?.remove();
  const wrap = document.createElement('div');
  wrap.id = 'frame'; wrap.style.cssText = `position:fixed;left:0;top:0;width:${size}px;height:${size}px`;
  wrap.innerHTML = `<canvas id="c2" width="${size}" height="${size}" style="position:absolute;inset:0;width:100%;height:100%"></canvas><svg id="o2" style="position:absolute;inset:0;width:100%;height:100%"></svg>`;
  document.body.append(wrap);
  await document.fonts.ready;
  const { play } = await import('/free/kit/player.js');
  const { blocks } = await (await fetch('/free/blocks.json')).json();
  const block = blocks.find((b) => b.id === id);
  if (!block) throw new Error('no block ' + id);
  window.__p = await play(document.getElementById('c2'), block, { base: '/free/kit/', overlay: document.getElementById('o2') });
  window.__p.stop();
}"""

async def frames(page, size, times, folder):
    await page.set_viewport_size({"width": size, "height": size})
    el = page.locator("#frame")
    for i, t in enumerate(times):
        await asyncio.wait_for(page.evaluate("(t) => { window.__p.still(t); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }", t), 120)
        await el.screenshot(path=str(folder / f"{i:04d}.png"), omit_background=True)
        if i % 15 == 0:
            print(f"  {size}px frame {i + 1}/{len(times)}", flush=True)

async def main(a):
    out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
        for size, times, kind in [(1080, [i / FPS for i in range(int(a.seconds * FPS))], "loop"), (2048, [2.6], "still")]:
            page = await br.new_page(viewport={"width": size, "height": size})
            page.set_default_timeout(120_000)  # a stuck step fails in 2 minutes instead of hanging the job for hours
            page.on("console", lambda m: print("  page:", m.text, flush=True))
            page.on("pageerror", lambda e: print("  page error:", e, flush=True))
            print(f"{a.id}: {kind} at {size}px", flush=True)
            await page.goto(f"{a.base}/free/embed.html?id=none&bg=none", wait_until="load")
            await asyncio.wait_for(page.evaluate(SETUP, [a.id, size]), 120)
            with tempfile.TemporaryDirectory() as tmp:
                tmp = pathlib.Path(tmp)
                await frames(page, size, times, tmp)
                if kind == "still":
                    (tmp / "0000.png").replace(out / f"{a.id}.png")
                else:
                    src = ["-y", "-framerate", str(FPS), "-i", str(tmp / "%04d.png")]
                    subprocess.run(["ffmpeg", *src, "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "28",
                                    "-auto-alt-ref", "0", str(out / f"{a.id}-transparent.webm")], check=True)
                    subprocess.run(["ffmpeg", *src, "-filter_complex", f"color=c=0x00FF00:s={size}x{size}:r={FPS}[bg];[bg][0:v]overlay=shortest=1,format=yuv420p",
                                    "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-movflags", "+faststart", str(out / f"{a.id}-greenscreen.mp4")], check=True)
            await page.close()
        await br.close()

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--id", required=True); ap.add_argument("--base", default="http://127.0.0.1:8080"); ap.add_argument("--out", default="out"); ap.add_argument("--seconds", type=float, default=LOOP, help="shorter for a quick test")
    asyncio.run(main(ap.parse_args()))
