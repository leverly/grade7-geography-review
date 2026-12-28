// Integrated writing practice. Freeze the initial script before revealing the rain model.
const ridgeQuestions=[
 '指出平均坡度较缓的一线，计算该线的相对高度，并说明选线依据。',
 '写出当日吹什么风，说明你怎样从旗面判断风向。',
 '预测甲、乙两坡哪一坡降水较多，解释气流经过山地时发生的变化。'
]
function ridgeData(v){
 const m=slopeTask(v),{start,rise,len}=m.transect
 const k=len[0]>len[1]?0:1,w=[1,0,1,0][v%4],to=w?'西':'东',from=w?'东':'西'
 return {m,k,w,to,from,criteria:[
  [twoF[k]+'线较缓，两线上升高度相同，'+twoF[k]+'线等高线更稀疏，水平距离更长。',`相对高度为 ${start+rise} − ${start} ＝ ${rise} 米。`],
  [`吹${from}风。`,`旗面向${to}，说明风从${from}边吹来，按来向命名。`],
  [`${twoF[w]}坡迎风，降水较多，${twoF[1-w]}坡背风，降水较少。`, '湿润气流沿迎风坡抬升，气温下降，水汽凝结，容易形成降水。']
 ]}
}
function ridgeIntro(data){
 return `科考队将在雪岭架设一台自动雨量计。图示区域上北下南，甲、乙两处营地分列观测点西、东两侧，仪器可以从任一营地运往同一观测点。原计划走水平距离较短的路线，但为便于搬运，现要求优先走平均坡度较缓的直线。当天，来自海洋的湿润气流越过雪岭，观测点的旗面持续向${data.to}飘。假定两坡其他降水条件相同。`
}
function weatherLayer(data,w){
 const tx=60+data.m.transect.len[0]/5,y=245-data.m.transect.rise*.47
 let sx=w?557:43,ex=w?43:557,mx=(sx+tx)/2
 const dx=w?-1:1
 return boxF(0,0,600,360,'#e3f2f1')+pathF(`M60 245L${tx} ${y} 540 245Z`,inkF,2,'#b4d4a0')+
 pathF(`M${sx} 187Q${mx} ${y*.7} ${tx} ${y-58}Q${(tx+ex)/2} ${y-60} ${ex} 177`,blueF,4,'none','stroke-dasharray="10 6" class="flowF"')+
 pathF(`M${ex} 177l${-dx*20} -6 ${dx*12} -12Z`,blueF,2,blueF)+
 seriesF(6,j=>dotF(mx-35+j*14,109-(j%2)*6,16,'#8aacb9'))+
 seriesF(7,j=>pathF(`M${mx-27+j*9} 131l-6 24`,blueF,2.8,'none','stroke-dasharray="6 10" class="flowF"'))+
 txtF(300,28,'湿润气流来自'+(w?'东':'西')+'方',18)+txtF(60,273,'甲 · 西',17)+txtF(540,273,'乙 · 东',17)+
 txtF(300,317,twoF[w]+'坡抬升冷却，多雨　/　'+twoF[1-w]+'坡下沉，少雨',17)
}
function ridgeLabSwitch(w){
 const a=state.ridgeF
 $('#modelF').innerHTML=weatherLayer(ridgeData(a.v),w)
 $$('.rainTog button').forEach((b,j)=>b.setAttribute('aria-pressed',j===w))
 $('#windCap').textContent=w===ridgeData(a.v).w?'题中风向':'假设风向反转'
}
let ridgeFrom
function ridgeSheet(i,j){
 if(i!=null)ridgeFrom=[i,j]
 const a=state.ridgeF??={v:0,answers:['','',''],marks:Array(6).fill(null)}
 const data=ridgeData(a.v),opened=a.open
 fieldPage('ridge',`<div class="workspaceF">
 <div class="tripBar">${linkField('返回考点','lesson(...ridgeFrom)','arrow-left','backF')}<span>综合调查　·　约 10 分钟</span></div>
 <div class="tripTitle"><div><div class="kicker">雪岭营地 × 风车高地 × 飞瀑雨林　/　材料 ${a.v+1}</div><h2>雨会落在哪一坡？</h2></div>
 </div>
 <div class="bench"><div class="plate ridgePlate"><div class="plateTop"><strong>雪岭等高线图</strong><span>${data.m.unit}${ib('zoom-in','ridgeZoom()','放大读图')}</span></div>
 <div class="graph staticF"><svg viewBox="0 0 600 360">${data.m.draw(null)}</svg></div><p>${ridgeIntro(data)}</p>
 ${opened?`<h3>改一处条件，哪一问要重答？</h3><div class="dials rainTog"><button onclick="ridgeLabSwitch(0)">吹西风</button><button onclick="ridgeLabSwitch(1)">吹东风</button></div><div class="kicker" id="windCap"></div><svg viewBox="0 0 600 360" id="modelF"></svg><p class="footNote">换风后风向和迎风坡改变。山体没有改变，坡度判断仍然成立。气流和降水为示意。</p>`:''}</div>
 <div class="sheetF"><div class="kicker">${opened?'保留原答　/　对照要点自评':'读材料，独立写完三问再核对'}</div>
 ${ridgeQuestions.map((q,j)=>`<div class="ridgeQuestion"><strong>${j+1}. ${q}</strong>${opened?
  '<div class="mytext">'+esc(a.answers[j])+'</div>'+data.criteria[j].map((t,k)=>`<div class="rubricF"><div>${t}</div><div>${[true,false].map((ok)=>`<button aria-pressed="${a.marks[2*j+k]===ok}" onclick="ridgeMark(this,${2*j+k},${ok})">${ok?'已写':'需补'}</button>`).join('')}</div></div>`).join(''):
  `<textarea aria-label="第 ${j+1} 问" rows="3" maxlength="500" oninput="state.ridgeF.answers[${j}]=this.value;save()">${esc(a.answers[j])}</textarea>`}</div>`).join('')}
 ${opened?`<p id="ridgeCount"></p>${linkField('完成自查，返回考点','finishRidge()','check','leaf fullF')}`:linkField('提交三问，看风向实验','openRidge()','arrow-right','leaf fullF')}</div></div>
 </div>`)
 if(opened){ridgeLabSwitch(data.w);ridgeCount()}
 save()
}
function ridgeZoom(){
 const m=ridgeData(state.ridgeF.v).m
 pop('雪岭等高线图　·　'+m.unit,`<div class="zoomF staticF"><svg viewBox="0 0 600 360">${m.draw(null)}</svg></div>${btn('回到答卷','modal.close()','primary','arrow-left')}`,true)
}
function openRidge(){
 if(state.ridgeF.answers.some(t=>t.trim().length<2))return toast('三问都写过后再核对。')
 state.ridgeF.open=true;save();ridgeSheet()
}
function ridgeCount(){
 const a=state.ridgeF
 $('#ridgeCount').textContent='已自查 '+a.marks.filter(x=>x!==null).length+' / 6　·　需补 '+a.marks.filter(x=>x===false).length+' 项'
}
function ridgeMark(el,j,ok){
 state.ridgeF.marks[j]=ok
 for(let b of el.parentNode.children)b.setAttribute('aria-pressed',b===el)
 save();ridgeCount()
}
function finishRidge(){
 const a=state.ridgeF
 if(a.marks.includes(null))return toast('请逐条对照原答，完成自查。')
 state.ridgeF={v:(a.v+1)%4,answers:['','',''],marks:Array(6).fill(null)}
 save();lesson(...ridgeFrom);toast('自查完成，再练时会更换材料。')
}
