// Three pages that play by themselves: what we can do, what we have made, how we deliver.
import {icon,esc,rememberPage,$,$$} from '../common.js'
import {simple} from '../capabilities.js'
import {offers,byOffer,rangeText,duration} from '../../data/offers.js'
import {ability} from './ability.js'
import {delivery} from './delivery.js'
import {mountPlayer,phrases} from './player.js'
const cost='预算只含单项试点工程，软件许可、模型用量与硬件另计。'
const parts={
 ability:{href:'#show',tab:'能做什么',title:'五种能力，看它们怎么干活',more:[['五类工程的范围与预算','#solutions'],['26 项专项服务','#services']],note:'画面里的单据和数字都是示例。'+cost},
 works:{href:'#show?part=works',tab:'做过的作品',title:'40 件自研作品，逐件演示',more:[['按行业查找','#cases'],['按业务看 15 个专题','#cases?view=sets']],note:'题目来自公开业务资料，作品由国文自研，数据为模拟，不代表这些企业是国文客户。'},
 delivery:{href:'#show?part=delivery',tab:'怎么交付',title:'72 小时试点，一步步看',more:[['试点与验收标准','#delivery?part=pilot'],['数据与权限','#delivery?part=data']],note:'以一张送货单为例，单据和数字都是示例。'}
}
const kinds=[['三维模型','三维模型'],['工程图台','图纸场景'],['服务网站','服务网站'],['业务工具','业务工具']]
// The line under each title says what the customer ends up holding.
const under=(part,f)=>part==='works'?f.note+'，国文自研样例，模拟数据':part==='delivery'?'72 小时试点，以送货单为例':simple[f.id][1]
const target=(part,f)=>f.link||['看范围与预算','#solutions?solution='+f.id]
const price=f=>{const o=byOffer(f.id);return `<b>首期 ${rangeText(o.range)}</b><span>${duration(o.weeks)}</span>`}
const controls=`<button type="button" class="show-toggle" data-toggle>${icon('pause',22)}${icon('play',20)}</button>`
const chapters=films=>`<div class="show-chapters" data-strip role="group" aria-label="选择片段">${films.map((f,i)=>`<button type="button" data-go="${i}"><span>${esc(f.name)}</span><i></i></button>`).join('')}</div>`
const thumbs=films=>`<div class="show-thumbs" data-strip data-thumbs="1" role="group" aria-label="选择作品">${films.map((f,i)=>`<button type="button" data-go="${i}" data-kind="${kinds.findIndex(k=>k[0]===f.kind)}" aria-label="${esc(f.name)}" title="${esc(f.name)}"><img src="${f.thumb}" width="900" height="540" alt="" loading="lazy" decoding="async"><i></i></button>`).join('')}</div>`
const chips=films=>`<div class="show-kinds" data-chips role="group" aria-label="按类型播放"><button type="button" data-kind-of="" aria-pressed="true">全部 ${films.length}</button>${kinds.map(([k,name])=>`<button type="button" data-kind-of="${k}" aria-pressed="false">${name} ${films.filter(f=>f.kind===k).length}</button>`).join('')}<a class="inline" href="#cases">按行业查找</a></div>`
const words=(part,films)=>`<details class="show-words"><summary>文字版</summary><ol>${films.map(f=>`<li><h3><a href="${target(part,f)[1]}">${esc(f.title)}</a></h3><p>${f.cues.map(c=>esc(c[1])).join('')}</p></li>`).join('')}</ol></details>`
function reel(part,films){
 const p=parts[part]
 return `<section class="show show-${part}" data-show aria-labelledby="show-title">
 <h1 class="sr-only" id="show-title">${p.title}</h1>
 <div class="show-stage" data-stage aria-hidden="true" inert></div>
 <div class="show-head"><h2 data-title></h2><p data-note></p></div>
 <div class="show-side"><nav aria-label="演示片">${Object.entries(parts).map(([k,v])=>`<a href="${v.href}"${k===part?' aria-current="page"':''}>${v.tab}</a>`).join('')}</nav><button type="button" class="show-full" data-full aria-label="全屏观看" title="全屏" hidden>${icon('zoom',19)}</button></div>
 ${part==='works'?chips(films):''}
 <div class="show-free" data-free></div>
 <p class="show-cue" data-cue></p>
 <div class="show-bar">${controls}${part==='works'?thumbs(films):chapters(films)}${part==='ability'?'<span class="show-price" data-price></span>':''}<a class="btn accent" data-link href="${target(part,films[0])[1]}">${target(part,films[0])[0]}</a></div>
 </section>
 <section class="wrap show-more"><nav aria-label="继续了解">${p.more.map(([t,h])=>`<a class="inline" href="${h}">${t}</a>`).join('')}</nav><p>${p.note}</p>${words(part,films)}</section>`
}
export async function show(q){
 const part=['works','delivery'].includes(q.get('part'))?q.get('part'):'ability'
 const films=part==='works'?(await import('./works.js')).works:part==='delivery'?delivery:ability
 const start=Math.max(0,films.findIndex(f=>f.id===(part==='works'?q.get('case'):q.get('scene'))))
 return {html:reel(part,films),title:parts[part].tab,active:parts[part].href.slice(1),bind:()=>bindReel(part,films,start)}
}
function bindReel(part,films,start){
 const root=$('[data-show]'),full=$('[data-full]',root)
 const player=mountPlayer(root,films,{start,keys:true,onScene:f=>caption(root,part,f),onMove:f=>{
  // The address follows the film, so coming back from a work returns to that work.
  const q=new URLSearchParams(part==='ability'?{}:{part});q.set(part==='works'?'case':'scene',f.id)
  rememberPage('#show?'+q)
 }})
 root.player=player
 $$('[data-kind-of]',root).forEach(b=>b.onclick=()=>{
  const k=b.dataset.kindOf
  $$('[data-kind-of]',root).forEach(n=>n.setAttribute('aria-pressed',String(n===b)))
  $$('[data-go]',root).forEach(n=>{n.hidden=!!k&&films[n.dataset.go].kind!==k})
  player.only(films.map((f,i)=>i).filter(i=>!k||films[i].kind===k))
 })
 if(document.fullscreenEnabled&&root.requestFullscreen){
  full.hidden=false
  full.onclick=()=>document.fullscreenElement?document.exitFullscreen():root.requestFullscreen().catch(()=>{full.hidden=true})
 }
 return ()=>{if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});player.stop()}
}
function caption(root,part,f){
 const [label,href]=target(part,f),link=$('[data-link]',root)
 $('[data-title]',root).textContent=f.title;$('[data-note]',root).innerHTML=phrases(under(part,f))
 link.textContent=label;link.href=href
 if(part==='ability')$('[data-price]',root).innerHTML=price(f)
}
// The homepage carries the first film in place of five blocks of text, and the pilot in a smaller window.
export const teaser=()=>`<section class="show show-home" id="work" data-show aria-labelledby="work-title">
 <div class="show-stage" data-stage aria-hidden="true" inert></div>
 <div class="show-head"><h2 id="work-title">企业 AI 能做哪五件事</h2><p data-note></p></div>
 <div class="show-side"><a class="inline" href="#show">放大连续播放</a></div>
 <div class="show-free" data-free></div>
 <p class="show-cue" data-cue></p>
 <div class="show-bar">${controls}<div class="show-chapters" data-strip role="group" aria-label="选择能力">${ability.map((f,i)=>`<button type="button" class="offer-chapter" data-go="${i}" aria-label="${esc(offers[i].name)}"><span>${esc(f.name)}</span><i></i></button>`).join('')}</div><span class="show-price" data-price></span><a class="btn accent" data-link href="#solutions?solution=data">看范围与预算</a></div>
 </section>
 <section class="wrap show-more show-next"><nav aria-label="先做一件也可以"><a class="inline" href="#solutions">对比五类工程</a><a class="inline" href="#solutions?craft=0">只做一件作品</a><a class="inline" href="#services">26 项专项服务</a></nav><p>${cost}</p></section>`
export const clip=()=>`<div class="show show-clip" data-show>
 <div class="show-stage" data-stage aria-hidden="true" inert></div>
 <div class="show-free" data-free></div>
 <p class="show-cue" data-cue></p>
 <div class="show-bar">${controls}${chapters(delivery)}</div>
 </div>`
export function bindClips(){
 const pilot=$('.show-clip')
 pilot.player=mountPlayer(pilot,delivery)
 const stop=bindTeaser()
 return ()=>{pilot.player.stop();stop()}
}
function bindTeaser(){
 const root=$('.show-home')
 const player=mountPlayer(root,ability,{onScene:f=>{
  $('[data-note]',root).innerHTML=phrases(f.title+'，'+simple[f.id][1])
  $('[data-link]',root).href='#solutions?solution='+f.id;$('[data-price]',root).innerHTML=price(f)
 }})
 root.player=player
 return player.stop
}
