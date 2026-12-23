// Each experiment can be scrubbed, stepped with the keyboard or played once.
const labs=[
 ['1.1','地平线后的帆船','船离岸越来越远，船身和桅杆谁先消失？','航行进度',100,25,['海边观察','拉高视点'],sailLab,'eye'],
 ['2.3','跨越东西半球','拖动圆盘上的经线。从 10°W 向西，过哪条线才进入西半球？','经度',360,170,['10°W','20°W','160°E','170°E'],hemiLab,'globe'],
 ['3.3','一年中的白昼','夏至过后，北京的白昼比夜晚长，还会继续变长吗？','一年中的日期',364,172,['北京 40°N','悉尼 34°S','赤道','北纬 70°'],dayLab,'sun'],
 ['4.4','雨水流向哪里','同一场雨落在山谷和山脊，水会汇合还是分开？','水流进度',100,38,['看山谷','看山脊','同时对照'],ridgeLab,'route'],
 ['5.5','移动的板块','两侧岩层相向或背向运动时，交界处会怎样变化？','运动进度',100,40,['碰撞挤压','张裂分离'],plateLab,'layers'],
 ['5.6','海边与内陆的温差','同一纬度的两座城市，哪座冬夏温差较小？','月份',11,6,['并排比较','只看沿海','只看内陆'],coastLab,'activity'],
 ['6.2','风向与飘动的旗子','风杆和旗子为什么指向相反的方向？','风力',11,4,['西北风','东北风','东风','南风'],flagLab,'flag'],
 ['7.2','湿润气流翻山','风向改变，山的哪一侧更容易下雨？','气流进度',100,31,['西风','东风'],hillLab,'navigation'],
 ['7.3','气温线与降水柱','最热的月份也是多雨的月份吗？换座城市试一试。','月份',11,6,['地中海','温带季风','热带雨林','温带海洋性'],monthLab,'chart-no-axes-column'],
 ['8.1','增长率与增长人数','人口较少的乙地增长率更高，它增加的人数也更多吗？','年数',10,3,['基数不同','基数相同','增长率相同'],peopleLab,'activity']
]
function labHub(){
 pop('动画实验',`<div class="labGrid">${labs.map(([key,name,prompt,,,,,,ic],k)=>`<button onclick="openLab(${k},true)"><i>${icon(ic,24)}</i><div><small>${key}　${modules[+key[0]-1].name}</small><strong>${name}</strong></div>${icon('chevron-right')}</button>`).join('')}</div>`,true)
}
function labLink(i,j){
 const key=(i+1)+'.'+(j+1), ref=({'3.2':'3.3','4.3':'4.4','7.5':'7.2','7.4':'7.3','7.1':'5.6'})[key]||key
 const k=labs.findIndex(a=>a[0]===ref)
 return k<0?'':`<button class="labLink" onclick="openLab(${k})">${icon('play',17)} 动画实验　${labs[k][1]}${icon('chevron-right',17)}</button>`
}
function openLab(k,fromHub=false){
 const [key,name,prompt,label,max,initial,opts,draw]=labs[k], [i,j]=key.split('.').map(n=>n-1)
 pop(name,`<section class="lab">
 <div class="prediction">${icon('lightbulb',19)}<span>${prompt}</span></div>
 <div class="labScene"></div>
 <div class="labControl"><button class="labPlay"></button><input type="range" min="0" max="${max}" value="${initial}" aria-label="${label}"><output></output></div>
 <div class="group">${opts.map((o,n)=>`<button type="button" data-mode="${n}">${o}</button>`).join('')}</div>
 <div class="labRead"></div>
 <div class="row between">${fromHub?btn('全部实验','labHub()','plain','arrow-left'):btn('回到课堂','modal.close()','plain','arrow-left')}
 ${fromHub?btn('考点讲解',`lesson(${i},${j})`,'plain','book-open'):''}${btn('练对应题',`topicQuiz(${i},${j})`,'ghost','clipboard-check')}</div></section>`)
 const root=$('.lab'),range=$('input',root),play=$('.labPlay'),choices=$$('.group button',root)
 let mode=0,frame=0
 function refresh(v){
  const val=Math.round(v), [art,unit,info]=draw(val,mode)
  range.value=val
  range.setAttribute('aria-valuetext',unit)
  $('.labScene',root).innerHTML=svg(art,640,320)
  $('.labScene svg',root).setAttribute('aria-label',name+'，'+unit)
  $('output',root).textContent=unit
  $('.labRead',root).innerHTML=info
  choices.forEach((b,n)=>{
   const active=draw===hemiLab?val===[170,160,340,350][n]:mode===n
   b.classList.toggle('sel',active)
   b.setAttribute('aria-pressed',active)
  })
 }
 function stop(){
  cancelAnimationFrame(frame);frame=0
  play.innerHTML=icon('play',17)+(+range.value===max?'重播':'播放')
 }
 play.onclick=()=>{
  if(frame)return stop()
  const start=performance.now(),base=+range.value>=max?0:+range.value
  let prev=-1
  function advance(t){
   if(!root.isConnected||!modal.open)return stop()
   const now=Math.min(max,base+Math.floor(max*(t-start)/8500))
   if(now!==prev&&now>=0){refresh(now);prev=now}
   if(now>=max)stop();else frame=requestAnimationFrame(advance)
  }
  play.innerHTML=icon('pause',17)+'暂停'
  frame=requestAnimationFrame(advance)
 }
 range.oninput=()=>{refresh(+range.value);stop()}
 choices.forEach((b,n)=>b.onclick=()=>{mode=n;refresh(draw===hemiLab?[170,160,340,350][n]:+range.value);stop()})
 const surface=$('.labScene',root)
 if(draw===dayLab){
  $('.labControl',root).insertAdjacentHTML('afterend',`<div class="seasonKeys">${['春分','夏至','秋分','冬至'].map((s,n)=>`<button data-season="${n}">${s}</button>`).join('')}</div>`)
  $$('.seasonKeys button',root).forEach((b,n)=>b.onclick=()=>{refresh([79,171,265,355][n]);stop()})
 }
 if([hemiLab,dayLab,monthLab,coastLab].includes(draw)){
  surface.classList.add('sensitive')
  function point(e){
   const art=$('svg',surface),p=art.createSVGPoint()
   p.x=e.clientX;p.y=e.clientY
   const {x,y}=p.matrixTransform(art.getScreenCTM().inverse())
   if(draw===hemiLab&&Math.hypot(x-220,y-157)>158)return
   let val=draw===hemiLab?180+Math.atan2(x-220,y-157)/rad:draw===dayLab?364*(x-54)/536:draw===coastLab?(x-60)/47:(x*560/530-67)/39
   refresh(Math.max(0,Math.min(max,val)));stop()
  }
  surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);point(e)}
  surface.onpointermove=e=>{if(surface.hasPointerCapture(e.pointerId))point(e)}
 }
 refresh(initial);stop()
}
const ice='#83d5ff',coral='#ff9773'
const artPath=(d,fill='none',stroke='none',width=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`
const artRect=(x,y,w,h,c,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
function arrow(x,y,u,v,c=mint,w=3){
 const a=Math.atan2(v-y,u-x),p=d=>[u-13*Math.cos(a+d),v-13*Math.sin(a+d)].join(',')
 return line(x,y,u,v,c,w)+artPath('M'+p(.52)+'L'+u+','+v+' '+p(-.52),'none',c,w)
}
function sailLab(x,m){
 // For an observer h above the sphere the line of sight is tangent at beta.
 const R=440,h=m?52:17,beta=Math.acos(R/(R+h)),theta=.2+x*.0075
 const cx=55,cy=R+107,ey=107-h,dip=R*(1/Math.cos(Math.max(0,theta-beta))-1)
 const boat=artPath('M-26 -16H26L16 0H-15Z',coral)+line(0,-16,0,-72,'white',3)+artPath('M-3 -68L-23 -22H-3Z',mint)+artPath('M4 -57L21 -22H4Z',gold)
 const edge=a=>[cx+R*Math.sin(a),cy-R*Math.cos(a)]
 let a=artPath(`M${edge(-.2)}A440 440 0 0 1 ${edge(1.25)}V480H-40Z`,'#175986','#58c9f3',3)
 a+=line(0,107,cx,107,gold,6)+circ(cx,ey,6,gold)+line(cx,ey,cx,107,gold,3)
 a+=`<g transform="translate(${cx} ${cy}) rotate(${theta/rad}) translate(0 -440)">${boat}</g>`
 a+=line(cx,ey,605,ey+550*Math.tan(beta),gold,2)+lbl(55,ey-20,'观察点',16,gold)
 a+=lbl(143,264,'侧面示意 · 弧度夸大',16,ice)+lbl(284,33,'黄线 · 地平线方向',17,gold)
 a+=artRect(445,12,181,146,'#0c2741')+lbl(535,38,'从岸边看',17)
 a+='<defs><clipPath id="boatCut"><rect x="450" y="45" width="170" height="80"/></clipPath></defs>'
 a+=`<g clip-path="url(#boatCut)"><g transform="translate(535 ${125+dip})">${boat}</g></g>`+line(450,125,620,125,ice,2)
 return [a,x+'%',`<b>${dip>=72?'帆船已完全消失':dip>=16?'船身已被挡住，仍能看到桅杆':dip>0?'船身下部开始被挡住':'船身和桅杆都可见'}</b>。黄色视线与球面相切。进度调到 85% 后切换观察高度，比较可见的部分。`]
}
function hemiLab(v){
 const x=v-180,deg=x=>Math.abs(x)+'°'+(Math.abs(x)===180||x===0?'':x<0?'W':'E')
 const p=(a,r=120)=>[220+r*Math.sin(a*rad),157+r*Math.cos(a*rad)]
 const east=x> -20&&x<160, border=x===-20||x===160
 let a=circ(220,157,121,'#243f69')+artPath(`M${p(-20)} A120 120 0 0 0 ${p(160)}Z`,'#126058')
 for(let i=0;i<360;i+=10)a+=line(...p(i,113),...p(i),i%30?'#618ba6':ice)
 a+=line(...p(-20),...p(160),gold,3)+line(...p(0),...p(180),'#91c3de')+circ(220,157,5,'white')
 for(let i of [-90,0,90,180])a+=lbl(...p(i,140).map((v,j)=>j?v+5:v),deg(i),17)
 a+=lbl(160,154,'西半球',17,ice)+lbl(277,174,'东半球',17,mint)+lbl(132,284,'20°W',17,gold)+lbl(310,40,'160°E',17,gold)
 a+=line(220,157,...p(x),'#fff',2)+circ(...p(x),8,coral)+lbl(498,75,'从北极上空看',17,ice)+lbl(498,142,deg(x),38)+lbl(498,190,border?'分界线上':east?'东半球':'西半球',27,gold)+lbl(498,260,'黄色直径为分界',16)
 return [a,deg(x),`<b>${deg(x)} · ${border?'位于分界线上':east?'东半球':'西半球'}</b>。沿赤道由西向东，20°W 到 160°E 之间经过 0° 的半圈是东半球。`]
}
// Interpolate between the textbook dates so the two equinoxes cross 12 hours.
function sunLatitude(day){
 const bounds=[-10,79,171,265,355,444]
 const i=bounds.findIndex(n=>n>day)-1
 return 23.44*Math.sin((i-1+(day-bounds[i])/(bounds[i+1]-bounds[i]))*Math.PI/2)
}
function dayLab(d,m){
 const lat=[40,-34,0,70][m],dec=sunLatitude(d)
 const hours=(a,z)=>24*Math.acos(Math.min(1,Math.max(-1,-Math.tan(a*rad)*Math.tan(z*rad))))/Math.PI
 const h=hours(lat,dec),y=t=>230-7.4*t, date=new Date(Date.UTC(2026,0,1+d))
 const month=date.getUTCMonth()+1+' 月 '+date.getUTCDate()+' 日'
 let a=lbl(125,35,'白昼长度 / 小时',18,ice)+lbl(465,35,'直射纬度约 '+(Math.abs(dec)<.05?'0°':Math.abs(dec).toFixed(1)+'°'+(dec>0?'N':'S')),18,gold)
 for(let t of [0,6,12,18,24])a+=line(54,y(t),590,y(t),t===12?'#92a5b8':'#29425d')+lbl(30,y(t)+6,t,16)
 const X=v=>54+536*v/364
 for(let [t,s] of [[79,'春分'],[171,'夏至'],[265,'秋分'],[355,'冬至']])a+=line(X(t),52,X(t),231,'#405875')+lbl(X(t),254,s,17)
 let curve=''
 for(let i=0;i<=364;i+=2)curve+=(i?'L':'M')+X(i)+' '+y(hours(lat,sunLatitude(i)))
 a+=artPath(curve,'none',mint,3)+line(X(d),52,X(d),230,gold,2)+circ(X(d),y(h),7,gold)
 a+=artRect(52,274,538,24,'#334971')+artRect(52,274,538*h/24,24,gold)
 return [a,month,`<b>白昼 ${h.toFixed(1)} 小时</b>，黑夜 ${(24-h).toFixed(1)} 小时。${h===24?'极昼，太阳整日不落。':h===0?'极夜，太阳整日不升。':lat===0?'赤道附近全年昼夜大致等长。':Math.abs(h-12)<.05?'此时昼夜接近等长。':h>12?'昼长夜短。':'昼短夜长。'}黄条表示白昼，曲线为简化估算。节气按北半球标注。`]
}
function ridgeLab(v,m){
 const t=v/100
 let a=lbl(51,32,'↑ 北',17)+lbl(184,32,'甲 · 山谷',19,mint)+lbl(428,32,'乙 · 山脊',19,gold)
 for(let j=0;j<5;j++){
  const y=97+38*j
  a+=artPath(`M25 ${y} H99L184 ${y-45}L269 ${y}H343L428 ${y+45}L513 ${y}H560`,'none','#88bfaa',2)+lbl(591,y+6,600-100*j+' m',15)
 }
 for(let side of [-1,1]){
  if(m!==1){
   a+=arrow(184+side*100,85,184,175,ice)
   const f=Math.min(1,t*1.6)
   a+=circ(184+side*100*(1-f),85+90*f+Math.max(0,t-.625)*295,8,'#60d5ff')
  }
  if(m!==0){
   a+=arrow(428+side*5,112,428+side*102,247,gold)
   a+=circ(428+side*(5+97*t),112+135*t,8,gold)
  }
 }
 if(m!==1)a+=arrow(184,175,184,292,ice,4)
 return [a,v+'%',`<b>${['山谷汇水','山脊分水','山谷汇水，山脊分水'][m]}</b>。上方数值大，甲的尖端指向高处，溪流向南。乙向低处凸出，雨水往两侧分流。箭头表示水流示意。`]
}
function plateLab(v,m){
 const t=v/100,delta=(m?1:-1)*80*t
 let a=artRect(0,203,640,120,'#6a393c',0)
 for(let i=0;i<5;i++)a+=artPath(`M-20 ${227+i*20}q80 -23 160 0t160 0t160 0t160 0t160 0`,'none','#a45944',6)
 const crest=142-99*t
 if(m)a+=artRect(225,157,190,62,'#2677ab')+artPath(`M${320-delta} 195L320 ${196-23*t}L${320+delta} 195V223H${320-delta}Z`,'#b66846')
 for(let side of [-1,1]){
  let p=`M-20 141H${190-delta}`
  if(!m)p+=`L${244-delta*.4} ${141-47*t}L${265-delta*.4} ${141-30*t}L320 ${crest}V214H-20Z`
  else p+=`H${320-delta}L${320-delta*.65} 212H-20Z`
  let b=artPath(p,'#906a53','#d7a774',2)
  for(let n=0;n<3;n++){
   const y=154+n*19
   b+=artPath(`M0 ${y}H${190-delta}L${m?320-delta*.92:320} ${m?y:y-(65-n*18)*t}`,'none',['#e7b776','#b67d58','#674439'][n],8)
  }
  b+=line(0,139,m?320-delta:190-delta,139,'#8cce94',8)+arrow((m?188:70)+32*t*(m?-1:1),84,(m?70:188)+32*t*(m?-1:1),84,mint,6)
  a+=`<g transform="translate(${side===1?640:0} 0) scale(${-side} 1)">${b}</g>`
 }
 a+=lbl(320,28,m?'张裂 · 岩块分开':'挤压 · 岩层抬升',20,gold)+lbl(320,294,'板块边界剖面示意　·　时间与距离未按比例',16)
 return [a,v+'%',m?'<b>张裂</b>。两侧分开，裂谷扩大，海水可以进入。红海是教材中的例子。':'<b>挤压</b>。岩层受挤压，可能发生褶皱和抬升。喜马拉雅山脉与亚欧板块、印度洋板块的碰撞有关。']
}
const seaSeries=[[6,7,10,14,18,22,24,24,21,17,12,8],[-6,-3,5,14,21,26,30,28,21,12,3,-3]]
function coastLab(x,m){
 const X=i=>60+47*i,Y=y=>229-5.6*y
 let a=lbl(78,30,'月均温 / ℃',17)
 for(let n of [-10,0,10,20,30])a+=line(51,Y(n),591,Y(n),n?'#334b62':'#97aec6')+lbl(27,Y(n)+5,n,15)
 for(let i=0;i<12;i++)a+=lbl(X(i),311,i+1+'月',15)
 a+=artRect(X(x)-15,42,30,248,'#d9ffff12')
 seaSeries.forEach((series,k)=>{
  if(m&&m!==k+1)return
  const c=k?coral:ice
  a+=artPath(series.map((v,j)=>(j?'L':'M')+X(j)+' '+Y(v)).join(''),'none',c,4)
  a+=circ(X(x),Y(series[x]),8,c)+lbl(285+k*200,30,(k?'内陆 ':'沿海 ')+series[x]+'℃',20,c)
 })
 return [a,(x+1)+' 月',`<b>沿海年较差 18℃，内陆 36℃</b>。海水升温、降温较慢。拖到 1 月和 7 月，比一比两条曲线的高低。这里用同纬度的示例数据。`]
}
function flagLab(x,m){
 const d=[7,1,2,4][m],n=x+1,from=d*45,dir=(from+180)%360,angle=dir-90
 const symbol=windFig(d,n).replace('<svg ','<svg x="12" y="10" width="300" height="300" ')
 let a=symbol+line(318,36,318,286,'#35516d')+lbl(474,37,'风吹去的方向',18,ice)
 const length=58+4.5*n
 let p='M0 -13'
 for(let i=0;i<=length;i++)p+='L'+i+' '+(-13+7*Math.sin(i*.1-n)*i/length)
 for(let i=Math.floor(length);i>=0;i--)p+='L'+i+' '+(13-7*i/length+7*Math.sin(i*.1-n)*i/length)
 a+=`<g transform="translate(475 162) rotate(${angle})">`+artPath(p+'Z',coral)+arrow(-88,0,-18,0,ice,4)
 for(let k of [-1,1])a+=arrow(-67,39*k,55,39*k,ice,2)
 a+='</g>'+circ(475,162,6,gold)+lbl(475,292,'旗子飘向'+dirs[(d+4)%8],18,gold)
 return [a,n+' 级',`<b>${dirs[d]}风 ${n} 级</b>。从圆心向风羽看是来向，旗子飘向对面。${Math.floor(n/8)} 面风旗 × 8 ＋ ${Math.floor(n%8/2)} 根长羽 × 2 ＋ ${n%2} 根短羽 × 1 ＝ ${n} 级。`]
}
function hillLab(v,m){
 const x=53+5.34*v, y=188-146*Math.sin(Math.PI*v/100)**2
 let a=artRect(0,260,640,60,'#1a628e',0)+artPath('M0 260L98 221L320 83L548 221L640 260Z','#48665b')
 a+=artPath('M0 260L98 221L320 83L225 217L174 260Z','#3c916f')+artPath('M320 83L548 221L640 260H363Z','#9c7352')+artPath('M253 125L320 83L386 124L325 111L305 124L294 110Z','#e1f3ff')
 for(let j=0;j<6;j++)a+=circ(126+Math.cos(j)*42,110+Math.sin(j)*11,26,'#bbe3ef')
 for(let j=0;j<15;j++){
  const X=69+(j*39)%122,Y=139+((j*17+v*2)%38)
  a+=line(X,Y,X+3,Y+10,ice,2)
 }
 a+=arrow(18,199,102,185,ice,3)+arrow(171,78,259,36,ice,3)+arrow(389,45,518,148,gold,3)
 a+=circ(x,y,10,'white')+circ(x,y,17,'#ffffff45')
 if(m)a='<g transform="translate(640 0) scale(-1 1)">'+a+'</g>'
 a+=lbl(148,299,'西坡 · '+(m?'背风':'迎风'),21)+lbl(492,299,'东坡 · '+(m?'迎风':'背风'),21)
 a+=lbl(m?493:147,44,'抬升冷却',18,ice)+lbl(m?158:482,75,'下沉增温',18,gold)
 return [a,v+'%',`<b>${m?'东':'西'}风从${m?'东':'西'}边来，${m?'东':'西'}坡通常多雨。</b> 白点表示气团。${v<48?'气团沿迎风坡抬升，冷却后水汽容易凝结。':v<53?'气团越过山顶，进入另一侧。':'气团沿背风坡下沉，温度升高，水汽不易凝结。'}`]
}
function monthLab(x,m){
 const c=climateTypes[[5,7,0,6][m]],t=c[4],rain=c[5]
 const col=chart(t,rain).replace('<svg ','<svg x="0" y="0" width="530" height="320" ').replace('</svg>',artRect(51+39*x,31,32,242,'#ffffff1c')+line(67+39*x,30,67+39*x,272,gold,2)+circ(67+39*x,272-3*(t[x]+40),7,gold)+'</svg>')
 const i=t.indexOf(Math.max(...t)),j=rain.indexOf(Math.max(...rain))
 return [col+lbl(571,91,'月均温',17)+lbl(571,124,t[x]+'℃',24,coral)+lbl(571,191,'月降水',17)+lbl(571,225,rain[x]+' mm',20,ice),(x+1)+' 月',`<b>${c[0]}气候</b>。示例中 ${i+1} 月气温达到最高值，${j+1} 月降水量最大。${c[1]}`]
}
function peopleLab(y,m){
 const base=m===1?[200,200]:[400,150],rate=m===2?[1,1]:[1,2],num=base.map((b,k)=>b*((1+rate[k]/100)**y-1))
 let a=lbl(320,38,'累计自然增加人数 / 万人',20)
 for(let k of [0,1]){
  const h=95+k*105,c=k?gold:mint
  a+=lbl(50,h+16,k?'乙':'甲',24,c)+lbl(243,h-13,'起初 '+base[k]+' 万人　年自然增长率 '+rate[k]+'%',17)
  a+=artRect(90,h,414,31,'#1b3650')+artRect(90,h,414*num[k]/45,31,c)+lbl(566,h+22,num[k].toFixed(2),21,c)
 }
 a+=lbl(320,288,'假设无人口迁移，每年按年初人口计算',16,ice)
 return [a,y?'第 '+y+' 年末':'起点',`<b>${y?('累计增加 '+(num[0]>num[1]?'甲更多':num[0]<num[1]?'乙更多':'两地相同')):'起始时刻，尚无增量'}</b>。第一年甲增加 ${base[0]*rate[0]/100} 万人，乙增加 ${base[1]*rate[1]/100} 万人。每年新增人数＝年初人口 × 年自然增长率。`]
}
