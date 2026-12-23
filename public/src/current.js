// Ribbon in projected coordinates. Render its fine strands once. The second
// transparent canvas only redraws moving packets, never the full particle field.
export function mountCurrent(host){
 const base=host.querySelector('canvas'),layer=host.querySelector('canvas+canvas')
 const field=base.getContext('2d'),live=layer.getContext('2d')
 if(!field||!live)return ()=>{}
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 let w,h,fx,fy,dpr,t=0,raf,job,prev=0,onscreen=true,playing=!media.matches
 const {sin,cos,exp,pow,PI}=Math
 const packets=[],turn=2*PI
 let seed=2
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 function point(x,v,type){
  // Two interference bands with opposite depth. Their folds share a caustic.
  const gain=1/(1+exp(-13*(x-.47)))
  const kneel=exp(-((x-.79)**2)/.033)
  const phase=(x-.56)*6.2+v*1.44
  let y=.715-.53*exp(-((x-.86+.099*v)**2)/.029)
  y+=gain*(.10*sin(phase*2.2+1.55*v)+v*.155+.035*v*v)-.055*cos(x*7+v)
  if(type===1)y=.88-.46*exp(-((x-.78-.15*v)**2)/.047)+.16*sin((x-.55)*8+v*.68)+.089*v+.09*cos(x*5+v)
  if(type===2)y=.88-.39*exp(-((x-.64-.085*v)**2)/.022)+.105*v+.046*sin(x*11+v*5)+.1*cos(x*5+v)
  return [x*fx,y*fy,(.68+.32*cos(v*4+x*12))*(.43+.57*kneel)]
 }
 function fog(ctx,x,y,r,rgb,a,s=1){
  ctx.save();ctx.translate(x,y);ctx.scale(1,s)
  const g=ctx.createRadialGradient(0,0,0,0,0,r)
  g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)')
  ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()
 }
 function paint(){
  cancelAnimationFrame(job)
  seed=1543
  const box=host.getBoundingClientRect()
  w=Math.max(box.width,1);h=Math.max(box.height,1)
  dpr=Math.min(2,devicePixelRatio,3000/w)
  fx=w;fy=h
  for(const ctx of [field,live]){
   ctx.canvas.width=Math.round(w*dpr);ctx.canvas.height=Math.round(h*dpr)
   ctx.scale(dpr,dpr)
  }
  packets.length=0
  field.globalCompositeOperation='lighter'
  fog(field,.766*w,.47*h,.4*w,'0,59,154',.28,.87)
  fog(field,.87*w,.32*h,.195*w,'0,128,240',.17,1)
  fog(field,.58*w,.69*h,.23*w,'14,61,190',.26,.72)
  const fact=Math.min(1.35,w/1360)
  // Set each colour once and vary only its strength. A new colour string for every one of the
  // 90,000 points kept phones frozen for seconds.
  field.fillStyle='rgb(132,205,255)'
  for(let n=0;n<1550*fact;n++){
   const x=rand()*w,y=rand()*h
   const r=(rand()**3*1.2+.26)*fact
   field.globalAlpha=rand()*.38;field.fillRect(x,y,r,r)
  }
  field.globalAlpha=1
  // The strands go down over several frames, so the page answers from the first moment.
  const steps=weave(fact),work=()=>{
   const until=performance.now()+(media.matches?1e4:12)
   while(performance.now()<until)if(steps.next().done)return
   job=requestAnimationFrame(work)
  }
  work()
 }
 function* weave(fact){
  for(const [type,rows,cols] of [[2,45,210],[1,70,250],[0,125,310]]){
   for(let i=0;i<rows;i++){
    const v=i/(rows-1)*2-1,vv=v+(rand()-.5)*.006
    const strong=i%12===0
    const tint=type===0&&v<-.05?'60,209,255':type===2?'37,98,252':'39,135,255'
    const energy=.52+.48*pow(cos(v*3.9+1.25),2)
    field.beginPath()
    let first=true
    const dx=(.988-.16)/cols
    for(let j=0;j<=cols;j++){
     const u=.2+j*dx+rand()*.00034
     const [x,y]=point(u,vv,type)
     if(first){field.moveTo(x,y);first=false}else field.lineTo(x,y)
    }
    field.lineWidth=(strong?.82:.55)*fact
    field.strokeStyle='rgba('+tint+','+(energy*(strong?.47:.18)*(type===2?.55:1))+')'
    field.stroke()
    field.fillStyle='rgb('+tint+')'
    for(let j=0;j<cols;j++){
     const u=.2+j*dx+vv*.008
     const [x,y,light]=point(u,vv,type)
     const z=(.3+rand()*.96)*fact*(type===2?.7:1)
     field.globalAlpha=.14+.82*light*energy
     field.fillRect(x,y,z,z)
     if(rand()<.42){
      const q=rand()**3
      field.globalAlpha=rand()*.56
      field.fillRect(x+(rand()-.5)*11,y+q*(rand()-.5)*h*.31,z,z)
     }
     field.globalAlpha=1
     if(rand()<.004)fog(field,x,y,(rand()*32+5)*fact,tint,.11)
    }
    yield
   }
  }
  // Network nodes on a sparse interleaved mesh.
  const nodes=[]
  for(let i=0;i<156;i++){
   const u=.36+rand()*.67
   const [x,y]=point(u,rand()*2.1-1.1,i%2)
   const node=[x,y+(rand()-.52)*.42*h]
   field.beginPath()
   for(const n of nodes)if(Math.hypot(node[0]-n[0],node[1]-n[1])<w*.077){
    field.moveTo(...node);field.lineTo(...n)
   }
   field.lineWidth=.59;field.strokeStyle='rgba(100,189,255,.19)';field.stroke()
   const size=(rand()**3*2.6+.5)*fact
   fog(field,...node,size*6,'32,162,255',.58)
   field.fillStyle='rgba(158,234,255,.8)';field.beginPath();field.arc(...node,size*.73,0,turn);field.fill()
   nodes.push(node)
   if(i%8===0)yield
  }
  for(let i=0;i<145;i++)packets.push({x:rand(),v:rand()*2-1,mode:i%5===0?2:i%3===0?1:0,s:.022+rand()*.056,l:rand()**3})
  draw()
 }
 function draw(){
  live.clearRect(0,0,w,h);live.globalCompositeOperation='lighter'
  for(const p of packets){
   const u=.26+(p.x+t*p.s)%.79
   const [x,y]=point(u,p.v,p.mode)
   const [a,b]=point(u-.004-.016*p.l,p.v,p.mode)
   const r=(.6+p.l*1.6)*Math.min(1.25,w/1150)
   const beam=live.createLinearGradient(a,b,x,y)
   beam.addColorStop(0,'rgba(33,158,255,0)');beam.addColorStop(1,'rgba(118,235,255,.88)')
   live.strokeStyle=beam;live.lineWidth=r*.67;live.beginPath();live.moveTo(a,b);live.lineTo(x,y);live.stroke()
   if(p.l>.2)fog(live,x,y,11*r,'43,161,255',.33)
   live.fillStyle='#c3faff';live.beginPath();live.arc(x,y,r*.85,0,turn);live.fill()
  }
 }
 function animate(now){
  if(now-prev>32){t+=Math.min(80,now-prev)/1000;prev=now;draw()}
  raf=requestAnimationFrame(animate)
 }
 function sync(){
  cancelAnimationFrame(raf)
  host.closest('main')?.classList.toggle('flow-still',!playing)
  const btn=document.querySelector('[data-motion]')
  if(btn){btn.setAttribute('aria-label',playing?'暂停动效':'播放动效');btn.setAttribute('title',btn.getAttribute('aria-label'))}
  if(playing&&onscreen&&!document.hidden)raf=requestAnimationFrame(animate)
 }
 const resize=new ResizeObserver(()=>{
  // Sizes are fractions of a pixel, so compare like with like or everything is drawn twice.
  const box=host.getBoundingClientRect()
  if(Math.abs(w-box.width)>.5||Math.abs(h-box.height)>.5)paint()
 })
 const io=new IntersectionObserver(entries=>{onscreen=entries.some(e=>e.isIntersecting);sync()})
 const change=()=>{playing=!media.matches;sync()}
 media.addEventListener('change',change)
 document.querySelector('[data-motion]').onclick=()=>{playing=!playing;sync()}
 document.addEventListener('visibilitychange',sync)
 resize.observe(host);io.observe(host);paint();sync()
 return ()=>{resize.disconnect();io.disconnect();cancelAnimationFrame(raf);cancelAnimationFrame(job);media.removeEventListener('change',change);document.removeEventListener('visibilitychange',sync);document.querySelector('main')?.classList.remove('flow-still')}
}
