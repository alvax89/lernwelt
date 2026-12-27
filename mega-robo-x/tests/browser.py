"""Lokaler Browsercheck für Mega-Robo X. Alle Bilder landen direkt unter --out."""
import argparse
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

VIEWS = [
    (1280, 720, None),
    (1024, 768, "06-ipad-touch"),
    (768, 1024, "07-ipad-hoch"),
    (844, 390, "08-handy-touch"),
]


def check(browser, url, width, height, name, output):
    touch = bool(name)
    page = browser.new_page(viewport={"width": width, "height": height},
                            has_touch=touch, device_scale_factor=1)
    errors = []
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("requestfailed", lambda request: errors.append(request.url))
    page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)

    def ready():
        page.wait_for_function("!!window.__MRX")

    def press(label):
        target = page.get_by_role("button", name=label, exact=True)
        target.tap() if touch else target.click()

    def frame():
        page.evaluate("new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done())))")
        assert not errors, errors
        assert page.evaluate("""() => {
          const root = document.documentElement, canvas = document.querySelector('canvas')
          const r = canvas.getBoundingClientRect()
          const inside = b => b.left >= -.1 && b.right <= innerWidth + .1 &&
            b.top >= -.1 && b.bottom <= innerHeight + .1
          const buttons = [...document.querySelectorAll('button')].filter(b => b.offsetWidth)
          const controls = [...document.querySelectorAll('#touch button')].filter(b => b.offsetWidth)
          return !canvas.getContext('2d').imageSmoothingEnabled &&
            root.scrollWidth <= innerWidth && root.scrollHeight <= innerHeight &&
            inside(r) && Math.abs(r.width/r.height - 16/9) < .002 &&
            buttons.every(b => inside(b.getBoundingClientRect())) &&
            controls.every(b => getComputedStyle(b).touchAction === 'none' && b.offsetWidth >= 42) &&
            (innerWidth / innerHeight > 1.4 || controls.every(b => b.getBoundingClientRect().top >= r.bottom))
        }"""), (width, height, page.evaluate("__MRX.state()"))

    def capture(stem):
        frame()
        page.screenshot(path=output / f"{stem}.png")

    def multitouch():
        # Drei unabhängige Finger über Chromes Eingabeschicht, mit echtem Hit-Test.
        session = page.context.new_cdp_session(page)
        def point(action, finger):
            box = page.locator(f'[data-action="{action}"]').bounding_box()
            return dict(id=finger, x=box["x"] + box["width"]/2, y=box["y"] + box["height"]/2)

        def send(event, points):
            session.send("Input.dispatchTouchEvent", {"type": event, "touchPoints": points})

        page.evaluate("""() => {
            const g = __MRX.game, original = g.fx
            window.shotsFired = 0
            g.fx = name => { if (name === 'shoot') window.shotsFired++; original(name) }
        }""")
        fingers = [point("left", 1), point("jump", 2), point("shoot", 3)]
        right = point("right", 1)
        try:
            send("touchStart", fingers)
            page.wait_for_function("!__MRX.game.player.grounded && __MRX.game.player.charge > 0")
            send("touchMove", [right, *fingers[1:]])
            page.wait_for_function("__MRX.game.player.vx > 0 && __MRX.game.player.charge >= 5")
            assert page.evaluate("window.shotsFired === 1")
            assert page.locator('#touch [data-action="right"].held').count() == 1
            send("touchEnd", [])
            page.wait_for_function("__MRX.game.player.grounded && !__MRX.game.player.charge")
            assert page.locator("#touch .held").count() == 0
            assert page.evaluate("scrollX === 0 && scrollY === 0 && visualViewport.scale === 1")
        finally:
            session.detach()

    try:
        page.goto(url)
        ready()
        frame()
        press("Eltern")
        for label in ("Zahlenraum", "Rechenart", "Sound", "Controller-Test", "Zurück", "Zurück"):
            press(label)
        page.reload()
        ready()
        assert page.evaluate("__MRX.game.settings") == {"limit": 20, "mixed": True, "sound": False}
        press("Start")
        page.mouse.move(0, 0)
        page.wait_for_function("__MRX.state().scene === 'select'")
        if not touch:
            capture("01-stage-select")
        press("Intro-Autobahn")
        page.wait_for_function("__MRX.state().scene === 'play'")
        assert page.locator("#touch").is_visible() == touch
        if touch:
            capture(name)
            assert page.locator("#touch button:visible").count() == 9
            multitouch()
        else:
            capture("02-intro-highway")
            page.keyboard.press("Space")
            page.wait_for_function("!__MRX.game.player.grounded")
            page.wait_for_function("__MRX.game.player.grounded")
        page.evaluate("__MRX.startStage('ice'); __MRX.teleport(530,162)")
        press("Öffnen")
        page.evaluate("__MRX.answerWrong()")
        assert page.evaluate("__MRX.game.math.help")
        frame()
        for _ in range(3):
            press(str(page.evaluate("__MRX.game.math.question.result")))
        assert page.evaluate("__MRX.game.items.dash")
        if not touch:
            page.evaluate("""() => {
              __MRX.game.noticeTime = 0
              __MRX.teleport(442,248)
              Object.assign(__MRX.game.player,{vy:1,wall:1,slide:true})
            }""")
            page.keyboard.down("ArrowRight")
            page.wait_for_function("__MRX.game.player.slide")
            capture("03-eis-wandsprung")
            page.keyboard.up("ArrowRight")
        page.mouse.move(0, 0)
        page.evaluate("__MRX.unlockAll(); __MRX.openInventory()")
        frame()
        for label in ("Blaster", "Eis-Schuss", "Funken-Blitz", "Sturm-Tornado", "Krallen-Säge",
                      "Tank nutzen", "Tank laden", "Waffe laden", "Dash-Stiefel", "Schutz-Rüstung",
                      "Mega-Buster", "Eltern", "Weltauswahl", "Zurück"):
            assert page.get_by_role("button", name=label, exact=True).is_visible()
        if not touch:
            page.keyboard.press("ArrowDown")
            page.wait_for_function("__MRX.game.selected === 2")
            capture("04-inventar-erweitert")
        press("Krallen-Säge")
        assert page.evaluate("__MRX.state().player.weapon") == "saw"
        for stage in ("intro", "ice", "volt", "storm", "fire"):
            page.evaluate("id => __MRX.toBoss(id)", stage)
            frame()
            assert page.evaluate("__MRX.state().bossHp > 0")
        if not touch:
            page.keyboard.down("x")
            page.wait_for_function("__MRX.game.player.charge >= 30")
            capture("05-bosskampf")
            page.keyboard.up("x")
        page.evaluate("__MRX.defeatBoss()")
        press("Weltauswahl")
        frame()
        assert page.evaluate("__MRX.state().scene") == "select"
        assert not errors, errors
        print(f"{width} x {height} OK, 0 Konsolenfehler, 0 Seitenfehler, kein Überlauf")
    finally:
        page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("url", nargs="?", default="http://127.0.0.1:8000/")
    parser.add_argument("--chrome", nargs="?", const="/usr/bin/google-chrome", default="/usr/bin/google-chrome")
    parser.add_argument("--out", "--output", type=Path, default=Path("vorschau"))
    args = parser.parse_args()
    if urlparse(args.url).hostname not in {"localhost", "127.0.0.1", "::1"}:
        parser.error("Nur lokale Testadressen sind erlaubt.")
    args.out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chrome)
        try:
            for view in VIEWS:
                check(browser, args.url, *view, args.out)
        finally:
            browser.close()
