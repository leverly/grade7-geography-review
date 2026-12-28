
// The station number follows the journey. Course chapter IDs remain unchanged.
const sites=[
 [3,2,49,30,'雪岭营地','哪条山路更缓？','等高线疏密与坡度',3],
 [1,1,29,55,'气球码头','在哪里降落？','经纬度定位与半球',1],
 [2,2,61,58,'日影台','何时白昼更长？','昼长变化与季节',2],
 [5,1,82,26,'风车高地','风从哪里来？','风的来向与去向',6],
 [6,2,88,53,'飞瀑雨林','哪月适合采样？','气温曲线与降水柱',8],
 [7,1,81,85,'河口小镇','哪里需要增开班车？','人口密度与单位换算',9],
 [4,3,43,85,'灯塔港','浮标应该放在哪？','读海底剖面图',4],
 [0,0,17,28,'星望岛','能看到整艘船吗？','地平线与球形证据',0]
].map(([mi,si,x,y,place,title,skill,lab],i)=>({mi,si,x,y,place,title,skill,lab,i,topic:modules[mi].name}))

const book=state.field??={drafts:{},pick:null}
// Older saves contain individual answers. Read their completion flags only once.
if(!book.progress){
 book.progress={}
 for(const a of book.logs||[]){
  book.progress[a.i]={runs:(book.progress[a.i]?.runs??0)+1,passed:a.passed,needsReview:!!a.issues?.length}
  book.last=a.i
 }
}
const visits=i=>book.progress[i]?.runs??0
function earned(){return sites.filter(s=>visits(s.i)).length}
function nextSite(i){
 const cycle=sites.slice(i+1).concat(sites.slice(0,i+1))
 return cycle.find(s=>!visits(s.i))?.i??cycle[0].i
}
function recommend(){
 const draft=Object.values(book.drafts).sort((a,b)=>b.updated-a.updated)[0]
 return draft?.i??nextSite(book.last??-1)
}
function stationStatus(i){
 if(book.drafts[i])return '继续考察'
 const last=book.progress[i]
 if(!last)return '待探索'
 return last.passed?'复测通过':last.needsReview?'需回看':'已考察'
}
const compass=`<svg width="43" height="43" viewBox="0 0 48 48" fill="none" aria-hidden="true">
 <defs><linearGradient id="seaCompass" x1="4" y1="3" x2="41" y2="44" gradientUnits="userSpaceOnUse"><stop stop-color="#00BFE1"/><stop offset=".72" stop-color="#1969EE"/><stop offset="1" stop-color="#284CDF"/></linearGradient></defs>
 <circle cx="24" cy="24" r="22" fill="url(#seaCompass)"/>
 <path d="M24 6v3m18 15h-3M24 42v-3M6 24h3" stroke="#fff" stroke-opacity=".82" stroke-width="2" stroke-linecap="round"/>
 <path d="M36 11 27.5 28 20 20.5Z" fill="#fff"/><path d="M12 37 20 20.5 27.5 28Z" fill="#76f9e2"/>
 <circle cx="24" cy="24" r="3.2" fill="#124bb0" stroke="white" stroke-width="1.7"/></svg>`
