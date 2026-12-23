const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)]
const rad=Math.PI/180, wrap=n=>((n+540)%360+360)%360-180, clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const coords=(lon,lat)=>[lon,lat].map((n,i)=>Math.abs(n).toFixed(Math.abs(n)%1===.5?1:0)+'°'+(Math.round(n)===0||Math.round(Math.abs(n))===180?'':(i?(n>0?'N':'S'):(n>0?'E':'W')))).join('  ·  ')
const hemis=(lon,lat)=>(lat>0?'北半球':lat<0?'南半球':'赤道')+'  /  '+(lon===-20||lon===160?'东西半球分界':lon>-20&&lon<160?'东半球':'西半球')
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
function icon(id,size=19){return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[id]||''}</svg>`}
function svg(inner,w=560,h=322){return `<svg class="diagram" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img">${inner}</svg>`}
function lbl(x,y,s,size=16,color='#dfedff',extra=''){return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle" ${extra}>${s}</text>`}
function line(x,y,a,b,c='#718ca9',w=1){return `<path d="M${x} ${y} L${a} ${b}" fill="none" stroke="${c}" stroke-width="${w}"/>`}
function circ(x,y,r,c){return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`}
function textures(key){
 return new Promise(resolve=>{
  let img=new Image()
  img.onload=()=>{const el=document.createElement('canvas');el.width=2048;el.height=1024
   const c=el.getContext('2d'); c.drawImage(img,0,0,2048,1024)
   resolve(c.getImageData(0,0,2048,1024).data)}
  img.src=A[key]
 })
}
const mapsLoaded=Promise.all(['earth','clouds'].map(textures))
function rotationControl(on){
 const label=on?'暂停地球自转':'开启地球自转'
 return `<button class="autoGlobe" title="${label}" aria-label="${label}">${icon(on?'pause':'play',16)}</button>`
}
function globeMarkup(mode='earth'){
 return `<div class="globe ${mode}"><canvas role="img" tabindex="0" aria-label="三维地球，用鼠标拖动或用方向键旋转"></canvas>${mode==='heroGlobe'?'':`<div class="aim"></div>`}</div>`
}
async function globe(root,mode='earth',lon=105,lat=24,update){
 const el=$('.globe canvas',root)
 if(!el)return
 const hero=mode==='heroGlobe',grid=['grid','zones','half','hunt'].includes(mode), spin=mode==='spin'
 const [tex,cloud]=await mapsLoaded
 if(!el.isConnected)return
 const ctx=el.getContext('2d')
 let solar=30,playing=(hero||spin)&&!reduce, frame=0,drag, last=0,blurTimer=0
 let playFrame=0,holdUntil=0,surface
 const heroSize=hero?clamp(Math.round(el.clientWidth*2),480,640):0
 function draw(low=false){
  const n=low?320:hero?heroSize:660,R=n/2
  if(el.width!==n)el.width=el.height=n
  // At a fixed viewing latitude, only the texture longitude changes on the home globe.
  const cache=hero&&!low
  if(cache&&!surface)surface={image:ctx.createImageData(n,n),map:new Float32Array(n*n*5)}
  const reuse=cache&&surface.lat===lat,map=cache&&surface.map
  const bitmap=cache?surface.image:ctx.createImageData(n,n),data=bitmap.data
  const cy=Math.cos(lat*rad),sy=Math.sin(lat*rad),sunLon=solar*rad
  const shift=lon*2048/360
  for(let j=0;j<n;j++){
   let y=1-(j+.5)/R,y2=1-y*y,u=Math.sqrt(y2)
   for(let i=Math.ceil(R*(1-u)-.5);i<R*(1+u)-.5;i++){
    const p=(j*n+i)*4,k=(j*n+i)*5
    let col,row,strength,haze,rim
    if(reuse){
     col=map[k];row=map[k+1];strength=map[k+2];haze=map[k+3];rim=map[k+4]
    }else{
     const x=(i+.5)/R-1,z=Math.sqrt(Math.max(0,y2-x*x))
     const l=Math.atan2(x,z*cy-y*sy),b=Math.asin(clamp(y*cy+z*sy,-1,1))
     col=l*1024/Math.PI+1024;row=Math.min(1023,Math.floor((.5-b/Math.PI)*1024))*2048
     const light=spin?Math.cos(l+lon*rad-sunLon)*Math.cos(b):grid?.67*z+.28:-.63*x+.52*y+.55*z
     strength=spin?(.105+.96*clamp(light*8+.45,0,1)):.115+1.08*Math.pow(clamp(light+.08,0,1),.67)
     haze=Math.pow(1-z,3)*(.28+Math.max(0,light));rim=Math.pow(1-z,12)*(.36+Math.max(0,light))
     if(cache){
      map[k]=col;map[k+1]=row;map[k+2]=strength;map[k+3]=haze;map[k+4]=rim
     }
    }
    const idx=(row+(Math.floor(col+shift)&2047))*4
    let r=tex[idx],g=tex[idx+1],bb=tex[idx+2],a=cloud[idx+3]/255*(hero?.82:grid?.13:.56)
    let water=bb>r*1.32&&bb>g*1.15, c=water?1:0
    data[p]=((r*1.16-c*15+2)*(1-a)+250*a)*strength+haze*72+rim*120
    data[p+1]=((g*1.18+c*27+12)*(1-a)+253*a)*strength+haze*172+rim*148+5
    data[p+2]=((bb*1.08+c*66+14)*(1-a)+255*a)*strength+haze*290+rim*198+14
    data[p+3]=255
   }
  }
  if(cache)surface.lat=lat
  ctx.putImageData(bitmap,0,0)
  function path(xx,yy,dx,dy,count,color,width){
   ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width*n/475;let moved=false
   for(let i=0;i<=count;i++){
    let lm=(xx+dx*i-lon)*rad,b=(yy+dy*i)*rad,cb=Math.cos(b),t=Math.cos(lm)*cb
    if(t*cy+Math.sin(b)*sy<0){moved=false;continue}
    let x=R+R*Math.sin(lm)*cb,y=R-R*(Math.sin(b)*cy-t*sy)
    if(moved)ctx.lineTo(x,y);else ctx.moveTo(x,y);moved=true
   }
   ctx.stroke()
  }
  if(grid||spin){
   if(grid){
    for(let j=-180;j<180;j+=30)path(j,-90,0,1,180,'#ffffff8c',1)
    for(let i=-60;i<=60;i+=30)path(-180,i,1,0,360,'#ffffff8c',1)
    path(0,-90,0,1,180,'#8bffeb',2.6)
    if(mode==='zones')for(let l of [-66.5,-23.5,23.5,66.5])path(-180,l,1,0,360,Math.abs(l)>30?'#9efbff':'#ffbf83',2.5)
    if(mode==='half')for(let l of [-20,160])path(l,-90,0,1,180,'#ff9863',4)
   }
   path(-180,0,1,0,360,'#ffe76c',2.4)
  }
  if(spin){
   const hour=(12+wrap(120-solar)/15+24)%24
   let meter=$('.solarTime',root)
   if(meter)meter.textContent='120°E 地方时 '+pad(Math.floor(hour))+' 时 '+pad(Math.floor(hour%1*60))+' 分'
   const phi=(120-lon)*rad
   if(Math.cos(phi)*cy>0){
    ctx.beginPath();ctx.arc(R+R*Math.sin(phi),R+R*Math.cos(phi)*sy,R*.033,0,Math.PI*2)
    ctx.lineWidth=R*.012;ctx.strokeStyle='#fff';ctx.fillStyle='#ff764b';ctx.fill();ctx.stroke()
   }
  }
  if(update)update(Math.round(lon),mode==='zones'&&Number.isInteger(lat*2)?lat:Math.round(lat))
 }
 function paint(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>draw(true));clearTimeout(blurTimer);blurTimer=setTimeout(()=>{if(el.isConnected&&!playing)draw()},120)}
 function loop(t){if(!playing||!el.isConnected)return
  if(hero){
   if(!last||drag||t<holdUntil||document.hidden||modal.open)last=t
   else if(t-last>=32){
    // One eastward turn per minute. Avoid jumping after a background tab resumes.
    lon=wrap(lon-360*Math.min(t-last,100)/60000);last=t;draw()
   }
  }else if(!document.hidden&&t-last>58){lon=wrap(lon-1.45);solar=wrap(solar-1.45);draw(true);last=t}
  playFrame=requestAnimationFrame(loop)
 }
 function toggle(v){let old=playing;playing=v
  let btn=$('[data-spin]',root);if(btn)btn.innerHTML=icon(v?'pause':'play')+(v?'暂停自转':'演示自转')
  if(hero){
   const control=$('.autoGlobe',root)
   control.title=v?'暂停地球自转':'开启地球自转'
   control.setAttribute('aria-label',control.title)
   control.innerHTML=icon(v?'pause':'play',16)
  }
  if(!old&&playing){last=0;playFrame=requestAnimationFrame(loop)}
  if(old&&!playing){cancelAnimationFrame(playFrame);draw()}
 }
 el.onpointerdown=e=>{if(!e.isPrimary)return;el.setPointerCapture(e.pointerId);if(!hero)toggle(false);drag=[e.clientX,e.clientY,lon,lat]}
 el.onpointermove=e=>{if(!drag||!e.isPrimary)return;let step=135/el.clientWidth
  lon=wrap(drag[2]-(e.clientX-drag[0])*step);lat=clamp(drag[3]+(e.clientY-drag[1])*step,-90,90);paint()}
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  if(!drag||!e.isPrimary)return
  drag=null;cancelAnimationFrame(frame);clearTimeout(blurTimer);holdUntil=performance.now()+450;draw()
 }
 el.onkeydown=e=>{let d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
  if(!d)return;e.preventDefault()
  if(hero)holdUntil=performance.now()+800;else toggle(false)
  lon=wrap(Math.round(lon)+d[0]*(e.shiftKey?1:5));lat=clamp(Math.round(lat)+d[1]*(e.shiftKey?1:5),-90,90)
  if(hero)draw();else paint()}
 root.point=(a,b)=>{toggle(false);if(spin){solar=wrap(120-a);lon=120;lat=0}else{lon=wrap(a);lat=b}draw()}
 $$('[data-point]',root).forEach(bt=>bt.onclick=()=>root.point(...bt.dataset.point.split(',').map(Number)))
 let btn=$(hero?'.autoGlobe':'[data-spin]',root);if(btn)btn.onclick=()=>toggle(!playing)
 draw();if(playing)playFrame=requestAnimationFrame(loop)
}
function terrain(root){
 let c=$('canvas',root),ctx=c.getContext('2d'),rot=-.23,angle=.72
 c.width=1100;c.height=700
 const H=(x,y)=>80+695*Math.exp(-(((x+.42)**2)/.145+(y*y)/.34))+515*Math.exp(-(((x-.4)**2)/.14+(y+.14)**2/.22))
 function render(){
  let ca=Math.cos(rot),sa=Math.sin(rot),sy=Math.sin(angle),cy=Math.cos(angle)
  ctx.clearRect(0,0,1100,700)
  function pt(i,j){let x=i/36,y=j/36,z=H(x,y),d=x*sa+y*ca
   return [550+(x*ca-y*sa)*(300/Math.max(1,sy*(Math.abs(ca)+Math.abs(sa))*.90)),340+d*(300/Math.max(1,sy*(Math.abs(ca)+Math.abs(sa))*.90))*sy-(z-320)*.48*cy,d,z]}
  let quads=[]
  for(let i=-36;i<36;i++)for(let j=-36;j<36;j++){
   let p=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)];quads.push(p)
  }
  quads.sort((a,b)=>a[0][2]-b[0][2])
  for(let p of quads){
   let h=p[0][3],s=(p[1][3]+p[3][3]-2*h)*.55*cy
   let col='hsl('+[166,157,139,85,47,35,26,20][Math.floor(h/100)]+' 44% '+(32+h/18+s)+'%)'
   ctx.beginPath();for(let v of p)ctx.lineTo(v[0],v[1]);ctx.closePath()
   ctx.fillStyle=ctx.strokeStyle=col;ctx.lineWidth=1.55;ctx.stroke();ctx.fill()
   for(let k=100;k<=700;k+=100){
    const cut=[]
    for(let i=0;i<4;i++){
     let a=p[i],b=p[(i+1)%4];if((a[3]<k)===(b[3]<k))continue
     let t=(k-a[3])/(b[3]-a[3]);cut.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])
    }
    if(cut.length===2){ctx.beginPath();ctx.moveTo(...cut[0]);ctx.lineTo(...cut[1]);ctx.lineWidth=3;ctx.strokeStyle='#15363c';ctx.stroke()}
   }
  }
 }
 const inputs=$$('input',root)
 const change=()=>{rot=+inputs[0].value*rad;angle=+inputs[1].value*rad;render()}
 inputs.forEach(it=>it.oninput=change)
 $$('button',root).forEach((b,i)=>b.onclick=()=>{inputs[0].value=i?0:-13;inputs[1].value=i?90:41;change()})
 let start
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,+inputs[0].value,+inputs[1].value]}
 c.onpointermove=e=>{if(!start)return;inputs[0].value=start[2]+(e.clientX-start[0])*.68;inputs[1].value=start[3]+(e.clientY-start[1])*.45;change()}
 c.onpointerup=c.onpointercancel=()=>start=null
 render()
}
const seasons=[['春分','3 月 21 日前后','赤道','昼夜大致等长'],['夏至','6 月 22 日前后','北回归线','昼最长，正午影子最短'],['秋分','9 月 23 日前后','赤道','昼夜大致等长'],['冬至','12 月 22 日前后','南回归线','昼最短，正午影子最长']]
function orbitFig(k,hide=false){
 const pts=[[280,55],[79,164],[280,273],[481,164]]
 return svg(`<defs><radialGradient id="sun"><stop stop-color="#fffde7"/><stop offset=".6" stop-color="#ffbe36"/><stop offset="1" stop-color="#fb7510"/></radialGradient></defs><ellipse cx="280" cy="164" rx="201" ry="109" stroke="#6999bd" stroke-width="2" stroke-dasharray="6 5" fill="none"/>${circ(280,164,59,'#ffaf2a15')}${circ(280,164,44,'url(#sun)')}${lbl(280,170,'太阳',17,'#743909')}${lbl(125,89,'↙',28,'#7af5dc')}${lbl(434,260,'↗',28,'#7af5dc')}`+
 pts.map(([x,y],i)=>`<g transform="translate(${x} ${y})">${i===k?'<circle r="44" fill="#66ffdd15" stroke="#6fffe2" stroke-width="2"/>':''}${circ(0,0,30,'#277adb')}<path d="M0 -30A30 30 0 0 0 0 30Z" fill="#071737bb" transform="rotate(${[23.5,0,203.5,180][i]})"/><g transform="rotate(23.5)">${line(0,-46,0,46,'#f9f9fc',2)}${line(-30,0,30,0,'#ffe278',2)}${lbl(0,-46,'N',12)}</g>${lbl(i===3?-73:76,7,hide?'甲乙丙丁'[i]:seasons[i][0],19,i===k?'#65ffdc':'white')}</g>`).join(''))
}
