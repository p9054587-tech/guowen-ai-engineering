// Homepage cards take turns. Only cards that are on screen play, one at a time,
// so a phone with a single column behaves the same as a wide desktop.
import {screen} from './player.js'
import {clamp} from './ease.js'
import {icon} from '../common.js'
const OPEN=1.4
export function mountTour(root,button){
 const cards=[...root.querySelectorAll('[data-live]')],media=matchMedia('(prefers-reduced-motion:reduce)')
 const visible=new Set()
 let playing=!media.matches,at=-1,held=false,ticket=0,raf=0,layer,film,view,t=0,last=0,shown=0,cost=0,dead=false
 function clear(){
  cancelAnimationFrame(raf);raf=0;ticket++
  cards[at]?.closest('.impact').classList.remove('is-live')
  const old=layer;layer=null
  if(old)media.matches?old.remove():old.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'}).finished.then(()=>old.remove(),()=>old.remove())
 }
 async function open(i){
  clear();at=i
  const host=cards[i],mine=ticket,card=host.closest('.impact')
  let next
  try{const {filmOf}=await import('./works.js');next=await filmOf(+host.dataset.live).prepare()}catch{return}
  if(dead||mine!==ticket)return
  film=next;t=OPEN;layer=document.createElement('div');layer.className='show-layer show-preview'
  const r=host.getBoundingClientRect(),size={w:r.width,h:r.height}
  host.append(layer);view=screen(layer,'pv');view.dress(film,{x:0,y:0,...size},size);view.paint(t)
  card.classList.add('is-live')
  if(!media.matches)layer.animate([{opacity:0},{opacity:1}],{duration:320})
  last=performance.now();raf=requestAnimationFrame(draw)
 }
 function draw(now){
  raf=requestAnimationFrame(draw)
  const dt=Math.min(.3,Math.max(0,(now-last)/1000));last=now;t+=dt
  if(t>=film.dur){if(held)t=0;else return forward()}
  if(now-shown<clamp(cost*1.7,12.5,90))return
  shown=now
  const a=performance.now();view.paint(t);cost=cost*.9+(performance.now()-a)*.1
  layer.parentNode.style.setProperty('--k',((t-OPEN)/(film.dur-OPEN)).toFixed(3))
 }
 function forward(){
  const n=cards.length,next=cards.map((_,i)=>(at+1+i)%n).find(i=>visible.has(cards[i]))
  if(next===undefined||!playing||document.hidden)return clear()
  open(next)
 }
 function face(){button.setAttribute('aria-label',playing?'暂停作品演示':'播放作品演示');button.innerHTML=icon(playing?'pause':'play',15)+(playing?'暂停':'播放')}
 // A half-hidden card is not worth watching.
 const watch=new IntersectionObserver(list=>{
  for(const e of list)e.intersectionRatio>.6?visible.add(e.target):visible.delete(e.target)
  if(!playing)return
  if(at<0||!layer||!visible.has(cards[at]))forward()
 },{threshold:[0,.6,.61]})
 cards.forEach((host,i)=>{
  watch.observe(host)
  const link=host.closest('a')
  const take=()=>{held=true;if(i!==at||!layer)open(i)}
  const leave=()=>{held=false;if(!playing)clear()}
  // Pointing at a card is a request to see it move, even while the tour is paused.
  link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!media.matches)take()})
  link.addEventListener('pointerleave',leave)
  link.addEventListener('focus',()=>{if(link.matches(':focus-visible')&&!media.matches)take()})
  link.addEventListener('blur',leave)
 })
 const wake=()=>{if(document.hidden)clear();else if(playing)forward()}
 document.addEventListener('visibilitychange',wake)
 button.onclick=()=>{playing=!playing;face();playing?forward():clear()}
 face()
 return ()=>{dead=true;clear();watch.disconnect();document.removeEventListener('visibilitychange',wake)}
}
