"""Run after python3 build.py. Requires Playwright with Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def check(page):
    run = page.evaluate
    assert run("required.length===41 && extras.length===109 && notes.length===34")
    assert run("new Set(bank.map(q=>q.id)).size===150 && new Set(bank.map(q=>q.q)).size===150")
    assert run("""notes.every(({s,i,j})=>s.items.length>=4 && s.items.length<=6 &&
                     modules[i].questions.some(q=>q.si===j))""")
    assert run("""bank.every(q=>q.why && q.tag && q.opts.every(Boolean) &&
                     new Set(q.opts).size===4 && modules[q.mi].slides[q.si].items.includes(q))""")
    run("state.sound=false; labHub()")
    assert page.locator(".labGrid button").count() == 10
    for i in range(10):
        run("k=>openLab(k,true)", i)
        page.click(".labPlay")
        assert page.locator(".labPlay").text_content() == "暂停"
        page.click(".labPlay")
        assert run("""()=>{
          const input=$('.labControl input')
          for(const b of $$('.lab .group button')){
            b.click()
            for(const val of [0,Math.round(input.max/2),input.max]){
              input.value=val
              input.oninput()
              if(!$('.labScene svg') || /NaN|undefined|Infinity/.test($('.lab').innerHTML))return false
            }
          }
          return true
        }"""), i
    # Existing students should only need the new ocean item.
    run("""required.filter(q=>q.id!=='q45').forEach(q=>state.answers[q.id]={first:0,last:0,count:1})
           quiz(4)""")
    assert run("coverage()===33 && $('.question h2').textContent.includes('盐田')")
    run("state.answers={}; home()")
    for width in (390, 1366):
        page.set_viewport_size({"width": width, "height": 820})
        run("""()=>{
          for(const q of bank){
            quiz(q.mi,false,{items:[q],j:q.si,hub:q.mi,title:'考点专练'})
            if(document.documentElement.scrollWidth>innerWidth+1)throw Error('overflow '+q.id)
            if(q.fig&&!$('.qfig svg,.qfig img'))throw Error('missing figure '+q.id)
            const t=$$('.option').find(b=>$('span',b).textContent===q.opts[0])
            t.click()
            if(!$('#judge .good')||!$('#judge p').textContent.includes(q.why))throw Error(q.id)
            if($('#judge .plain').getAttribute('onclick')!=='lesson('+q.mi+','+q.si+')')throw Error(q.id)
            $('#judge .primary').click()
            if(!$('.results'))throw Error(q.id)
          }
        }""")
        assert run("coverage()===34 && resultsOf(bank).n===150 && weak().length===0")
    page.reload()
    assert run("resultsOf(bank).n===150")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(next(ROOT.glob("七*.html")).as_uri())
        check(page)
        assert not errors, errors
        print("Practice, labs and coverage checks passed")
        browser.close()
