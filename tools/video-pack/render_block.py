"""Render one free 3D block for the paid video pack (owner 2026-12-02: '3D Icon Video Pack' on Whop, $5).

Frame-exact: the kit's player draws any moment with still(t); its loop is 6 s. Each frame is a transparent screenshot
of the canvas plus the label overlay, so labels are included.

Two steps, so a block's frames can be shared across many machines (GitHub's software WebGL draws ~17 s a frame):
  capture: python render_block.py --id glass-laptop --start 0 --end 30 --frames frames/
  encode:  python render_block.py --id glass-laptop --encode frames/ --out out/
Outputs, per block:
  <id>-transparent.webm   VP9 with alpha, 1080x1080, 30 fps, one seamless 6 s loop
  <id>-greenscreen.mp4    H.264 on #00FF00 for chroma key (CapCut, Premiere, DaVinci, any editor)
  <id>.png                transparent still, 1080x1080 (the loop's frame at 2.6 s)
Serve the repo's public/ folder at --base first.
"""
import argparse, asyncio, pathlib, shutil, subprocess

LOOP, FPS, SIZE, STILL_AT = 6.0, 30, 1080, 2.6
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

async def capture(a):
    from playwright.async_api import async_playwright  # only the capture machines have it
    folder = pathlib.Path(a.frames); folder.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
        page = await br.new_page(viewport={"width": SIZE, "height": SIZE})
        page.set_default_timeout(120_000)  # a stuck step fails in 2 minutes instead of hanging the job for hours
        page.on("pageerror", lambda e: print("  page error:", e, flush=True))
        await page.goto(f"{a.base}/free/embed.html?id=none&bg=none", wait_until="load")
        await asyncio.wait_for(page.evaluate(SETUP, [a.id, SIZE]), 120)
        el = page.locator("#frame")
        for i in range(a.start, a.end):
            await asyncio.wait_for(page.evaluate(
                "(t) => { window.__p.still(t); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }", i / FPS), 120)
            await el.screenshot(path=str(folder / f"{i:04d}.png"), omit_background=True)
            print(f"{a.id} frame {i + 1}", flush=True)
        await br.close()

def encode(a):
    src_dir, out = pathlib.Path(a.encode), pathlib.Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    n = len(list(src_dir.glob("*.png")))
    for i in range(n):  # frames must run 0000..n-1 with no gap
        if not (src_dir / f"{i:04d}.png").exists():
            raise SystemExit(f"{a.id}: frame {i} missing")
    src = ["-y", "-framerate", str(FPS), "-i", str(src_dir / "%04d.png")]
    subprocess.run(["ffmpeg", "-loglevel", "error", *src, "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "28",
                    "-auto-alt-ref", "0", str(out / f"{a.id}-transparent.webm")], check=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", *src, "-filter_complex",
                    f"color=c=0x00FF00:s={SIZE}x{SIZE}:r={FPS}[bg];[bg][0:v]overlay=shortest=1,format=yuv420p",
                    "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-movflags", "+faststart", str(out / f"{a.id}-greenscreen.mp4")], check=True)
    still = min(round(STILL_AT * FPS), n - 1)
    shutil.copy(src_dir / f"{still:04d}.png", out / f"{a.id}.png")
    print(f"{a.id}: {n} frames encoded", flush=True)

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--id", required=True); ap.add_argument("--base", default="http://127.0.0.1:8080")
    ap.add_argument("--start", type=int, default=0); ap.add_argument("--end", type=int, default=int(LOOP * FPS))
    ap.add_argument("--frames", default="frames"); ap.add_argument("--encode"); ap.add_argument("--out", default="out")
    a = ap.parse_args()
    encode(a) if a.encode else asyncio.run(capture(a))
