"""Test continuous spin, manual controls and course navigation with Playwright."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SAMPLE = """() => {
    const c = document.querySelector('.heroGlobe canvas')
    const n = c.width
    return Array.from(c.getContext('2d').getImageData(n/4, n/2, n/2, 1).data)
}"""


def check(browser, web=False):
    page = browser.new_page(viewport=dict(width=390 if web else 1366, height=832))
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    if web:
        page.route('https://course.test/**',
                   lambda r: r.fulfill(path=ROOT / r.request.url.split('course.test/')[1]))
        page.goto('https://course.test/index.html')
    else:
        page.goto(next(ROOT.glob('七*.html')).as_uri())

    def moving(expected=True):
        before = page.evaluate(SAMPLE)
        page.wait_for_timeout(360)
        assert (before != page.evaluate(SAMPLE)) == expected

    canvas = page.locator('.heroGlobe canvas')
    control = page.locator('.autoGlobe')
    page.wait_for_function("document.querySelector('.heroGlobe canvas').width >= 480")
    moving()
    box = canvas.bounding_box()
    x, y = (box['x'] + box['width']/2, box['y'] + box['height']/2)
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x - 45, y + 18, steps=4)
    page.wait_for_timeout(160)
    moving(False)
    page.mouse.up()
    page.wait_for_timeout(600)
    moving()
    canvas.press('ArrowRight')
    page.wait_for_timeout(950)
    moving()
    control.click()
    moving(False)
    canvas.press('ArrowLeft')
    page.wait_for_timeout(950)
    moving(False)
    control.click()
    moving()
    page.click('.hero .primary')
    assert not canvas.count()
    page.click('.bread .plain:first-child')
    page.wait_for_function("document.querySelector('.heroGlobe canvas').width >= 480")
    moving()
    page.emulate_media(reduced_motion='reduce')
    page.reload()
    page.wait_for_function("document.querySelector('.heroGlobe canvas').width >= 480")
    moving(False)
    control.click()
    moving()
    assert not errors, errors
    page.close()
    print('web' if web else 'offline', 'rotation and controls passed')


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        check(b)
        check(b, web=True)
        b.close()
