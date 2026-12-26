"""Optionaler Abnahmetest mit Python-Playwright und lokalem HTTP-Server."""
import argparse
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

def check(browser, url, width, height, touch):
    page = browser.new_page(viewport={"width": width, "height": height}, has_touch=touch)
    errors = []
    page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("requestfailed", lambda request: errors.append(request.url))
    page.goto(url)
    page.wait_for_function("!!window.__MRX")
    assert page.evaluate("""() => {
      const r = document.querySelector('canvas').getBoundingClientRect()
      const root = document.documentElement
      return root.scrollWidth <= innerWidth && root.scrollHeight <= innerHeight &&
        r.left >= -0.1 && r.right <= innerWidth + 0.1 &&
        r.top >= -0.1 && r.bottom <= innerHeight + 0.1 &&
        Math.abs(r.width / r.height - 16 / 9) < 0.001
    }""")
    def press(label):
        button = page.get_by_role("button", name=label, exact=True)
        button.tap() if touch else button.click()

    press("Eltern")
    press("Zahlenraum")
    press("Rechenart")
    press("Sound")
    press("Zurück")
    page.reload()
    page.wait_for_function("!!window.__MRX")
    assert page.evaluate("window.__MRX.game.settings") == {"limit":20, "mixed":True, "sound":False}
    press("Start")
    page.wait_for_function("__MRX.state().scene === 'play'")
    if touch:
        assert page.locator("#touch").is_visible()
        page.locator('[data-action="jump"]').tap()
    else:
        page.keyboard.press("Space")
    page.wait_for_function("__MRX.game.player.vy < 0")
    page.wait_for_function("__MRX.game.player.grounded")
    page.evaluate("__MRX.teleport(530,162)")
    press("Öffnen")
    page.evaluate("__MRX.answerWrong()")
    assert page.evaluate("__MRX.game.math.help")
    for _ in range(3):
        answer = page.evaluate("__MRX.game.math.question.result")
        press(str(answer))
    assert page.evaluate("__MRX.state().unlocked.dash")
    press("Inventar")
    press("Zurück")
    page.evaluate("__MRX.startBoss()")
    page.wait_for_function("__MRX.state().bossHp > 0")
    page.evaluate("__MRX.defeatBoss()")
    press("Ausprobieren")
    assert page.evaluate("__MRX.state().player.weapon") == "saw"
    page.keyboard.press("x")
    page.wait_for_function("__MRX.state().energy < 20")
    assert not errors, errors
    print(f"{width} x {height} OK")
    page.close()

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("url")
    parser.add_argument("--chrome", action="store_true", help="Installiertes Chrome verwenden")
    args = parser.parse_args()
    if urlparse(args.url).hostname not in {"localhost", "127.0.0.1", "::1"}:
        parser.error("Nur lokale Testadressen sind erlaubt.")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome" if args.chrome else None)
        try:
            check(browser, args.url, 1280, 720, False)
            check(browser, args.url, 844, 390, True)
        finally:
            browser.close()
