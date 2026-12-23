const choicesExam=`1.1|地球的平均半径约为多少？|6371 千米|4 万千米|5.1 亿千米|12 742 千米|平均半径约为 6371 千米，不能误选直径或赤道周长。
1.2|从太阳向外飞，离开金星轨道后，下一个行星轨道是哪一个？|地球|火星|水星|木星|水星、金星、地球、火星依次向外。
1.3|我国哪项工程可以长期为航天员开展在轨科学实验提供场所？|中国空间站|中国天眼|祝融号火星车|嫦娥四号着陆器|空间站支持人在太空长期工作生活，开展微重力等实验。
2.1|两名同学从赤道出发，分别沿 10°E、50°W 经线向北走到北极，路程怎样？|两人路程一样长|沿 10°E 路程更长|沿 50°W 路程更长|两人不可能相遇|经线等长，在极点相交。相同纬度跨度对应的路程相同。
2.2|图中 Q 点在 P 点的什么方向？|东南|东北|西南|西北|上北下南，Q 在 P 的右下方。|examnet
2.3|科考船从 150°E 沿赤道向东航行到 170°E，途中跨越什么界线？|东西半球分界线|本初子午线|南回归线|北极圈|途中越过了 160°E，经度仍属东经，半球发生变化。
2.4|暑假想观察极昼现象，以下哪个地点最合适？|75°N|45°N|75°S|15°S|北半球夏季，北极圈以北有机会观察到极昼。
3.1|上海比同纬度偏西的城市更早迎来日出，主要原因是什么？|地球自西向东自转|地球自东向西自转|太阳绕地球公转|地球绕太阳公转|偏东的地点先转入昼半球。
3.3|哪天最适合在北京观察一年中最短的白昼？|冬至|夏至|春分|秋分|冬至太阳直射南回归线，北半球昼最短。
3.2|北京和悉尼在同一月份处于相反季节的主要原因是什么？|地轴倾斜，地球绕日公转|地球自转造成时差|两地经度不同|两地的海拔不同|南北半球的太阳高度和昼夜长短随季节反向变化。
4.2|同样大小的四幅图，比例尺多大时表示的实地范围最小？|1∶5 000|1∶50 000|1∶500 000|1∶5 000 000|分母最小，比例尺最大，表示实地范围最小。
4.3|登山队想走坡度较缓的路线，在同一幅等高线图上应选哪里？|等高线稀疏处|等高线密集处|等高线重合处|海拔最高处|相同高差对应水平距离越大，坡度越缓。
4.5|出行时北斗定位功能最直接解决哪一个问题？|我现在在哪里|本月平均气温多高|下周是否有雨|这台公交车还有多少座位|卫星导航系统可以提供定位服务，其他信息需要另外的数据。
5.1|若把全球表面等分成 100 份，陆地约为多少份？|29|50|71|90|海洋占 71%，陆地占 29%。
5.2|东临非洲、西临南美洲的大洋是哪个？|大西洋|太平洋|北冰洋|印度洋|在世界地图上定位南美洲东岸、非洲西岸之间的水域。
5.3|南北美洲西部共有的地形分布特点是什么？|高大山脉南北纵贯|大面积沙漠连片|平原沿海岸连片|遍布低缓丘陵|北美洲落基山脉、南美洲安第斯山脉同属科迪勒拉山系。
5.5|红海不断扩大，反映了哪种板块运动？|张裂|碰撞|相对静止|相向挤压|板块向两侧分离，裂隙扩大。
5.6|下列哪一项体现海洋对生活的间接影响？|沿海气温年较差较小|沿海开采油气|海水晒盐|开辟远洋航线|海洋调节气候，间接影响人们生产生活。
6.1|哪个气象符号常用三条水平线表示？|雾|雷阵雨|晴|小雪|教材图例中三条水平线表示雾，横卧的 8 表示霾。
6.3|某天最高气温 19℃，最低气温 −1℃，日较差为多少？|20℃|18℃|9℃|10℃|19 −（−1）＝20℃。
7.1|山脚海拔 500 米、气温 20℃，山顶海拔 2000 米，按教材估算山顶气温为多少？|11℃|8℃|17℃|29℃|海拔相差 1500 米，降温约 9℃。
7.3|读图，哪一季节当地高温和多雨同时出现？|北半球夏季|北半球冬季|北半球春季|北半球秋季|7 月附近气温曲线与降水柱都较高。|coldChart
7.4|赤道附近的刚果盆地，最典型的气候是哪一种？|热带雨林气候|地中海气候|温带季风气候|热带沙漠气候|刚果盆地赤道附近终年高温多雨。
8.1|某地出生率为 0.7%，死亡率为 1.0%。不考虑人口迁移，将出现什么情况？|人口自然减少|人口自然增加|人口维持不变|人口密度必然增大|自然增长率为 −0.3%，人口出现自然负增长。
8.2|以下哪一个区域人口通常比较稠密？|亚洲南部平原|青藏高原腹地|南极大陆内部|撒哈拉沙漠腹地|南亚平原水热条件较好，农业历史悠久，人口众多。`.split('\n').map(t=>{
 let [n,q,a,b,c,d,why,fig]=t.split('|'),[mi,si]=n.split('.').map(x=>+x-1)
 return {q,opts:[a,b,c,d],why,fig,mi,si}
})
const writing=[
 {title:'跨越半球的科考航线',fig:'examnet',intro:'读经纬网示意图，上北下南。北半球夏至日，考察队从 P 向 Q 航行。',mi:1,si:2,parts:[
 ['写出 P 点的经纬度，指出它与东西半球分界线的关系。',[[2,'经度为 160°E。'],[2,'纬度为 40°N。'],[2,'恰在东西半球分界线上。']]],
 ['判断 Q 点的南北半球与东西半球，并说明相对 P 的方位。',[[2,'30°N，位于北半球。'],[2,'170°E，位于西半球。'],[2,'Q 在 P 的东南方向。']]],
 ['这一天太阳直射哪里？P 点昼夜长短如何？',[[2,'直射北回归线（23.5°N）。'],[2,'昼长夜短，白昼为一年中最长。']]]]},
 {title:'山地研学路线设计',fig:'ridge',intro:'某地等高线图的比例尺为 1∶50 000。营地在 200 米等高线上，观测点在 600 米等高线上，两者图上直线距离为 6 厘米。',mi:3,si:3,parts:[
 ['写出相对高度和实地水平直线距离，列出计算过程。',[[2,'600 − 200 ＝ 400 米。'],[2,'6 × 50 000 ＝ 300 000 厘米。'],[2,'换算得 3 千米。']]],
 ['判读甲、乙的地形部位，选择最可能有小溪的一处并说明理由。',[[2,'甲为山谷，等高线向高值凸出。'],[2,'乙为山脊，等高线向低值凸出。'],[2,'甲处地势较两侧低，容易汇水形成小溪。']]],
 ['若湿润气流从南向北沿坡抬升，该坡的降水条件怎样？举一个数字地图应用。',[[2,'为迎风坡，气流抬升冷却，降水较多。'],[2,'例如叠加降雨与地形图层，识别可能积水的低洼地段。']]]]},
 {title:'气候如何影响聚落',fig:'chart',intro:'北半球某地位于 38°N 的大陆西岸。当地 1 月均温 10℃、降水 65 毫米，7 月均温 29℃、降水 3 毫米。河谷平原上有一座城镇，人口 48 万，面积 1200 平方千米。',mi:6,si:2,parts:[
 ['算出气温年较差，根据图中水热特征判断气候类型。',[[2,'29 − 10 ＝ 19℃。'],[2,'夏季炎热干燥。'],[2,'冬季温和多雨。'],[2,'结合纬度与大陆西岸位置，判断为地中海气候。']]],
 ['计算人口密度，并解释该地聚落沿河谷分布的两个原因。',[[2,'480 000 ÷ 1200 ＝ 400 人／平方千米。'],[2,'河谷平坦，利于建设或耕作。'],[2,'河流提供生产生活用水，也可答交通便利等合理因素。']]],
 ['如果迁到冬季严寒、降雪量大的地方，给出两条民居改建建议并解释。',[[2,'改为坡度较大的屋顶，让积雪滑落。'],[2,'加厚墙体或增加保温层，减少热量散失。']]]]}
]
const examMax=w=>sum(w.parts.flatMap(p=>p[1].map(a=>a[0])))
function score(){let e=state.exam;return e?sum(choicesExam.map((_,j)=>e.picks[j]===0?2:0)):0}
function subtotal(i){return sum(writing[i].parts.flatMap((p,k)=>p[1].map(([n],l)=>state.exam.check[i+'-'+k+'-'+l]?n:0)))}
function totalSub(){return sum(writing.map((_,j)=>subtotal(j)))}
function examSummary(){let e=state.exam
 return !e?'<p>还没有模拟考记录。</p>':e.running?'<p>模拟考正在计时。返回考场可继续。</p>':`<p>选择题 ${score()} / 50　·　${e.marked?'综合题自评 '+totalSub()+' / 50　·　合计 '+(score()+totalSub())+' / 100':'综合题待自评'}</p>`}
