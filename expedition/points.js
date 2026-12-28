// Secondary material stays with its topic, including the chapter challenges.
const challengeAt=[1,1,1,3,1,1,2,3]
function shell(i,phase,body){
 section=i
 const back=phase?btn('返回考点',`lesson(${i},${pos})`,'plain','arrow-left'):btn(modules[i].name,`catalogF(${i})`,'plain','arrow-left')
 return `<div class="wrap course"><div class="bread">${back}<span>/</span><b>${pointNames[i][pos]}</b></div>${body}</div>`
}
function adjacent(i,j,dir){
 const n=notes[notes.findIndex(t=>t.i===i&&t.j===j)+dir]
 const action=n?`lesson(${n.i},${n.j})`:'catalogF()'
 const label=n?(dir>0?'下一考点':'上一考点'):'地图目录'
 return dir>0?btn(label,action,'primary','','arrow-right'):btn(label,action,'ghost','chevron-left')
}
function relatedActivities(i,j){
 const site=sites.find(s=>s.mi===i&&s.si===j)
 const links=[]
 if(challengeAt[i]===j)links.push(['挑战',modules[i].game,`game(${i})`,'target'])
 if(site){
  const k=site.i,d=book.drafts[k]
  links.push([d?'继续考察':visits(k)?'换图复测':'考察',site.place,`enterTrip(${k},${!!visits(k)})`,'flag'])
 }
 if(['3-2','5-1','6-1'].includes(i+'-'+j)){
  links.push([state.ridgeF?.answers.some(Boolean)?'继续调查':'综合题','雨会落在哪一坡？',`ridgeSheet(${i},${j})`,'layers'])
 }
 const w=writing.findIndex(t=>t.mi===i&&t.si===j)
 if(w!==-1)links.push(['综合题',writing[w].title,`applyPoint(${w})`,'file-text'])
 return links
}
function pointActivities(i,j){
 return labLink(i,j)+relatedActivities(i,j).map(([kind,title,action,ic])=>btn(`<span>${kind}</span>${title}`,action,'relatedPoint',ic,'chevron-right')).join('')
}
function applyPoint(k){
 const w=writing[k]
 pop(w.title,`<div class="applyPoint"><div class="qfig">${figure(w.fig)}</div><p>${w.intro}</p>
 ${w.parts.map(([prompt,criteria],n)=>`<section>
  <strong>${n+1}. ${prompt}</strong><textarea aria-label="第 ${n+1} 问" rows="2" placeholder="先写下你的判断和依据"></textarea>
  <details><summary>核对要点</summary><ul>${criteria.map(([,text])=>`<li>${text}</li>`).join('')}</ul></details>
 </section>`).join('')}${btn('返回考点','modal.close()','ghost','arrow-left')}</div>`,true)
}
function ratePoint(known){
 state.recall[section+'-'+pos]=known?'known':'again'
 save()
 $$('.recallPoint button').forEach((el,k)=>el.setAttribute('aria-pressed',k===+known))
}
function pointPractice(i,j,s){
 const a=resultsOf(s.items)
 const pending=a.n>0&&a.n<a.total
 const info=a.n?`<span>首答正确 ${a.right} / ${a.n}</span>`:''
 const fix=a.wrong?btn('订正 '+a.wrong+' 题',`topicQuiz(${i},${j},true)`,'plain','rotate-ccw'):''
 return `<div class="lessonPractice">${btn((pending?'继续练习 · ':'本考点练习 · ')+(pending?a.total-a.n:a.total)+' 题',`topicQuiz(${i},${j})`,'plain','clipboard-check','chevron-right')}${info}${fix}</div>`
}
function lesson(i,j=0){
 const m=modules[i];pos=Math.min(m.slides.length-1,j);const s=m.slides[pos],recall=state.recall[i+'-'+pos]
 state.where=[i,pos];state.visited[i+'-'+pos]=1;save()
 screen('learn',shell(i,0,`<div class="panel teaching"><div class="mediaWrap"><div class="visual" id="viz"></div>${pointActivities(i,pos)}</div>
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
   <details class="try"><summary><strong>口答</strong><span>${s.ask}</span>${icon('chevron-down',18)}</summary><p>${s.answer}</p><div class="recallPoint">${['再背一次','已记住'].map((t,k)=>`<button aria-pressed="${recall===(k?'known':'again')}" onclick="ratePoint(${!!k})">${t}</button>`).join('')}</div></details>
   ${pointPractice(i,pos,s)}
  </div>
 </article></div>
 <div class="under">${adjacent(i,pos,-1)}
 <div class="steps">${m.slides.map((s,k)=>`<button title="${s.title}" class="${k===pos?'cur':state.visited[i+'-'+k]?'visited':''}" onclick="lesson(${i},${k})">${k+1}</button>`).join('')}</div>
 ${adjacent(i,pos,1)}</div>`))
 handsOn.display($('#viz'),s.visual,pos)
}

