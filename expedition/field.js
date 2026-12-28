let activeSite=0
const draftF=()=>book.drafts[activeSite]
// A saved draft keeps its original mode and answers.
function enterTrip(i,review=false){
 activeSite=i
 if(!draftF()){
  book.drafts[i]={i,v:visits(i),review,step:review?'write':'mark',selection:[],tested:[],picked:null,
    issues:[],text:'',correction:'',marks:[null,null,null],order:shuffle([0,1,2]),started:Date.now(),updated:Date.now()}
 }
 book.pick=i;save();showTrip()
}
const markKeys=m=>Array.from(m.material.matchAll(/\[([^\]]+)\]/g),a=>a[1])
function materialF(m,d,active){
 let n=-1
 return m.material.replace(/\[(\+?)([^\]]+)\]/g,(_,yes,t)=>{
  n++
  return active?`<button class="phrase" onclick="markF(${n})" aria-pressed="${d.selection.includes(n)}">${t}</button>`:t
 })
}
function markF(n){
 const d=draftF(),a=d.selection
 if(a.includes(n))a.splice(a.indexOf(n),1)
 else if(a.length===2){toast('已选两处。再点已选词可以取消。');return}
 else a.push(n)
 d.msg='';showTrip(false)
}
function isPaperF(d){return d.review&&d.step==='write'}
function instrument(k){
 const d=draftF()
 if(!d||view!=='trip'||isPaperF(d))return
 d.picked=k
 if(!d.tested.includes(k))d.tested.push(k)
 d.updated=Date.now();save()
 const m=mission(d.i,d.v)
 $('#plotF').innerHTML=renderPlot(d,m)
 if($('#zoomPlot')&&modal.open){$('#zoomPlot').innerHTML=renderPlot(d,m);$('#zoomRead').innerHTML=measureF(d,m)}
 $$('.dials button').forEach((el,i)=>el.setAttribute('aria-pressed',i===k))
 $('#readF').innerHTML=measureF(d,m)
 if(d.step==='decide'){
  $('#lockF').disabled=false
  $('#lockF').innerHTML='确定选择　'+m.options[k]+icon('arrow-right',18)
  if($('#noticeF'))$('#noticeF').hidden=true
 }
}
function measureF(d,m){
 if(isPaperF(d))return '先独立作答，再动手核对。'
 if(d.profile&&d.picked!=null){
  const p=(d.percent??50)/100, {start,rise,len}=m.transect
  return m.options[d.picked]+'　·　水平前进 '+Math.round(len[d.picked]*p)+' 米　·　当前海拔 '+Math.round(start+rise*p)+' 米'
 }
 return d.picked==null?icon('crosshair',17)+m.tool:icon('crosshair',17)+m.read[d.picked]
}
function panelF(d,m){
 return `<div class="plate"><div class="plateTop"><strong>${icon('map',20)} ${d.profile?'雪岭地形剖面':m.fig}</strong><span>${d.profile?'单位 / 米':m.unit}${ib('zoom-in','zoomF()','放大读图')}</span></div>
 <div class="graph ${isPaperF(d)?'staticF':''}"><svg id="plotF" viewBox="0 0 600 360" role="img" aria-label="${m.fig}，${m.unit}。${isPaperF(d)?'请独立读图。':'可用下方按钮操作。'}">${renderPlot(d,m)}</svg></div>
 ${isPaperF(d)?`<div class="reviewNotice">${measureF(d,m)}</div>${d.i===4?'<div class="rawMonth">'+m.read.map(t=>'<span>'+t+'</span>').join('')+'</div>':''}`:`<div class="dials ${m.options.length===8?'roseF':''}">${m.options.map((t,k)=>`<button onclick="instrument(${k})" aria-pressed="${d.picked===k}">${t}</button>`).join('')}</div>
 <div id="readF" aria-live="polite">${measureF(d,m)}</div>${sectionTool(d)}`}</div>`
}
function issueF(text){const a=draftF().issues;if(!a.includes(text))a.push(text)}
function advanceF(step){let d=draftF();d.step=step;d.msg='';tone();showTrip(true,true)}
function retryF(type,msg){
 issueF(type);draftF().msg=msg;tone(false);showTrip(false)
}
function verifyMark(){
 let d=draftF(),m=mission(d.i,d.v),keys=markKeys(m)
 if(d.selection.length!==2)return toast('请圈出两处关键信息。')
 const good=d.selection.filter(k=>keys[k][0]==='+')
 if(good.length!==2){
  d.selection=good
  return retryF('审题条件',good.length?'已保留一处有效条件。另一处信息会改变你的决定吗？':'再读要求。去掉哪两个条件，就无法确定任务？')
 }
 advanceF('decide')
}
function decideF(){
 let d=draftF(),m=mission(d.i,d.v)
 if(d.picked==null)return
 if(d.firstPick==null)d.firstPick=d.picked
 if(d.picked!==m.key)return retryF('读图判断',m.options[d.picked]+' 还不符合要求。'+m.tip)
 advanceF(d.review?'why':'write')
}
function commitF(){
 let d=draftF()
 if(d.text.trim().length<5)return toast('请先留下自己的判断和一条依据。')
 d.text=d.text.trim()
 advanceF(d.review?'decide':'why')
}
function reasonF(k){
 let d=draftF(),m=mission(d.i,d.v)
 if(d.firstReason==null)d.firstReason=k
 if(k!==0){d.bad=k;return retryF('解释依据',m.tip)}
 advanceF('check')
}
function revealF(){let d=draftF();d.help=true;issueF('使用提示');showTrip(false)}
function writeF(t,isFix=false){const d=draftF();d[isFix?'correction':'text']=t;d.updated=Date.now();save()}
function rateF(j,ok){
 let d=draftF()
 d.marks[j]=ok;save()
 $$('.rubricF')[j].querySelectorAll('button').forEach((el,k)=>el.setAttribute('aria-pressed',k===+!ok))
 $('#fixF').hidden=!d.marks.includes(false)
 $('#submitF').disabled=d.marks.includes(null)
}
function taskF(d,m){
 const feedback=d.msg?`<div class="cueF" role="status" id="noticeF">${d.msg}</div>`:''
 const material=`<div class="materialF">${materialF(m,d,d.step==='mark')}</div>`
 const help=d.help?`<div class="cueF">${m.tip}</div>`:`<button class="hintF" onclick="revealF()">${icon('lightbulb',17)}提示</button>`
 if(d.step==='mark')return `<h3>${m.circle}</h3>${material}${feedback}
 <div class="nextF"><span>已圈 ${d.selection.length} / 2 处</span>${linkField('核对条件','verifyMark()')}</div>`
 if(d.step==='decide')return `<h3>${m.question}</h3>${material}${feedback}${d.msg?"":help}
 <button id="lockF" class="leaf fullF" onclick="decideF()" ${d.picked==null?'disabled':''}>${d.picked==null?'先在图中选择':'确定选择　'+m.options[d.picked]} ${icon('arrow-right',18)}</button>`
 if(d.step==='write')return `<h3>${m.prompt}</h3>${material}
 <textarea rows="4" maxlength="650" aria-label="我的原答" placeholder="写下结论和依据" oninput="writeF(this.value)">${esc(d.text)}</textarea>
 ${help}${linkField(d.review?'提交并验证':'核对依据','commitF()','arrow-right','leaf fullF')}`
 if(d.step==='why')return `<h3>${m.reason}</h3><div class="reasonsF">${d.order.map((k,n)=>`<button onclick="reasonF(${k})" ${d.bad===k?'disabled':''}><span>${'ABC'[n]}</span>${m.reasons[k]}</button>`).join('')}</div>${feedback}`
 return `<h3>对照原答，逐条自查</h3><div class="mytext">${esc(d.text)}</div>
 <p class="footNote">按原答自评，意思相近即可。</p>
 ${m.checks.map((s,j)=>`<div class="rubricF"><div>${s}</div><div>${[true,false].map((ok,k)=>`<button onclick="rateF(${j},${ok})" aria-pressed="${d.marks[j]===ok}">${k?'需补':'写到了'}</button>`).join('')}</div></div>`).join('')}
 <div id="fixF" ${d.marks.includes(false)?'':'hidden'}><textarea rows="2" maxlength="650" placeholder="用自己的话，补写漏掉的依据。" aria-label="补写" oninput="writeF(this.value,true)">${esc(d.correction)}</textarea></div>
 <button class="leaf fullF" id="submitF" ${d.marks.includes(null)?'disabled':''} onclick="finishF()">完成考察 ${icon('check',18)}</button>`
}
function showTrip(top=true,move=false){
 let d=draftF(),s=sites[activeSite],m=mission(s.i,d.v)
 d.updated=Date.now();save()
 let stages=d.review?['write','decide','why','check']:['mark','decide','write','why','check'],j=stages.indexOf(d.step)
 const names={mark:'圈条件',decide:'读图决策',write:d.review?'独立写答':'写解释',why:'辨依据',check:'自查'}
 fieldPage('trip',`<div class="workspaceF">
 <div class="tripTitle"><div><div class="kicker">${pad(s.i+1)}　${s.place}　/　${s.topic}${d.review?'　·　换图复测':''}</div><h2>${m.title}</h2></div>
 <div class="progressF">${stages.map((k,n)=>`<span class="${j===n?'now':j>n?'past':''}"><i>${j>n?icon('check',14):n+1}</i>${names[k]}</span>`).join('')}</div></div>
 <div class="bench">${panelF(d,m)}<div class="sheetF" id="taskF">${taskF(d,m)}</div></div>
 <div class="underF">${linkField('考点 · '+pointNames[s.mi][s.si],'lesson('+s.mi+','+s.si+')','book-open','backF')}${storeOK?'已自动保存':'无法保存，请保持页面打开'}</div></div>`,top)
 if(move&&innerWidth<=820)$(d.step==='decide'?'.plate':'#taskF').scrollIntoView({block:'start'})
}
function finishF(){
 const d=draftF()
 if(!d||d.marks.includes(null))return
 const i=d.i
 if(d.marks.includes(false)){
   if(d.correction.trim().length<2)return toast('请先补写遗漏的内容。')
   issueF('原答遗漏')
 }else d.correction=''
 const passed=d.review&&!d.issues.length
 book.progress[i]={runs:d.v+1,passed,needsReview:!!d.issues.length}
 book.last=i
 delete book.drafts[i]
 book.pick=null
 save();tone()
 const s=sites[i],m=mission(i,d.v),next=nextSite(i)
 fieldPage('trip',`<div class="workspaceF">
 <div class="tripTitle"><div><div class="kicker">${s.place}　/　${s.topic}</div><h2>${m.title}</h2></div></div>
 <div class="bench"><div class="plate"><div class="plateTop"><strong>${m.fig}</strong><span>${m.unit}</span></div>
 <div class="graph staticF" inert><svg id="plotF" viewBox="0 0 600 360" role="img" aria-label="${m.fig}">${m.draw(m.key)}</svg></div></div>
 <div class="sheetF" id="taskF"><h3>${passed?'独立复测通过':'考察完成'}</h3>
 ${d.issues.length?`<div class="cueF">再练时留意　${d.issues.join('、')}</div>`:''}
 <p>${m.checks.join(' ')}</p>
 <div class="linksF">
 ${linkField('换图复测','enterTrip('+i+',true)','rotate-ccw','outlineField')}
 ${linkField('回看考点','lesson('+s.mi+','+s.si+')','book-open','outlineField')}
 </div>
 ${linkField('下一站 · '+sites[next].place,'enterTrip('+next+')','arrow-right','leaf fullF')}
 </div></div></div>`)
 if(innerWidth<=820)$('#taskF').scrollIntoView({block:'start'})
}
window.addEventListener('pagehide',save)
window.addEventListener('hashchange',openMapOrCatalog)
openMapOrCatalog()