function examHome(){
 let e=state.exam
 if(e?.running)return examShow(e.at)
 if(e?.done)return examReview()
 screen('exam',`<div class="wrap course"><div class="panel examStart"><label>课后加练　/　原创模拟卷</label><h2>七年级地理期末模拟考</h2><div class="stats"><div><h2>60 分钟</h2><small>独立计时</small></div><div><h2>25 道选择</h2><small>每题 2 分</small></div><div><h2>3 道综合</h2><small>共 50 分</small></div><div><h2>100 分</h2><small>满分</small></div></div><p>建议选择题 20 分钟、综合题 35 分钟，最后 5 分钟检查。答题卡可随时跳转。开始后计时不会因离开页面而暂停，时间到自动交卷。重新打开时会按截止时间结算。</p><p>选择题自动评分，综合题需先写出答案，交卷后按得分点自评或请老师评阅。模拟考成绩单独记录。</p><div class="actions">${btn('开始模拟考','startExam()','primary','play') }${btn('查看考试安排','source(2)','ghost','file-text')}</div></div></div>`)
}
function startExam(){
 state.exam={running:true,end:Date.now()+3600000,picks:{},written:{},check:{},at:0,orders:choicesExam.map(()=>shuffle([0,1,2,3]))};save();examShow(0)
}
function examTick(){
 let t=Math.ceil((state.exam.end-Date.now())/1000)
 if(t<=0){submitExam(true);return}
 let el=$('#remain');if(el){el.textContent=tm(t);el.classList.toggle('urgent',t<300)}
}
function answered(i){
 let e=state.exam
 return i<25?e.picks[i]!=null:writing[i-25].parts.every((_,j)=>e.written[i+'-'+j]?.trim())
}
function answerMap(){
 let el=$('#answerMap'),e=state.exam
 el.innerHTML=Array.from({length:28},(_,i)=>btn(i+1,'examShow('+i+')',(i===e.at?'cur ':'')+(answered(i)?'filled':''))).join('')
 $('#left').textContent=Array.from({length:28},(_,i)=>+!answered(i)).reduce((n,m)=>n+m,0)
}
function examShow(at){
 let e=state.exam;if(!e.running)return examHome()
 e.at=at;save()
 let q=choicesExam[at],w=writing[at-25]
 screen('exam',`<div class="wrap course"><div class="examgrid"><div class="panel question">
 <div class="row between"><label>${at+1} / 28　${q?'单项选择 · 2 分':'综合题 · '+examMax(w)+' 分'}</label><b id="remain"></b></div>
 <h2>${q?q.q:w.title}</h2>
 ${q?`${q.fig?'<div class="qfig">'+figure(q.fig)+'</div>':''}<div class="options">${e.orders[at].map((n,k)=>btn('<em>'+'ABCD'[k]+'</em>'+q.opts[n],'pick('+n+')','option '+(e.picks[at]===n?'picked':''))).join('')}</div>`:`<p>${w.intro}</p><div class="qfig">${figure(w.fig)}</div>${w.parts.map(([text,rules],j)=>`<label class="written">（${j+1}）${text}（${sum(rules.map(a=>a[0]))} 分）<textarea placeholder="写下你的答案和推理过程" oninput="writePart(${j},this.value)">${esc(e.written[at+'-'+j]||'')}</textarea></label>`).join('')}`}
 <div class="under">${at?btn('上一题',`examShow(${at-1})`,'ghost','chevron-left'):'<span></span>'}${at<27?btn('下一题',`examShow(${at+1})`,'primary','','arrow-right'):btn('检查并交卷','askSubmit()','primary','send')}</div></div>
 <aside class="panel"><h3>答题卡</h3><small>点题号跳转 · 未答完 <b id="left"></b> 题</small><div id="answerMap"></div><small>绿色为已答完，白框为当前题</small>${btn('交卷','askSubmit()','ghost','send')}</aside></div></div>`);answerMap();examTick()
}
function pick(n){let e=state.exam;if(!e.running)return
 if(Date.now()>=e.end)return submitExam(true)
 e.picks[e.at]=n;save();answerMap()
 $$('.options button').forEach((b,j)=>b.classList.toggle('picked',e.orders[e.at][j]===n))
}
function writePart(j,s){let e=state.exam;if(e.running&&Date.now()<e.end){e.written[e.at+'-'+j]=s;save();answerMap()}}
function askSubmit(){pop('确认交卷？','<p>还有 '+$('#left').textContent+' 道题未答完。交卷后不能修改本次原答。</p><div class="actions">'+btn('继续检查','modal.close()','ghost')+btn('确认交卷','submitExam(false)','primary')+'</div>')}
function submitExam(auto){
 let e=state.exam;if(!e?.running)return
 e.running=false;e.done=true;e.auto=auto;save()
 if(view==='exam')examReview();else toast('模拟考时间已到，答卷已保存')
}
function examReview(){
 const e=state.exam
 screen('exam',`<div class="wrap course review"><div class="row between"><h2>模拟考评阅</h2>${btn('再考一次','askRetake()','ghost','refresh-cw')}</div>
 <div class="panel"><label>${e.auto?'到时自动交卷':'已交卷'}</label><h2 id="score"></h2><p>选择题已自动评分。请逐项核对综合题的原答与得分点，符合的打勾，最后确认自评分。</p></div>
 <div class="panel"><h3>选择题解析　·　点开查看</h3>${choicesExam.map((q,i)=>`<details><summary><b class="${e.picks[i]===0?'':'urgent'}">${i+1}. ${e.picks[i]===0?'✓':e.picks[i]==null?'未答':'×'}</b><span>${q.q}</span>${icon('chevron-down')}</summary>${q.fig?'<div class="qfig">'+figure(q.fig)+'</div>':''}<p>你的选择　${q.opts[e.picks[i]]??'未作答'}<br>正确答案　${q.opts[0]}<br>${q.why}</p>${btn('回看对应考点',`lesson(${q.mi},${q.si})`,'plain','book-open')}</details>`).join('')}</div>
 ${writing.map((w,i)=>`<div class="panel"><h3>${26+i}　${w.title}（${examMax(w)} 分）</h3><p>${w.intro}</p><div class="qfig">${figure(w.fig)}</div>${w.parts.map(([task,rules],j)=>{let ans=e.written[i+25+'-'+j]?.trim()
 return `<div class="rubric"><strong>${task}</strong><p>原答　${esc(ans||'未作答')}</p>${rules.map(([points,text],k)=>{let id=i+'-'+j+'-'+k;return `<label><input type="checkbox" ${!ans?'disabled':''} ${e.check[id]?'checked':''} onchange="credit('${id}',this.checked)">${text} （${points} 分）</label>`}).join('')}</div>`}).join('')}${btn('回看考点',`lesson(${w.mi},${w.si})`,'plain','book-open')}</div>`).join('')}
 <div class="row between panel"><strong id="mark"></strong>${btn('确认自评分','finalGrade()','primary','check')}</div></div>`)
 updateScore()
}
function updateScore(){let e=state.exam;$('#score').textContent='选择题 '+score()+' / 50　'+(e.marked?'总分 '+(score()+totalSub())+' / 100':'综合题待自评')
 $('#mark').textContent='综合题自评 '+totalSub()+' / 50'}
function credit(id,v){state.exam.check[id]=v;state.exam.marked=false;save();updateScore()}
function finalGrade(){state.exam.marked=true;save();updateScore();pop('本次模拟考　'+(score()+totalSub())+' 分',examSummary()+'<p>'+writing.map((w,i)=>w.title+'　'+subtotal(i)+' / '+examMax(w)).join('<br>')+'</p><div class="actions">'+btn('继续核对','modal.close()')+btn('查看诊断','report()','primary')+'</div>')}
function askRetake(){pop('重新考试？','<p>重新开始后将替换本次模拟卷记录，随堂题记录会保留。</p><div class="actions">'+btn('取消','modal.close()')+btn('重新考试','startExam()','primary')+'</div>')}
