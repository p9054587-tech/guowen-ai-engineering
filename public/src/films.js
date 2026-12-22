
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

import {caseHeading} from './type.js'
import {stories} from '../data/field-stories.js'
import {piece} from './studio/selection.js'
import {handoffs} from '../data/handoffs.js'
export function openReel(c){
 const w=piece(c),s=stories[c.id],link='./assets/reel/'+c.id+'.mp4',id=c.id.toUpperCase()
 const lines=[['模拟来件',s.request],['原来怎么做',s.before.join(' → ')],['哪里出了问题',s.found],['国文做的原型',s.design],['交给下一岗',handoffs[c.id].pass],['试点看什么',s.kpi],['建议复测',s.next]]
 const dlg=overlay(`<section class="reel-modal"><header><h2>${esc(c.brand)}业务研究</h2><button data-close aria-label="关闭案例影片">${icon('close',22)}</button></header>
  <div class="reel-layout"><div class="reel-media"><video muted playsinline controls preload="metadata" poster="./assets/scenes/${c.id}-1.webp" aria-label="${esc(w.title)}的 66 秒无声演示" aria-describedby="reel-summary" data-file="${link}"></video>
   <p role="status" data-movie-error hidden>当前浏览器无法播放。可下载短片或查看下方文字版。</p></div>
  <div class="reel-text"><p class="field-kicker">${id}　/　66 秒 · 无声字幕</p><h3 class="case-heading">${caseHeading(s.title)}</h3><p>${esc(w.title)}　·　国文独立演示</p>
  <div class="reel-steps">${[[0,'看需求'],[14,'操作原型'],[39,'调整方案'],[57,'准备复测']].map(([sec,t])=>`<button type="button" data-tick="${sec}">${t} <small>${sec<10?'0':''}${sec}s</small></button>`).join('')}</div>
  <div class="link-group"><a class="btn accent thin" href="${link}" download="国文-${c.id}-${esc(w.title)}.mp4">下载 MP4 ${icon('save',16)}</a><button class="inline" data-to-case>动手试一遍</button></div>
  <details><summary>查看文字版</summary><dl id="reel-summary">${lines.map(([k,t])=>`<div><dt>${k}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl></details></div></div></section>`)
 dlg.setAttribute('aria-label',s.title)
 const v=$('video',dlg),error=$('[data-movie-error]',dlg)
 const fail=()=>{if(v.isConnected)error.hidden=false}
 v.onerror=fail
 let tick=null
 const seek=()=>{if(v.readyState>=1&&tick!==null){v.currentTime=tick;tick=null;v.play().catch(()=>{})}}
 v.onloadedmetadata=seek
 dlg.addEventListener('close',()=>v.pause(),{once:true})
 $$('[data-tick]',dlg).forEach(b=>b.onclick=()=>{tick=Number(b.dataset.tick);seek()})
 $('[data-to-case]',dlg).onclick=()=>{
  dlg.addEventListener('close',()=>{
   if($('[data-studio="'+c.id+'"]'))$('[data-start-live]').click()
   else location.hash=caseUrl(c.id)+'&part=work'
  },{once:true})
  dlg.close()
 }
 attachFilm(v).then(()=>{if(v.isConnected&&!matchMedia('(prefers-reduced-motion:reduce)').matches)v.play().catch(()=>{})}).catch(fail)
}

// Use the same program and sample behind each chapter. Load the film only on request.
const cuts=[
 ['gw-01',0,'包装打样','抽拉盒为什么装不下？','外套宽 160 毫米。侧板和滑动间隙占去 10 毫米，内径只剩 150 毫米。装 154 毫米宽的样品还差 4 毫米。放宽到 170 毫米，单侧留出 3 毫米。'],
 ['gw-26',15,'巡展仓管','收齐六件，怎么还少了一台？','清点总数会漏掉换错的机身。对照出库序列号复扫，认出 CM-48 与 CM-41 的差别。找回原件后导出核对清单和箱位图。'],
 ['gw-08',30,'设备支持','找蓝牙驱动先看哪张照片？','连接向导按铭牌和接口分流。演示机型的蓝牙是选配，先看机身接口照片或配置单，再把型号、系统和所选接口交给客服。'],
 ['gw-34',45,'舞台工程','推一个通道，隔壁的灯也会动？','单灯改用 15 通道，间距仍为 9，相邻两灯就会占用 6 个相同地址。把间距改为 15，预演图和地址表一并更新。']
]
export function openBriefFilm(){
 const file='./assets/brand/field-demo.mp4'
 const dlg=overlay(`<section class="brief-film">
 <header><h2 id="brief-film-name">国文作品选集</h2><button type="button" data-close aria-label="关闭作品选集">${icon('close',22)}</button></header>
 <div class="brief-film-body">
  <div class="brief-screen"><video controls muted playsinline preload="metadata" poster="./assets/brand/field-demo.jpg" data-file="${file}" aria-label="四个行业案例演示，65 秒，配乐和画面字幕" aria-describedby="brief-access"></video>
   <p hidden data-lost role="status">暂时无法加载短片。可展开文字版或直接打开对应作品。</p></div>
  <div class="brief-index">
   <p class="brief-caption" id="brief-access">65 秒　·　国文自研　·　模拟数据</p>
   <h3>选一段看，或直接试用</h3><a class="now-try" href="#cases" data-current-work>试用本段作品</a>
   <ol>${cuts.map(([id,sec,kind,title])=>`<li data-chapter="${id}"><button type="button" data-at="${sec}" aria-label="00:${String(sec).padStart(2,'0')} ${kind} ${title} 播放本段"><b>${icon('play',12)}00:${String(sec).padStart(2,'0')}</b><span>${kind}</span><small>${title}</small></button>
   <a aria-label="试用${piece(findCase(id)).title}" href="${caseUrl(id)}&part=work&sample=issue">试用<span aria-hidden="true"> ↗</span></a></li>`).join('')}</ol>
   <div class="brief-actions"><a class="btn accent thin" href="${file}" download="国文信息科技-四个行业案例演示.mp4">${icon('save',16)}下载短片</a><a class="inline" href="#cases" data-gallery>全部 40 个案例</a></div>
   <details><summary>看文字版</summary><dl>${cuts.map(([id,sec,kind,title,desc])=>`<dt>${kind}　/　${piece(findCase(id)).title}</dt><dd>${desc}</dd>`).join('')}</dl></details>
  </div>
 </div></section>`)
 dlg.classList.add('brief-dialog');dlg.setAttribute('aria-labelledby','brief-film-name')
 const v=$('video',dlg),items=$$('[data-chapter]',dlg)
 let target=null,selected=-1
 const update=()=>{
  const idx=Math.min(items.length-1,Math.floor((target??v.currentTime??0)/15))
  if(!Number.isFinite(idx)||selected===idx)return
  selected=idx
  const jump=$('[data-current-work]',dlg),id=cuts[idx][0]
  jump.href=caseUrl(id)+'&part=work&sample=issue'
  jump.textContent='试用 · '+piece(findCase(id)).title+' →'
  items.forEach((li,i)=>{
   const b=$('[data-at]',li)
   if(i===idx)b.setAttribute('aria-current','step')
   else b.removeAttribute('aria-current')
  })
 }
 const canPlay=()=>v.isConnected&&dlg.open
 const start=()=>{
  if(!canPlay()||v.readyState<1||target===null)return
  v.currentTime=target;target=null;update()
  v.play().catch(()=>{})
 }
 const fail=()=>{if(canPlay())$('[data-lost]',dlg).hidden=false}
 v.muted=true;v.onerror=fail;v.ontimeupdate=update;v.onseeked=update;v.onloadedmetadata=start
 items.forEach(li=>{
  const b=$('[data-at]',li)
  b.onclick=()=>{
   target=Number(b.dataset.at);update();start()
   if(matchMedia('(max-width:740px) and (orientation:portrait)').matches)dlg.scrollTop=0
  }
 })
 $('[data-gallery]',dlg).addEventListener('click',()=>dlg.close())
 dlg.addEventListener('close',()=>v.pause(),{once:true})
 update()
 attachFilm(v).then(()=>{
  if(!canPlay()||target!==null)return
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)v.play().catch(()=>{})
 }).catch(fail)
}
