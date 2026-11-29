import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1920,"height":1080})
        await pg.goto("file://"+__import__("os").path.abspath("deck.html")+""); await pg.wait_for_timeout(1500)
        await pg.pdf(path="SeaPerch-North-Africa-2027-Partner-Pack.pdf",width="1920px",height="1080px",print_background=True)
        n=await pg.evaluate("document.querySelectorAll('.s').length")
        for i in range(n):
            el=pg.locator('.s').nth(i); await el.screenshot(path=f"p{i+1:02d}.png")
        await b.close()
asyncio.run(main())