function topicQuiz(i,j,retry=false){
 const s=modules[i].slides[j]
 pos=j
 state.where=[i,j]
 save()
 const todo=s.items.filter(q=>retry?state.answers[q.id]&&state.answers[q.id].last!==0:!state.answers[q.id])
 const list=todo.length?todo:s.items.slice()
 let ix=0,marks=[],missed=new Set()
 function show(){
  if(ix===list.length)return finish()
  const q=list[ix], order=shuffle([0,1,2,3]),began=Date.now()
  let panel=`<div class="panel question"><div class="row between"><label>${retry?'错题订正':'考点练习'}　${pad(ix+1)} / ${pad(list.length)}</label><small>${q.tag}　·　按 1–4 选择</small></div><h2>${q.q}</h2><div class="qgrid ${q.fig?'hasFig':''}">${q.fig?`<div class="qfig">${figure(q.fig)}</div>`:''}<div class="options">${order.map((a,k)=>btn(`<em>${'ABCD'[k]}</em><span>${q.opts[a]}</span>`,'','option')).join('')}</div></div><div id="judge" aria-live="polite"></div></div>`
  screen('review',shell(i,2,panel))
  const buttons=$$('.options button')
  buttons.forEach((b,k)=>b.onclick=()=>{
   const result=order[k],ok=result===0
   buttons.forEach((el,n)=>{el.disabled=true;if(order[n]===0){el.classList.add('right');el.innerHTML+=icon('check')}else if(n===k){el.classList.add('wrong');el.innerHTML+=icon('x')}})
   streak=ok?streak+1:0;tone(ok);let a=state.answers[q.id]??={first:result,count:0}
   if(!ok)a.lastWrong=result
   a.last=result;a.count++;a.time=Math.round((Date.now()-began)/1000);a.date=Date.now();save();marks.push(ok)
   if(!ok&&!missed.has(q.id)){missed.add(q.id);list.splice(Math.min(ix+4,list.length),0,q)}
   $('#judge').innerHTML=`<div class="${ok?'good':'bad'}">${ok?'✓　答对了'+(streak>=3?' · 连续答对 '+streak+' 次':''):'正确答案为 '+('ABCD'[order.indexOf(0)])+'　'+q.opts[0]}<p>${q.why}</p></div><div class="under">${btn('回看讲解',`lesson(${q.mi},${q.si})`,'plain','book-open')}${btn(ix===list.length-1?'查看结果':'下一题','','primary','','arrow-right')}</div>`
   $('#judge .primary').onclick=()=>{ix++;show()}
   if($('#judge').getBoundingClientRect().bottom>innerHeight)$('#judge').scrollIntoView({block:'end',behavior:reduce?'instant':'smooth'})
  })
 }
 function finish(){
  const a=resultsOf(s.items)
  screen('review',shell(i,2,`<div class="panel question">
   <label>${pointNames[i][j]}</label><h2>本轮答对 ${marks.filter(Boolean).length} / ${marks.length} 次</h2>
   <p>已练 ${a.n} / ${a.total} 题　·　首答正确 ${a.right} 题　·　待订正 ${a.wrong} 题</p>
   <div class="under">${btn(a.n===a.total?'再练一次':'继续练习',`topicQuiz(${i},${j})`,'ghost','rotate-ccw')}
   ${a.wrong?btn('订正错题',`topicQuiz(${i},${j},true)`,'primary','','arrow-right'):adjacent(i,j,1)}</div></div>`))
 }
 show()
}
document.addEventListener('keydown',e=>{
 if(modal.open||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,textarea,select,[role=slider],[contenteditable]'))return
 if(view==='review'&&/^[1-4]$/.test(e.key))$$('.options button')[+e.key-1]?.click()
 if(view==='learn'&&['ArrowLeft','ArrowRight'].includes(e.key)&&!e.target.closest('#viz')){
  $('.under '+(e.key==='ArrowLeft'?'.ghost':'.primary'))?.click()
 }
})
