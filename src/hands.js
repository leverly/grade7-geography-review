// 讲解页的操作与章节挑战、随堂成绩相互独立。所有辅助元素都限定在当前图内。
const handsOn=(()=>{
 const blue='#76d8ff', ice='#edf9ff', amber='#ffce78'
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const path=(d,fill='none',stroke='none',w=2,attrs='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${attrs}/>`
 const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const grad=(name,a,b)=>`<linearGradient id="hands-${name}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
 const scene=(body,h=300)=>svg(`<defs>${grad('sky','#103252','#76c1d5')}${grad('sea','#188db8','#092347')}${grad('rock','#be9460','#523645')}${grad('field','#6abc8d','#21615e')}</defs>${body}`,560,h)
 const sky='url(#hands-sky)',sea='url(#hands-sea)',rock='url(#hands-rock)',grass='url(#hands-field)'
 const tag=(x,y,text,w=text.length*20+24,c=ice)=>box(x-w/2,y-18,w,36,'#07192ddb',10)+lbl(x,y+7,text,20,c)
 const tree=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${line(0,0,0,-18,'#714839',5)}${path('M0 -42L-13 -14H-7L-16 -5H16L7 -14H13Z','#124c4a')}${path('M0 -42L-13 -14H-7L-16 -5H0Z','#349577')}</g>`
 const cloud=(x,y,s=1)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M-39 9a16 16 0 1 1 6-31 25 25 0 0 1 49-5 17 17 0 0 1 21 7 15 15 0 1 1 0 29Z" fill="#e1f3ff" opacity=".92"/>`
 const waves=(y,n=3)=>repeat(n,j=>repeat(8,i=>path(`M${12+i*74-j%2*35} ${y+j*18}q12 5 29 0`,'none','#bffcff60',2)))
 const boat=(x,y)=>`<g transform="translate(${x} ${y})">${path('M-33 -10H38L24 1H-22Z','#ff955b')}${box(-19,-24,34,14,ice,2)}${box(-12,-20,22,6,'#235477')}${line(-5,-24,-5,-36,ice,3)}${path('M-5 -36l-15 3 15 5Z',amber)}</g>`
 const flag=(x,y,c=amber)=>circ(x,y,15,'#112338cc')+circ(x,y,8,c)
 function pointer(el,fn,drag=true){
  el.classList.add(drag?'handDrag':'handTap')
  function move(e){
   const b=el.getBoundingClientRect()
   fn(clamp((e.clientX-b.left)/b.width,0,1),clamp((e.clientY-b.top)/b.height,0,1))
  }
  if(!drag){el.onclick=move;return}
  el.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   el.setPointerCapture(e.pointerId);move(e)
  }
  el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))move(e)}
 }
 function select(buttons,k){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===k))
 }
 function mount(root,key){
  const [title,hint,build]=activities[key]
  root.innerHTML=`<div class="hands" data-task="${key}"><div class="handsTitle"><strong>${icon('move',17)}${title}</strong><button class="plain" data-reset>${icon('rotate-ccw',16)}重来</button><button class="plain" data-original>${icon('layers',16)}原图</button></div>
   <div class="handsStage"></div><p class="handsHint">${hint}</p>
   <div class="handsTools"></div><div class="handsResult" role="status"></div></div>`
  const panel=$('.hands',root), pic=$('.handsStage',root), tools=$('.handsTools',root),result=$('.handsResult',root)
  $('[data-reset]',root).onclick=()=>mount(root,key)
  $('[data-original]',root).onclick=()=>{
   // 原图仍可放大、查看教材或使用已有控件。
   const original=document.createElement('div')
   original.className='visual handOriginal'
   const back=document.createElement('button')
   back.className='ghost';back.innerHTML=icon('move')+'返回动手操作'
   back.onclick=()=>{
    root.replaceChildren(panel)
    $('[data-original]',panel).focus({preventScroll:true})
   }
   root.replaceChildren(back,original)
   visual(original,({atlas:'world',locator:'grid',shadow:'orbit'})[key]||key)
   back.focus({preventScroll:true})
  }
  function tell(msg,ok=false){
   if(result.textContent!==msg)result.textContent=msg
   result.classList.toggle('solved',ok)
  }
  function group(items,action){
   const row=document.createElement('div')
   row.className='group';tools.append(row)
   const buttons=items.map((label,i)=>{
    const b=document.createElement('button')
    b.textContent=label;b.onclick=()=>action(i,b);row.append(b);return b
   })
   return buttons
  }
  function slide(name,min,max,value,action,step=1){
   const label=document.createElement('div');label.className='handRange'
   label.innerHTML=`<span>${name}</span><input type="range" aria-label="${name}" min="${min}" max="${max}" step="${step}" value="${value}">`
   tools.append(label)
   const input=$('input',label)
   input.oninput=()=>action(+input.value)
   return input
  }
  // 时间轴每次只跑一遍。拖动、重置、切页会中断播放，遮挡或切后台时暂停。
  function track(label,min,max,start,draw,seconds=7,auto=false){
   let value=start,id=0,prev=0
   const slider=slide(label,min,max,start,jump)
   const play=document.createElement('button')
   play.className='handPlay';slider.parentNode.append(play)
   function stop(){
    cancelAnimationFrame(id);id=0;prev=0
    play.innerHTML=icon(value>=max?'rotate-ccw':'play',16)+(value>=max?'重播':'播放')
   }
   function change(n){
    value=clamp(n,min,max);slider.value=value
    draw(value)
   }
   function jump(n){change(n);stop()}
   function tick(now){
    if(!panel.isConnected)return stop()
    if(!modal.open&&!document.hidden&&prev)change(value+(max-min)*Math.min(64,now-prev)/(seconds*1000))
    prev=now
    if(value>=max)stop()
    else id=requestAnimationFrame(tick)
   }
   play.onclick=()=>{
    if(id){stop();return}
    if(value>=max)change(min)
    play.innerHTML=icon('pause',16)+'暂停'
    id=requestAnimationFrame(tick)
   }
   jump(value)
   if(auto&&!reduce)play.click()
   return jump
  }
  pic.setAttribute('role','group')
  pic.setAttribute('aria-label',title)
  build({pic,tools,tell,group,slide,track})
 }
 function ridge({pic,tell,group}){
  pic.innerHTML=figure('ridge')
  const map=$('svg',pic)
  const paths=[
   ['M126 86L175 146V260','M224 86L175 146'],
   ['M392 129L338 195V258','M404 129L458 195V258']
  ]
  const buttons=group(['甲处降雨','乙处降雨','一起对比'],pour)
  function pour(k){
   select(buttons,k)
   $('.streams',pic)?.remove()
   const streams=paths.map((pair,j)=>k===j||k===2?pair.map(d=>path(d,'none','#073356',10)+path(d,'none',blue,6)+path(d,'none',ice,3,'class="handFlow" stroke-dasharray="5 18"')).join('')+tag(j?398:175,292,j?'山脊 · 分流':'山谷 · 汇流',148):'').join('')
   map.insertAdjacentHTML('beforeend',`<g class="streams">${streams}</g>`)
   tell(['甲的尖端朝向高处，两侧的水在谷底汇合后向南流。','乙的尖端朝向低处，水从脊线向两侧分流。','甲能汇成小溪。乙是分水岭，水分别流向两侧。'][k],k===2)
  }
  pointer(pic,x=>pour(x<.51?0:1),false)
  tell('北边是 600 米，南边是 200 米。先找高处。')
 }
 function route({pic,group,tell}){
  const direct='M64 235L165 235L255 157H435L497 86'
  const detour='M64 235V68H369L437 86H497'
  let flood=false,choice=-1
  const weather=group(['晴天','暴雨积水'],i=>{flood=!!i;render()})
  const roads=group(['走北线','走南线'],i=>{choice=i;render()})
  function render(){
   select(weather,+flood);select(roads,choice)
   const blocked=flood&&choice===1
   const roadsD=[detour,direct]
   pic.innerHTML=scene(box(0,0,560,300,'#21534e')+
    repeat(5,i=>repeat(3,j=>box(85+i*90,15+j*94,69,77,'#4f8066',8)+box(94+i*90,25+j*94,26,31,'#abc3ae',3)+box(125+i*90,25+j*94,18,54,'#839e91',3)))+
    path('M293 -5Q237 91 326 199T310 328','none','#238ec2',52)+
    path('M0 157H560M165 0V300M435 0V300','none','#8da796',9)+
    roadsD.map((d,i)=>path(d,'none','#102f42',21)+path(d,'none',choice===i?(blocked?'#ffb077':mint):'#dfd6ba',14)).join('')+
    (flood?'<ellipse cx="295" cy="157" rx="62" ry="37" fill="#339cf2cc"/>'+tag(294,158,'积水',85):'')+
    tag(177,68,'北线 18 分',132)+tag(371,219,'南线 12 分',132)+
    tag(65,273,'家',56)+tag(495,47,'学校',84)+flag(64,235)+flag(497,86,mint)+
    (choice>=0?path(blocked?'M64 235L165 235L239 171':roadsD[choice],'none','#09364c',6,'stroke-dasharray="5 18" class="handFlow"'):'')+
    (blocked?tag(235,171,'×',40,'#ffb077'):''))
   tell(choice===-1?'两条路线都能到学校，先比一比用时。':blocked?'南线积水，不能通行。试试过北面的桥。':choice===0&&!flood?'北线畅通。晴天走南线还能省 6 分钟。':flood?'北线绕开了积水。叠加实时路况后，推荐路线变了。':'南线只需 12 分钟。切换到暴雨再试一次。',choice===+!flood)
  }
  pointer(pic,(_,y)=>{choice=y<.4?0:1;render()},false)
  render()
 }
 function depth({pic,group,tell,track}){
  // 纵向采用分段比例，突出浅海和深海的差别。屏幕深度和读数由同一剖面插值。
  const samples=[[42,0],[60,60],[92,80],[144,200],[210,3770],[230,4000],[268,4040],[290,5500],[307,7900],[325,5200],[360,4100],[396,3940],[454,2000],[510,3970],[538,4000]]
  const height=d=>d<=200?65+d*.14:93+(d-200)*.024
  const stations=[['大陆架',92,'靠近大陆，水浅坡缓。'],['大陆坡',175,'很短的航程内，水深迅速增加。'],['洋盆',246,'在深海也有平坦的地方。'],['海沟',307,'两侧陡峭，形成狭长的深槽。'],['海岭',454,'海底隆起，山顶仍在水面以下。']]
  const floor='M0 34L'+samples.map(([x,d])=>[x,height(d)]).join(' L')+'H560V310H0Z'
  pic.innerHTML=scene(box(0,0,560,300,sky)+box(0,65,560,235,sea)+waves(75)+path(floor,rock,'#e4c08e',3)+
   path('M0 26L42 65H0Z','#559763')+tree(11,43,.7)+tree(24,53,.52)+
   tag(121,259,'近岸',86)+tag(473,259,'远洋',86)+
   `<g class="sounder">${boat(0,65)}<path stroke="${mint}" stroke-width="3" stroke-dasharray="5 6" class="handFlow"/><circle r="7" fill="${amber}" stroke="#102a41" stroke-width="3"/></g><g class="reading"></g>`)
  const ship=$('.sounder',pic),beam=$('.sounder>path',pic),point=$('.sounder>circle',pic),read=$('.reading',pic)
  const buttons=group(stations.map(a=>a[0]),i=>jump(stations[i][1]))
  const jump=track('航程',60,526,92,x=>{
   const i=samples.findIndex(([t])=>t>=x),[a,u]=samples[i-1],[b,v]=samples[i]
   const d=Math.round(u+(v-u)*(x-a)/(b-a)),y=height(d)
   const k=x<=144?0:x<230?1:x>=268&&x<=345?3:x>396&&x<510?4:2
   ship.setAttribute('transform',`translate(${x} 0)`);beam.setAttribute('d',`M0 65V${y}`);point.setAttribute('cy',y)
   read.innerHTML=tag(x<280?421:139,34,'水深 '+d+' 米',197,amber)
   select(buttons,k);tell(stations[k][0]+' · '+stations[k][2],d>=7800)
  },12)
  pointer(pic,x=>jump(x*560))
 }
 function terrainProfile({pic,group,tell,slide}){
  const names=['平原','高原','丘陵','山地','盆地']
  const profiles=[
   [60,79,75,106,90,110,103,77,90,72,84,60,55],
   [100,280,1520,1690,1600,1640,1560,1590,1620,1560,1300,330,95],
   [65,240,155,399,230,115,220,365,390,203,107,210,90],
   [90,590,1290,745,990,1540,1110,1910,1410,840,1200,530,210],
   [1640,1920,1360,780,550,510,490,560,610,730,980,1610,1440]]
  const tips=['海拔一般低于 200 米，地面平坦。','内部平坦，海拔高，边缘坡陡。','山坡较缓，起伏较小。','山峰高耸，起伏大、坡陡。','两边高，中间低。盆底也可高于平原。']
  let pos=6,values=profiles[0],frame=0
  const buttons=group(names,k=>{
   select(buttons,k)
   const last=values,t0=performance.now()
   cancelAnimationFrame(frame)
   function tick(now){
    if(!pic.isConnected)return
    const f=reduce?1:clamp((now-t0)/580,0,1)
    values=last.map((n,i)=>n+(profiles[k][i]-n)*f*f*(3-2*f))
    render()
    if(f<1)frame=requestAnimationFrame(tick)
   }
   tell(tips[k]);tick(t0)
  })
  function render(){
   const pts=values.map((v,i)=>[64+i*40,253-v*.104])
   const [x,y]=pts[pos]
   point.value=pos
   point.setAttribute('aria-valuetext',Math.round(values[pos])+' 米')
   pic.innerHTML=scene(box(0,0,560,280,sky)+cloud(168,58,.64)+circ(458,44,22,amber)+
    path('M64 253L'+pts.join(' L')+'V253Z',grass,'#b0efae',3)+
    repeat(5,i=>line(55,253-i*52,550,253-i*52,'#dfffff63')+lbl(28,259-i*52,i*500,16))+
    line(x,y,x,253,amber,3)+flag(x,y)+tag(clamp(x,132,480),y-27,Math.round(values[pos])+' 米',134,amber)+lbl(29,24,'海拔',17),280)
  }
  pointer(pic,x=>{pos=clamp(Math.round((x*560-64)/40),0,12);render()})
  const point=slide('测高点',0,12,6,n=>{pos=n;render()})
  buttons[0].click()
 }
 // 同时支持拖放、先选后点和键盘。拖动预览不拦截对落点的命中测试。
 function matchScene({pic,tools,tell},art,items,targets,intro,done){
  pic.innerHTML=art
  let held=-1,drag=null
  const placed=new Set()
  const row=document.createElement('div');row.className='handPieces group';tools.append(row)
  function button(place,text){
   const b=document.createElement('button');b.textContent=text;place.append(b);return b
  }
  function pick(i){
   if(placed.has(i))return
   held=i;select(cards,i)
   tell(items[i][2])
  }
  function drop(j){
   if(held<0){tell('先选下方的一张卡片，再点图中对应的位置。');return}
   if(items[held][1]!==j){
    tell(targets[j][3]+' 再试试「'+items[held][0]+'」。')
    return
   }
   placed.add(held)
   cards[held].disabled=true;cards[held].textContent='✓ '+items[held][0]
   pins[j].classList.add('matched')
   pins[j].textContent='✓ '+targets[j][0]
   pins[j].disabled=true
   held=-1;select(cards,-1)
   tell(placed.size===items.length?done:targets[j][3]+' 已配对 '+placed.size+' / '+items.length+'。',true)
   tone()
  }
  const pins=targets.map(([text,x,y],j)=>{
   const b=button(pic,text)
   b.className='handPin';b.style.left=x+'%';b.style.top=y+'%';b.onclick=()=>drop(j)
   return b
  })
  const cards=items.map(([text],i)=>{
   const b=button(row,text)
   b.onclick=()=>pick(i)
   b.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    b.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,id:e.pointerId}
    pick(i)
   }
   b.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    if(!drag.ghost){
     if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return
     drag.ghost=document.createElement('span');drag.ghost.className='handGhost'
     drag.ghost.textContent=text;pic.append(drag.ghost)
    }
    drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'
    pins.forEach(p=>p.classList.toggle('over',p===document.elementFromPoint(e.clientX,e.clientY)))
   }
   b.onpointerup=b.onpointercancel=e=>{
    if(drag?.id!==e.pointerId)return
    if(drag.ghost){
     drag.ghost.remove()
     const j=pins.indexOf(document.elementFromPoint(e.clientX,e.clientY))
     if(e.type==='pointerup'&&j>=0)drop(j)
    }
    pins.forEach(p=>p.classList.remove('over'));drag=null
   }
   return b
  })
  tell(intro)
 }
 function missions(ctx){
  const art=scene(repeat(66,i=>circ(i*79%556,i*53%305,1+i%3*.45,'#b3dffc91'))+
   '<defs>'+grad('mars','#ffbd75','#a14023')+grad('moon','#e6f2fa','#6d88a3')+'</defs>'+
   path('M-10 246Q80 60 284 84T497 100','none','#8fb9e5',2,'stroke-dasharray="6 7" class="handFlow"')+
   circ(-22,243,112,'#2069bc')+path('M0 144L43 162L28 191L46 222L36 253L0 240Z','#5bce9a')+
   '<g transform="translate(105 78) rotate(-25)">'+box(-50,-9,100,17,'#5a95d6')+repeat(7,i=>line(-46+i*15,-9,-46+i*15,8,ice))+box(-13,-20,26,40,ice,6)+box(-10,-6,20,12,'#e5ad5b')+'</g>'+
   circ(280,90,42,'url(#hands-moon)')+circ(290,71,12,'#8d9fb9')+circ(263,103,8,'#8097af')+
   circ(456,79,53,'url(#hands-mars)')+path('M414 53q42 8 77 4M426 103q29 -4 60 3','none','#ac512c8a',9)+
   lbl(105,26,'近地轨道',19)+lbl(280,26,'月球',19)+lbl(456,162,'火星',19),300)
  matchScene(ctx,art,[['天问一号',2,'祝融号要到哪颗行星上巡视？'],['神舟五号',0,'2003 年，中国航天员首次进入太空。'],['嫦娥六号',1,'任务是带回月球背面的样品。']],
   [['送人升空',18,74,'神舟五号完成我国首次载人航天飞行。'],['月背取样',50,74,'嫦娥六号从月背采样返回。'],['绕、着、巡',82,74,'天问一号探测火星，完成绕、着、巡。']],
   '先试试把天问一号送到它的目的地。','全部归位！神舟载人、嫦娥探月、天问探火星。')
 }
 function resources(ctx){
  const art=scene(box(0,0,560,310,sky)+circ(110,50,29,amber)+cloud(421,48,.81)+
   path('M0 111L91 51L237 106L349 67L457 109L560 112V180H0Z','#4f8c76')+
   box(0,115,560,200,sea)+waves(151,8)+
   path('M0 100H148L211 173H0Z','#b09068')+repeat(3,j=>repeat(3,i=>box(4+i*47+j*8,106+20*j,43,17,'#c3edf2',2)))+
   box(219,132,116,9,'#ddab76')+repeat(5,i=>box(223+25*i,141,7,41,'#955f48'))+
   path('M246 130V72H328L252 103M276 75L247 53L230 73Z','none',amber,6)+line(319,73,319,111,'#f2f5de',3)+
   box(299,106,40,23,'#d16f41',3)+boat(458,143)+
   repeat(5,j=>`<g transform="translate(${391+j*31} ${177+j%2*15})">${path('M0 0q12 -13 26 0Q12 13 0 0L-9 7V-7Z','#9addef')}</g>`),310)
  matchScene(ctx,art,[['生物资源',2,'渔船从海里带回的是哪一类物产？'],['化学资源',0,'海水蒸发，留下溶在水里的盐。'],['空间资源',1,'哪一处需要能停靠和通航的水域？']],
   [['盐田',18,78,'盐田利用海水中的盐类。'],['港口',50,78,'港口利用海洋空间停船、装卸货物。'],['渔场',82,78,'渔业利用海洋生物。']],
   '同一片海，三种不同用途。','三处都找到了。再想一想，潮汐电站利用的是什么？')
 }
 function landforms(ctx){
  // 上下两片陆地之间的狭窄水道连接左右两片海域。
  const art=scene(box(0,0,560,350,sea)+waves(31,17)+
   path('M0 0H560V69Q458 124 400 80T322 124L299 158L244 156Q230 66 176 67Q115 58 0 108Z',grass,'#efcf8c',5)+
   path('M0 350V268Q55 254 92 278T176 270Q186 238 132 232L101 207Q91 182 139 180Q218 174 231 232L258 210L304 205Q390 269 445 245L560 202V350Z',grass,'#efcf8c',5)+
   path('M387 165q32 -46 73 -25q36 31 -27 54q-48 3 -46 -29Z',grass,'#efcf8c',5)+
   repeat(5,i=>tree(321+i*47,327-i%2*12,.7))+tree(431,177,.61)+tree(187,224,.59)+
   line(150,182,100,157,ice,2)+line(272,182,279,107,ice,2)+line(427,164,456,101,ice,2)+line(106,252,114,309,ice,2),350)
  matchScene(ctx,art,[['海湾',3,'海水伸入陆地，哪里像一个弯弯的口袋？'],['岛屿',2,'找四面都被海水包围的小块陆地。'],['海峡',1,'找连通两片海域的狭窄水道。'],['半岛',0,'找三面临海、另一面连着大陆的部分。']],
   [['甲',17,42,'甲是伸入海中的半岛。'],['乙',50,28,'乙指向两片海之间的海峡。'],['丙',82,25,'丙是四周临海的岛屿。'],['丁',21,85,'丁指向伸入陆地的海湾。']],
   '先辨别引线末端指的是陆地还是海水。','配对完成！半岛伸进海里，海湾伸进陆地。')
 }
 function orrery({pic,group,tell,track}){
  // 仅示意绕转关系。压缩外行星轨道，避免将视觉半径误作距离。
  pic.innerHTML=scene('<defs><radialGradient id="hands-sun"><stop stop-color="#fff5be"/><stop offset="1" stop-color="#ff9b29"/></radialGradient>'+
   planets.map((_,i)=>`<radialGradient id="hands-p${i}" cx=".35" cy=".32" r=".72"><stop stop-color="#fff"/><stop offset=".45" stop-color="${colors[i]}"/><stop offset="1" stop-color="#132448"/></radialGradient>`).join('')+'</defs>'+
   repeat(50,i=>circ((67*i)%556,(37*i)%320,1.3,'#c5ebff87'))+
   repeat(8,i=>`<ellipse class="hOrbit" cx="280" cy="158" rx="${51+i*29}" ry="${(51+i*29)*.55}" fill="none" stroke="#435f7b" stroke-width="1.4"/>`)+
   circ(280,158,42,'#ffc65815')+circ(280,158,23,'url(#hands-sun)')+
   repeat(8,i=>`<g class="hPlanet">${circ(0,0,[7,10,12,8,17,15,12,11][i],'url(#hands-p'+i+')')}${i===5?'<ellipse rx="23" ry="6" stroke="#edcf92" fill="none" stroke-width="3" transform="rotate(-23)"/>':''}${i===2?'<circle class="hMoon" r="4" fill="white"/>':''}<circle r="21" fill="transparent"/></g>`),320)
  const nodes=$$('.hPlanet',pic),orbit=$$('.hOrbit',pic),moon=$('.hMoon',pic)
  const buttons=group(planets,pick)
  function pick(i){
   select(buttons,i)
   orbit.forEach((o,j)=>{o.setAttribute('stroke',i===j?mint:'#435f7b');o.setAttribute('stroke-width',i===j?3:1.4)})
   tell(planets[i]+'是从太阳向外数的第 '+(i+1)+' 颗行星。'+(i===2?'白色小点是绕地球运行的月球。':i<2?'它的轨道在地球轨道内侧。':'它的轨道在地球轨道外侧。'),i===2)
  }
  nodes.forEach((n,i)=>n.onclick=()=>pick(i))
  track('公转',0,360,0,t=>{
   nodes.forEach((n,i)=>{
    const a=[1.3,3.3,.15,5.0,2.5,5.65,.64,3.86][i]-t*rad*[1.62,1.19,1,.84,.47,.33,.23,.15][i],r=51+29*i
    n.setAttribute('transform',`translate(${280+r*Math.cos(a)} ${158+r*.55*Math.sin(a)})`)
   })
   moon.setAttribute('cx',20*Math.cos(5*t*rad));moon.setAttribute('cy',-16*Math.sin(5*t*rad))
  },18,true)
  pick(0)
 }
 function atlas({pic,tell,group,track}){
  // 同一幅等距经纬图做循环平移，日期变更线附近也能连续观察。
  pic.innerHTML='<div class="handAtlas">'+repeat(2,()=>`<img draggable="false" src="${A.earth}" alt="">`)+
   places.map(([name,,y],i)=>`<button style="top:clamp(14px,${(90-y)/1.8}%,100% - 14px)" data-place="${i}">${name}</button>`).join('')+'</div>'
  const maps=$$('img',pic),pins=$$('[data-place]',pic)
  let center=0,drag=null,blockClick=false
  let focus
  const jump=track('中心经线',-180,180,0,t=>{
   center=t
   if(focus){
    select(focus,-1)
    pins.forEach(b=>b.setAttribute('aria-pressed',false))
    tell('地图两端相接。移动中心经线，观察海陆相对位置。')
   }
   const shift=(t+360)%360
   maps.forEach((m,i)=>m.style.transform='translateX('+(100*i-shift/3.6)+'%)')
   pins.forEach((b,i)=>{
    const left=50+wrap(places[i][1]-t)/3.6
    b.style.left='clamp(9%, '+left+'%, 91%)'
   })
  },14)
  pic.classList.add('handDrag')
  pic.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   blockClick=false
   drag=[e.clientX,center,e.pointerId]
  }
  pic.onpointermove=e=>{
   if(!drag||drag[2]!==e.pointerId||!e.buttons)return
   const d=e.clientX-drag[0]
   if(Math.abs(d)<5&&!blockClick)return
   blockClick=true;pic.setPointerCapture(e.pointerId)
   jump(wrap(drag[1]-360*d/pic.clientWidth))
  }
  pic.onpointerup=pic.onpointercancel=()=>{drag=null}
  focus=group(['大西洋居中','太平洋居中','印度洋居中'],i=>go([8,7,9][i]))
  function go(i){
   const [name,x]=places[i]
   jump(x);select(focus,[8,7,9].indexOf(i))
   $$('[data-place]',pic).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.place===i))
   const clues=['往西与欧洲相连，东临太平洋。','北隔地中海望欧洲，东临印度洋。','西临太平洋，东临大西洋。','隔巴拿马运河与北美洲相邻。','围绕南极点，四面环海。','东邻亚洲，南隔地中海望非洲。','在亚洲东南方，介于太平洋和印度洋之间。','左看亚洲和大洋洲，右看美洲。地图两端接上了。','西侧是美洲，东侧是欧洲和非洲。','北邻亚洲，西邻非洲，东邻大洋洲。','被亚洲、欧洲和北美洲环绕。']
   tell(name+' · '+clues[i])
  }
  pins.forEach((b,i)=>b.onclick=e=>{if(!e.detail||!blockClick)go(i)})
  tell('先找到亚洲和北美洲，再把地图向左或向右拖。')
 }
 function plateMotion({pic,group,tell,track}){
  let v=10
  const buttons=group(['红海扩张','喜马拉雅山隆起'],i=>jump(i?85:-85))
  function render(n){
   v=n
   const mode=+(v<0)
   const [art]=plateLab(Math.abs(v),mode)
   pic.innerHTML=svg(art,640,320)
   select(buttons,v===0?-1:1-mode)
   tell(v===0?'边界在中央，拖动两侧岩层试试。':mode?'板块张裂，裂谷逐渐变宽，海水可以进入。':'板块相向挤压，岩层抬升。原先的海洋化石也会被带到高处。',Math.abs(n)>85)
  }
  const jump=track('张裂 ↔ 挤压',-100,100,10,render,11)
  // 向中间推使两板块相互靠近，向外拉使它们分离。
  let start,sign
  pic.classList.add('handDrag')
  pic.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   pic.setPointerCapture(e.pointerId);jump(v)
   const b=pic.getBoundingClientRect()
   sign=e.clientX<b.left+b.width/2?1:-1;start=[e.clientX,v]
  }
  pic.onpointermove=e=>{
   if(pic.hasPointerCapture(e.pointerId))jump(start[1]+sign*(e.clientX-start[0])*380/pic.clientWidth)
  }
 }
 function precipitation(snow=false,n=28){
  return '<g class="handRain">'+repeat(n,i=>{
   const x=(i*131+77)%560,y=i*53%273
   return `<g style="animation-delay:-${(i*17%43)/10}s">${snow?circ(x,y,3.6,ice):line(x,y,x-4,y+14,'#b1e6ff',2.5)}</g>`
  })+'</g>'
 }
 function forecast({pic,group,tell}){
  let stage=0,answer=-1
  const data=[['多云','太阳被一部分云挡住。'],['雨','看雨线，别和下雪混淆。'],['雷阵雨','闪电是辨认雷阵雨的线索。'],['雪','雪花符号表示降雪。']]
  const seq=shuffle([0,1,2,3])
  const buttons=group(['雪','雷阵雨','多云','雨'],i=>{
   if(answer===stage)return
   const k=[3,2,0,1][i]
   select(buttons,i)
   if(k!==seq[stage]){tell('再看一眼画面。'+data[seq[stage]][1]);return}
   answer=stage;tone()
   tell(data[k][0]+'。'+data[k][1]+(stage===3?' 你完成了四次播报。':''),true)
   next[0].disabled=false
  })
  const next=group(['下一次播报'],()=>{stage=(stage+1)%4;answer=-1;draw()})
  function draw(){
   select(buttons,-1)
   next[0].disabled=true;next[0].textContent=stage===3?'再练一轮':'下一次播报'
   const k=seq[stage]
   pic.innerHTML=scene(box(0,0,560,288,k===2?'#253b54':sky)+
    (k===0?circ(278,74,45,amber):'')+path('M0 208L120 133L253 208L418 112L560 210V300H0Z','#336478')+
    path('M0 233Q183 157 330 229L560 169V300H0Z',k===3?'#cfebf6':grass)+
    repeat(15,i=>tree(11+i*40,235+(i*31)%53,1.3+i%3*.5))+
    cloud(170,120,1.45)+cloud(314,110,1.85)+cloud(422,99,.95)+
    (k===2?path('M298 107L238 188H270L242 251L337 155H299L329 107Z','#ffe698'):'')+
    (k?precipitation(k===3,k===3?58:42):'')+tag(80,33,'播报 '+(stage+1)+' / 4',138),288)
   tell('根据窗外的景象，选出合适的天气。')
  }
  draw()
 }
 function readings({pic,group,tell,slide}){
  let values=[8,14,26,16],index=0
  const at=[2,8,14,20]
  const buttons=group(at.map(h=>h+' 时'),i=>{index=i;draw()})
  const range=slide('气温',-10,40,8,n=>{values[index]=n;draw()})
  const format=n=>n<0?'（'+n+'）':n
  function draw(){
   select(buttons,index);range.value=values[index]
   const mean=sum(values)/4,y=n=>225-4*n
   pic.innerHTML=scene(repeat(4,j=>{
    const x=89+j*125
    return box(x-43,10,86,290,j===index?'#3eabb92d':'#091b2c88',19)+
     box(x-9,56,18,219,'#d4e6f9',10)+circ(x,270,16,'#d4e6f9')+
     repeat(11,i=>line(x+11,65+i*20,x+(i%2?19:25),65+i*20,blue,2))+
     box(x-5,y(values[j]),10,270-y(values[j]),'#fc8c6c',5)+circ(x,270,11,'#fc8c6c')+
     lbl(x,41,values[j]+'℃',22,j===index?amber:ice)
   })+path('M14 '+y(mean)+'H544','none',mint,2,'stroke-dasharray="5 6"')+
    lbl(280,333,'日均温  '+mean+'℃',23,mint),350)
   range.setAttribute('aria-valuetext',at[index]+' 时 '+values[index]+'℃')
   tell('（'+values.map(format).join(' ＋ ')+'）÷ 4 ＝ '+mean+'℃。'+(mean===18?'达到了 18℃！':'虚线表示日均温。'),mean===18)
  }
  pointer(pic,(x,y)=>{
   index=clamp(Math.floor((x*560-26)/125),0,3)
   values[index]=clamp(Math.round((225-y*350)/4),-10,40);draw()
  })
  draw()
 }
 function snowGauge({pic,tell,group}){
  let step=0
  const actions=['取下漏斗和储水瓶','用储水筒接雪','加盖融雪','倒入量筒']
  const help=['先把接雨用的部件取下，给雪留出空间。','储水筒已经空了，放到室外开阔处接雪。','收集到 30 毫米厚的雪。加盖带回室内，等它融化。','雪已融化。把水倒入专用量筒，视线与液面相平。','融水为 3 毫米。8 ＋ 12 ＋ 3 ＝ 23 毫米。']
  const order=[1,3,0,2]
  const buttons=group(order.map(i=>actions[i]),i=>{
   if(order[i]!==step){tell('顺序再想想。'+help[step]);return}
   step++;tone();draw()
  })
  function draw(){
   buttons.forEach((b,i)=>{b.disabled=order[i]<step;b.textContent=(b.disabled?'✓ ':'')+actions[order[i]]})
   pic.innerHTML=scene(box(0,0,560,316,'#102b44')+box(0,267,560,49,'#1e455c')+
    (step===2?precipitation(true):'')+
    path('M66 81V264H239V81','#c4f4fc21','#b6dfff',5)+
    (step===0?path('M54 73H251L166 123V158H137V123Z','#85c3d8','#d3f5fe',3)+path('M121 151H182V176L203 195V260H97V195L121 176Z','#53acdb66','#c2eafa',4):'')+
    (step===2?path('M69 121Q105 96 152 121T236 121V261H69Z',ice,'none',1,'class="handFill"')+tag(152,195,'雪厚 30 毫米',152,'#e9faff'):'')+
    (step===3?box(69,246,167,15,blue)+box(57,71,191,15,ice,5):'')+
    path('M347 60V264H432V60','#c4f4fc1c',ice,4)+
    (step===4?'<g class="handFill">'+box(349,150,81,112,'#3cb9ea')+'</g>'+line(329,150,537,150,amber,3):'')+
    repeat(6,i=>line(410,264-38*i,432,264-38*i,ice,3)+lbl(452,270-38*i,i,19))+
    lbl(396,37,'降水量 / 毫米',19,blue)+lbl(153,37,step===4?'读数完成':'第 '+(step+1)+' 步',20,amber)+
    lbl(156,298,'储水筒',20)+lbl(396,298,'专用量筒',20),316)
   tell(help[step],step===4)
  }
  draw()
 }
 function slope({pic,tell,group}){
  let east=true,site=-1
  const wind=group(['湿润西风','湿润东风'],i=>{east=!!i;draw()})
  const plots=group(['种在西坡','种在东坡'],i=>{site=i;draw()})
  function draw(){
   select(wind,+east);select(plots,site)
   const wet=site===+east
   const fields=path('M0 250L93 211L280 65L464 211L560 250V300H0Z','#aa8054')+
    path('M0 250L93 211L280 65L236 177L220 300H0Z',grass)+
    path('M212 118L280 65L344 116L286 97L264 115L244 101Z',ice)+
    cloud(135,87,1.18)+repeat(12,i=>path(`M${83+i*9} 103l-7 ${68-i*4}`,'none',blue,3,'class="handFlow" stroke-dasharray="6 8"'))+
    path('M8 189Q61 185 113 141M165 65L251 21M314 28L506 165','none',ice,4,'class="handFlow" stroke-dasharray="14 13"')+
    path('M101 135L125 131L118 155ZM234 13L259 17L244 40ZM481 165L515 172L494 145Z',ice)
   pic.innerHTML=scene(box(0,0,560,300,sky)+`<g transform="${east?'translate(560 0) scale(-1 1)':'translate(0 0)'}">${fields}</g>`+
    (site<0?'':repeat(6,i=>`<g class="handFill">${tree((site?333:126)+i*20,220+i%2*15,wet?1.4:.56)}</g>`))+
    tag(124,270,'西坡',97)+tag(436,270,'东坡',97))
   tell(site<0?'同样的土壤和温度，哪一坡更容易得到雨水？':wet?'选中了迎风坡！气流抬升冷却，雨水较充足。试着换风向。':'这里是背风坡，气流下沉增温。试试把树种在另一侧。',wet)
  }
  pointer(pic,x=>{site=+(x>.5);draw()},false);draw()
 }
 function population({pic,tell,group}){
  pic.innerHTML=figure('pop')
  const map=$('svg',pic)
  const pairs=$$('path',map).slice(1)
  const names=['大洋洲','南美洲','北美洲','欧洲','非洲','亚洲']
  const bars=$$('text',map).filter(t=>t.getAttribute('font-size')==='14')
  pairs.forEach(p=>p.classList.add('handBar'))
  const buttons=group(names,i=>{
   select(buttons,i)
   pairs.forEach((p,j)=>p.style.opacity=[2*i,2*i+1].includes(j)?1:.38)
   $('.handDiff',map)?.remove()
   const a=+bars[2*i].textContent,b=+bars[2*i+1].textContent
   const delta=(b-a).toFixed(1)
   map.insertAdjacentHTML('beforeend','<g class="handDiff">'+tag(185,110,'增加约 '+delta+' 亿人',215,amber)+'</g>')
   tell(names[i]+'人口增量约为 '+b+' − '+a+' ＝ '+delta+' 亿人。'+(i===5?'增量最大。':i===0?'增量最小。':'再试试亚洲。'),i===5)
  })
  pointer(pic,x=>buttons[clamp(Math.floor(x*560/91),0,5)].click(),false)
  tell('每一组左边是 1900 年，右边是 2022 年。数值取自复习指导。')
 }
 function density({pic,tell,slide,group}){
  const people=slide('人口',20,160,120,draw,10)
  const land=slide('面积',1000,8000,6000,draw,100)
  group(['甲地','乙地','乙地面积减半'],i=>{
   if(i===2){people.value=120;land.value=3000}
   else{people.value=i?120:80;land.value=i?6000:2000}
   draw()
  })
  function draw(){
   const p=+people.value,a=+land.value,v=p*10000/a,w=a/17
   const cols=Math.ceil(Math.sqrt(p*w/190))
   pic.innerHTML=scene(lbl(145,33,p+' 万人',23,amber)+lbl(408,33,a+' 平方千米',23,mint)+
    box(45,58,470,190,'#0b1d30',10)+box(45,58,w,190,'#215254',8)+
    repeat(p,i=>circ(45+(i%cols+.5)*w/cols,58+(Math.floor(i/cols)+.5)*190/Math.ceil(p/cols),Math.min(6,w/cols*.38),amber))+
    line(45+w,51,45+w,255,mint,4)+lbl(280,284,'每个点代表 1 万人',19),300)
   people.setAttribute('aria-valuetext',p+' 万人')
   land.setAttribute('aria-valuetext',a+' 平方千米')
   tell(p+' 万人 ÷ '+a+' 平方千米 '+(Number.isInteger(v)?'＝ '+v:'≈ '+v.toFixed(1))+' 人／平方千米。',v===400)
  }
  draw()
 }
 function town({pic,group,tell,track}){
  function map(later){
   let picture=box(0,0,560,300,'#59885d')+
    repeat(30,i=>box(10+i%6*91,9+Math.floor(i/6)*58,87,54,['#769b61','#93a96a','#a6a762','#668e52'][i%4],4))+
    path('M307 -5C191 122 362 145 284 315','none','#bad196',68)+
    path('M307 -5C191 122 362 145 284 315','none','#308cba',57)+
    path('M0 148H240M113 0V300','none','#f2dfb9',10)
   if(later)picture+=path('M225 148H560M410 0V300M506 0V300M329 72H560M330 234H560M28 71H212M47 71V308M205 71V243','none','#f2dfb9',9)+
    box(239,137,102,22,'#c5c8cc',3)+line(239,148,341,148,'#687285',11)+path('M239 148H341','none',ice,2,'stroke-dasharray="6 6"')
   const homes=[[83,123],[139,113],[170,128],[83,183],[141,189],[177,201],[136,37]]
   if(later){
    for(const x of [363,443,478,532])for(const y of [44,115,190,270])homes.push([x,y])
    homes.push([78,45],[141,257],[184,48],[27,196],[26,122],[79,246],[180,268])
   }
   return picture+homes.map(([x,y])=>box(x-11,y-8,26,22,'#30494973',3)+box(x-14,y-12,24,21,'#f8ddab')+path(`M${x-14} ${y-12}h24v11h-24Z`,'#b25238')+line(x-14,y-1,x+10,y-1,'#f7a86f',3)).join('')
  }
  pic.innerHTML=scene('<defs><clipPath id="handCut"><rect width="280" height="300"/></clipPath></defs>'+map(false)+'<g clip-path="url(#handCut)">'+map(true)+'</g><g class="handEdge">'+line(0,0,0,300,ice,3)+circ(0,149,23,'#092b41')+lbl(0,157,'↔',26,mint)+'</g>',300)
  const clip=$('#handCut rect',pic),knob=$('.handEdge',pic)
  const buttons=group(['早期','左右对照','建桥后'],i=>jump(i*50))
  const jump=track('建桥后图层',0,100,50,n=>{
   clip.setAttribute('width',n*5.6);knob.setAttribute('transform','translate('+(n*5.6)+' 0)')
   select(buttons,[0,50,100].indexOf(n))
   tell(n===0?'早期有 7 处房屋，都在河西。':n===100?'建桥后有 30 处房屋，其中河东有 16 处。河东还多了街道。':'分界线左侧是建桥后，右侧是早期。拖过河东，观察农田的变化。',n===100)
  })
  pointer(pic,x=>jump(x*100))
 }
 function house({pic,group,tell,slide}){
  let climate=0,thick=false,raised=false,small=false
  const modes=group(['冬季多雪','炎热风沙','湿热多雨'],i=>{climate=i;draw()})
  const roof=slide('屋顶坡度',0,45,10,draw)
  const parts=group(['加厚墙体','架高地板','缩小窗户'],i=>{
   if(i===0)thick=!thick
   if(i===1)raised=!raised
   if(i===2)small=!small
   draw()
  })
  function draw(){
   select(modes,climate)
   parts.forEach((b,i)=>b.setAttribute('aria-pressed',[thick,raised,small][i]))
   const angle=+roof.value,snow=climate===0,dry=climate===1
   const peak=155-Math.tan(angle*rad)*125,floor=raised?224:266,th=thick?19:6
   const needs=snow?[angle<32&&'让屋顶更陡，积雪更容易滑落。',!thick&&'加厚墙体，减少室内热量散失。']:
    dry?[!small&&'沙尘容易从大窗进入，试试小窗。',!thick&&'白天外面很热，用厚墙减慢传热。']:
    [angle<20&&'加大坡度，帮助屋顶排水。',!raised&&'地面潮湿，想办法让地板离地。',small&&'开大窗户，让空气更流通。']
   const tip=needs.find(Boolean)
   const roofLine=`M155 155L280 ${peak}L405 155`
   pic.innerHTML=scene(box(0,0,560,310,dry?'#cd9162':sky)+
    (dry?circ(436,65,38,'#ffe993'):cloud(118,65,.93)+cloud(441,88,1.27))+
    path('M0 216Q90 154 266 223T560 169V310H0Z',snow?'#aed5e7':dry?'#daab62':'#2c7362')+
    (dry?'':tree(93,258,2.4)+tree(471,234,1.6)+tree(41,258,1.8))+
    path('M0 266Q155 245 560 264V310H0Z',snow?ice:dry?'#f4cf89':grass)+
    (raised?repeat(4,i=>box(183+i*61,212,11,63,'#744330')):'')+
    box(174,149,212,floor-149,'#83543b')+box(174+th,149,212-2*th,floor-156,'#f2c694')+
    path(`M174 155L280 ${peak}L386 155Z`,'#ecc69a')+
    repeat(2,i=>box(222+i*116-(small?8:21),166,small?16:42,small?15:31,'#285065',3))+
    box(264,floor-54,32,54,'#664534',2)+circ(288,floor-25,2,amber)+
    path(roofLine,'none','#773c30',14)+
    (dry?repeat(8,i=>path('M0 '+(105+i*17)+'h155','none','#ffe7ae',2,'class="handFlow" stroke-dasharray="30 27"')):
    precipitation(snow,36)+path(roofLine,'none',snow?ice:blue,snow&&angle<32?17:4))+
    tag(76,33,angle+'°',85),310)
   roof.setAttribute('aria-valuetext',angle+' 度')
   tell(tip||['陡顶利于排雪，厚墙减少散热。','小窗挡风沙，厚墙隔热。当地少雨，平顶也常见。','坡顶排水，架空防潮，大窗利于通风。'][climate],!tip)
  }
  draw()
 }
 function position({pic,group,tell}){
  // 坐标采用东经、北纬为正。题图只给度数，由学生根据增大方向辨认字母。
  const tasks=[[-100,0,2,2],[100,50,3,1],[-50,60,1,3],[0,20,3,3]]
  let k=0,u=0,v=0
  const buttons=group(['向西','向北','向南','向东'],i=>{
   move(u+[-1,0,0,1][i],v+[0,-1,1,0][i])
  })
  const next=group(['下一个坐标'],()=>{
   k=(k+1)%tasks.length;move(0,0)
  })[0]
  function move(x,y){
   u=clamp(x,0,4);v=clamp(y,0,4)
   const [lon,lat,a,b]=tasks[k],ok=u===a&&v===b
   const X=i=>105+i*96,Y=i=>88+i*54
   pic.innerHTML=scene(tag(254,26,'目标 '+coords(lon+a*10,lat-b*10),292,amber)+lbl(510,33,'↑ 北',20)+
    repeat(5,i=>line(X(i),Y(0),X(i),Y(4),'#7499b6')+line(X(0),Y(i),X(4),Y(i),'#7499b6')+
     lbl(X(i),69,Math.abs(lon+10*i)+'°',20,i===u?mint:ice)+lbl(56,Y(i)+7,Math.abs(lat-10*i)+'°',20,i===v?mint:ice))+
    line(X(u),Y(0),X(u),Y(4),mint,2)+line(X(0),Y(v),X(4),Y(v),mint,2)+
    repeat(25,i=>circ(X(i%5),Y(Math.floor(i/5)),4,'#cde3ef'))+flag(X(u),Y(v),ok?mint:amber),332)
   ;[!u,!v,v===4,u===4].forEach((d,i)=>buttons[i].disabled=d)
   next.disabled=!ok
   next.textContent=k===3?'重新定位':'下一个坐标 · '+(k+1)+' / 4'
   const where=coords(lon+u*10,lat-v*10)
   tell(ok?'到达 '+where+'。'+(k===3?'四个目标都找到了！':'经度和纬度都对上了。'):'当前 '+where+'。'+(u===a?'经度对了，再沿经线移动。':lon<0?'经度向左增大，是西经。':'经度向右增大，是东经。'),ok)
  }
  pointer(pic,(x,y)=>move(Math.round((x*560-105)/96),Math.round((y*332-88)/54)))
  move(0,0)
 }
 function sundial({pic,group,tell,track}){
  // 北纬 40° 正午，简化为太阳在正南。以二分二至为四个相位，略去轨道偏心。
  const buttons=group(seasons.map(a=>a[0]),i=>jump(i*90))
  const jump=track('春分起算',0,360,0,phase=>{
   const index=Math.floor(phase/90)%4,at=phase%90===0
   const dec=23.5*Math.sin(phase*rad),alt=(50+dec)*rad
   const len=1/Math.tan(alt),x=276+len*111
   const sx=276-109*Math.cos(alt),sy=140-109*Math.sin(alt)
   const period=seasons[index][0]+(at?'':' → '+seasons[(index+1)%4][0])
   select(buttons,at?index:-1)
   pic.innerHTML=scene(box(0,0,560,315,sky)+
    path('M0 197L107 145L175 197L332 209L509 133L560 185V300H0Z','#417785')+
    path('M0 244Q111 156 256 214T560 202V315H0Z',grass)+
    repeat(7,i=>tree(i*29+10,238+i%2*12,1.28+i%3*.39))+
    line(0,254,560,254,'#bcd29b',6)+line(276,251,x,251,'#152e3b',10)+
    path(`M${sx} ${sy}L${x} 251`,'none','#fff4a6',3,'stroke-dasharray="7 6"')+
    circ(sx,sy,33,'#fff4af47')+circ(sx,sy,23,'#ffdb7c')+
    line(276,140,276,251,ice,8)+circ(276,140,6,amber)+tag(224,193,'1 米',66)+
    tag(439,39,period,203)+tag(411,96,'影长 '+len.toFixed(2)+' 米',184,amber)+
    lbl(47,294,'南',22)+lbl(515,294,'北',22)+lbl(280,294,'北京正午 · 约 40°N',21),315)
   tell('太阳高度约 '+(50+dec).toFixed(1)+'°。'+(at&&index===1?'夏至正午太阳最高，影子最短。':at&&index===3?'冬至正午太阳最低，影子最长。':index===0||index===3?'接下来太阳逐渐升高，正午影子变短。':'接下来太阳逐渐降低，正午影子变长。'),at&&(index===1||index===3))
  },14)
  pointer(pic,x=>jump(360*x))
 }
 // 仅替换讲解图。题目、原页和印刷图保持独立。
 const activities={
  solar:['追踪地球与月球','点行星，找绕太阳的第 3 条轨道。大小、间距与速度为示意。',orrery],
  timeline:['分派航天任务','拖动任务卡到图上，或先点卡片，再点目的地。',missions],
  locator:['经纬网定位','拖动光点或点选交点，让经纬度和目标一致。',position],
  shadow:['测量正午影长','选节气或拖动时间轴。哪一天正午的影子最短？',sundial],
  ridge:['等高线上的水滴','点甲、乙两地降雨。哪边能汇成溪流？',ridge],
  digital:['规划上学路线','试走两条路线。下暴雨后，哪条还能通行？',route],
  world:['海岸线拼图','拖动名称到图中，或先点名称再点字母。',landforms],
  atlas:['横跨太平洋','点洲洋名称或移动地图。试着把太平洋放到中间。',atlas],
  relief:['探测地形剖面','切换地形，沿剖面拖动测高点。单位为米。',terrainProfile],
  seafloor:['驾驶测深船','拖船找到最深处。水深为示例，浅海段纵向放大。',depth],
  plates:['推拉板块','向中间推或向两边拉。怎样让山峰升起来？',plateMotion],
  ocean:['海边的三种产业','拖动资源卡到图中，或先点卡片再点地点。',resources],
  weather:['看图报天气','观察太阳、云、雨和雪，完成四次播报。',forecast],
  observe:['调节温度计','拖动液柱或选时刻调整气温，让日均温达到 18℃。',readings],
  rain:['亲手量一次雪','按顺序操作，再加上两场雨的 8 毫米和 12 毫米。',snowGauge],
  mountain:['山坡植树','换风向，点选雨水更充足的山坡种树。',slope],
  pop:['比较人口增量','点一组柱子。哪一洲人口增加最多？',population],
  density:['人口与土地','改变人口或面积。怎样让密度达到每平方千米 400 人？',density],
  town:['对比两期地图','拖动分界线，看河对岸的土地用途有什么变化。',town],
  house:['动手改造民居','选择气候，改变屋顶和墙窗。模型角度仅作示意。',house]
 }
 function taskKey(v,j){
  if(v==='grid'&&j===1)return 'locator'
  if(v==='orbit'&&j===2)return 'shadow'
  if(v==='world'&&j===1)return 'atlas'
  return v
 }
 function display(root,v,j){
  const key=taskKey(v,j)
  if(activities[key])mount(root,key)
  else visual(root,v)
 }
 function menu(){
  const rows=modules.map((m,i)=>{
   const choices=m.slides.map((s,j)=>{
    const key=taskKey(s.visual,j)
    const activity=activities[key]
    if(!activity)return ''
    return `<button onclick="lesson(${i},${j})"><span>${activity[0]}</span>${icon('chevron-right',16)}</button>`
   }).join('')
   return choices?`<section><h3>${pad(i+1)}　${m.name}</h3><div>${choices}</div></section>`:''
  }).join('')
  pop('动手操作',`<div class="handMenu">${rows}</div>`,true)
 }
 return {display,menu,count:Object.keys(activities).length}
})()
