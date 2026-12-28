// A section view uses the very same transect and contour interval as the map.
function profileF(m,k,r){
 const {len,start,rise}=m.transect
 const x=60+len[0]/5,y=245-rise*.47
 const pos=k===1?540-len[1]*r/500:60+len[0]*r/500
 const high=245-rise*.47*r/100
 const walker=`<g transform="translate(${pos} ${high-4}) scale(${k===1?-1:1} 1)">${pathF('M-9 -3L0 -17L9 -5M0 -17L2 -34',inkF,5)+pathF('M-8 -31V-19',rustF,7)+pathF('M-3 -20L2 -32L11 -23L15 -27','#e57424',5)+dotF(4,-41,6,inkF)+pathF('M-3 -43Q3 -54 10 -44H14',rustF,3,'#ffb32b')+pathF('M16 -30L12 -3',inkF,2)}</g>`
 return boxF(0,0,600,360,'#e6f3ed')+pathF(`M60 245L${x} ${y} 540 245Z`,'#7caa72',3,'#afcd93')+
 seriesF(3,j=>pathF(`M60 ${245-j*rise*.47/3}H540`,'#62785a',1,'none','stroke-dasharray="5 8"'))+
 pathF(`M${x} ${y-43}v43M${x} ${y-43}l29 8 -29 8Z`,rustF,2,'#f88c31')+
 pathF(`M${x} ${y}V245`,'#628661',2,'none','stroke-dasharray="4 6"')+
 txtF(305,37,'观测点海拔 '+(start+rise)+' 米',18)+
 seriesF(2,i=>{
  const a=i?540:60
  return pickF(i,pathF(`M${a} 245L${x} ${y}`,'transparent',38)+pathF(`M${a} 245L${x} ${y}`,i===k?rustF:inkF,4,'none','stroke-dasharray="9 5"')+txtF(a,276,twoF[i]+'线',17)+txtF((a+x)/2,285,len[i]+' 米',16))
 })+(k==null?'':walker)+txtF(300,331,'水平距离　·　纵向比例已放大',16)
}
function renderPlot(d,m){
 return d.profile?profileF(m,d.picked,d.percent??50):m.draw(d.picked)
}
function sectionTool(d){
 if(d.i!==0)return ''
 return `<div class="toolF"><button class="backF" onclick="flipProfile()">${icon('layers',17)}${d.profile?'切回等高线':'切开山体 · 试走剖面'}</button>
 ${d.profile?`<input type="range" min="0" max="100" step="10" aria-label="上山进度" value="${d.percent??50}" oninput="walkF(+this.value)">`:''}</div>`
}
function flipProfile(){
 const d=draftF();d.profile=!d.profile
 if(d.profile&&d.picked==null)d.picked=0
 showTrip(false)
}
function walkF(v){
 const d=draftF()
 d.percent=v
 instrument(d.picked)
}
function zoomF(){
 const d=draftF(),m=mission(d.i,d.v)
 pop(d.profile?'雪岭地形剖面':m.fig,`<div class="zoomF"><svg id="zoomPlot" viewBox="0 0 600 360">${renderPlot(d,m)}</svg></div><p id="zoomRead">${measureF(d,m)}</p><div class="row">${btn('缩放图表',"document.querySelector('.zoomF').classList.toggle('largeF')",'ghost','zoom-in')}${btn('回到任务','modal.close()','primary','arrow-left')}</div>`,true)
}
