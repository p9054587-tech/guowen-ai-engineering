// The films are drawn live, so every moment of every film can be checked without a browser.
import assert from 'node:assert/strict'
import {access,readFile} from 'node:fs/promises'
import {projects} from '../public/src/models.js'
import {offers} from '../public/data/offers.js'
import {loaders} from '../public/src/studio/catalog.js'
import {sources} from '../public/src/studio/sources.js'
import {ability} from '../public/src/show/ability.js'
import {delivery} from '../public/src/show/delivery.js'
import {works,stateAt,WRONG,FIXED,END} from '../public/src/show/works.js'
import {show,teaser,clip} from '../public/src/show/page.js'
const url=p=>new URL('../'+p,import.meta.url)
const read=p=>readFile(url(p),'utf8')
const length=s=>[...s].length
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const wide={tall:false,w:1280,h:760,top:380},tall={tall:true,w:640,h:1040,top:520},desk={w:1256,h:540,near:1},phone={w:350,h:265,near:1.35}
let moments=0
function picture(html,where){
 moments++
 assert(!/undefined|NaN|Infinity|\[object|<script/.test(html),where)
 for(const tag of ['g','svg','text'])assert.equal((html.match(new RegExp('<'+tag+'[ >]','g'))||[]).length,html.split('</'+tag+'>').length-1,where+' '+tag)
}
const routes=new Set((await read('public/src/app.js')).match(/route==='\w+'/g).map(s=>s.slice(9,-1)))
const reaches=(link,where)=>{const [route,query='']=link.slice(1).split('?');assert(link.startsWith('#')&&routes.has(route),where+' '+link);const id=new URLSearchParams(query).get('case');if(id)assert(projects.some(c=>c.id===id),where)}
// Shape, wording and pace. Nobody reads more than nine characters a second.
assert.deepEqual(ability.map(f=>f.id),offers.map(o=>o.id))
assert.equal(delivery.length,4)
assert.deepEqual(works.map(w=>w.id).sort(),projects.map(c=>c.id))
for(const films of [ability,delivery,works])for(const f of films){
 assert(f.name&&f.title&&f.dur>=8&&f.dur<=16&&f.poster>0&&f.poster<f.dur,f.id)
 assert(f.cues.length>=3&&f.cues[0][0]===0,f.id)
 f.cues.forEach(([at,words],i)=>{
  const until=f.cues[i+1]?.[0]??f.dur
  assert(until-at>=2&&length(words)<=34&&length(words)/(until-at)<=9,f.id+' '+words+' '+(length(words)/(until-at)).toFixed(1))
 })
 if(f.link)reaches(f.link[1],f.id)
}
for(const f of [...ability,...delivery])for(const view of [wide,tall]){
 for(let t=0;t<=f.dur+.001;t+=.1)picture(f.frame(t,view),f.id+' '+t.toFixed(1))
 assert(f.frame(f.poster,view).length>1500,f.id+' poster')
 // Seeking backwards must show the same picture as playing.
 const early=f.frame(2,view);f.frame(f.dur,view);assert.equal(f.frame(2,view),early,f.id)
}
// Each work goes wrong when the caption says so, is right again when it says so, and every number
// in a caption is one the work computed. These few are the distance between two computed values.
const between={'gw-28':['0.04'],'gw-05':['5'],'gw-09':['90'],'gw-15':['3'],'gw-16':['70']}
const numbers=s=>s.replace(/(\d),(?=\d{3})/g,'$1').match(/\d+(?:\.\d+)?/g)||[]
for(const w of works){
 await w.prepare()
 for(let t=0;t<=w.dur+.001;t+=.26)for(const view of [desk,phone]){
  const r=w.frame(t,view)
  picture(r.html,w.id+' '+t.toFixed(2))
  if(!w.web){const lens=r.lens.split(' ').map(Number);assert(lens.length===4&&lens.every(Number.isFinite)&&lens[2]>100&&lens[3]>100,w.id+' lens')}
 }
 const early=w.frame(2,desk).html;w.frame(w.dur,desk);assert.equal(w.frame(2,desk).html,early,w.id)
 const work=(await loaders[w.id]()).default,result=t=>{
  const state=stateAt(w.n,work,t),r=work.compute(state,{camera:{a:0,e:0},brand:'',id:w.id,source:sources[w.id],photo:''})
  return {bad:!!r.bad,said:numbers(r.visual.replace(/<[^>]+>/g,' ')+r.title+' '+r.detail+' '+JSON.stringify([r.rows,state]))}
 }
 assert(result(FIXED-.7).bad,w.id+' should be wrong');assert(!result(FIXED+1.6).bad&&!result(END).bad,w.id+' should be right')
 for(const [i,times] of [[1,[WRONG+1.5,FIXED-.3]],[2,[FIXED+1.5,END]]]){
  const known=new Set([...times.flatMap(t=>result(t).said),...(between[w.id]||[])])
  for(const n of numbers(w.cues[i][1]))assert(known.has(n)||known.has(String(+n)),w.id+' '+n+' '+w.cues[i][1])
 }
 await access(url('public/'+w.thumb.slice(2)))
}
// Pages: every film is listed, has its words in writing, and says what is a sample.
const films={'':ability,'part=works':works,'part=delivery':delivery}
for(const [query,list] of Object.entries(films)){
 const page=await show(new URLSearchParams(query)),again=await show(new URLSearchParams(query+'&case=gw-99&scene=none'))
 assert.equal(page.html,again.html)
 assert.equal((page.html.match(/data-go="/g)||[]).length,list.length)
 assert(!/undefined|NaN|\[object/.test(page.html)&&/文字版/.test(page.html)&&/示例|模拟/.test(page.html))
 for(const f of list)for(const [,words] of f.cues)assert(page.html.includes(esc(words)),f.id+' '+words)
 for(const [,link] of page.html.matchAll(/href="(#[^"]+)"/g))reaches(link.replaceAll('&amp;','&'),query)
}
assert((await show(new URLSearchParams('part=works'))).html.includes('不代表这些企业是国文客户'))
for(const part of [teaser(),clip()])for(const hook of ['data-show','data-stage','data-free','data-cue','data-toggle'])assert(part.includes(hook),hook)
const shell=await read('shell.html')
for(const link of ['#show','#show?part=works','#show?part=delivery'])assert(shell.includes('href="'+link+'"'),link)
assert(shell.includes('./styles/show.css'))
for(const f of ['player','tour'])assert((await read('public/src/show/'+f+'.js')).includes('prefers-reduced-motion'),f)
console.log(`${works.length} works, ${ability.length} abilities and ${delivery.length} delivery films: ${moments} moments drawn, captions match computed results`)
