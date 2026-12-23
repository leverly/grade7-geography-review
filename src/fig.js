const mint='#62f4d0',gold='#ffd184'
const planets=['水星','金星','地球','火星','木星','土星','天王星','海王星']
const colors=['#c3b5a4','#ffbc6d','#508fff','#eb6a41','#ecb383','#e8c990','#9debf0','#5976ed']
const places=[['亚洲',94,45],['非洲',18,7],['北美洲',-107,51],['南美洲',-60,-14],['南极洲',39,-78],['欧洲',17,52],['大洋洲',134,-24],['太平洋',-149,3],['大西洋',-30,20],['印度洋',76,-18],['北冰洋',-9,80]]
const climateTypes=[
['热带雨林','赤道附近，亚马孙平原、刚果盆地等。全年高温多雨。',-60,0,[26,26,26,26,27,27,27,28,28,28,27,26],[252,270,295,275,230,155,120,102,121,154,212,251]],
['热带草原','雨林南北两侧，非洲分布最广。全年高温，分干湿两季。',20,10,[25,27,30,31,30,28,26,26,27,28,27,25],[1,3,10,51,98,150,212,240,178,69,5,1]],
['热带季风','南亚与中南半岛。全年高温，旱雨两季明显，雨季降水集中。',100,16,[24,26,28,31,30,29,28,28,28,27,26,24],[6,7,20,51,155,281,340,370,321,215,35,9]],
['热带沙漠','回归线附近的内陆和大陆西岸，如撒哈拉。全年炎热干燥。',13,23,[17,19,23,28,32,34,35,34,32,28,22,18],[1,2,0,0,0,1,3,4,1,1,0,1]],
['亚热带季风和湿润','亚热带大陆东岸，如我国东南部。夏季高温多雨，冬季温和，季风区冬季雨较少。',115,28,[6,8,12,18,23,26,29,29,25,20,14,8],[49,66,100,165,212,240,161,146,78,61,55,34]],
['地中海','南北纬 30°—40° 大陆西岸，地中海沿岸典型。夏季炎热干燥，冬季温和多雨。',23,38,[10,11,13,17,21,26,29,28,24,20,15,11],[65,51,41,25,16,6,3,5,12,42,66,75]],
['温带海洋性','南北纬 40°—60° 大陆西岸，如欧洲西部。终年温和湿润。',-2,52,[5,5,7,9,13,16,18,18,15,11,8,6],[60,43,49,48,52,50,49,57,51,67,65,58]],
['温带季风','亚欧大陆中纬度东岸。夏季高温多雨，冬季寒冷干燥。',116,40,[-4,-1,6,14,20,25,27,26,20,13,5,-2],[3,6,10,24,35,76,182,159,48,22,9,3]],
['温带大陆性','中纬大陆内部广布。冬冷夏热，气温年较差大，降水较少。',81,47,[-16,-12,-3,9,17,22,24,22,15,6,-5,-13],[12,10,16,21,25,34,32,21,15,14,12,11]],
['寒带','高纬和极地地区。全年严寒或长冬短夏，降水少。有苔原与冰原气候。',-39,75,[-35,-34,-31,-26,-16,-8,-5,-8,-16,-24,-29,-33],[10,8,9,10,14,15,21,20,16,11,10,10]],
['高原山地','青藏高原、安第斯山脉等高大山地。随海拔升高气温降低，垂直差异显著。',89,32,[-12,-9,-5,0,4,8,10,9,5,-1,-7,-10],[2,3,5,10,22,65,95,92,43,13,4,2]]
]
function planetArt(order=planets.map((_,i)=>i),hide=false){
 return '<div class="planets">'+order.map((i,j)=>`<div><i class="planet${i}" style="--c:${i<0?'#16344f':colors[i]};--d:${i<0?21:[13,21,25,17,45,39,30,30][i]}px"></i><span>${i<0?'？':hide?j+1:planets[i]}</span></div>`).join('')+'</div>'
}
function inset(page,x,y,w,h){
 return `<button title="放大原页" class="inset" style="aspect-ratio:${w}/${h}" onclick="source(${page})"><img alt="复习指导第${page}页的图示" src="${A['p-'+pad(page)]}" style="width:${1050/w*100}%;left:-${x/w*100}%;top:-${y/h*100}%"></button>`
}
function world(points=places,numbered=false){
 return `<div class="world"><img src="${A.earth}" alt="世界海陆分布示意图">${points.map(([n,x,y],j)=>`<span style="left:${(x+180)/3.6}%;top:${(90-y)/1.8}%">${numbered?j+1:n}</span>`).join('')}</div>`
}
const dirs=['北','东北','东','东南','南','西南','西','西北']
function windFig(d,n){
 let f=n>=8?'<path d="M0 -96L60 -96 0 -68Z" fill="#85f8df"/>':'',y=n>=8?-60:-96
 for(let j=0;j<Math.ceil((n%8)/2);j++,y+=15)f+=line(0,y,(n%8)-j*2===1?26:53,y,'#80f9e0',5)
 return svg(lbl(150,24,'北',17)+lbl(150,289,'南',17)+lbl(17,155,'西',17)+lbl(283,155,'东',17)+`<circle cx="150" cy="150" r="111" fill="#0d2a43" stroke="#3a526b" stroke-width="1.5"/>${line(42,150,258,150,'#27415d')}${line(150,41,150,259,'#27415d')}<g transform="translate(150,150) rotate(${d*45})">${line(0,0,0,-98,mint,5)}${f}${circ(0,0,9,mint)}${circ(0,0,5,'#0c2d47')}</g>`,300,300)
}
function chart(t=climateTypes[5][4],r=climateTypes[5][5],edit=false){
 const x=j=>67+j*39, y=v=>272-(v+40)*3, z=v=>272-v*.6
 let f=lbl(46,22,'℃',16,'#ff9c87')+lbl(526,22,'毫米',16,'#74d3ff')
 for(let i=0;i<=8;i++)f+=line(47,32+i*30,515,32+i*30,i===4?'#bed1d9':'#2d4964')+lbl(24,38+i*30,40-i*10,15)+lbl(537,38+i*30,400-i*50,15)
 let pts='',drawing=false
 for(let j=0;j<12;j++){
  if(r[j]!=null)f+=`<rect x="${x(j)-12}" y="${z(r[j])}" width="24" height="${r[j]*.6}" rx="2" fill="#42ade6"/>`
  if(t[j]!=null){pts+=(drawing?'L':'M')+x(j)+','+y(t[j])+' ';drawing=true;f+=circ(x(j),y(t[j]),4.5,'#ffaa8a')}else drawing=false
  f+=lbl(x(j),296,j+1,15)
 }
 f+=`<path d="${pts}" fill="none" stroke="#ff936e" stroke-width="3.4"/>`+lbl(280,320,'月份',15)
 return svg(f,560,330)
}
function figure(id){
 let f=''
 if(id==='wind9')return '<div class="flag">'+windFig(2,9)+'</div>'
 if(id==='forestChart')return chart(climateTypes[0][4],climateTypes[0][5])
 if(id==='southChart')return chart([26,25,22,18,15,11,10,12,15,19,22,25],[6,8,13,30,62,75,80,63,39,25,12,7])
 if(id==='oceans4')return world([['①',-147,6],['②',-30,10],['③',73,-14],['④',-3,79]])
 if(id==='turnMap'){
  f='<rect x="55" y="18" width="450" height="276" rx="14" fill="#193649"/>'+line(195,246,195,62,mint,4)+circ(195,246,9,mint)+circ(195,62,9,gold)+lbl(226,68,'B',24,gold)+lbl(226,252,'A',24,mint)+line(346,94,435,94,'white',4)+'<path d="M453 94L431 82V106Z" fill="white"/>'+lbl(398,73,'北',23)
  return svg(f)
 }
 if(id==='hazePair'){
  for(let y of [82,112,142])f+=line(105,y,219,y,'#d6ebff',7)
  return svg(f+lbl(403,137,'∞',106)+lbl(162,214,'甲',24,gold)+lbl(403,214,'乙',24,gold),560,260)
 }
 if(id==='slopes'){
  f=lbl(80,60,'甲',23,gold)+lbl(80,204,'乙',23,gold)
  for(let j=0;j<4;j++){
   for(let y of [78,219]){
    const x=80+j*(y===78?50:130)
    f+=line(x,y-11,x,y+36,mint,3)+lbl(x,y+60,200+100*j,17)
   }
  }
  return svg(f+lbl(411,41,'同图两段路线 · 海拔 / 米',16)+line(80,90,230,90,gold,4)+line(80,231,470,231,gold,4))
 }
 if(id==='floorCut'){
  return svg('<path d="M8 60H550V301H8Z" fill="#164365"/><path d="M8 32L43 60L144 75L205 199L242 213L256 287L269 218L342 211L409 133L462 205L550 211V305H8Z" fill="#866952" stroke="#ffc790" stroke-width="3"/>'+lbl(470,49,'海面',17)+lbl(100,111,'甲',22)+lbl(194,132,'乙',22)+lbl(257,195,'丙',22)+line(257,204,257,266)+lbl(409,116,'丁',22))
 }
 if(id==='seaTemp'){
  f=lbl(280,30,'两地最冷月与最热月均温 / ℃',20)+line(66,223,510,223)
  ;[[6,24],[-6,30]].forEach((a,j)=>{
   const x=160+j*235
   f+=lbl(x,304,j?'乙':'甲',20)
   a.forEach((v,k)=>{let t=x+k*68-34;f+=line(t,223,t,223-5*v,k?'#ffab75':'#72c6ff',42)+lbl(t,223-v*5+(v<0?22:-9),v,18)})
  })
  return svg(f+lbl(30,229,'0',16))
 }
 if(id==='rainHill')return svg('<path d="M0 240L112 215L283 49L458 210L560 240V289H0Z" fill="#467869"/><path d="M15 174Q113 163 197 71M380 99L477 176" fill="none" stroke="#74d7ff" stroke-width="5"/><path d="M174 74L207 60L193 91ZM451 173L486 183L468 154Z" fill="#74d7ff"/>'+lbl(96,106,'湿润气流',18)+lbl(191,212,'甲',24,gold)+lbl(378,212,'乙',24,gold))
 if(id==='chart')return chart()
 if(id==='coldChart')return chart(climateTypes[7][4],climateTypes[7][5])
 if(id==='storm')return `<div class="storm">${svg('<path d="M38 62a19 19 0 1 1 5-37 30 30 0 0 1 56 8 15 15 0 1 1 3 29Z" fill="#8ecfff"/><path d="M63 45L43 76H58L49 99 82 63H65L78 45Z" fill="#ffd064"/>'+line(35,68,29,84,mint,4)+line(95,68,88,84,mint,4),134,108)}</div>`
 if(id==='flag')return '<div class="flag">'+windFig(7,5)+'</div>'
 if(id==='net'||id==='examnet'){
  const second=id==='examnet'
  for(let i=0;i<3;i++)f+=line(116+i*164,53,116+i*164,268)+line(116,53+i*107.5,444,53+i*107.5)+lbl(116+i*164,36,(second?150:100)+10*i+'°',18)+lbl(82,59+i*107.5,(second?50-i*10:20+i*10)+'°',18)
  f+=circ(280,160.5,7,mint)+lbl(298,148,'P',21,mint)
  if(second)f+=circ(444,268,7,gold)+lbl(464,261,'Q',21,gold)
  f+=lbl(503,54,'↑ 北',16)
 }else if(id==='map'){
  f=`<rect x="12" y="12" width="536" height="294" rx="12" fill="#153448"/><path d="M30 280Q190 240 244 146T518 71" fill="none" stroke="#48b8ee" stroke-width="13"/><path d="M41 93L487 250M131 192L398 71" stroke="#bcab7f" stroke-width="4" fill="none"/>${lbl(75,52,'↑ 北',20)}${lbl(451,286,'● 村落　━ 河流',15)}${circ(131,192,7,mint)}${lbl(117,178,'学校',19)}${circ(398,71,7,gold)}${lbl(398,48,'车站',19)}${[[105,247],[222,197],[300,104]].map(a=>circ(...a,7,'#faf4dc')).join('')}${line(180,288,280,288,'white',4)}${lbl(230,280,'1 千米',15)}`
 }else if(id==='ridge'){
  for(let i=0;i<5;i++){
   let y=70+i*46
   f+=`<path d="M40 ${y}H115L175 ${y-49}L235 ${y}H338L398 ${y+49}L458 ${y}H506" fill="none" stroke="#91dcbe" stroke-width="2.4"/>`+lbl(530,y+5,600-i*100,15)
  }
  f+=lbl(175,149,'甲',21,gold)+lbl(398,149,'乙',21,gold)+lbl(77,31,'↑ 北',16)+lbl(496,31,'海拔 / 米',15)
 }else if(id==='observe'){
  let v=[8,14,26,16]
  v.forEach((a,j)=>{let x=86+128*j
   f+=line(x,46,x,222,'#e7edf6',13)+circ(x,232,20,'#ff8b70')+line(x,229,x,222-a*5,'#ff8b70',8)+lbl(x,284,[2,8,14,20][j]+' 时',18)+lbl(x,222-a*5-10,a+'℃',17,gold)
  })
 }else if(id==='pop'){
  let v=[[.1,.5],[.6,4.4],[.8,6],[4.2,7.4],[1.1,14.3],[9.5,47.3]]
  f=lbl(60,26,'人口 / 亿人',15)+lbl(221,26,'■ 1900 年',16,gold)+lbl(355,26,'■ 2022 年',16,mint)+line(17,265,545,265)
  v.forEach((a,i)=>{let x=50+i*91;f+=lbl(x,292,'大洋 南美 北美 欧洲 非洲 亚洲'.split(' ')[i]+(i<3?'洲':''),16)
   a.forEach((b,j)=>{let cx=x-17+j*35;f+=line(cx,265,cx,265-4.45*b,j?mint:gold,22)+lbl(cx,256-4.45*b,b,14)})
  })
 }else if(id==='mountain'){
  f=`<path d="M0 255L105 230L286 43L432 213L560 245V285H0Z" fill="#447d72"/><path d="M217 115L286 43L340 106L278 92Z" fill="white"/><path d="M10 180Q107 195 189 61" stroke="${mint}" fill="none" stroke-width="5"/><path d="M166 69L196 50L189 85Z" fill="${mint}"/><path d="M376 95L490 181" stroke="${gold}" stroke-width="5"/>${lbl(70,143,'湿润气流',18)}${lbl(151,244,'迎风坡 · 多雨',18)}${lbl(413,244,'背风坡 · 少雨',18)}${lbl(449,93,'下沉增温',17,gold)}${lbl(203,36,'抬升冷却',17,mint)}${[0,1,2,3,4].map(i=>line(124+i*11,91,119+i*11,112,'#6bcdff',3)).join('')}`
 }
 return svg(f)
}
function houses(style){
 let slope=[118,10,73][style],raised=style===2,bg=['#25445c','#815639','#246969'][style],floor=raised?210:264
 return svg(`<rect x="0" y="0" width="500" height="300" rx="20" fill="${bg}"/>${circ(414,58,30,style===0?'#adc9de':gold)}<path d="M0 258Q178 215 500 261V300H0Z" fill="${['#abcee3','#dcb16e','#59af9b'][style]}"/>${raised?line(163,203,163,269,'#a6693c',12)+line(339,203,339,269,'#a6693c',12):''}<path d="M143 155L250 ${155-slope}L357 155V${floor}H143Z" fill="${style===1?'#ffd294':'#c4824d'}"/><path d="M120 162L250 ${155-slope}L380 162" fill="none" stroke="${style===0?'#edfbff':'#72452a'}" stroke-width="18"/>${[184,305].map(x=>`<rect x="${x-10}" y="174" width="${[32,15,52][style]}" height="${[34,15,26][style]}" fill="#273248"/>`).join('')}<rect x="233" y="${floor-45}" width="34" height="45" fill="#643f26"/>`,500,300)
}
let climateData
function climateMap(root,k){
 if(!climateData){let bytes=Uint8Array.from(atob(A.land),v=>v.charCodeAt(0));climateData=new Int16Array(bytes.buffer)}
 const c=$('canvas',root),ctx=c.getContext('2d'),rain=k===3,limits=rain?[200,500,1000,2000]:[-20,-10,0,10,20,30]
 let colors=rain?['#e8b55d','#f4e3a2','#8ed8aa','#2bbabc','#2777de']:['#8880c6','#77b1ec','#b6e8f8','#95d7ab','#f2dc79','#f39854','#d8594b']
 let d=ctx.createImageData(720,360),vals=climateData.subarray(k*259200,(k+1)*259200)
 let rgb=colors.map(h=>h.slice(1).match(/../g).map(s=>parseInt(s,16)))
 for(let i=0;i<vals.length;i++){let n=vals[i];if(n===-32000)continue
  let v=n/(rain?1:10),idx=limits.filter(l=>v>=l).length
  d.data.set(rgb[idx],4*i);d.data[4*i+3]=255}
 ctx.putImageData(d,0,0);ctx.strokeStyle='#b8d9ff47'
 for(let i=0;i<360;i+=60){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(720,i);ctx.stroke()}
 $('.legend',root).innerHTML=colors.map((v,i)=>`<span><i style="background:${v}"></i>${i===0?'＜'+limits[0]:i===colors.length-1?'≥'+limits[i-1]:limits[i-1]+'~'+limits[i]}</span>`).join('')
 const u=rain?'毫米':'℃',info=$('output',root)
 info.textContent='点选陆地读数　·　'+u
 c.onclick=e=>{let j=clamp(Math.floor(e.offsetX*720/c.clientWidth),0,719),l=clamp(Math.floor(e.offsetY*360/c.clientHeight),0,359),n=vals[l*720+j]
 info.textContent=n===-32000?'该处无陆地数据，试试附近的位置':coords(j/2-180,90-l/2)+'　'+n/(rain?1:10)+u}
}
function visual(r,v){
 const cap=t=>`<small class="cap">${t}</small>`,group=s=>`<div class="group">${s}</div>`
 if(['earth','grid','half','zones','spin'].includes(v)){
  const presets={earth:[['亚洲',105,30],['美洲',-85,10],['北极',0,90]],grid:[['赤道',0,0],['北极',0,90],['南极',0,-90],['本初子午线',0,30]],half:[['10°W',-10,20],['20°W',-20,20],['160°E',160,-15],['170°E',170,-15]],zones:[['南极圈',80,-66.5],['南回归线',80,-23.5],['赤道',80,0],['北回归线',80,23.5],['北极圈',80,66.5]]}
  let [lon,lat]=v==='half'?[-10,20]:v==='spin'?[108,0]:v==='grid'?[18,18]:[103,20]
  r.innerHTML=globeMarkup(v)+'<output></output>'+group(v==='spin'?`<button data-spin>${icon(reduce?'play':'pause')}${reduce?'演示自转':'暂停自转'}</button><button data-point="0,0">正午</button><button data-point="180,0">午夜</button>`:presets[v].map(([t,x,y])=>`<button data-point="${x},${y}">${t}</button>`).join(''))+cap(({earth:'拖动观察海陆轮廓，圆心显示经纬度',half:'橙色为东西半球分界，黄色为赤道',grid:'黄色为赤道，绿色为 0° 经线，网格间隔 30°',spin:'春分示意 · 橙点在赤道与 120°E 交点，随地球向东转动',zones:'橙色为回归线，浅蓝为极圈，黄色为赤道'})[v])
  if(v==='spin'){$('output',r).className='solarTime';$('.aim',r).remove()}
 if(v==='earth'){
   const card=document.createElement('button')
   card.className='plain';card.textContent='查看地球名片';card.onclick=earthData;$('.group',r).append(card)
  }
  globe(r,v,lon,lat,v==='spin'?null:(x,y)=>$('output',r).textContent=coords(x,y)+(v==='half'?'　'+hemis(x,y):''));return
 }
 if(v==='terrain'){
  r.innerHTML=`<canvas aria-label="可旋转山地模型"></canvas><div class="row"><label>旋转 <input type="range" min="-180" max="180" value="-13"></label><label>俯角 <input type="range" min="20" max="90" value="41"></label></div>`+group('<button>立体山地</button><button>俯视等高线</button>')+cap('等高距 100 米，最外圈 100 米 · 拖动可旋转')
  terrain(r);return
 }
 if(['temp','prec'].includes(v)){
  function load(k){r.innerHTML=group(['年均温','1 月','7 月','年降水'].map((t,i)=>btn(t,'',k===i?'sel':'')).join(''))+'<canvas width="720" height="360" aria-label="世界陆地气候分布"></canvas><div class="legend"></div><output></output>'+cap('WorldClim 2.1 · 1970—2000 年陆地多年平均值 · 0.5° 网格')
   $$('button',r).forEach((b,i)=>b.onclick=()=>load(i));climateMap(r,k)}
  load(v==='temp'?0:3);return
 }
 if(v==='wind'){
  r.innerHTML=`<div class="flag"></div><output></output><div class="row"><select aria-label="风向">${dirs.map((t,i)=>`<option value="${i}">${t}风</option>`).join('')}</select><input aria-label="风力" type="range" min="1" max="12" value="6"></div>`+cap('改一改风向和风力，看风羽如何变化')
  r.oninput=()=>{let d=+$('select',r).value,n=+$('input',r).value;$('.flag',r).innerHTML=windFig(d,n);$('output',r).textContent=dirs[d]+'风 '+n+' 级'};r.oninput();return
 }
 if(v==='orbit'){
  let show=k=>{let a=seasons[k];r.innerHTML=orbitFig(k)+group(seasons.map(([t],i)=>btn(t,'',i===k?'sel':'')).join(''))+`<output>${a[1]} · 直射${a[2]}<br>北京${a[3]}</output>`+cap('北侧俯视公转轨道，地轴以侧视示意 · 大小与距离不按比例')
  $$('button',r).forEach((b,i)=>b.onclick=()=>show(i))
  let go=document.createElement('button');go.textContent='演示公转';$('.group',r).append(go)
  go.onclick=()=>{
   go.disabled=true;go.textContent='演示中';$('svg circle[stroke]',r)?.remove()
   let dot=document.createElementNS('http://www.w3.org/2000/svg','circle')
   dot.setAttribute('r',8);dot.setAttribute('fill','#76ffda');$('svg',r).append(dot)
   let start=performance.now(),prev=-1
   function tick(now){
    if(!dot.isConnected)return
    let v=Math.min(4,(now-start)/(reduce?850:2300)),a=(k+v)*Math.PI/2,idx=(k+Math.floor(v+.5))%4
    dot.setAttribute('cx',280-201*Math.sin(a));dot.setAttribute('cy',164-109*Math.cos(a))
    if(prev!==idx){prev=idx;$$('svg g[transform^=translate] text:last-child',r).forEach(t=>{if(t.textContent!=='N')t.setAttribute('fill',t.textContent===seasons[idx][0]?mint:'white')});$$('.group button',r).forEach((b,j)=>b.classList.toggle('sel',idx===j))}
    const dec=23.5*Math.sin(a)
    $('output',r).textContent='直射纬度约 '+Math.abs(dec).toFixed(1)+'°'+(Math.abs(dec)<.05?'':dec>0?'N':'S')+' · 北京昼长约 '+(24/Math.PI*Math.acos(-Math.tan(40*rad)*Math.tan(dec*rad))).toFixed(1)+' 小时'
    if(v<4)requestAnimationFrame(tick);else show(k)
   }requestAnimationFrame(tick)
  }}
  show(1);return
 }
 if(v==='types'||v==='chart'){
  let k=v==='types'?0:5
  r.innerHTML=`<select aria-label="气候类型">${climateTypes.map(([n],i)=>`<option value="${i}" ${i===k?'selected':''}>${n}气候</option>`).join('')}</select><div class="climateView"></div><output></output>`
  r.oninput=()=>{let m=climateTypes[+$('select',r).value];$('.climateView',r).innerHTML=v==='types'?typeMap(+$('select',r).value)+cap('同类气候的代表地点 · 对照地形与海陆位置'):chart(m[4],m[5])+cap('橙线为月均温，蓝柱为月降水量 · 教学示例数据')
   $('output',r).textContent=m[1]+(v==='chart'?' 年较差 '+(Math.max(...m[4])-Math.min(...m[4]))+'℃，年降水量 '+sum(m[5])+' 毫米。':'')}
  r.oninput();return
 }
 if(v==='town'){
  let draw=k=>{r.innerHTML=svg(`<rect x="0" y="0" width="560" height="322" rx="16" fill="#285a50"/><path d="M-10 294L550 42M0 80L560 257" stroke="#b6b08a" stroke-width="7"/><path d="M361 0Q203 114 339 322" stroke="#338dd1" stroke-width="55" fill="none"/>${k?line(224,168,365,168,'#edf1d2',14)+line(425,17,425,300,'#b6b08a',8):''}${Array.from({length:k?30:7},(_,j)=>{let x=(j<15?44:358)+j%5*40,y=80+Math.floor(j%15/5)*70;return `<path d="M${x} ${y}v-23l13 -12 13 12v23Z" fill="#eec487" stroke="#233540" stroke-width="2"/>`}).join('')}`)+group(btn('早期','',''+(!k?'sel':''))+btn('建桥后','',k?'sel':''))+cap('村镇土地利用变化示意图 · 蓝为河流，黄为房屋')
  $$('button',r).forEach((b,i)=>b.onclick=()=>draw(i))};draw(0);return
 }
 const figs={
 solar:()=>'<h3>距太阳由近到远</h3>'+planetArt()+cap('水金地火 · 木土天海　大小与间距为示意'),
 timeline:()=>inset(5,53,222,313,356)+cap('点击放大中国航天时间轴'),
 map:()=>figure(v)+cap('用指向标定方位，用比例线段估算距离'),
 ridge:()=>figure(v)+cap('从下向上，等高线数值逐渐增大'),
 digital:()=>inset(9,472,258,237,229)+cap('数字地图规划公交路线 · 点图查看两期遥感影像')+btn('查看城市管理和灾害监测图','source(10)','ghost','map'),
 world:()=>world()+cap('七大洲与四大洋 · 图的左右两端相接'),
 relief:()=>world([['青藏高原',89,32],['亚马孙平原',-60,-5],['安第斯山脉',-72,-35],['巴西高原',-43,-21],['阿尔卑斯山',10,46]])+inset(12,14,325,244,83),
 seafloor:()=>inset(12,284,246,346,300)+cap('大陆架 → 大陆坡 → 洋底　·　点图看原页'),
 plates:()=>inset(13,514,200,504,289)+cap('箭头相向为挤压，背离为张裂 · 点图可放大'),
 ocean:()=>inset(15,185,166,355,246)+btn('对照海洋影响示意图','source(14)','ghost','file-text'),
 weather:()=>inset(16,16,251,210,227)+cap('第 16 页天气符号表 · 点击原图可放大'),
 observe:()=>figure(v)+cap('四次读数相加除以 4，日平均气温为 16℃'),
 rain:()=>inset(16,873,421,144,118)+cap('看清承水口、漏斗、储水筒与储水瓶'),
 mountain:()=>figure(v)+cap('山地迎风坡与背风坡的降水差异'),
 pop:()=>figure(v)+cap('依指导第 19 页图示取近似值 · 单位为亿人'),
 density:()=>inset(20,639,132,344,186)+cap('颜色深的地方人口较稠密 · 读图例时留意单位'),
 house:()=>inset(21,746,65,188,123)+'<div class="houses">'+inset(21,666,265,134,106)+inset(21,666,414,134,109)+'</div>'+cap('对比丙、丁两地的气候和民居')
 }
 r.dataset.fig=v;r.innerHTML=figs[v]();if(v==='map')measure(r)
}
function typeMap(k){
 const dots=[
 [[-60,-3],[22,-1],[113,0],[140,-4]],
 [[21,10],[31,-10],[-51,-14],[133,-15]],
 [[78,18],[96,17],[106,13]],
 [[13,23],[45,23],[135,-26],[-70,-23]],
 [[115,28],[-84,32],[152,-29],[-55,-28]],
 [[22,38],[-120,36],[-71,-34],[19,-34],[116,-33]],
 [[-2,52],[-123,48],[170,-44],[-73,-43]],
 [[116,40],[126,46],[128,38]],
 [[81,47],[99,53],[-106,49],[50,53]],
 [[-39,75],[96,74],[30,-80],[-105,72]],
 [[89,32],[-69,-18],[85,29]]
 ][k]
 return world(dots.map(([x,y])=>['●',x,y]))+btn('对照指导中的气候分布图','source(18)','plain','map')
}
function earthData(){
 pop('地球名片',`<table><tr><th>项目</th><th>数值或位置</th></tr>${[
 ['年龄','约 46 亿年'],['地址','银河系 · 太阳系第 3 颗行星'],['平均半径','约 6371 千米'],['极直径','约 12 714 千米'],['赤道周长','约 4 万千米'],['表面积','约 5.1 亿平方千米'],['质量','约 5.97 × 10²⁴ 千克'],['地表平均气温','约 15℃，随统计时段而异']
 ].map(([x,y])=>`<tr><td>${x}</td><td>${y}</td></tr>`).join('')}</table><p>两极稍扁，赤道略鼓。把极半径约 6357 千米乘 2，就能估算极直径。</p><small>对应指导第 3 页 · 物理参数参考 NASA Earth Fact Sheet</small>`)
}
function measure(r){
 const anchors=[['学校',131,192],['车站',398,71],['村落甲',105,247],['村落乙',222,197],['村落丙',300,104]]
 let start=null
 const pic=$('svg',r)
 pic.style.cursor='crosshair'
 r.insertAdjacentHTML('beforeend','<div class="group">'+anchors.map(([n])=>btn(n,'','')).join('')+'</div><output>依次点两个地点，测量实地直线距离</output>')
 const out=$('output',r)
 const clean=()=>$$('.measure',r).forEach(n=>n.remove())
 function add(n,x,y){
  if(!start){clean();start=[n,x,y];out.textContent='起点为'+n+'，请选终点'}
  else{let [name,a,b]=start
   if(Math.hypot(x-a,y-b)<1){out.textContent='再选一个不同的地点';return}
   let d=Math.hypot(x-a,y-b)/100
   out.textContent=name+' → '+n+'，约为比例线段的 '+d.toFixed(2)+' 倍，实地约 '+d.toFixed(2)+' 千米。'
   pic.insertAdjacentHTML('beforeend',`<path class="measure" d="M${a} ${b}L${x} ${y}" stroke="#ffdc71" stroke-width="3" stroke-dasharray="6 4"/>`)
   start=null
  }
  pic.insertAdjacentHTML('beforeend',`<circle class="measure" cx="${x}" cy="${y}" r="12" fill="none" stroke="#ffe079" stroke-width="3"/>`)
 }
 $$('button',r).forEach((b,i)=>b.onclick=()=>add(...anchors[i]))
 pic.onclick=e=>{let bb=pic.getBoundingClientRect(),x=(e.clientX-bb.left)*560/bb.width,y=(e.clientY-bb.top)*322/bb.height
  let near=anchors.find(([,a,b])=>Math.hypot(a-x,b-y)<17)
  add(...(near||[start?'终点':'自选点',x,y]))}
}
