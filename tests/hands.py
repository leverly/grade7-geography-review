"""Run after python3 build.py. Requires Playwright with Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def check(page):
    evaluate = page.evaluate
    click = page.click
    find = page.locator
    page.set_default_timeout(3500)
    evaluate("state.sound=false")
    click(".studyExtras button:has-text('动手操作')")
    assert find(".handMenu button").count() == 20
    assert find(".handMenu section").count() == 8
    click(".handMenu button:has-text('驾驶测深船')")
    assert evaluate("section===4 && pos===3")
    assert '80 米' in find('.reading').text_content()
    click('.handPlay')
    page.wait_for_function("document.querySelector('.handsTools input').value > 93")
    click('.handPlay')
    paused = find('.handsTools input').input_value()
    page.wait_for_timeout(120)
    assert paused == find('.handsTools input').input_value()

    def action(name):
        find('.handsTools').get_by_text(name, exact=True).click()

    def result(s):
        text = find('.handsResult').inner_text()
        assert s in text, (s, text)

    def adjust(n, i=0):
        find('.handsTools input').nth(i).evaluate("""(el,n)=>{
            el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}))
        }""", n)

    def drag(x0, y0, x1, y1):
        box = find('.handsStage').bounding_box()
        def move(x, y, steps):
            page.mouse.move(box['x']+x*box['width'], box['y']+y*box['height'], steps=steps)
        move(x0,y0,1)
        page.mouse.down()
        move(x1,y1,5)
        page.mouse.up()

    action('海沟')
    assert '7900 米' in find('.reading').text_content()
    click('[data-original]')
    click('#viz>.ghost')
    assert '7900 米' in find('.reading').text_content()
    drag(.55,.4,.16,.4)
    result('大陆架')
    click('[data-reset]')
    assert '80 米' in find('.reading').text_content()
    evaluate('lesson(0,1)')
    action('地球')
    result('第 3 颗')
    evaluate('lesson(0,2)')
    page.drag_and_drop(".handPieces button:first-child",".handPin:last-child")
    assert find('.matched').count() == 1
    action('神舟五号')
    click('.handPin:has-text("月背取样")')
    result('再试试')
    click('.handPin:has-text("送人升空")')
    action('嫦娥六号')
    click('.handPin:has-text("月背取样")')
    result('全部归位')
    evaluate('lesson(1,1)')
    drag(.19,.27,.53,.59)
    result('到达')
    action('下一个坐标 · 1 / 4')
    for name in ['向东','向东','向东','向南']:
        action(name)
    result('到达')
    evaluate('lesson(2,2)')
    action('夏至')
    result('影子最短')
    action('冬至')
    result('影子最长')
    evaluate('lesson(3,3)')
    action('一起对比')
    assert find('.streams .handFlow').count()==4
    evaluate('lesson(3,4)')
    action('走南线')
    action('暴雨积水')
    result('不能通行')
    action('走北线')
    result('绕开')
    for slide, matches in [(0,[3,2,1,0]),(5,[2,0,1])]:
        evaluate(f'lesson(4,{slide})')
        for i,j in enumerate(matches):
            find('.handPieces button').nth(i).click()
            find('.handPin').nth(j).click()
        assert find('.matched').count()==len(matches)
    evaluate('lesson(4,1)')
    action('太平洋居中')
    result('太平洋')
    drag(.25,.48,.66,.48)
    result('相接')
    evaluate('lesson(4,2)')
    action('盆地')
    result('中间低')
    evaluate('lesson(4,4)')
    drag(.27,.4,.47,.4)
    result('挤压')
    drag(.52,.45,.9,.45)
    result('张裂')
    evaluate('lesson(5,0)')
    for _ in range(4):
        for option in ['多云','雨','雪','雷阵雨']:
            action(option)
            if find(".handsResult.solved").count():
                break
        else:
            raise AssertionError("No matching weather")
        click('.handsTools .group:last-child button')
    evaluate('lesson(5,2)')
    adjust(16)
    result('18℃')
    evaluate('lesson(5,3)')
    action('倒入量筒')
    result('顺序')
    for name in ['取下漏斗和储水瓶','用储水筒接雪','加盖融雪','倒入量筒']:
        action(name)
    result('23 毫米')
    evaluate('lesson(6,4)')
    action('种在东坡')
    result('迎风坡')
    action('湿润西风')
    result('背风坡')
    evaluate('lesson(7,0)')
    action('亚洲')
    result('37.8')
    evaluate('lesson(7,1)')
    action('乙地面积减半')
    result('400 人')
    evaluate('lesson(7,2)')
    action('早期')
    result('7 处')
    action('建桥后')
    result('30 处')
    evaluate('lesson(7,3)')
    adjust(40)
    action('加厚墙体')
    result('陡顶')
    action('炎热风沙')
    action('缩小窗户')
    result('小窗挡风沙')
    action('湿热多雨')
    action('架高地板')
    action('缩小窗户')
    result('架空防潮')
    assert evaluate('!Object.keys(state.answers).length && !Object.keys(state.games).length')
    for width in [320,390,768,1024,1366]:
        page.set_viewport_size(dict(width=width,height=850))
        failures=evaluate("""()=>{
          const bad=[]
          function inspect(id){
            if(document.documentElement.scrollWidth>innerWidth+1 ||
              $$('.hands,.handsTools,.handMenu,.handRange,.studyExtras').some(e=>e.scrollWidth>e.clientWidth+1))bad.push(id)
          }
          home();handsOn.menu();inspect('home');modal.close()
          for(const {i,j,id} of notes){
            lesson(i,j);inspect(id)
            if(!$('.hands'))continue
            $('[data-original]').click()
            if(!$('#viz>.ghost')||$('.hands'))bad.push(id+' original')
            $('#viz>.ghost').click()
            if(!$('.hands'))bad.push(id+' return')
            $('[data-reset]').click()
            if(!$('.handsResult').textContent)bad.push(id+' reset')
          }
          return bad
        }""")
        assert not failures, (width, failures)


def run():
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        errors=[]
        for online in [False,True]:
            page=browser.new_page(reduced_motion='reduce' if online else 'no-preference')
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('console',lambda m:errors.append(m.text[:100]) if m.type=='error' else None)
            if online:
                # Same-origin requests for the web version are fulfilled locally.
                page.route('https://course.test/**',lambda r:r.fulfill(path=ROOT/r.request.url.split('course.test/')[1]))
                page.goto('https://course.test/index.html')
            else:
                page.goto(next(ROOT.glob('七*.html')).as_uri())
            check(page)
            assert not errors,errors
            page.close()
            print('web' if online else 'offline', '20 activities passed')
        page=browser.new_page(has_touch=True,is_mobile=True,viewport=dict(width=375,height=812))
        page.goto(next(ROOT.glob('七*.html')).as_uri())
        page.evaluate('lesson(4,0)')
        page.tap('.handPieces button:first-child')
        page.tap('.handPin:last-child')
        assert page.locator('.matched').count()==1
        page.evaluate('lesson(4,3)')
        page.locator('.handsTools input').focus()
        page.keyboard.press('ArrowRight')
        assert page.evaluate('section===4 && pos===3 && +$(".handsTools input").value===93')
        print('touch and keyboard passed')
        browser.close()


if __name__=='__main__':
    run()
