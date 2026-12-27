"""Optionaler Abnahmetest mit Python-Playwright und lokalem HTTP-Server."""
import argparse
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

def check(browser, url, width, height, touch, output):
    output.mkdir(parents=True, exist_ok=True)
    page = browser.new_page(viewport={"width": width, "height": height}, has_touch=touch)
    errors = []
    page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("requestfailed", lambda request: errors.append(request.url))
    page.clock.install()
    page.goto(url)
    page.wait_for_function("!!window.__MRX")
    assert page.evaluate("""() => {
      const r = document.querySelector('canvas').getBoundingClientRect()
      const root = document.documentElement
      return !document.querySelector('canvas').getContext('2d').imageSmoothingEnabled &&
        root.scrollWidth <= innerWidth && root.scrollHeight <= innerHeight &&
        r.left >= -0.1 && r.right <= innerWidth + 0.1 &&
        r.top >= -0.1 && r.bottom <= innerHeight + 0.1 &&
        Math.abs(r.width / r.height - 16 / 9) < 0.001
    }""")
    def capture(name):
        # Nach einem API-Aufruf erst das nächste fertig gezeichnete Bild aufnehmen.
        page.evaluate("new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done())))")
        page.screenshot(path=output / f"{name}.png")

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
    capture("01-level-gameplay")
    if touch:
        assert page.locator("#touch").is_visible()
        page.locator('[data-action="jump"]').tap()
    else:
        page.keyboard.press("Space")
    page.wait_for_function("__MRX.game.player.vy < 0")
    page.wait_for_function("__MRX.game.player.grounded")
    # Testuhr kurz anhalten, damit auch auf langsamen Rechnern der Schuss im Bild bleibt.
    now = datetime.fromtimestamp(page.evaluate("Date.now()") / 1000, timezone.utc)
    page.clock.pause_at(now + timedelta(seconds=1))
    page.keyboard.press("x")
    page.clock.run_for(150)
    assert page.evaluate("__MRX.game.shots.some(b => b.type === 'blast')")
    page.screenshot(path=output / "02-kampf-explosion.png")
    page.clock.resume()
    page.evaluate("__MRX.teleport(530,162)")
    page.wait_for_function("!__MRX.game.shots.length && !__MRX.game.combatTime")
    # Durch den gleichen Startwert sind die Zählkugeln in beiden Formaten vergleichbar.
    page.evaluate("""async () => {
      const {seeded} = await import('./src/math.js')
      __MRX.game.rng = seeded(699)
    }""")
    press("Öffnen")
    page.evaluate("__MRX.answerWrong()")
    assert page.evaluate("__MRX.game.math.help")
    capture("03-mathe-overlay")
    for _ in range(3):
        answer = page.evaluate("__MRX.game.math.question.result")
        press(str(answer))
    assert page.evaluate("__MRX.state().unlocked.dash")
    press("Inventar")
    press("Zurück")
    page.evaluate("__MRX.startBoss()")
    page.wait_for_function("__MRX.state().bossHp > 0")
    capture("05-bosskampf")
    page.evaluate("__MRX.defeatBoss()")
    press("Ausprobieren")
    assert page.evaluate("__MRX.state().player.weapon") == "saw"
    page.evaluate("__MRX.teleport(1990,162)")
    page.keyboard.press("x")
    page.wait_for_function("__MRX.state().energy < 20")
    page.wait_for_function("!__MRX.game.player.cool")
    capture("06-krallen-saege-farbwechsel")
    assert page.evaluate("__MRX.state().unlocked") == {"saw": True, "dash": True}
    press("Inventar")
    page.keyboard.press("ArrowRight")
    page.wait_for_function("__MRX.game.selected === 1")
    capture("04-inventar")
    for label in ("Blaster", "Krallen-Säge", "Tank nutzen", "Tank laden",
                  "Waffe laden", "Dash-Stiefel", "Eltern", "Zurück"):
        assert page.get_by_role("button", name=label, exact=True).is_visible()
    press("Blaster")
    assert page.evaluate("__MRX.state().player.weapon") == "blaster"
    page.evaluate("__MRX.openInventory()")
    press("Krallen-Säge")
    assert page.evaluate("__MRX.state().player.weapon") == "saw"
    assert not errors, errors
    print(f"{width} x {height} OK, 0 Konsolenfehler. Vorschauen in {output}")
    page.close()

def reference(browser, source, output):
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    page.goto(source.resolve().as_uri())
    page.evaluate("PlasmaRobo.start(1, false)")
    page.wait_for_function("PlasmaRobo.state().bereit")
    page.evaluate("PlasmaRobo.antworte(PlasmaRobo.state().richtige)")
    page.wait_for_function("PlasmaRobo.state().bereit && PlasmaRobo.state().gegnerArt === 'rad'")
    page.locator("#szene").screenshot(path=output / "referenz.png")
    page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("url")
    parser.add_argument("--chrome", action="store_true", help="Installiertes Chrome verwenden")
    parser.add_argument("--output", type=Path, default=Path("/workspace/mega-robo-x-preview"))
    parser.add_argument("--reference", type=Path, help="Lokale Plasma-Robo-HTML-Datei")
    args = parser.parse_args()
    if urlparse(args.url).hostname not in {"localhost", "127.0.0.1", "::1"}:
        parser.error("Nur lokale Testadressen sind erlaubt.")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome" if args.chrome else None)
        try:
            check(browser, args.url, 1280, 720, False, args.output)
            check(browser, args.url, 844, 390, True, args.output / "handy")
            if args.reference:
                reference(browser, args.reference, args.output)
        finally:
            browser.close()
