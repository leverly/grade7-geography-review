function shuffle(list){let a=[...list];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function game(i){
 if(section!==i)pos=0
 state.where=[i,-1];save()
 screen('game',shell(i,1,`<div class="panel play"><div class="visual" id="field"></div><article><div class="row between"><label>互动挑战</label><span id="round"></span></div><h2>${modules[i].game}</h2><p id="goal"></p><div id="choices"></div><div id="feedback" aria-live="polite"></div></article></div>
 <div class="under">${btn('回看讲解',`lesson(${i},${pos})`,'ghost','chevron-left')}${btn('重新挑战',`game(${i})`,'plain','rotate-ccw')}${btn('随堂检测',`quiz(${i})`,'primary','','arrow-right')}</div>`))
 const field=$('#field'),goal=$('#goal'),choices=$('#choices'),fb=$('#feedback'),round=$('#round')
 let j=0,wrong=0,locked=false,parts=[8,3,4,4,11,4,6,3][i],order=shuffle([0,1,2,3,4,5,6,7]),atlasOrder=shuffle(places.map((_,k)=>k))
 let tries=0
 const targets=[[120,30],[-60,-20],[170,45]], weather=[[7,5,'多云转小雨','6～12'],[2,4,'晴','14～23'],[4,3,'中雨转阴','17～22'],[1,6,'雷阵雨','20～29']]
 const phase=[1,3,0,2],survey=[['指向高值、会汇水的山谷',[0,1],0],['形成分水岭的山脊',[0,1],1],['从 600 米线走到 200 米线，下降了多少米？',[200,300,400,600],2],['甲地有小河，沿河向下游走，主要往哪个方向？',['北','南','东','西'],1]]
 const readings=[['1 月气温',0,10],['1 月降水量',0,60],['4 月气温',3,15],['7 月气温',6,30],['7 月降水量',6,0],['10 月降水量',9,40]]
 const climateT=[10,11,13,15,20,26,30,28,24,19,14,11],climateP=[60,54,42,28,15,6,0,4,12,40,64,75]
 let active=true
 function info(content){fb.innerHTML=content}
 function result(ok,yes,hint){
  if(locked||!active)return
  streak=ok?streak+1:0;tone(ok)
  if(!ok){wrong++;tries++;info(`<p class="bad">再试一次　${hint}</p>`);return}
  locked=true;j++
  round.textContent=j+' / '+parts
  if(j===parts){
   state.games[i]=true;save()
   info(`<div class="good">${icon('trophy')} 任务完成 · ${parts} / ${parts}<p>${yes}</p></div>`+btn('开始随堂检测',`quiz(${i})`,'primary','','arrow-right'))
  }else{
   info(`<p class="good">✓　${yes}</p>`+btn('下一步','','primary','','chevron-right'));$('button',fb).onclick=()=>{locked=false;tries=0;setup()}
  }
 }
 function choose(names,answer,good,hint,after){
  choices.innerHTML=names.map(n=>btn(n,'','option')).join('')
  $$('button',choices).forEach((b,k)=>b.onclick=()=>{
   if(locked)return
   b.classList.add(k===answer?'right':'wrong')
   if(k===answer&&after)after()
   result(k===answer,good,hint)
  })
 }
 function setup(){
  round.textContent='任务 '+(j+1)+' / '+parts
  choices.innerHTML='';info('');field.innerHTML=''
  if(i===0){
   goal.textContent='从离太阳最近的行星开始，依次把八颗行星放回轨道。现在请选第 '+(j+1)+' 颗。'
   const paint=k=>{field.innerHTML='<h3>距离太阳　近 → 远</h3>'+planetArt(planets.map((_,x)=>x<k?x:-1))+'<small>按距离排序，大小仅作示意</small>'}
   paint(j);let rest=order.filter(n=>n>=j)
   choose(rest.map(k=>planets[k]),rest.indexOf(j),planets[j]+'归位。'+['它最靠近太阳。','地球在它的外侧。','地球是太阳系第三颗行星。','祝融号在这里巡视。','它是太阳系最大的行星。','它有显著的光环。','它位于土星与海王星之间。','八颗行星已按距离由近到远排列。'][j],'记住由近及远的顺序，水金地火，木土天海。',()=>paint(j+1))
  }
  if(i===1){
   let [u,v]=targets[j],x=0,y=0
   field.innerHTML=globeMarkup('hunt')+'<output></output><small>拖动地球使十字准星对准目标，或调整两条滑杆</small>'
   goal.innerHTML='前往 <b>'+coords(u,v)+'</b>。东经、北纬取正，西经、南纬取负。误差各不超过 4° 即可。'
   choices.innerHTML='<label>经度　W <input type="range" min="-180" max="180" step="5" value="0"> E</label><label>纬度　S <input type="range" min="-90" max="90" step="5" value="0"> N</label>'+btn('确认位置','','primary','crosshair')
   const [lo,la]=$$('input',choices)
   globe(field,'hunt',0,0,(a,b)=>{x=a;y=b;lo.value=x;la.value=y;$('output',field).textContent=coords(a,b)})
   lo.oninput=la.oninput=()=>{if(!locked)field.point(+lo.value,+la.value)}
   $('button',choices).onclick=()=>result(Math.abs(wrap(u-x))<=4&&Math.abs(y-v)<=4,'目标在'+hemis(u,v)+'。',Math.abs(wrap(u-x))>4?'先调整经度，向'+(u>x?'东':'西')+'移动准星。':'经度到了，再向'+(v>y?'北':'南')+'调整纬度。')
  }
  if(i===2){
   let k=phase[j]
   field.innerHTML=orbitFig(-1,true)+'<small>地轴的北端始终指向右上方，沿箭头方向公转</small>'
   goal.textContent=['北京正午影子最短，北极圈内出现极昼。选出此时的地球位置。','悉尼进入夏季，北京白昼最短。地球运行到了哪儿？','从北半球冬至再前进约三个月，到哪个位置昼夜等长？','北半球由昼长夜短转入昼短夜长，地球经过哪个位置？'][j]
   choose(['甲','乙','丙','丁'],k,seasons[k][0]+'，太阳直射'+seasons[k][2]+'。','先找北极朝向太阳的夏至，再逆时针找秋分、冬至和春分。',()=>field.innerHTML=orbitFig(k))
  }
  if(i===3){
   field.innerHTML=figure('ridge')+'<small>等高距 100 米　·　上北下南</small>'
   let [q,a,k]=survey[j];goal.textContent=(j<2?'选择勘测地点，寻找':'')+q
   choose(j<2?['甲','乙']:a,k,['甲向高处凸出，是山谷。','乙向低处凸出，水向两侧分流。','600 − 200 ＝ 400 米。','北边高，南边低。水向南流。'][j],['山谷的尖端朝上游，找高值。','山脊凸向低值。','相对高度要相减。','水流向海拔较低的一侧。'][j])
  }
  if(i===4){
   field.innerHTML=world(places.map(([name,x,y],k)=>[atlasOrder.slice(0,j).includes(k)?name:k+1,x,y]))+'<small>点选图中的数字，可直接定位</small>'
   let k=atlasOrder[j],n=places[k][0]
   goal.innerHTML='在图中找到 <b>'+n+'</b>，点亮它的位置。'
   const buttons=$$('.world span',field)
   choices.innerHTML=places.map((_,l)=>atlasOrder.slice(0,j).includes(l)?'':btn(l+1,'','pin')).join('')
   function select(t){if(locked||atlasOrder.slice(0,j).includes(t))return
    if(t===k)buttons[t].textContent=n
    result(t===k,n+'定位成功。'+(j===parts-1?'七大洲和四大洋都找到了！':''),'你选的是'+places[t][0]+'。目标靠近 '+coords(...places[k].slice(1))+'。')}
   buttons.forEach((b,t)=>{b.style.cursor='pointer';b.onclick=()=>select(t)})
   $$('button',choices).forEach(b=>b.onclick=()=>select(+b.textContent-1))
  }
  if(i===5){
   let [d,s,w,t]=weather[j]
   field.innerHTML='<div class="flag">'+windFig(d,s)+'</div><output>'+w+'　'+t+'℃</output>'
   goal.textContent='根据风杆与风羽完成播报，选出风向和风力，再试着把预报完整读一遍。'
   choices.innerHTML=`<select aria-label="风向"><option value="">风向</option>${dirs.map((n,k)=>`<option value="${k}">${n}风</option>`).join('')}</select><select aria-label="风力"><option value="">风力</option>${Array.from({length:8},(_,k)=>`<option value="${k+1}">${k+1} 级</option>`).join('')}</select>`+btn('播报','','primary')
   const [x,y]=$$('select',choices)
   $('button',choices).onclick=()=>result(x.value===String(d)&&+y.value===s,`明天${w}，气温 ${t}℃，${dirs[d]}风 ${s} 级。`,'从圆心看风羽端，长线 2 级，短线 1 级。')
  }
  if(i===6){
   const [name,m,target]=readings[j],isT=name.includes('气温'),unit=isT?'℃':' 毫米'
   function paint(done){
    let t=climateT.slice(),r=climateP.slice()
    readings.slice(j+(done?1:0)).forEach(([name,m])=>{(name.includes('气温')?t:r)[m]=null})
    field.innerHTML=chart(t,r)+'<small>橙线对应左轴，蓝柱对应右轴 · 虚拟气象站</small>'
    const pic=$('svg',field);pic.style.cursor='crosshair'
    pic.onclick=e=>{let box=pic.getBoundingClientRect(),x=(e.clientX-box.left)/box.width*560,y=(e.clientY-box.top)/box.height*330
     if(Math.abs(67+m*39-x)>20){info('<p class="bad">请在目标月份正上方点选。</p>');return}
     check(isT?(272-y)/3-40:(272-y)/.6)}
   }
   paint(false);goal.innerHTML=`补绘 <b>${name} ${target}${unit}</b>。在图中对应月份、对应高度点一下。也可选择该点距图底的格数。`
   const val=isT?(target+40)/10:target/50
   choices.innerHTML=`<input type="number" min="0" max="8" step="0.1" aria-label="格数" placeholder="距底几格">`+btn('落笔','','primary')
   function check(n){if(locked)return
    let yes=Math.abs(n-target)<(isT?3.9:18)
    if(yes)paint(true)
    result(yes,name+' 对应图底向上 '+val+' 格。'+(j===5?'图中夏季炎热干燥，属于地中海气候。':''),isT?'读左轴，底线是 −40℃，每格 10℃。':'读右轴，底线是 0 毫米，每格 50 毫米。')}
   $('button',choices).onclick=()=>{let v=$('input',choices).value;if(v!=='')check(isT?+v*10-40:+v*50);else toast('请先填写格数或点图')}
  }
  if(i===7){
   let k=[0,1,2][j],reason=['陡坡屋顶让积雪滑落，厚墙保温。','厚土墙隔热，小窗防沙，少雨可用平顶。','架空防潮，坡屋顶利于排水。'][k]
   field.innerHTML=chart(...climateTypes[[7,3,0][k]].slice(4))+'<small>当地气象站 · 月均温与月降水量示意</small>'
   goal.textContent=['冬季常有大雪，屋顶不能堆积太多雪。','风沙多，全年高温，降水很少。','河边湿气重，全年多雨，低处容易积水。'][k]+'为村民选出合适的设计。'
   let designs=shuffle(['陡坡厚墙木屋','平顶小窗土坯房','架空通风坡顶屋'])
   choose(designs,designs.indexOf(['陡坡厚墙木屋','平顶小窗土坯房','架空通风坡顶屋'][k]),reason,'想一想，眼下最需要解决的是'+['排雪保温','隔热防沙','排水防潮'][k]+'。',()=>field.innerHTML=houses(k))
  }
 }
 setup()
}
const firstCorrect=q=>state.answers[q.id]?.first===0
const weak=()=>bank.filter(q=>state.answers[q.id]&&state.answers[q.id].last!==0)
function quiz(i,retry=false){
 let list=retry?weak():modules[i].questions.filter(q=>!state.answers[q.id])
 if(!list.length&&!retry)list=modules[i].questions.slice()
 if(!list.length)return report()
 if(!retry){if(section!==i)pos=0;state.where=[i,-2];save()}
 let ix=0,marks=[],missed=new Set()
 function show(){
  if(ix===list.length)return finish()
  const q=list[ix], order=shuffle([0,1,2,3]),began=Date.now()
  let panel=`<div class="panel question"><div class="row between"><label>${retry?'错题重练':'随堂检测'}　${pad(ix+1)} / ${pad(list.length)}</label><small>${q.tag}　·　按 1–4 选择</small></div><h2>${q.q}</h2><div class="qgrid ${q.fig?'hasFig':''}">${q.fig?`<div class="qfig">${figure(q.fig)}</div>`:''}<div class="options">${order.map((a,k)=>btn(`<em>${'ABCD'[k]}</em><span>${q.opts[a]}</span>`,'','option')).join('')}</div></div><div id="judge" aria-live="polite"></div></div>`
  screen(retry?'review':'quiz',retry?`<div class="wrap course"><div class="bread">${btn('学情诊断','report()','plain','arrow-left')}</div>${panel}</div>`:shell(i,2,panel))
  const buttons=$$('.options button')
  buttons.forEach((b,k)=>b.onclick=()=>{
   const result=order[k],ok=result===0
   buttons.forEach((el,n)=>{el.disabled=true;if(order[n]===0){el.classList.add('right');el.innerHTML+=icon('check')}else if(n===k){el.classList.add('wrong');el.innerHTML+=icon('x')}})
   streak=ok?streak+1:0;tone(ok);let a=state.answers[q.id]??={first:result,count:0}
   a.last=result;a.count++;a.time=Math.round((Date.now()-began)/1000);a.date=Date.now();save();marks.push(ok)
   if(!ok&&!missed.has(q.id)){missed.add(q.id);list.splice(Math.min(ix+4,list.length),0,q)}
   $('#judge').innerHTML=`<div class="${ok?'good':'bad'}">${ok?'✓　答对了'+(streak>=3?' · 连续答对 '+streak+' 次':''):'正确答案为 '+('ABCD'[order.indexOf(0)])+'　'+q.opts[0]}<p>${q.why}</p></div><div class="under">${btn('回看讲解',`lesson(${q.mi},${q.si})`,'plain','book-open')}${btn(ix===list.length-1?'查看结果':'下一题','','primary','','arrow-right')}</div>`
   $('#judge .primary').onclick=()=>{ix++;show()}
   if($('#judge').getBoundingClientRect().bottom>innerHeight)$('#judge').scrollIntoView({block:'end',behavior:reduce?'instant':'smooth'})
  })
 }
 function finish(){
  let remain=weak().filter(q=>retry||q.mi===i),m=modules[i],st=status(i)
  let html=`<div class="panel results">${icon('trophy',42)}<h2>${retry?'错题重练完成':'本节检测完成'}</h2><p>本轮含订正共答 ${marks.length} 次，答对 ${marks.filter(Boolean).length} 次。${retry?'':'本节首次答对 '+st.a.filter(firstCorrect).length+' / 5。'}</p>
  ${remain.length?`<p>仍需复习　${remain.map(q=>q.tag).join('、')}</p>`:'<p>本轮考点均已答对。起身活动一下，远眺片刻。</p>'}
  <div class="actions">${btn('查看学情','report()','ghost','activity')}${remain.length?btn('错题重练','quiz(0,true)','primary','rotate-ccw'):!retry&&!st.done?btn('补完本节任务','nextStep('+i+')','primary','','arrow-right'):!retry&&i<7?btn('下一主题',`lesson(${i+1},0)`,'primary','','arrow-right'):btn('课程地图','home()','primary','map')}</div></div>`
  screen(retry?'review':'quiz',retry?'<div class="wrap course">'+html+'</div>':shell(i,2,html))
  if(!retry&&st.done&&i<7){state.where=[i+1,0];save()}
 }
 show()
}
function report(){
 let seen=bank.filter(q=>state.answers[q.id]),pass=seen.filter(firstCorrect),trouble=seen.filter(q=>!firstCorrect(q)||state.answers[q.id].last!==0)
 screen('report',`<div class="wrap course"><div class="row between"><h2>学情诊断</h2><div class="row">${btn('保存报告','window.print()','ghost','printer')}${weak().length?btn('错题重练 '+weak().length,'quiz(0,true)','primary','rotate-ccw'):btn('返回学习','home()','primary','map')}</div></div>
 <div class="stats">${[['已测题数',seen.length+' / 40'],['首次正确率',acc(pass.length,seen.length)],['待订正',weak().length],['已完成互动',Object.keys(state.games).length+' / 8']].map(([t,n])=>`<div class="panel"><small>${t}</small><h2>${n}</h2></div>`).join('')}</div>
 <div class="panel"><div class="row between"><h3>分主题表现</h3><small>按首次作答统计，未答不计错</small></div>
 ${modules.map((m,i)=>{let s=status(i),n=s.a.filter(firstCorrect).length,w=weak().filter(q=>q.mi===i)
 return `<button class="statline" onclick="${w.length?`lesson(${i},${w[0].si})`:`nextStep(${i})`}"><strong>${pad(i+1)}　${m.name}</strong><div class="bar"><i style="width:${n*20}%"></i></div><span>${s.a.length?'首答 '+n+' / '+s.a.length:'未检测'}</span><small>${w.length?'复习 '+w[0].tag:s.a.length<5?'继续学习':s.done?'已完成':'补完任务'}</small>${icon('chevron-right')}</button>`}).join('')}</div>
 <div class="panel"><h3>错题与订正记录</h3>${trouble.length?trouble.map(q=>{let a=state.answers[q.id];return `<details><summary><span>${q.tag}　${q.q}</span><b>${a.last===0?'已订正':'待订正'}</b>${icon('chevron-down')}</summary><p>误选　${q.opts[a.last||a.first]}<br>正解　${q.opts[0]}。${q.why}</p>${btn('回看对应考点',`lesson(${q.mi},${q.si})`,'plain','book-open')}</details>`}).join(''):'<p>暂无错题。完成随堂检测后，这里会记录错题和讲解。</p>'}</div>
 <div class="panel"><h3>模拟考记录</h3>${examSummary()}${btn('进入模拟考场','examHome()','plain','','chevron-right')}</div>
 <footer>当前浏览器 · 累计课堂学习 ${tm(state.seconds)}${btn('清除本机记录','clearPrompt()','plain')}</footer></div>`)
}
function clearPrompt(){pop('清除本机记录？','<p>本课程所有答题、学习进度和模拟卷记录都会被清除。确认清除请填写 6 ＋ 7 的答案。</p><input type="number" aria-label="6 加 7"> '+btn('确认清除','clearLocal()','ghost'))}
function clearLocal(){if($('dialog input').value==='13'){try{localStorage.removeItem(key)}catch{}state={};location.reload()}else $('dialog input').setCustomValidity('请检查算式'),$('dialog input').reportValidity()}
document.addEventListener('keydown',e=>{
 if(modal.open||['INPUT','SELECT','TEXTAREA','CANVAS'].includes(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return
 if(['quiz','review','exam'].includes(view)&&'1234'.includes(e.key))$$('.options button')[+e.key-1]?.click()
 if(view==='learn'&&e.key==='ArrowRight')$('.under .primary')?.click()
 if(view==='learn'&&e.key==='ArrowLeft'&&pos>0)lesson(section,pos-1)
})
