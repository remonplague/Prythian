#!/usr/bin/env python3
"""python3 tools/shot.py pagina.html uscita.png [larghezza] [altezza] [fullpage 0/1] [js]"""
import sys, asyncio
from playwright.async_api import async_playwright
async def main():
    url, out = sys.argv[1], sys.argv[2]
    w = int(sys.argv[3]) if len(sys.argv) > 3 else 1440
    h = int(sys.argv[4]) if len(sys.argv) > 4 else 900
    full = len(sys.argv) > 5 and sys.argv[5] == "1"
    js = sys.argv[6] if len(sys.argv) > 6 else ""
    async with async_playwright() as p:
        try: b = await p.chromium.launch()
        except Exception: b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width": w, "height": h})
        errs = []
        pg.on("pageerror", lambda e: errs.append("PAGEERROR " + str(e)))
        pg.on("console", lambda m: errs.append(m.type + ": " + m.text) if m.type in ("error", "warning") and "net::" not in m.text and "Failed to load" not in m.text else None)
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto(url if "://" in url else "file://" + url)
        await pg.wait_for_timeout(600)
        if js:
            await pg.evaluate(js)
            await pg.wait_for_timeout(500)
        await pg.screenshot(path=out, full_page=full)
        for e in errs[:20]: print(e)
        await b.close()
asyncio.run(main())