function header(){
 const inCatalog=view==='catalog'
 $('header').innerHTML=`<div class="mast">
 <button class="insignia" onclick="home()" aria-label="${inCatalog?'返回地图':'远征地图'}">${inCatalog?icon('arrow-left',23):compass}<span>${inCatalog?'返回地图':'远征地图'}</span><small>七上地理 · 期末备考</small></button>
 <div class="gear"><span class="mapProgress">${icon('flag',17)}已考察 ${earned()} / ${sites.length} 站</span>${ib(state.sound?'volume-2':'volume-x','sound()',state.sound?'关闭音效':'开启音效')}${ib(document.fullscreenElement?'minimize':'maximize','fullscreen()',document.fullscreenElement?'退出全屏':'全屏')}${ib('circle-question-mark','fieldGuide()','远征指南')}</div></div>`
}
function fieldGuide(){
 pop('远征指南',`<div class="expHelp">
 <p>任选一站出发考察，或打开「全部考点」，点名称看讲解、点题数做练习。粉色标记表示有错题待订正，或口答需要再背一次。</p>
 <p>考察结束后可以立即换图复测。先独立作答，再核对判断、依据和原答。</p>
 <p>${storeOK?'学习进度和未完成的考察保存在本机浏览器。':'当前浏览器无法保存进度，请保持页面打开。'}</p></div>`)
}
function fieldPage(kind,body,top=true){screen(kind,'<div class="field">'+body+'</div>',top)}
function linkField(t,action,ic='arrow-right',kind='leaf'){
 return `<button class="${kind}" onclick="${action}">${t}${ic?icon(ic,18):''}</button>`
}
function home(i){
 if(location.hash==='#allPoints')history.replaceState(null,'',location.href.split('#')[0])
 i=i??book.pick??recommend()
 if(!sites[i])i=0
 const s=sites[i],d=book.drafts[i],done=visits(i)
 const task=mission(i,d?.v??visits(i))
 const dots=sites.map((a,k)=>{
  const active=k===i,flag=!!visits(k)
  return `<button class="isle ${active?'hot':''} ${flag?'visitedField':''}" style="--x:${a.x}%;--y:${a.y}%" onclick="choose(${k})" aria-label="${a.topic}，${a.place}，${stationStatus(k)}" aria-pressed="${active}">
  <span class="tagField"><b>${flag?icon('check',18):pad(k+1)}</b><span>${a.topic}</span></span><span class="beacon"></span></button>`
 }).join('')
 const path='M170 168 Q197 117 267 139 T394 135 Q462 115 490 180 M490 180 Q410 152 370 240 T290 330 M290 330 Q413 252 490 300 T610 348 M610 348 Q698 329 715 230 T820 156 Q912 159 880 318 Q955 402 810 510 Q710 568 608 514 T430 510'
 fieldPage('atlas',`<div class="ocean">
 <div class="seascape"><img class="islandArt" src="${islands}" alt=""><svg aria-hidden="true" class="track" viewBox="0 0 1000 600" preserveAspectRatio="none"><path d="${path}" stroke="#10397777" stroke-width="4.4"/><path d="${path}" stroke="#ffffff" stroke-width="2.65"/></svg>
 ${dots}</div>
 <div class="ticket"><div class="paper">
 <div class="eyeline"><span>${icon('flag',17)}${s.place}</span><button class="chapterJump" onclick="catalogF(${s.mi})">本章 ${modules[s.mi].slides.length} 个考点 ${icon('chevron-right',16)}</button></div>
 <h2>${task.title}</h2><p>${task.lead}</p>
 <div class="ticketInfo">${icon('clock-3',16)}约 ${d?.review?4:done&&!d?'4–6':6} 分钟<em></em>${s.skill}</div>
 ${!d&&done?`<div class="repeatTrip">${linkField('分步练习','enterTrip('+i+')','','outlineField')}${linkField('换图复测','enterTrip('+i+',true)','','depart')}</div>`:
 linkField(d?'继续考察':'出发考察','enterTrip('+i+')','arrow-right','depart')}
 </div></div>
 <a class="openIndex" href="#allPoints">${icon('list',18)}全部考点<span>${notes.length}</span>${icon('chevron-right',17)}</a>
 <div class="mobileSites">${sites.map(a=>`<button aria-pressed="${a.i===i}" onclick="choose(${a.i})">${pad(a.i+1)}　${a.topic}</button>`).join('')}</div>
 </div>`)
}
function choose(i){book.pick=i;save();home(i)}
function returnMap(){book.pick=null;save();home()}
// The same course slide IDs drive lessons, drills, and progress.
const pointNames=[
 ['地球的形状与大小','天体系统与生命条件','中国航天'],
 ['经线与纬线','经纬度定位','东西半球划分','纬度带与热量带'],
 ['自转与地方时','公转与四季','直射点与昼夜长短'],
 ['方向判读','比例尺与距离','等高线与坡度','山谷与山脊','数字地图'],
 ['海陆分布与形态','七大洲与四大洋','陆地地形','海底地形','板块运动','海洋资源与开发'],
 ['天气与气候','风向与风力','平均气温与温差','降水量观测'],
 ['气温分布','降水规律','气候图判读','气候类型与分布','气候与生活'],
 ['人口增长','人口密度','城乡聚落','气候与民居']
]
function catalogF(i){
 if(location.hash!=='#allPoints')history.pushState(null,'','#allPoints')
 fieldPage('catalog',directoryF())
 const target=document.getElementById(i==null?'allPoints':'group-'+i)
 target.focus({preventScroll:true})
 if(i!=null)target.scrollIntoView({block:'start'})
}
function openMapOrCatalog(){
 if(location.hash==='#allPoints')catalogF()
 else home()
}
function pointRowF(sl,i,j){
 const title=pointNames[i][j],seen=state.visited[i+'-'+j],a=resultsOf(sl.items)
 const status=a.wrong?'待订正':state.recall[i+'-'+j]==='again'?'再背一次':a.n?'已测':seen?'已读':'未读'
 const badge=a.wrong||status==='再背一次'?icon('rotate-ccw',14):a.n?icon('check',15):seen?icon('eye',14):j+1
 return `<div class="topicRow">
 <button class="goLearn" aria-label="${title}，${status}，看讲解" title="${sl.title}" onclick="lesson(${i},${j})"><span data-state="${status}">${badge}</span>${title}</button>
 <button class="goDrill" aria-label="${title}，练习 ${sl.items.length} 题" onclick="topicQuiz(${i},${j})">${sl.items.length} 题 ${icon('chevron-right',14)}</button></div>`
}
function directoryF(){
 const [i,j]=state.where
 const slide=modules[i]?.slides[j]
 const resumeAt=slide&&(state.visited[i+'-'+j]||resultsOf(slide.items).n)?[i,j]:null
 const start=resumeAt??[0,0]
 return `<section class="ledger courseIndex" id="allPoints" tabindex="-1" aria-label="全部考点">
 <div class="folioHead"><div><div class="kicker">已测 ${coverage()} / ${notes.length}　·　待订正 ${weak().length} 题</div><h2>全部考点</h2></div>
 <div class="indexActions"><label class="pointSearch">${icon('search',17)}<input type="search" aria-label="查找考点" placeholder="查找考点" oninput="filterPoints(this.value)"></label>${linkField(resumeAt?'接着复习':'从头复习','lesson('+start.join(',')+')')}</div></div>
 <p id="emptyPoints" hidden>没有找到相关考点，请换个关键词。</p><div class="topicGrid">${modules.map((m,i)=>`<section class="topicGroup" id="group-${i}" tabindex="-1">
 <h3>${m.name}<span>${sites.find(a=>a.mi===i).place}</span></h3>
 ${m.slides.map((sl,j)=>pointRowF(sl,i,j)).join('')}</section>`).join('')}</div>
 <div class="indexFoot"><span>点考点看讲解，点题数练习。答过一道选择题即算已测。</span>${linkField('返回地图','home()','map','backF')}</div>
 </section>`
}
function filterPoints(query){
 const compact=t=>t.replace(/[\s*]/g,'').toLowerCase()
 const word=compact(query)
 let count=0
 $$('.topicGroup').forEach((group,i)=>{
  const m=modules[i]
  $$('.topicRow',group).forEach((row,j)=>{
   const s=m.slides[j]
   const terms=[pointNames[i][j],m.name,s.title,s.core,...s.rows.flat(),s.trap,s.ask,s.answer,...s.items.map(q=>q.tag)]
   const station=sites.find(a=>a.mi===i)
   terms.push(station.place,handsOn.title(s.visual,j),labLink(i,j).replace(/<[^>]*>/g,''),...relatedActivities(i,j).map(([kind,title])=>kind+title))
   row.hidden=!!word&&!terms.some(t=>t&&compact(t).includes(word))
   if(!row.hidden)count++
  })
  group.hidden=!$('.topicRow:not([hidden])',group)
 })
 $('#emptyPoints').hidden=!!count
}
