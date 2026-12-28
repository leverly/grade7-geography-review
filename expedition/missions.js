
// A bracket marks a selectable phrase. A leading + is a scoring key, never rendered.
// All quantitative scenarios below are teaching examples, not navigation data.
const inkF='#153f42',pineF='#13766b',rustF='#b34b19',blueF='#235f9a'
const txtF=(x,y,t,n=17,c=inkF,attr='')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${n}" font-weight="650" ${attr}>${t}</text>`
const pathF=(d,c=inkF,w=2,fill='none',ex='')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`
const boxF=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`
const dotF=(x,y,r,c,edge='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`
const seriesF=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('')
function pickF(i,html){return `<g class="targetF" onclick="instrument(${i})">${html}</g>`}
function targetF(x,y,t,i,sel){
 return pickF(i,dotF(x,y,30,'transparent')+dotF(x,y,16,sel===i?rustF:inkF,'white',2)+txtF(x,y+6,t,17,'white'))
}
function northF(x=555,y=46){return txtF(x,y-15,'北',15)+pathF(`M${x} ${y-9}l-9 32 9-6 9 6Z`,inkF,1,inkF)+pathF(`M${x} ${y-6}v20l6 5Z`,'none',1,'white')}
const twoF=['甲','乙'],threeF=['甲','乙','丙'],fourF=['甲','乙','丙','丁']
const routeF=(d,i,sel)=>pickF(i,pathF(d,'transparent',38)+pathF(d,'#fffdf3',9)+pathF(d,i===sel?rustF:inkF,4,'none',i===sel?'class="flowF" stroke-dasharray="10 6"':'stroke-dasharray="4 6"'))
function slopeTask(v){
 const flip=[false,true,true,false][v%4],steep=v%4>=2
 const start=[200,100,300,400][v%4],gap=[100,50,100,50][v%4],rise=gap*3
 const len=flip?[600,1800]:[1800,600], key=+(flip!==steep),a=twoF[key],b=twoF[1-key],ask=steep?'陡':'缓'
 return {
 transect:{len,start,rise},title:'哪条山路更'+ask+'？',lead:steep?'为地质队寻找陡坡。':'背着仪器上山，你走哪条路？',
 material:`原计划选[水平距离较短]的路，以便[中午前到达]。现改为从[+同一海拔]的两处营地沿直线前往同一观测点，只选[+平均坡度更${ask}]的路线。`,
 circle:'圈出两条路线相同的起点条件和选路要求。',fig:'雪岭等高线图',unit:'等高距 '+gap+' 米',tool:'点甲、乙两条线，沿途测量水平距离。',options:['甲线','乙线'],key,
 read:len.map(x=>`水平距离 ${x} 米　·　海拔 ${start} → ${start+rise} 米`),
 question:'你会带队走哪条线？',reason:'哪组读数能说明这条路更'+ask+'？',
 reasons:[`升高都为 ${rise} 米，${a}线水平距离为 ${len[key]} 米，比${b}线${steep?'短':'长'}。`,`两线都经过 3 条等高线，所以平均坡度相同。`,`${a}线起点比${b}线低 ${gap} 米，所以要走${a}线。`],
 tip:'先读起点和终点的海拔。升高相同时，看两条路在水平方向各走多远。',
 prompt:`写出选择，算出两线的相对高度，再用等高线疏密或水平距离解释坡度。`,
 checks:[`选${a}线，明确比${b}线更${ask}。`,`两线都升高 ${start+rise} − ${start} ＝ ${rise} 米。`,`相同高差下，${a}线等高线更${steep?'密':'疏'}，水平距离更${steep?'短':'长'}，平均坡度更${ask}。`],
 draw(k){
 // The contour intersections along the transect are exact. Scale is 5 m per viewBox unit.
 const tx=flip?180:420
 let g=boxF(0,0,600,360,'#f1ecd5')+seriesF(3,j=>{
  const x=300+(tx-300)*j/3,w=240-80*j,h=143-34*j
  return `<ellipse cx="${x}" cy="177" rx="${w}" ry="${h}" fill="${['#dce7af','#bedb9b','#9cc98d'][j]}" stroke="#876842" stroke-width="2"/>`
 })
 return g+northF()+seriesF(4,j=>{
  const x=300+(tx-300)*j/3
  return txtF(x,j===3?154:40+34*j,(start+j*gap)+'',17,'#624921','paint-order="stroke" stroke="#f9f3d9" stroke-width="6"')
 })+seriesF(2,i=>{
  const x=i?540:60
  return routeF(`M${x} 177H${tx}`,i,k)+targetF(x,177,twoF[i],i,k)
 })+dotF(tx,177,7,'#ffbf56',inkF,3)+txtF(tx,221,'观测点',17,inkF,'paint-order="stroke" stroke="#fffbe3" stroke-width="5"')+
 pathF('M34 313v8h120v-8M94 313v7',inkF,3)+txtF(34,344,0,15)+txtF(94,344,300,15)+txtF(161,344,'600 米',15)+txtF(479,332,'虚线为上山路线',16)
 }
 }
}
function gridTask(v){
 let west=v%2===1,south=(v%4===1||v%4===2),lons=west?[-40,-30,-20,-10,0]:[140,150,160,170,180]
 let lats=south?[0,-10,-20,-30,-40]:[40,30,20,10,0]
 const points=[[1,1],[3,1],[3,3],[1,3]],key=[2,0,3,1][v%4]
 const lon=x=>Math.abs(x)+'°'+(x===0||x===180?'':x<0?'W':'E'),lat=y=>Math.abs(y)+'°'+(y===0?'':y<0?'S':'N')
 const loc=points.map(([x,y])=>[lon(lons[x]),lat(lats[y])]),[x,y]=loc[key]
 const e=lons[points[key][0]]>-20&&lons[points[key][0]]<160,h=e?'东':'西'
 return {title:'在哪里降落？',lead:'按坐标找到热气球接应点。',
 material:`[第 3 组]发来了接应坐标，先报经度[+${x}]，再报纬度[+${y}]。请在[下午两点]前标好目标。`,
 circle:'圈出能在图上唯一确定位置的两项信息。',fig:'接应点经纬网',unit:'每格 10°',tool:'点候选地点，打开十字定位线。',options:fourF,key,
 read:loc.map(pair=>pair.join('　·　')),question:'把信标放在哪个点？',reason:'它位于哪个半球？依据是什么？',
 reasons:[`从 ${west?'20°W':'160°E'} 往${h} 10°，在${h}半球。`,`从 ${west?'20°W':'160°E'} 往${e?'西':'东'} 10°，在${e?'西':'东'}半球。`,'它位于东西半球分界线上。'],
 tip:'向右增大的是东经，向左增大的是西经。东西半球的分界是 20°W 和 160°E。',
 prompt:'报出接应点和完整坐标，写出它所在的南北、东西半球并解释东西半球的判断依据。',checks:[`${fourF[key]}点，${x}、${y}，字母与度数写齐。`,`位于${south?'南':'北'}半球、${h}半球。`,`以 20°W 和 160°E 为界，目标在 ${west?'20°W':'160°E'} 以${h} 10°。`],
 draw(k){return boxF(0,0,600,360,'#dfefee')+seriesF(5,i=>{
 let a=k!=null&&points[k][0]===i,b=k!=null&&points[k][1]===i
 return pathF(`M${100+i*106} 55v260`,a?rustF:'#639d9e',a?4:1.6)+txtF(100+i*106,38,lon(lons[i]),18)+pathF(`M100 ${55+i*65}h424`,b?rustF:'#639d9e',b?4:1.6)+txtF(60,61+i*65,lat(lats[i]),18)
 })+points.map(([x,y],i)=>targetF(100+106*x,55+65*y,fourF[i],i,k)).join('')}
 }
}
function daylightTask(v){
 const n=v%2===0, after=v%4<2
 const place=n?'北纬 40°':'南纬 40°',m=n?6:12
 const dates=after?[m+' 月 22 日',(m%12+1)+' 月 7 日',(m%12+1)+' 月 22 日']:[m-1+' 月 22 日',m+' 月 7 日',m+' 月 22 日']
 const hours=after?[14.8,14.6,14.2]:[14.2,14.6,14.8],key=after?0:2
 return {title:'何时白昼更长？',lead:'为日影台选个观测日。',
 material:`在[+${place}]的观测站，[两名队员]带着[一根竖杆]，要从图中选出[+白昼最长的一天]，并报告三天间的白昼变化。`,
 circle:'圈出观测地点的纬度和选择日期的标准。',fig:'三次昼夜记录',unit:'全天 24 时',tool:'点一条昼夜带，比较白昼与夜晚的时长。',options:dates,key,read:hours.map(h=>`白昼 ${h} 小时　·　黑夜 ${(24-h).toFixed(1)} 小时`),
 question:'哪一天留给观测的白昼最长？',reason:'沿着日期顺序，白昼有什么变化？',
 reasons:[`三天都昼长夜短，白昼逐渐变${after?'短':'长'}。`,`三天都昼长夜短，白昼逐渐变${after?'长':'短'}。`,'昼夜等长，白昼没有变化。'],
 tip:'和 12 小时比是昼夜长短。把前后两天的白昼相减，才能看出变化趋势。',prompt:'选出日期。用两端日期的读数说明三天的昼夜长短关系和白昼变化趋势。',
 checks:[`${dates[key]}白昼最长。`,'三天白昼均超过 12 小时，都是昼长夜短。',`从 ${hours[0]} 小时到 ${hours[2]} 小时，白昼逐渐变${after?'短':'长'}。`],
 draw(k){return boxF(0,0,600,360,'#edf4ed')+seriesF(5,i=>txtF(140+100*i,60,i*6,16)+pathF(`M${140+100*i} 73v190`,'#bbccc7',1))+hours.map((h,i)=>{
 let y=103+i*70,w=h/24*400
 return pickF(i,txtF(72,y+6,dates[i],17)+boxF(140,y-20,400,40,'#314964',6)+boxF(140,y-20,w,40,'#f6c361',6)+txtF(140+w/2,y+7,h+' h',19)+(k===i?pathF(`M135 ${y-25}h410v50H135Z`,rustF,3):''))
 }).join('')+boxF(162,305,20,16,'#f6c361',4)+txtF(213,320,'白昼')+boxF(335,305,20,16,'#314964',4)+txtF(387,320,'黑夜')}
 }
}
function windTask(v){
 const key=[7,2,5,0][v%4],to=(key+4)%8
 return {title:'风从哪里来？',lead:'看飘带，补全风向记录。',
 material:`[上午十点]，风车站的[红色]飘带稳定地指向[+${dirs[to]}方]。请记录[+风的来向]。`,circle:'圈出有方向意义的观察和记录要求。',
 fig:'风车站方位图',unit:'上北下南',tool:'点罗盘上的方位，把箭头从风源指向中心。',options:dirs,key,read:dirs.map((a,i)=>`试吹　从${a}方吹向${dirs[(i+4)%8]}方`),
 question:'风从哪个方向吹来？',reason:'气象记录表上该怎么填？',
 reasons:[`${dirs[key]}风，风向按风吹来的方向命名。`,`${dirs[to]}风，风向按飘带指向命名。`,'只能用飘带长短来判断风向。'],tip:'先找飘带自由端的方位，再沿直线反向找风源。',
 prompt:'写出飘带的指向、风从哪边吹来，以及记录的风向名称。',checks:[`飘带指向${dirs[to]}方，这是风吹去的方向。`,`风从相反的${dirs[key]}方吹来。`,`风按来向命名，记为${dirs[key]}风。`],
 draw(k){return boxF(0,0,600,360,'#e2f0ed')+dotF(300,180,124,'#faf7e8','#86b6ab')+dotF(300,180,78,'none','#c1d6c2')+seriesF(8,i=>{
 let x=Math.sin(i*Math.PI/4),y=-Math.cos(i*Math.PI/4)
 return pathF(`M300 180l${120*x} ${120*y}`,'#87a99f',1.3)+pickF(i,dotF(300+x*153,180+y*148,26,k===i?inkF:'transparent')+txtF(300+x*153,187+y*148,dirs[i],18,k===i?'white':inkF))
 })+`<g transform="translate(300 180) rotate(${to*45})">${pathF('M-10 0Q-21 -18 -9 -50T-12 -110L2 -98L14 -110Q22 -82 10 -55T11 0Z','#9c3621',1.5,'#ee6742')}</g>`+
 (k==null?'':`<g transform="translate(300 180) rotate(${k*45})">${pathF('M0 -116V-25',blueF,6,'none','stroke-dasharray="10 6" class="flowF"')+pathF('M0 -12l-12 -23H12Z',blueF,1,blueF)}</g>`)+dotF(300,180,8,inkF,'white')+txtF(70,318,'红色飘带',16,rustF)+txtF(521,318,'蓝色试吹',16,blueF)}
 }
}

function climateTask(v){
 const idx=v%4
 const temp=[3,6,11,16,21,25,28,26,22,16,10,5],rain=[15,15,25,35,60,110,170,150,75,45,25,12]
 const months=[[4,6,7,9],[3,5,8,10],[4,6,8,11],[2,5,7,9]][idx]
 const min=[20,18,24,20][idx],max=[80,65,120,70][idx],key=months.findIndex(m=>temp[m-1]>=min&&rain[m-1]<max)
 const m=months[key]
 return {title:'哪月适合采样？',lead:'采样仪怕冷，也怕雨。',
 material:`研究组带来[两台]仪器，需在[+月均温不低于 ${min}℃]、[+月降水量少于 ${max} 毫米]的月份采样。每次记录[三组数据]。只在图中标出的四个月里选。`,
 circle:'圈出必须同时满足的两道门槛。',fig:'山麓气候资料图',unit:'多年平均',tool:'选标记月份，沿两侧坐标轴核对读数。',options:months.map(m=>m+' 月'),key,read:months.map(m=>`${m} 月　·　月均温 ${temp[m-1]}℃　·　降水量 ${rain[m-1]} 毫米`),
 question:'选哪个月采样？',reason:'怎样确认两条要求都满足？',
 reasons:[`红线读左轴为 ${temp[m-1]}℃，蓝柱读右轴为 ${rain[m-1]} 毫米。`,`红线读右轴，蓝柱读左轴。`,'只要月降水量达标，就不必再看月均温。'],
 tip:'看清图形、左右轴和单位。不低于是大于或等于，少于是严格小于。',
 prompt:'选出一个月份。写出对应的气温、降水量，并逐项与两个限制条件比较。',
 checks:[`选 ${m} 月。`,`月均温 ${temp[m-1]}℃，不低于 ${min}℃。`,`月降水量 ${rain[m-1]} 毫米，低于 ${max} 毫米。`],
 draw(k){
 const x=i=>83+i*39,yT=i=>282-temp[i]*6,yR=i=>282-rain[i]*1.2,j=months[k]-1
 return boxF(0,0,600,360,'#f6f5e9')+txtF(98,32,'气温 / ℃',17,rustF)+txtF(488,32,'降水量 / 毫米',17,blueF)+seriesF(5,i=>pathF(`M60 ${282-60*i}h475`,'#cad7ce',1)+txtF(36,288-60*i,i*10,16,rustF)+txtF(563,288-60*i,i*50,16,blueF))+
 seriesF(12,i=>boxF(x(i)-12,yR(i),24,282-yR(i),'#579ac3',3))+pathF(temp.map((_,i)=>(i?'L':'M')+x(i)+' '+yT(i)).join(''),rustF,3.5)+
 seriesF(12,i=>{
 let o=months.indexOf(i+1),t=dotF(x(i),yT(i),4,rustF)+boxF(x(i)-18,46,36,280,'transparent')+(o>=0?dotF(x(i),308,17,i===j?rustF:inkF):'')+txtF(x(i),314,i+1,16,o>=0?'white':inkF)
 return o>=0?pickF(o,t):t
 })+txtF(557,314,'月',16)+(k==null?'':pathF(`M60 ${yT(j)}H${x(j)}V${yR(j)}H535`,inkF,2,'none','stroke-dasharray="6 4"')+dotF(x(j),yT(j),6,rustF,'white')+dotF(x(j),yR(j),6,blueF,'white'))
 }
 }
}
function townTask(v){
 let rows=[[[6,120],[4,20],[8,80]],[[12,60],[5,50],[9,30]],[[7,20],[12,120],[10,50]],[[12,60],[9,90],[4,80]]][v%4]
 const dens=rows.map(([n,s])=>n*10000/s), key=dens.indexOf(Math.max(...dens)),t=threeF[key]
 return {title:'哪里需要增开班车？',lead:'比较三个片区的人口密度。',
 material:`[下周]新增[一辆车]。三个片区出行条件相同，本次按[+每平方千米的常住人口]排序，选[+密度最高]的片区试点。`,circle:'圈出比较指标和排序要求。',fig:'河口镇片区调查',unit:'示意范围',tool:'点片区调取调查记录。图块大小不代表面积。',options:threeF.map(a=>a+'区'),key,
 read:rows.map(([p,s])=>`${p} 万人　·　${s} 平方千米`),question:'先在哪个片区试开？',reason:'哪一种计算方法和结果相符？',
 reasons:[`人口数（人）÷ 面积，${t}区为 ${dens[key]} 人/平方千米。`,`人口数（万人）÷ 面积，${t}区为 ${dens[key]/10000} 人/平方千米。`,'只比较总人口，人口最多的地方一定最密集。'],
 tip:'万人要先换算成人。再逐区计算每平方千米住多少人。',prompt:'写出三个片区的人口密度和单位，列出试点片区的计算过程，说明选址理由。',
 checks:[`${t}区人口为 ${rows[key][0]} 万，即 ${rows[key][0]*10000} 人。`,`${rows[key][0]*10000} ÷ ${rows[key][1]} ＝ ${dens[key]} 人/平方千米。`,`甲、乙、丙依次为 ${dens.join('、')} 人/平方千米，${t}区最高。`],
 draw(k){return boxF(0,0,600,360,'#c0e2e8')+['M0 0H240L180 136L221 360H0Z','M255 0H405L380 219L422 360H236L195 136Z','M424 0H600V360H437L398 219Z'].map((d,i)=>pickF(i,pathF(d,'white',2,i===k?'#f6cb83':'#dfe5b8'))).join('')+
 pathF('M0 170Q200 140 270 186T600 175','#fffbea',12)+seriesF(3,i=>{
 let x=104+196*i,h=85+i*20
 return pickF(i,seriesF(5,j=>{
 let a=x-64+30*j,b=h+(j%2)*18
 return boxF(a,b,24,30,'#fffdee',1)+pathF(`M${a-3} ${b}l15 -14 15 14Z`,'none',0,'#c0663c')+boxF(a+8,b+15,8,15,inkF)
 })+boxF(x-86,207,172,103,'#fffff1',12)+txtF(x,249,rows[i][0]+' 万人',19)+txtF(x,283,rows[i][1]+' 平方千米',16))+targetF(x,202,threeF[i],i,k)
 })}
 }
}
function oceanTask(v){
 const key=[0,3,1,2][v%4],names=['大陆架','海沟','大陆坡','洋盆'],tags=['近岸、平缓且水深小于 200 米的浅海','海底狭长而深的凹地','大陆架外缘的陡坡','深海中较平坦的广大区域']
 const feature=[0,2,3,1][key], features=['大陆架','大陆坡','洋盆','海沟'],depth=[100,2300,4200,8000],points=[[151,83],[248,149],[377,206],[482,320]]
 return {title:'浮标应该放在哪？',lead:'放下测深绳，辨认海底地形。',material:`[清晨]，测深船从[西岸]出发。请在剖面中寻找[+${tags[feature]}]，布设浮标，并[+判断海底地形]。`,circle:'圈出目标海域的特征和需要作出的判断。',fig:'由岸向海的剖面',unit:'水深 / 米',tool:'点测站，放下测深绳。纵向比例已放大。',options:fourF.map(a=>a+'站'),key,read:depth.map((d,i)=>fourF[i]+'站　·　水深约 '+d+' 米'),
 question:'浮标投在哪一站？',reason:'如何判断这里的地形？',reasons:[`水深约 ${depth[key]} 米，符合${features[key]}的特点。`,`水深约 ${depth[(key+2)%4]} 米，是${features[(key+2)%4]}。`,'只看离岸距离就足够判断，不必看水深和起伏。'],
 tip:'向下读水深。先找浅水和深水，再看剖面是和缓、陡斜还是深陷。',prompt:'报出测站、水深与海底地形，解释剖面的哪个特征支持你的判断。',checks:[`${fourF[key]}站，水深约 ${depth[key]} 米。`,`该处为${names[feature]}。`,`从剖面指出特征，${tags[feature]}。`],
 draw(k){return boxF(0,0,600,360,'#e8f4eb')+boxF(0,80,600,280,'#acd9e5')+pathF('M0 80H600',blueF,2)+txtF(68,27,'海平面',16,blueF)+pathF('M0 30L65 80 151 83 201 86 248 149 278 201 377 206 438 202 482 320 523 156 600 191V360H0Z','#876744',2,'#dfc799')+
 seriesF(5,j=>pathF(`M15 ${80+j*60}h30`,inkF,2)+txtF(38,102+j*60,j*2000,15))+
 points.map(([x,y],i)=>targetF(x,45,fourF[i],i,k)+pickF(i,pathF(`M${x} 65V${y}`,k===i?rustF:inkF,k===i?4:1.5,'none','stroke-dasharray="5 4"')+dotF(x,y,6,k===i?rustF:inkF,'white')+txtF(x,y+26,depth[i],16))+(i===k?pathF(`M${x-13} 73h26l-6 9h-14Z`,rustF,1,'#f69639'):'')).join('')}
 }
}
function horizonTask(v){
 let near=v%2===1,key=near?0:2
 return {title:near?'归船先露出哪里？':'能看到整艘船吗？',lead:'观察帆船越过地平线的过程。',material:`在[晴天]，[+固定观察高度]，用望远镜跟踪一艘[白帆]小船。小船正[+${near?'从地平线外驶近':'驶向远方并越过地平线'}]。`,circle:'圈出观察条件中保持不变的高度和船的行驶方向。',
 fig:'岸上望远镜记录',unit:'忽略大气折射',tool:'点航程位置，观察船的哪些部分可见。',options:['较近处','地平线附近','更远处'],key,
 read:['船身和桅杆都可见','只见帆和桅杆上部','整艘船都被遮住'],question:near?'靠岸过程中，在哪个位置第一次能看全船？':'在哪个位置桅杆也消失了？',
 reason:near?'从远到近，先看到什么？':'从近到远，先消失的是什么？',
 reasons:[near?'先看到桅杆上部，后看到船身。':'船身先消失，桅杆后消失。',near?'先看到船身，后看到桅杆上部。':'桅杆先消失，船身后消失。','船身和桅杆总是同时出现或消失。'],tip:'按题目指定的方向读航程。想象一艘船绕到球的另一面，船身和桅杆哪个更低？',
 prompt:'按船的行驶方向描述船身和桅杆出现或消失的先后，解释遮挡原因，并说出它支持的地球形状判断。',
 checks:[near?'先见桅杆上部，后见船身。':'先不见船身，后不见桅杆。','弯曲的海面会遮住船的低处，较高的桅杆仍有可能露出。','这一观察支持地球是球体的判断。'],
 draw(k){
 const ship=(x,y)=>`<g transform="translate(${x} ${y})">${pathF('M-52 0H54L31 25H-29Z',inkF,2,'#c2774d')+pathF('M0 0V-99',inkF,4)+pathF('M-5 -88L-43 -10H-5Z M6 -71L41 -10H6Z','#53848c',1.5,'#fffdf2')+pathF('M2 -101l28 8 -28 8Z',rustF,1,'#fd873c')}</g>`
 return boxF(0,0,600,360,'#edf2e4')+seriesF(3,i=>{
 let x=112+i*188
 return pickF(i,boxF(x-89,60,178,189,'#cbe5ed',10)+ship(x,[186,242,311][i])+boxF(x-89,211,178,51,'#5cacca')+pathF('M'+(x-89)+' 211h178','#317793',2)+boxF(x-89,262,178,97,'#edf2e4')+txtF(x,294,['较近处','地平线附近','更远处'][i],18)+pathF('M'+(x-89)+' 60h178v202h-178Z',k===i?rustF:'#adc7c6',k===i?4:1))
 })+txtF(300,36,near?'← 船驶近':'船驶远 →',19)+txtF(300,334,'同一岸上视点　·　船体大小示意',15)}
 }
}
function mission(i,v){return [slopeTask,gridTask,daylightTask,windTask,climateTask,townTask,oceanTask,horizonTask][i](v)}
