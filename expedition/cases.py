# Exercises against a private test context, never the user's progress.
assert ev("[sites.length,notes.length,bank.length,labs.length,handsOn.count,new Set(bank.map(q=>q.id)).size,writing.length]")==[8,34,175,10,20,175,3]
assert ev("view==='atlas'&&!$('#allPoints')&&!$('.topicRow')&&$('.openIndex').hash==='#allPoints'")
click('.openIndex')
page.wait_for_selector('#allPoints')
assert ev("view==='catalog'&&!$('.ocean')&&location.hash==='#allPoints'")
page.go_back()
page.wait_for_selector('.openIndex')
assert ev("view==='atlas'&&!$('#allPoints')")
page.go_forward()
page.wait_for_selector('#allPoints')
page.reload()
assert ev("view==='catalog'&&!$('.ocean')&&scrollY===0")
assert ev("getComputedStyle($('#allPoints')).outlineStyle==='none'")
assert page.locator('#allPoints .topicGroup').count()==8
assert page.locator('#allPoints .goLearn:enabled').count()==34
assert page.locator('#allPoints .goDrill:enabled').count()==34
assert ev("Array.from(document.querySelectorAll('.goDrill')).reduce((s,b)=>s+parseInt(b.innerText),0)") == 175
assert ev("!document.body.innerText.includes('undefined')")
assert ev("['journal','kit','classic','examHome','practiceHub','report','labHub','exportF','showLog'].every(k=>!(k in window))")
assert ev("$$('header button:not(.ib)').length===1&&$('.insignia').innerText.includes('返回地图')")
shot('index',1440,900)
page.fill('.pointSearch input','等高线')
assert 0<page.locator('.goLearn:visible').count()<34
page.fill('.pointSearch input','雨会落在哪一坡')
assert page.locator('.goLearn:visible').count()==3
page.fill('.pointSearch input','山地研学路线设计')
assert page.locator('.goLearn:visible').count()==1
page.fill('.pointSearch input','不存在的关键词')
assert page.locator('#emptyPoints').is_visible()
page.fill('.pointSearch input','')
# A brand-new record can go straight to the very last drill and lesson.
page.locator('.goDrill').last.click()
assert ev("view==='review'&&Object.keys(state.answers).length===0")
click('.insignia')
assert ev("view==='atlas'&&!location.hash&&!$('#allPoints')")
click('.openIndex')
page.locator('.goLearn').last.click()
assert ev("view==='learn'&&section===7&&pos===3")
click('.under .primary')
assert ev("view==='catalog'")
click('.indexActions .leaf')
assert ev("section===7&&pos===3")
ev("lesson(0,2)")
click('.under .primary')
assert ev("section===1&&pos===0")
page.keyboard.press('ArrowLeft')
assert ev("section===0&&pos===2")
click('.bread button:first-child')
assert ev("view==='catalog'&&document.activeElement.id==='group-0'")
# Verify that every open row points to the expected course or quiz.
ev("""()=>{
 for(const item of notes){
   const group=document.getElementById('group-'+item.i)
   const row=group.querySelectorAll('.topicRow')[item.j]
   for(const [selector,fn] of [['.goLearn','lesson'],['.goDrill','topicQuiz']]){
    let b=row.querySelector(selector)
    if(!b.offsetHeight||b.disabled||b.getAttribute('onclick')!==fn+'('+item.i+','+item.j+')')throw Error(item.s.title)
   }
 }
} """)
ev('lesson(3,2)')
shot('point',1366,870)
ev('home()')
print('All 34 lecture and quiz entries visible, last point, resume and chapter crossing passed',flush=True)
for w,h in [(1280,720),(375,812),(320,680),(1440,900)]:
    page.set_viewport_size(dict(width=w,height=h))
    for i in range(8):
        ev('choose('+str(i)+')')
        assert ev('document.documentElement.scrollWidth<=innerWidth'),(w,i)
        assert ev("""[...document.querySelectorAll('.isle')].every(el=>{let r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})"""), ('occluded',w,i)
    ev('returnMap()')
    if w==1280:shot('laptop')
    if w==375:shot('mobile-map')
    assert ev("!$('#allPoints')&&$('.openIndex').getBoundingClientRect().top<innerHeight")
    click('.openIndex')
    page.wait_for_selector('#allPoints')
    assert ev("view==='catalog'&&!$('.ocean')&&document.documentElement.scrollWidth<=innerWidth")
    click('.indexFoot button')
    assert ev("view==='atlas'&&!location.hash")
    click('.chapterJump')
    assert ev("view==='catalog'&&document.activeElement.id==='group-3'")
    if w==375:shot('mobile-index')
    click('.insignia')
