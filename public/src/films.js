
import {$,$$,esc,label,icon,caseUrl,overlay,opt} from './common.js'
import {projects,findCase} from './models.js'
import {groups} from '../data/field-guide.js'
import {evaluate} from './solutions/schema.js'
import {showReplay} from './workbench.js'
const vertical=()=>matchMedia('(max-width:700px) and (orientation:portrait)').matches
const url=(c,v)=>'./assets/film/'+c.id+(v?'-v':'-h')+'.mp4'
const cover=(c,v)=>'./assets/cover/'+c.id+(v?'-v':'-h')+'.webp'
const filmLink=c=>'#films?case='+c.id
function options(c,v){
 return `<div class="film-options"><div><button data-format="h" aria-pressed="${!v}">横版</button><button data-format="v" aria-pressed="${v}">竖版</button></div><a class="inline" href="${url(c,v)}" download="${c.brand}-${c.m.title}-独立模拟-${v?'竖版':'横版'}.mp4">${icon('save',16)}下载短片</a></div>`
}
function movie(c,v){
 return `<div class="film-frame ${v?'portrait':'landscape'}"><video muted controls playsinline preload="auto" poster="${cover(c,v)}" data-file="${url(c,v)}" aria-label="${c.m.title}，独立模拟，24 秒无声演示" aria-describedby="film-description"></video></div>`
}
function description(c){
 const r=evaluate(c.m,c.m.samples[0]),changes=c.m.fields.filter(f=>c.m.samples[0][f.key]!==c.m.samples[1][f.key]).map(f=>f.label+'改为'+c.m.samples[1][f.key]+(f.unit||'')).join('，')
 return esc([c.input,r.issues.join('。')+'。',changes+'。',c.review].join(' '))
}
function player(c,v){
 return `<div class="film-player">${movie(c,v)}${options(c,v)}<div class="playback-error" hidden role="status">此处暂时无法播放短片。可下载 MP4，或打开下方的分步演示。</div></div>`
}
// Several static origins serve the entire MP4 even when a byte range is requested.
// Only load the chosen short rendition. Seek and switch locally, release on navigation.
async function attachFilm(video){
 const file=video.dataset.file,controller=new AbortController()
 let objectUrl
 const watch=new MutationObserver(()=>{
  if(video.isConnected)return
  watch.disconnect()
  controller.abort()
  if(objectUrl){
   // WebKit can still be completing the final frame when a route is removed.
   video.onerror=video.onloadedmetadata=null
   video.pause();video.removeAttribute('src');video.load()
   setTimeout(()=>URL.revokeObjectURL(objectUrl),2500)
  }
 })
 watch.observe(document.body,{subtree:true,childList:true})
 try{
  let blob
  if(globalThis.gwOfflineMedia)blob=await globalThis.gwOfflineMedia(file)
  else{
   const response=await fetch(file,{signal:controller.signal})
   if(!response.ok)throw Error('视频资源不可用')
   blob=await response.blob()
   if(!blob.size||!['video/mp4','application/octet-stream'].includes(blob.type.split(';')[0]))throw Error('视频格式有误')
   if(blob.type!=='video/mp4')blob=blob.slice(0,blob.size,'video/mp4')
  }
  if(!video.isConnected)return
  objectUrl=URL.createObjectURL(blob)
  video.src=objectUrl+'#'+file.split('/').pop()
 }catch(error){watch.disconnect();throw error}
}
function bindPlayer(base,c,autoplay=false){
 const zone=$('.film-player',base),msg=$('.playback-error',zone)
 let current=0
 async function start(play){
  const video=$('video',zone)
  video.muted=true
  video.onerror=()=>{if(video.isConnected)msg.hidden=false}
  video.onloadedmetadata=()=>{if(current>0&&current<video.duration)video.currentTime=current}
  try{await attachFilm(video)}catch{if(video.isConnected)msg.hidden=false;return}
  if(!video.isConnected)return
  if(video.readyState>=1&&current>0&&current<video.duration)video.currentTime=current
  if(video.isConnected&&video.error)msg.hidden=false
  if(play)video.play().catch(()=>{if(video.isConnected&&video.error)msg.hidden=false})
 }
 zone.addEventListener('click',e=>{
  const b=e.target.closest('[data-format]')
  if(!b||b.getAttribute('aria-pressed')==='true')return
  const v=b.dataset.format==='v',prev=$('video',zone),play=!prev.paused
  current=prev.currentTime||0;prev.pause();prev.onerror=null
  $('.film-frame',zone).outerHTML=movie(c,v)
  $('.film-options',zone).outerHTML=options(c,v)
  msg.hidden=true
  start(play)
  $('[data-format][aria-pressed=true]',zone).focus({preventScroll:true})
 })
 start(autoplay&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
}
export function openMovie(c){
 const dlg=overlay(`<section class="film-modal"><header><h2>${c.brand} · ${c.m.title}</h2><button data-close aria-label="关闭短片">${icon('close',24)}</button></header>
 ${player(c,vertical())}<p id="film-description" class="sr-only">${description(c)}</p>
 <div class="film-bottom"><span>独立模拟　·　24 秒　·　静音</span><div class="link-group"><button class="inline" data-show-steps>分步演示</button><a class="inline" href="${filmLink(c)}">全部短片</a></div></div></section>`,()=>{$('video',dlg)?.pause()})
 dlg.setAttribute('aria-label',c.m.title+'演示短片')
 bindPlayer(dlg,c,true)
 $('[data-show-steps]',dlg).onclick=()=>{dlg.addEventListener('close',()=>showReplay(c),{once:true});dlg.close()}
}
function rows(c,k='',s=''){
 const cs=projects.filter(a=>(!k||a.group===k)&&[a.brand,a.name,a.city,a.m.title,a.groupName,a.m.question].join(' ').toLowerCase().includes(s.trim().toLowerCase()))
 return `<div class="film-count" role="status">${cs.length} 部模拟短片</div>${cs.length?cs.map(a=>`<a href="${filmLink(a)}"${c.id===a.id?' aria-current="page"':''}><span>${a.id.slice(3)}</span><div><b>${a.m.title}</b><small>${a.brand}　·　${a.city}</small></div>${a.id===c.id?icon('play',16):''}</a>`).join(''):'<p>请换一个关键词或行业。</p>'}`
}
const filters={sector:'',q:''}
export function cinema(p){
 const c=findCase(p.get('case'))||projects[0],prev=projects[(c.n+38)%40],next=projects[c.n%40]
 const html=`<div class="wrap cinema-page">
  <div class="trail"><a href="#demo">产品演示</a><span>短片库</span><span>独立模拟 · 24 秒</span></div>
  <div class="cinema-grid">
   <div class="current-movie">${player(c,vertical())}
    <div class="film-heading"><div><p>${c.brand}　/　${c.industry}</p><h1>${c.m.title}</h1></div><a class="btn accent thin" href="${caseUrl(c.id)}">打开工作台</a></div>
    <p>${c.m.question} 内容为虚构来件和模拟流程，未在该企业实施。</p>
    <details class="folder"><summary>查看静音演示文字说明</summary><p id="film-description">${description(c)}</p></details>
    <div class="toolbar film-browse"><a class="inline" href="${filmLink(prev)}">上一部</a><button class="inline" data-show-steps>分步演示</button><a class="inline" href="${filmLink(next)}">下一部</a></div>
   </div>
   <aside class="film-playlist" aria-label="企业短片目录">
    <h2>企业演示短片</h2>
    <div class="film-search"><input aria-label="搜索短片" type="search" maxlength="50" placeholder="企业或工序" value="${esc(filters.q)}"><select aria-label="短片行业">${opt('','全部行业',filters.sector)}${Object.entries(groups).map(([k,v])=>opt(k,v.name,filters.sector)).join('')}</select></div>
    <nav class="film-list" aria-label="切换短片">${rows(c,filters.sector,filters.q)}</nav>
    <button class="clear" data-clean>${icon('reset',16)}清空筛选</button>
   </aside>
  </div></div>`
 function bind(){
  const container=$('.cinema-page')
  bindPlayer(container,c)
  $('[data-show-steps]').onclick=()=>{$('video',container).pause();showReplay(c)}
  const q=$('.film-search input'),select=$('.film-search select'),list=$('.film-list')
  const update=()=>{filters.sector=select.value;filters.q=q.value;list.innerHTML=rows(c,filters.sector,filters.q);list.scrollTop=0}
  q.oninput=select.onchange=update
  $('[data-clean]').onclick=()=>{select.value='';q.value='';update()}
  const link=$('[aria-current]',list)
  if(link&&link.offsetTop+link.offsetHeight>list.clientHeight)list.scrollTop=Math.max(0,link.offsetTop-list.clientHeight*.34)
 }
 return {html,title:c.brand+' · 演示短片',active:'demo',bind}
}
