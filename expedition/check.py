"""Local checks of the offline edition or the Pages entry point. All state lives inside a fresh browser context."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

root = Path(__file__).resolve().parent.parent
temp = root / 'tmp'
temp.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport=dict(width=1440,height=900))
    errors = []
    page.on('pageerror', lambda e: (errors.append(e.message), print(e.stack[:400])))
    page.on('console', lambda m: print(m.text[:360]) if m.type=='error' else None)
    page.set_default_timeout(2400)
    if '--pages' in sys.argv:
        site = 'https://course.test/grade7-geography-review/'
        page.route(site+'**', lambda r: r.fulfill(path=root / (r.request.url[len(site):] or 'index.html')))
        page.goto(site)
        page.evaluate("async () => {await mapsLoaded}")
    else:
        page.goto((root / '地理远征·七上期末考察站.html').as_uri())
    page.wait_for_function("document.querySelector('.islandArt')?.naturalWidth > 0")
    def shot(name, w=0, h=0, full=False):
        if w:
            page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(155)
        page.screenshot(path=temp/('exp-'+name+'.jpg'), quality=86, full_page=full)
    ev,click=page.evaluate,page.click
    print(page.title(),ev('document.body.dataset.view'),errors,flush=True)
    assert not errors
    if 'test' in sys.argv:
        exec((root / 'expedition/cases.py').read_text())
    else:
        shot('home')
        shot('narrow',1024,730)
        shot('phone',390,844,True)
        click('.depart')
        shot('small',0,0,True)
        shot('trip',1440,900)
        for i in range(1,8):
            ev('enterTrip('+str(i)+')')
            shot('trip'+str(i))
    b.close()
    assert not errors, errors