click('.depart')
click('.phrase:nth-child(1)')
click('.phrase:nth-child(3)')
click('.nextF button')
assert ev("draftF().issues.includes('审题条件')")
click('.phrase:nth-child(4)')
click('.nextF button')
click('.dials button:nth-child(2)')
click('#lockF')
assert ev("draftF().issues.includes('读图判断')")
click('.dials button:nth-child(1)')
click('.toolF button')
ev('walkF(70)')
shot('profile',1280,760)
click('.plateTop button')
ev('instrument(0)')
ev('modal.close()')
click('#lockF')
page.fill('textarea','我走甲线，同样爬高，水平距离更长。')
page.reload()
click('.depart')
assert ev("draftF().text.includes('我走甲线')")
click('#taskF .fullF')
click('[onclick="reasonF(1)"]')
click('[onclick="reasonF(0)"]')
click('[onclick="rateF(0,true)"]')
click('[onclick="rateF(1,false)"]')
click('[onclick="rateF(2,true)"]')
page.fill('#fixF textarea','两条线都升高 300 米。')
click('#submitF')
assert ev('earned()===1&&visits(0)===1&&book.progress[0].needsReview&&!book.logs')
click('#taskF .fullF')
assert ev("view==='trip'&&draftF().i===1")
ev("returnMap()")
assert ev("!$('.goLearn')&&$('.openIndex')")
print('Wrong attempts, resume, feedback and next station passed',flush=True)
run_helper="""()=>{
 window.testRun=(i,assist=false,review=false)=>{
  enterTrip(i,review)
  let d=draftF(),m=mission(i,d.v)
  if(!m.options[m.key]||!m.read[m.key]||m.checks.length!==3||m.draw(m.key).includes('NaN'))throw Error(m.title)
  if(d.step==='mark'){
    markKeys(m).forEach((t,k)=>{if(t[0]==='+')markF(k)})
    verifyMark()
  }else if(d.step!=='write')throw Error('expected independent response')
  if(assist)revealF()
  if(d.review){writeF(m.checks.join(''));commitF()}
  for(let k=0;k<m.options.length;k++)instrument(k)
  instrument(m.key)
  decideF()
  if(!d.review){writeF(m.checks.join(''));commitF()}
  if(d.step!=='why')throw Error('expected why, got '+d.step)
  reasonF(0)
  if(d.step!=='check')throw Error('expected check')
  for(let j=0;j<3;j++)rateF(j,true)
  finishF()
 }
}"""
ev(run_helper)
ev('for(let i=1;i<8;i++)testRun(i)')
assert ev('earned()===8')
page.reload()
ev(run_helper)
ev('choose(0)')
click('.depart')
assert ev("draftF().review&&draftF().i===0")
assert ev("!document.querySelector('.dials')")
ev('testRun(0,true,true)')
assert ev('!book.progress[0].passed')
click('.linksF button:first-child')
assert ev("draftF().review&&draftF().i===0")
ev("for(let i=0;i<8;i++){testRun(i,false,true);testRun(i,false,true)}")
assert ev("sites.every(s=>book.progress[s.i].passed&&visits(s.i)>=3)&&!book.logs")
print('All 8 stations and immediate repeat visits passed',flush=True)
ev('choose(1)')
click('.repeatTrip .outlineField')
assert ev("draftF().step==='mark'&&!draftF().review")
ev('lesson(3,2)')
shot('lesson',1366,870)
click('.maskBtn')
assert ev("!!$('.term.covered')")
click('.maskBtn')
click('.try summary')
click('.recallPoint button:first-child')
assert ev("state.recall['3-2']==='again'")
click('.lessonTools .plain')
page.wait_for_function("modal.open && document.querySelector('.zoom img').naturalWidth>0")
ev('modal.close()')
click('[onclick^="ridgeSheet("]')
assert ev("document.querySelectorAll('.sheetF textarea').length===3")
for i,text in enumerate(['甲线更缓，升高300米。','东风。','湿润气流在乙坡抬升。']):
    page.locator('textarea').nth(i).fill(text)
click('[onclick="openRidge()"]')
click('.rainTog button:first-child')
assert ev("document.querySelector('#windCap').innerText==='假设风向反转'")
shot('ridge',1230,850,True)
ev("document.querySelectorAll('.rubricF button:first-child').forEach(b=>b.click())")
click('[onclick="finishRidge()"]')
assert ev("view==='learn'&&section===3&&pos===2&&state.ridgeF.v===1&&!state.ridgePast")
print('Integrated map exercise, recall, school source, wind reversal and self-check passed',flush=True)

