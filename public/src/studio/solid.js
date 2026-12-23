// Orthographic modelling and ordered vector rendering. Coordinates in model units.
// Objects remain editable as separate named meshes in the Wavefront export.
import {file,sheet,grid,label,right,mid,grad,line,clamp} from './kit.js'
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
const unit=v=>{const l=Math.hypot(...v)||1;return v.map(t=>t/l)}
const normal=([a,b,c])=>unit(cross(sub(b,a),sub(c,a)))
const rad=a=>a*Math.PI/180
const fl=v=>+v.toFixed(3)
const px=v=>Math.round(v*100)/100
const eps=1e-6
const shade=(c,t)=>'#'+c.slice(1).match(/../g).map(h=>Math.round(clamp(parseInt(h,16)*t,0,255)).toString(16).padStart(2,'0')).join('')
export function solid(){
 const faces=[]
 const face=(name,points,color)=>{
  const n=normal(points)
  if(dot(n,n)>.99)faces.push({name,points,n,color})
 }
 const box=(name,x,y,z,w,d,h,c)=>{
  if(Math.min(w,d,h)<=eps)return
  const a=[x,y,z],b=[x+w,y,z],j=[x+w,y+d,z],k=[x,y+d,z]
  const e=[x,y,z+h],f=[x+w,y,z+h],g=[x+w,y+d,z+h],i=[x,y+d,z+h]
  ;[[a,k,j,b],[e,f,g,i],[a,b,f,e],[b,j,g,f],[j,k,i,g],[k,a,e,i]].forEach(p=>face(name,p,c))
 }
 // Ring with optional rectangular outside makes true bores in rectangular stock.
 const ring=(name,x,y,z,r,h,color,inside=0,steps=32,outer=null,top=r,axis='z')=>{
  const at=(u,v,w)=>axis==='x'?[x+w,y+u,z+v]:axis==='y'?[x+v,y+w,z+u]:[x+u,y+v,z+w]
  function point(i,isIn,up){
   const a=i*Math.PI*2/steps,t=up?h:0,rr=isIn?inside:up?top:r
   let u=Math.cos(a)*rr,v=Math.sin(a)*rr
   if(outer&&!isIn){
    const scale=Math.min((u>=0?outer[1]:-outer[0])/(u||eps),(v>=0?outer[3]:-outer[2])/(v||eps))
    u*=scale;v*=scale
   }
   return at(u,v,t)
  }
  const indices=Array.from({length:steps},(_,i)=>i)
  if(outer)for(const u of [-outer[0],outer[1]])for(const v of [-outer[2],outer[3]])indices.push(((Math.atan2(v,u)/Math.PI/2+1)%1)*steps)
  const ids=indices.sort((a,b)=>a-b).filter((t,i,a)=>!i||Math.abs(t-a[i-1])>eps)
  for(let k=0;k<ids.length;k++){
   const i=ids[k],j=ids[(k+1)%ids.length]
   const a=point(i,false,false),b=point(j,false,false),c=point(j,false,true),d=point(i,false,true)
   face(name,[a,b,c,d],color)
   if(inside>0){
    const e=point(i,true,false),f=point(j,true,false),g=point(j,true,true),l=point(i,true,true)
    face(name,[e,l,g,f],shade(color,.84));face(name,[d,c,g,l],color);face(name,[b,a,e,f],color)
   }else{
    face(name,[d,c,at(0,0,h)],color);face(name,[b,a,at(0,0,0)],color)
   }
  }
 }
 function open(name,x,y,z,w,d,h,t,c,bottom=true){
  if(bottom)box(name+'_bottom',x,y,z,w,d,t,c)
  const off=bottom?t:0
  box(name+'_front',x,y,z+off,w,t,h-off,c);box(name+'_back',x,y+d-t,z+off,w,t,h-off,c)
  box(name+'_left',x,y+t,z+off,t,d-2*t,h-off,c);box(name+'_right',x+w-t,y+t,z+off,t,d-2*t,h-off,c)
 }
 // Written out only when somebody saves the file. Turning a model on screen never needs this text.
 const obj=(filename,notes='')=>({...file(filename+'.obj','','text/plain;charset=utf-8'),get body(){return wavefront(notes)}})
 function wavefront(notes){
  const lines=['# GUOWEN TECH | independent design study | millimetres','# Sample geometry only. No production approval.','# '+notes.replace(/\n/g,' ')]
  const index=new Map(),groups=new Map()
  for(const {name,points,color} of faces){
   if(!groups.has(name))groups.set(name,[])
   const pts=points.map(p=>{
    const key=p.map(fl).join(' ')
    if(!index.has(key)){
     index.set(key,index.size+1)
     lines.push('v '+key+' '+color.slice(1).match(/../g).map(v=>fl(parseInt(v,16)/255)).join(' '))
    }
    return index.get(key)
   })
   groups.get(name).push('f '+pts.join(' '))
  }
  for(const [name,g] of groups)lines.push('o '+name,...g)
  return lines.join('\n')+'\n'
 }
 return {faces,box,face,open,ring,obj}
}
function ordered(faces){
 if(faces.length<2)return faces
 // For very detailed objects choose an approximately central separating plane.
 const f=faces[Math.floor(faces.length/2)],plane=dot(f.n,f.points[0]),near=[],far=[],same=[]
 for(const g of faces){
  const p=g.points,d=p.map(q=>dot(f.n,q)-plane),a=d.some(x=>x>eps),b=d.some(x=>x< -eps)
  if(!a&&!b)same.push(g)
  else if(!a)far.push(g)
  else if(!b)near.push(g)
  else{
   const pos=[],neg=[]
   p.forEach((q,i)=>{
    const j=(i+1)%p.length
    if(d[i]>=-eps)pos.push(q)
    if(d[i]<=eps)neg.push(q)
    if(d[i]*d[j]<0&&Math.min(Math.abs(d[i]),Math.abs(d[j]))>eps){
     const t=d[i]/(d[i]-d[j]),u=q.map((v,k)=>v+(p[j][k]-v)*t)
     pos.push(u);neg.push(u)
    }
   })
   if(pos.length>=3)near.push({...g,points:pos})
   if(neg.length>=3)far.push({...g,points:neg})
  }
 }
 return ordered(far).concat(same,ordered(near))
}
export function render(m,camera,{name,figure='01',caption='',dark=false,paper,guide=true,marks=[],az=32,el=29,maxWidth=724,maxHeight=385}){
 const a=rad(az+(camera?.a||0)),e=rad(clamp(el+(camera?.e||0),3,85))
 const u=[Math.cos(a),Math.sin(a),0],v=[-Math.sin(a)*Math.sin(e),Math.cos(a)*Math.sin(e),Math.cos(e)],w=cross(u,v)
 const project=p=>[dot(p,u),-dot(p,v)]
 const P=m.faces.flatMap(f=>f.points.map(project))
 const [l,t]=[0,1].map(i=>Math.min(...P.map(p=>p[i]))),[r,b]=[0,1].map(i=>Math.max(...P.map(p=>p[i])))
 const s=Math.min(maxWidth/(r-l||1),maxHeight/(b-t||1))
 const screen=p=>project(p).map((n,i)=>px((n-(i?t+b:l+r)/2)*s+(i?262:450)))
 const polys=ordered(m.faces.filter(f=>dot(w,f.n)>.00001))
 let defs=grad('surface',paper||(dark?['#142b49','#071425']:['#ecf3fa','#c5d6e6']))+'<radialGradient id="ground"><stop stop-color="#011830" stop-opacity=".36"/><stop offset="1" stop-color="#11253e" stop-opacity="0"/></radialGradient>'
 const inks=new Map()
 const art=polys.map(({points,n,color})=>{
  const key=shade(color,.68+.31*dot(n,[-.36,-.32,.88])+.09*Math.max(0,dot(n,[.44,.18,.7])))
  if(!inks.has(key)){
   const id='ink'+inks.size
   inks.set(key,id);defs+=grad(id,[shade(key,1.07),shade(key,.92)],true).replace('x2="1"', 'x2="900" gradientUnits="userSpaceOnUse"')
  }
  return `<polygon points="${points.map(q=>screen(q).join(',')).join(' ')}" fill="url(#${inks.get(key)})" stroke="${key}" stroke-width=".8" stroke-linejoin="round"/>`
 }).join('')
 const ink=dark?'#b9d9f7':'#364c63',ink2=dark?'#74dafa':'#335d80'
 let notes=''
 if(!(camera?.a||camera?.e))for(const [p,tx,ty,tag] of marks){
  const [x,y]=screen(p)
  notes+=line(x,y,tx,ty-6,ink2,1.4)+`<circle cx="${x}" cy="${y}" r="5" fill="${ink2}" stroke="white" stroke-width="1.5"/>`+label(tx+(tx>450?9:-9),ty,tag,18,ink,600,tx>450?'start':'end')
 }
 const scene=(guide?grid(36,ink,.085):'')+`<ellipse cx="450" cy="${267+(b-t)*s*.42}" rx="${(r-l)*s*.56}" ry="${(b-t)*s*.17}" fill="url(#ground)"/>`+art+notes+
 label(31,43,name,22,ink,650)+right(867,42,figure,19,ink,550)+mid(450,506,caption,21,ink,550)
 return sheet(name,scene,'url(#surface)',defs)
}

