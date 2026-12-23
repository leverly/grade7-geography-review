const main=$('main'), modal=$('dialog'), key='geo-stars-202612-v1'
let state={recall:{},answers:{},visited:{},games:{},seconds:0,where:[0,0],sound:true}, storeOK=true
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{storeOK=false}
let view='home', section=0,pos=0, toastID, ctxAudio, lastTime=Date.now(), streak=0
const pad=n=>String(n).padStart(2,'0'), sum=a=>a.reduce((p,q)=>p+q,0)
const tm=sec=>[Math.floor(sec/3600),Math.floor(sec%3600/60),sec%60].map(pad).join(':')
const acc=(a,b)=>b?Math.round(a/b*100)+'%':'—'
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{if(storeOK)toast('浏览器无法保存，请保持本页打开');storeOK=false}}
function toast(s){let el=$('#toast');el.textContent=s;el.classList.add('on');clearTimeout(toastID);toastID=setTimeout(()=>el.classList.remove('on'),2500)}
function tone(ok=true){
 if(!state.sound||!window.AudioContext)return
 try{ctxAudio??=new AudioContext()
 const c=ctxAudio; if(c.state==='suspended')c.resume()
 ;(ok?[523,659,784]:[285,240]).forEach((f,i)=>{let o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.08
  o.frequency.value=f*(ok?1+.03*Math.min(6,streak):1);o.connect(g);g.connect(c.destination)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.055,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.start(t);o.stop(t+.31)})
 }catch{}
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const rich=s=>s.replace(/\*([^*]+)\*/g,'<b>$1</b>')
function btn(t,action,cls='ghost',ico='',end=''){return `<button class="${cls}" onclick="${action}">${ico?icon(ico):''}${t}${end?icon(end):''}</button>`}
function ib(i,a,t){return `<button class="ib" title="${t}" aria-label="${t}" onclick="${a}">${icon(i,20)}</button>`}
const logo=`<svg width="41" height="41" viewBox="0 0 44 44" fill="none"><defs><linearGradient id="lg" x2="1" y2="1"><stop stop-color="#91fce2"/><stop offset="1" stop-color="#18b6ec"/></linearGradient></defs><g transform="rotate(-28 22 22)" stroke="url(#lg)" stroke-width="2.3"><circle cx="22" cy="22" r="15"/><path d="M8 17c7 4 21 4 28 0M7 25q14 7 30 0M22 7c-11 5-10 25 0 30M22 7c11 5 10 25 0 30"/><path d="M8 18C-18 30 58 30 36 18" stroke="#9efee3" stroke-width="2.7"/></g><circle cx="37" cy="9" r="3.3" fill="#ffcf7e"/></svg>`
function header(){
 $('header').innerHTML=`<div class="wrap head"><button class="brand" onclick="home()">${logo}地理星球</button><nav>${[['课程地图','home()','map'],['模拟考场','examHome()','clipboard-check'],['学情诊断','report()','activity']].map(([t,a,ic],i)=>btn(t,a,['home','learn','game','quiz'].includes(view)?i===0?'active':'':i===(view==='exam'?1:2)?'active':'',ic)).join('')}</nav><div class="controls"><span class="time" title="累计课堂学习时长">${icon('timer',17)}<span id="elapsed">${tm(state.seconds)}</span></span>${ib(state.sound?'volume-2':'volume-x','sound() ',state.sound?'关闭音效':'开启音效')}${ib(document.fullscreenElement?'minimize':'maximize','fullscreen()',document.fullscreenElement?'退出全屏':'全屏')}</div></div>`
}
function sound(){state.sound=!state.sound;save();header();tone();toast(state.sound?'已开启音效':'音效已关闭')}
function fullscreen(){try{let p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p?.catch(()=>toast('请使用浏览器的全屏选项'))}catch{toast('请使用浏览器的全屏选项')}}
document.onfullscreenchange=header
function screen(name,html,top=true){
 modal.close();view=name;document.body.dataset.view=name;header();main.innerHTML=html;if(top)window.scrollTo(0,0)
}
function pop(title,html,wide=false){
 modal.className=wide?'wide':'';modal.innerHTML=`<div class="popTop"><h2>${title}</h2>${ib('x','modal.close()','关闭')}</div><div class="popInner">${html}</div>`
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function source(pg){
 const k='p-'+pad(pg)
 pop('复习指导　'+pad(pg)+' / 21',`<div class="zoom"><img src="${A[k]}" alt="指导第 ${pg} 页" onclick="this.classList.toggle('large')"></div><div class="row between">${pg>1?btn('上一页','source('+(pg-1)+')','ghost','chevron-left'):'<span></span>'}<small>点击原图放大或缩小</small>${pg<21?btn('下一页','source('+(pg+1)+')','ghost','','chevron-right'):'<span></span>'}</div>`,true)
}
const notes=modules.flatMap((m,i)=>m.slides.map((s,j)=>({i,j,id:i+'-'+j,name:m.name,s,tags:s.items.map(q=>q.tag)})))
let matches=[], round
function quick(value=''){
 pop('考点速查',`<div class="search">${icon('search')}<input type="search" aria-label="搜索考点" placeholder="搜索考点，如等高线、降水、民居" oninput="filterNotes(this.value)"></div><div class="reviewBar"></div><div id="notes"></div>`,true)
 const input=$('.search input')
 input.value=value
 filterNotes(value)
 if(!value)input.focus()
}
function filterNotes(v){
 const clean=t=>t.replace(/[\s*]/g,'').toLowerCase()
 const q=clean(v), sections=modules.map(()=>'')
 matches=[]
 for(const n of notes){
  const {i,j,name,s}=n
  const fields=[s.core,...s.rows.map(([label,t])=>label+'　'+t),s.trap,s.ask,s.answer]
  const hit=fields.find(t=>clean(t).includes(q))
  if(!hit&&![name,s.title,...n.tags].some(t=>clean(t).includes(q)))continue
  matches.push(n)
  sections[i]+=`<button class="note" onclick="lesson(${i},${j})"><strong>${s.title}</strong><span>${rich(hit||s.core)}</span>${icon('chevron-right')}</button>`
 }
 const due=matches.filter(n=>state.recall[n.id]==='again').length
 $('.reviewBar').innerHTML=matches.length?`${btn('口答练习 · '+matches.length+' 题','startRecall()','primary','layers')}
  ${due?btn('只练待复习 · '+due+' 题','startRecall(true)','ghost','rotate-ccw'):'<small>先口答，再看解析。自评不计入成绩。</small>'}`:''
 $('#notes').innerHTML=sections.map((html,i)=>html?`<h3>${pad(i+1)}　${modules[i].name}</h3>${html}`:'').join('')||'<p>没有找到，试试更短的关键词。</p>'
}
function startRecall(onlyDue=false){
 round={list:matches.filter(n=>!onlyDue||state.recall[n.id]==='again'),at:0,query:$('.search input').value}
 showRecall()
}
function showRecall(open=false){
 const {list,at}=round
 const back=btn('返回速查','quick(round.query)','plain','arrow-left')
 if(at===list.length){
  const due=list.filter(n=>state.recall[n.id]==='again')
  pop('本轮口答完成',`<div class="recall"><h3>记住了 ${at-due.length} 题，待复习 ${due.length} 题</h3>
   <p>${due.length?'先回想刚才卡在哪一步，再练一遍。':'试着用自己的话，把今天最有用的一条规律讲给同学听。'}</p>
   <div class="row">${due.length?btn('再练这 '+due.length+' 题','retryRecall()','primary','rotate-ccw'):''}${back}</div></div>`)
  $('.recall button').focus()
  return
 }
 const {i,j,name,s}=list[at]
 pop('口答练习',`<div class="recall">
  <div class="row between"><label>${name}</label><small>${at+1} / ${list.length}</small></div>
  <progress value="${at+1}" max="${list.length}" aria-label="本轮进度"></progress>
  <h3>${s.ask}</h3>
  ${open?`<div class="keyIdea"><strong>必记</strong><div>${rich(s.core)}</div></div>
   <p>${s.answer}</p>
   <div class="row">${btn('还要练','rateRecall(false)','ghost','rotate-ccw') }${btn('记住了','rateRecall(true)','primary','check')}</div>`:
   `<p class="muted">先说出结论，再说一句理由。</p>${btn('查看解析','showRecall(true)','primary','eye')}`}
  <div class="row between">${back}${btn('回看讲解','lesson('+i+','+j+')','plain','book-open')}</div>
 </div>`)
 $('.recall h3').tabIndex=-1
 $('.recall h3').focus({preventScroll:true})
}
function rateRecall(ok){
 const n=round.list[round.at++]
 state.recall[n.id]=ok?'known':'again'
 save()
 showRecall()
}
function retryRecall(){
 round.list=round.list.filter(n=>state.recall[n.id]==='again')
 round.at=0
 showRecall()
}
function guide(){
 pop('120 分钟学习计划',`<p>每个考点用约两分钟。先读标题，试着回答，再对照图和三步讲解。点「遮住重点」复述关键词，点空格逐个核对。最后试答「口答」，展开看解析。每节还有互动挑战和 5～6 道必答题，共 41 题。首页「动手操作」可以直达 ${handsOn.count} 个任务，试试推拉板块、测水深或改造民居。点「原图」可随时对照。点「动画实验」拖动滑块或切换条件，先预测，再观察。</p><p>「考点题库」共 150 题，含 109 道选做加练。点讲解页的「练本考点」可以专练，也可以在题库中选未答题，优先补未测考点。加练不占课堂计划时间。考前可在「考点速查」中搜索想练的内容，点「口答练习」。选「还要练」的题会加入待复习列表，自评不计入检测成绩。</p><table><tr><th>主题</th><th>讲解</th><th>互动</th><th>检测</th></tr>${modules.map((m,i)=>`<tr><td>${pad(i+1)}　${m.name}</td><td>${m.time-m.practice-m.quiz}′</td><td>${m.practice}′</td><td>${m.quiz}′</td></tr>`).join('')}<tr><th>合计（分钟）</th><th>64</th><th>29</th><th>27</th></tr></table><p>每节看完讲解、完成互动并答完检测就会点亮章节。计时只累计前台课堂时间，不限制答题。建议每两节远眺休息，休息和另附的 60 分钟模拟考不计入课时。</p><p>按复习指导，正式考试为 25 道选择题共 50 分，3 道综合题共 50 分。建议分配 20 分钟选择、35 分钟综合、5 分钟检查。</p>${btn('查看复习指导','source(1)','ghost','file-text')}<p class="muted">进度仅保存在本机当前浏览器。课件依据《七年级地理复习指导 2026.12》编写。世界陆地气候数据来自 WorldClim 2.1（1970—2000，Fick & Hijmans，2017）。地球物理参数参考 NASA Earth Fact Sheet，地球纹理取自 Three.js 示例，图标使用 Lucide。章节场景为生成插画，模型与练习数据用于教学示意。</p>`)
}
function status(i){
 let m=modules[i],a=m.questions.filter(q=>state.answers[q.id]),seen=m.slides.filter((_,j)=>state.visited[i+'-'+j]).length
 return {a,seen,total:m.slides.length+1+m.questions.length,n:seen+(state.games[i]?1:0)+a.length,done:seen===m.slides.length&&state.games[i]&&a.length===m.questions.length}
}
function nextStep(i){const m=modules[i],j=m.slides.findIndex((_,j)=>!state.visited[i+'-'+j])
 if(j>=0)lesson(i,j);else if(!state.games[i])game(i);else if(status(i).a.length<m.questions.length)quiz(i);else lesson(i,0)}
function resume(){
 let [i,j]=state.where
 if(status(i).done){let n=modules.findIndex((_,k)=>!status(k).done);return n<0?report():nextStep(n)}
 if(j===-1)game(i);else if(j===-2)quiz(i);else lesson(i,j)
}
function stars(){
 let s=13;const rand=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
 $('#sky').innerHTML=Array.from({length:430},(_,i)=>`<i style="left:${rand()*100}%;top:${rand()*100}%;opacity:${.18+rand()*.72};width:${i%31?rand()*1.9+.4:3}px"></i>`).join('')
}
function home(){
 let done=modules.filter((_,i)=>status(i).done).length,started=Object.keys(state.visited).length||Object.keys(state.games).length||Object.keys(state.answers).length
 screen('home',`<div class="wrap"><section class="hero">
 <div class="heroCopy"><div class="eyebrow"><span></span>七年级上册 <em>/</em> 2026 — 2027 学年</div>
 <h1>地理期末<span>满分冲刺</span></h1>
 <div class="meta">${icon('clock-3')}120 分钟<i></i>${icon('layers')}8 个主题<i></i>${icon('clipboard-check')}41 题必答</div>
 <div class="actions">${btn(done===8?'查看诊断':started?'继续学习':'开始学习','resume()','primary start','play','arrow-right') }${btn('考点速查','quick()','ghost start','book-open')}</div>
 <div class="studyExtras">${btn('动画实验 · '+labs.length,'labHub()','plain','orbit')}${btn('动手操作 · '+handsOn.count,'handsOn.menu()','plain','move')}${btn('考点题库 · '+bank.length,'practiceHub()','plain','layers')}</div>
 </div>
 <div class="planet"><div class="orbitRing back"></div>${globeMarkup('heroGlobe')}<div class="orbitRing front"></div>
 <div class="orbiter">${satellite()}</div><div class="geoHint">${icon('move-3d',16)}拖动旋转地球 ${rotationControl(!reduce)}</div>
 </div></section>
 <div class="sectionTitle"><h2>${icon('route',24)}学习路线</h2><div class="progress"><span>已完成 <b>${done}</b> / 8</span><div class="bar"><i style="width:${done*12.5}%"></i></div></div>${btn('课时安排','guide()','plain','clock-3')}</div>
 <section class="cards">${modules.map((m,i)=>{
 const st=status(i);return `<button class="card" onclick="lesson(${i},0)" aria-label="${m.name}，${m.time} 分钟">
 <span class="cArt"><span class="crop"><img src="${A.chapters}" alt="" style="left:-${i%2*100}%;top:-${Math.floor(i/2)*100}%"></span></span>
 <span class="num">${st.done?icon('circle-check',21):pad(i+1)}</span>
 <span class="cardText"><strong>${m.name}</strong><span>${icon('clock-3',15)}${m.time} 分钟${st.done?'　·　已完成':st.n?'　·　学习中':''}</span></span><span class="go">${icon('arrow-right',17)}</span>${st.n?`<i style="width:${st.n/st.total*100}%"></i>`:''}</button>`
 }).join('')}</section>
 <footer>${storeOK?'学习进度自动保存在本机':'当前浏览器无法保存进度，请保持页面打开'}<div>${btn('复习指导原文','source(1)','plain','file-text')}${btn('使用说明','guide()','plain','info')}</div></footer></div>`)
 globe($('.planet'),'heroGlobe',108,23)
}
function satellite(){return svg(`<defs><linearGradient id="metal"><stop stop-color="#788daa"/><stop offset=".42" stop-color="#f8ffff"/><stop offset="1" stop-color="#4d6591"/></linearGradient><pattern id="cells" patternUnits="userSpaceOnUse" width="9" height="10"><rect width="9" height="10" fill="#2461ae" stroke="#afeaff" stroke-width=".7"/></pattern></defs><g transform="translate(58 38) rotate(23) skewX(-8)"><path d="M-52 0H52" stroke="#b1cbe8" stroke-width="4"/><path d="M-53 -11h35v22h-35zM18 -11h35v22h-35z" fill="url(#cells)" stroke="#b5d3ff"/><rect x="-13" y="-17" width="26" height="32" rx="5" fill="url(#metal)"/><path d="M-13 -13H13M-13 9H13" stroke="#e5a554" stroke-width="5"/><path d="M0 -17v-13M-12 15q12 17 24 0" fill="url(#metal)" stroke="#accafe" stroke-width="2"/></g>`,116,76)}
function shell(i,phase,body){
 let m=modules[i];section=i
 const tabs=['考点讲解','互动挑战','随堂检测'],mins=[m.time-m.practice-m.quiz,m.practice,m.quiz]
 return `<div class="wrap course"><div class="bread">${btn('课程地图','home()','plain','arrow-left')}<span>/</span><b>${pad(i+1)}　${m.name}</b><div class="spacer"></div>${btn('考点速查','quick()','plain','book-open')}</div><div class="tabs">${tabs.map((v,j)=>btn(v+'<small>'+mins[j]+' 分钟</small>',[`lesson(${i},${Math.max(0,pos)})`,`game(${i})`,`quiz(${i})`][j],phase===j?'sel':'',['book-open','target','clipboard-check'][j])).join('')}</div>${body}</div>`
}
function cue(t){
 return esc(t).replace(/\*([^*]+)\*/g,'<b class="term">$1</b>')
}
function flipTerm(el){
 const hidden=el.classList.toggle('covered')
 el.setAttribute('aria-label',hidden?'显示关键词':el.textContent+'，再次遮住')
}
function maskLesson(btn){
 const article=$('.teaching article')
 const hide=article.classList.toggle('testing')
 btn.setAttribute('aria-pressed',String(hide))
 btn.innerHTML=icon('eye',17)+(hide?'显示重点':'遮住重点')
 $$('.term',article).forEach(el=>{
  const next=document.createElement(hide?'button':'b')
  next.className='term'
  next.textContent=el.textContent
  if(next.textContent.length===1)next.classList.add('single')
  if(hide){
   flipTerm(next)
   next.onclick=()=>flipTerm(next)
  }
  el.replaceWith(next)
 })
 if(hide)$('details',article).open=false
}
function lesson(i,j=0){
 const m=modules[i];pos=Math.min(m.slides.length-1,j);const s=m.slides[pos],end=pos===m.slides.length-1
 state.where=[i,pos];state.visited[i+'-'+pos]=1;save()
 screen('learn',shell(i,0,`<div class="panel teaching"><div class="mediaWrap"><div class="visual" id="viz"></div>${labLink(i,pos)}</div>
 <article>
  <div class="lessonHead">
   <div class="lessonTools">
    <label>考点 ${pad(pos+1)} / ${pad(m.slides.length)}</label>
    <button class="maskBtn" onclick="maskLesson(this)" aria-pressed="false">${icon('eye',17)}遮住重点</button>
    ${btn('指导 P.'+s.page,'source('+s.page+')','plain','file-text')}
   </div>
   <h2>${s.title}</h2>
   <div class="keyIdea"><strong>必记</strong><div>${cue(s.core)}</div></div>
   <div class="maskHint">先补全空格，点一下核对，再点一下遮住。</div>
  </div>
  <div class="lessonBody">
   <dl>${s.rows.map(([tag,t])=>`<div><dt>${tag}</dt><dd>${cue(t)}</dd></div>`).join('')}</dl>
   <div class="tip">${icon('lightbulb',19)}<div><strong>提醒</strong>${s.trap}</div></div>
   <details class="try"><summary><strong>口答</strong><span>${s.ask}</span>${icon('chevron-down',18)}</summary><p>${s.answer}</p></details>
   <div class="lessonPractice">${btn('练本考点 · '+s.items.length+' 题','topicQuiz('+i+','+pos+')','plain','clipboard-check','chevron-right')}${btn('本节题库','practiceHub('+i+')','plain','layers')}</div>
  </div>
 </article></div>
 <div class="under">${btn(pos?'上一考点':'课程地图',pos?`lesson(${i},${pos-1})`:'home()','ghost','chevron-left')}
 <div class="steps">${m.slides.map((s,k)=>`<button title="${s.title}" class="${k===pos?'cur':state.visited[i+'-'+k]?'visited':''}" onclick="lesson(${i},${k})">${k+1}</button>`).join('')}</div>
 ${btn(end?'进入挑战':'下一考点',end?`game(${i})`:`lesson(${i},${pos+1})`,'primary','','arrow-right')}</div>`))
 handsOn.display($('#viz'),s.visual,pos)
}
setInterval(()=>{
 let now=Date.now()
 if(!document.hidden&&['learn','game','quiz'].includes(view)){
 state.seconds+=Math.min(3,Math.round((now-lastTime)/1000))
 $('#elapsed').textContent=tm(state.seconds)
 if(state.seconds%5===0)save()
 }
 lastTime=now
 if(state.exam?.running)examTick()
},1000)
window.addEventListener('pagehide',save)

stars();home()
if(state.exam?.running)examTick()

let collapsed=[]
addEventListener('beforeprint',()=>{collapsed=$$('details:not([open])');collapsed.forEach(d=>d.open=true)})
addEventListener('afterprint',()=>collapsed.forEach(d=>d.open=false))