# Click every context-specific activity, then work through the entire bank.
audit = ev("""()=>{
 const tools=new Set(), tasks=new Set(), checks=new Set(), applications=new Set(), visits=new Set()
 for(const {i,j,s} of notes){
  lesson(i,j)
  if(!$('#viz').children.length || $('.lessonHead h2').textContent!==s.title)throw Error(s.title)
  if($('.hands'))tasks.add($('.hands').dataset.task)
  if($('.labLink')){
   tools.add($('.labLink').getAttribute('onclick'))
   $('.labLink').click()
   if(!modal.open||!$('.labScene svg'))throw Error('lab '+s.title)
   $('.lab .row .ghost').click()
   if(view!=='review'||section!==i||pos!==j)throw Error('lab practice '+s.title)
   lesson(i,j)
  }
  const actions=$$('.relatedPoint').map(el=>el.getAttribute('onclick'))
  for(const action of actions){
   lesson(i,j)
   $$('.relatedPoint').find(el=>el.getAttribute('onclick')===action).click()
   if(action.startsWith('game')){
    checks.add(i)
    if(view!=='game'||!$('#goal').textContent)throw Error('challenge '+s.title)
    $('.under .primary').click()
    if(view!=='review'||section!==i||pos!==j)throw Error('game practice '+s.title)
   }else if(action.startsWith('applyPoint')){
    applications.add(action)
    if(!modal.open||$$('.applyPoint textarea').length!==3||!$('.applyPoint .qfig svg'))throw Error('writing '+s.title)
    modal.close()
   }else if(action.startsWith('enterTrip')){
    if(view!=='trip'||sites[activeSite].mi!==i||sites[activeSite].si!==j)throw Error('trip '+s.title)
    visits.add(activeSite)
   }else if(action.startsWith('ridgeSheet')){
    $('.tripBar button').click()
    if(view!=='learn'||section!==i||pos!==j)throw Error('ridge '+s.title)
   }
  }
 }
 return [tasks.size,tools.size,checks.size,applications.size,visits.size]
}""")
assert audit==[20,10,8,3,8],audit
print('All 20 hands-on activities, 10 experiments, 8 challenges, 3 writing sets and 8 trip links checked',flush=True)
ev("""()=>{
 const q=notes[0].s.items[0]
 topicQuiz(0,0)
 $$('.options span').find(x=>x.textContent===q.opts[1]).click()
 if(!$('#judge .bad'))throw Error('no feedback')
 $('#judge .plain').click()
 $('.lessonPractice button:last-child').click()
 if($('.question h2').textContent!==q.q)throw Error('wrong retry')
 $$('.options span').find(x=>x.textContent===q.opts[0]).click()
 $('#judge .primary').click()
 if(weak().length||state.answers[q.id].first!==1)throw Error('correction')
 for(const {i,j,s} of notes){
  lesson(i,j)
  $('.lessonPractice button').click()
  for(const q of s.items.filter(q=>!state.answers[q.id])){
   if($('.question h2').textContent!==q.q||$$('.options button').length!==4)throw Error(q.id)
   if(q.fig&&!$('.question .qfig').children.length)throw Error(q.fig)
   $$('.options span').find(x=>x.textContent===q.opts[0]).click()
   if(!$('#judge .good'))throw Error('incorrect '+q.id)
   $('#judge .primary').click()
  }
  if($('.options')||!$('.question h2').textContent.includes('本轮'))throw Error('finish '+s.title)
 }
}""")
assert ev("coverage()===34&&weak().length===0&&Object.keys(state.answers).length===175")
print('All 175 questions completed, including first-try feedback and correction',flush=True)
for w,h in [(375,812),(1280,720)]:
    page.set_viewport_size(dict(width=w,height=h))
    if w==375:
        ev('lesson(3,2)')
        shot('mobile-topic',full=True)
    overflow=ev("""()=>{
      const pages=[]
      function check(title){if(document.documentElement.scrollWidth>innerWidth)pages.push(title)}
      for(const {i,j,s} of notes){
        lesson(i,j);check(s.title)
        topicQuiz(i,j);check('practice-'+s.title)
      }
      for(let i=0;i<8;i++){enterTrip(i);check('trip-'+i)}
      ridgeSheet(3,2);check('ridge')
      return pages
    }""")
    assert not overflow,(w,overflow)
# Loading a prior save must preserve its progress without resuming archived modes.
ev("""()=>{
 const old={logs:[{i:4,v:0,passed:true,issues:[],due:99999}],drafts:{},pick:null}
 state.field=old
 state.exam={running:true}
 save()
}""")
page.reload()
assert ev("view==='atlas'&&visits(4)===1&&stationStatus(4)==='复测通过'&&coverage()===34")
ev("choose(4)")
click('.depart')
assert ev("draftF().v===1&&draftF().review")
print('Small and large layouts and legacy progress checked')
