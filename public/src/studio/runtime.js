import {esc,clamp,ref} from './kit.js'
export const initial=p=>Object.fromEntries(p.fields.map(f=>[f.k,f.value]))
function field(f){
 const id='work-'+f.k
 const attrs=`data-field="${f.k}" id="${id}" autocomplete="off"`,num=Number.isFinite(f.min)
 const entry=f.type==='select'?`<select ${attrs}>${f.opts.map(x=>`<option>${esc(x)}</option>`).join('')}</select>`:f.type==='textarea'?`<textarea ${attrs} maxlength="${f.max}" rows="4" spellcheck="false"></textarea>`:`<input type="${f.type}" ${attrs} ${num?`min="${f.min}" max="${f.max}" step="${f.step}"`:`maxlength="${f.max}" spellcheck="false"`}>`
 return `<div class="st-field ${['range','textarea','text'].includes(f.type)?'st-wide':''}"><label for="${id}">${esc(f.label)}${f.type==='range'?`<output for="${id}"></output>`:''}</label>${entry}</div>`
}
function save({filename,body,type}){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([body],{type}))
 link.download=filename
 document.body.appendChild(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),20000)
}
const types={svg:'矢量图',obj:'三维模型',csv:'数据表',eml:'邮件草稿',txt:'交接单',json:'数据',dxf:'工程图',html:'网页',ics:'日程',vtt:'字幕'}
export function buildStage(p,c){
 return `<div class="studio" data-studio="${c.id}">
 <div class="st-bar"><div class="st-presets" role="group" aria-label="切换示例">${p.presets.map(([t],i)=>`<button type="button" data-preset="${i}" aria-pressed="${i===0}">${esc(t)}</button>`).join('')}</div><button type="button" data-st-reset>从头开始</button></div>
 <div class="st-inner">
 <div class="st-canvas">
 <div class="st-view" data-view></div>
 <div class="st-tools" hidden><button data-spin="-25" aria-label="左转模型 25 度">左转</button><button data-spin="25" aria-label="右转模型 25 度">右转</button><button data-spin="up">俯视</button><button data-spin="zero">复位</button></div>
 <div class="st-hint"><span>${esc(p.action)}</span><button type="button" data-st-zoom aria-pressed="false" hidden>放大看图</button></div>
 </div>
 <div class="st-aside"><div data-st-report aria-live="polite" aria-atomic="true"></div>
 <div class="st-fields">${p.fields.map(field).join('')}</div><div class="st-err" role="alert" hidden></div>
 </div></div>
 <div class="st-spec" data-st-rows></div>
 <div class="st-exports"><div><strong>带走这次结果</strong><span>在本机生成，数据不会提交</span></div><div data-st-files></div></div>
 <p class="st-limit">${esc(p.boundary)}</p>
 </div>`
}
export function bindStage(el,p,c,source,photo){
 if(!el)return
 const $=s=>el.querySelector(s),$$=s=>[...el.querySelectorAll(s)],controls=$$('[data-field]'),view=$('[data-view]'),camera={a:0,e:0}
 let state=initial(p),result,index=0,drag=null
 function sync(){
  for(const f of controls)f.value=state[f.dataset.field]
 }
 function render(orbit=false){
  const o=p.compute(state,{camera,brand:c.brand,id:c.id,source,photo})
  result=o;view.innerHTML=o.visual;view.classList.toggle('can-spin',!!o.spin)
  if(orbit)return
  $('.st-tools').hidden=!o.spin
  const svg=!!view.querySelector(':scope > svg')
  $('[data-st-zoom]').hidden=!svg
  if(!svg)zoom(false)
  el.dataset.status=o.bad?'check':'ready'
  $('[data-st-report]').innerHTML=`<strong>${esc(o.title)}</strong><p>${esc(o.detail)}</p>`
  $('[data-st-rows]').innerHTML=o.rows.map(([a,b])=>`<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')
  $('[data-st-files]').innerHTML=o.files.map(({filename,linkLabel},i)=>{
   const ext=filename.split('.').pop().toLowerCase()
   return `<button type="button" data-export="${i}">${esc(linkLabel||types[ext]||'文件')}<span>${ext.toUpperCase()}</span></button>`
  }).join('')+'<button type="button" data-st-print>打印工作单</button>'
  $$('[data-preset]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.preset===index)))
  controls.forEach(f=>{if(f.type==='range')f.parentNode.querySelector('output').textContent=f.value})
  $('.st-err').hidden=true;controls.forEach(f=>f.removeAttribute('aria-invalid'))
 }
 function zoom(on){
  const z=$('[data-st-zoom]')
  view.classList.toggle('st-zoomed',on);z.textContent=on?'恢复全图':'放大看图';z.setAttribute('aria-pressed',String(on))
  if(on)view.scrollLeft=(view.scrollWidth-view.clientWidth)/2
 }
 function preset(i){
  Object.assign(camera,{a:0,e:0});state={...initial(p),...p.presets[i][1]};index=i;sync();render()
 }
 function read(){
  const next={}
  let err=''
  for(const [i,el] of controls.entries()){
   const f=p.fields[i],num=Number.isFinite(f.min)
   next[f.k]=num?el.valueAsNumber:el.value
   if(num&&(!el.validity.valid||!Number.isFinite(next[f.k]))){
    el.setAttribute('aria-invalid','true')
    err=err||`${f.label} 请填 ${f.min} 至 ${f.max}，按 ${f.step} 递增。`
   }else el.removeAttribute('aria-invalid')
  }
  if(err){
   $('.st-err').hidden=false;$('.st-err').textContent=err;el.dataset.status='invalid'
   $('[data-st-report]').innerHTML='<strong>请检查输入</strong><p>'+esc(err)+'</p>'
   $('[data-st-files]').innerHTML='<span>修正输入后可导出</span>'
   $('[data-st-rows]').innerHTML=''
   zoom(false);$('[data-st-zoom]').hidden=true;view.innerHTML='<div class="st-invalid">'+esc(err)+'</div>';$('.st-tools').hidden=true;result=null
   return
  }
  state=next;index=-1;render()
 }
 el.addEventListener('input',e=>{if(e.target.matches?.('[data-field]')&&!e.isComposing)read()})
 el.addEventListener('change',e=>{if(e.target.matches?.('[data-field]'))read()})
 el.addEventListener('compositionend',e=>{if(e.target.matches?.('[data-field]'))read()})
 el.addEventListener('click',e=>{
  const b=e.target.closest('[data-preset],[data-st-reset],[data-switch],[data-spin],[data-export],[data-st-print],[data-st-zoom]')
  if(!b)return
  const d=b.dataset
  if('stReset' in d||'preset' in d)return preset(+(d.preset||0))
  if(!result)return
  if('stZoom'in d)return zoom(!view.classList.contains('st-zoomed'))
  if('export'in d)return save(result.files[+d.export])
  if('stPrint'in d){
   const body=document.createElement('article')
   body.className='st-printout'
   const copy=view.cloneNode(true);copy.classList.remove('st-zoomed')
   copy.querySelectorAll('button[aria-pressed=false]').forEach(n=>n.remove())
   body.innerHTML=`<span>国文信息科技　/　${esc(c.brand)} 业务研究　/　独立样例</span><h1>${esc(p.title)}</h1><h2>${esc(result.title)}</h2><p>${esc(result.detail)}</p>${copy.outerHTML}<dl>${[...result.rows,...p.fields.map(f=>[f.label,state[f.k]])].map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><p>${esc(p.boundary)}</p><small>参考　${esc(source.title)}　${esc(source.url)}</small>`
   document.body.append(body);document.body.classList.add('st-printing')
   function clear(){document.body.classList.remove('st-printing');body.remove();window.removeEventListener('afterprint',clear)}
   window.addEventListener('afterprint',clear)
   try{window.print()}catch{clear()}
   return
  }
  if(d.switch){
   const field=controls.find(n=>n.dataset.field===d.switch)
   if(!field)return
   field.value=d.value
   const keyboard=e.detail===0
   read()
   if(keyboard)$$('[data-switch]').find(n=>n.dataset.switch===d.switch&&n.dataset.value===d.value)?.focus({preventScroll:true})
  }
  if(d.spin){
   if(d.spin==='zero')Object.assign(camera,{a:0,e:0})
   else if(d.spin==='up')camera.e=60
   else camera.a=Number(d.spin)+camera.a
   render(true)
  }
 })
 view.addEventListener('keydown',e=>{
  if(e.target.matches('g[data-switch]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
 })
 view.addEventListener('pointerdown',e=>{
  if(!result?.spin||view.classList.contains('st-zoomed')||e.button!==0)return
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,...camera}
  view.setPointerCapture(e.pointerId)
 })
 view.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id||!result?.spin)return
  camera.a=drag.a-(e.clientX-drag.x)*.48;camera.e=clamp(drag.e+(e.clientY-drag.y)*.36,-42,64)
  render(true)
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(type,()=>{drag=null})
 preset(0)
}
export function workNotes(p,c,source){
 return `<div class="st-study"><div class="st-proof">
 <p>${esc(c.name)}　·　公开资料${source.evidence==='正文'?'':'（据检索收录内容）'}</p>
 <h3>${esc(source.fact)}</h3>
 ${source.evidence==='正文'?ref(source.url,source.title):esc(source.title)}<small>${esc(source.locator)}</small></div>
 <div class="st-method"><h3>从接单到交接</h3><p>按岗位推演工作过程，供试点时核实。</p><ol>${p.story.map(([r,t])=>`<li><b>${esc(r)}</b><p>${esc(t)}</p></li>`).join('')}</ol></div></div>`
}
export function standalone(target,p,c,src,photo,credit,logo){
 target.innerHTML=`<header class="st-solo"><img src="${esc(logo)}" alt="国文信息科技"><span>${c.id.toUpperCase()}　/　${esc(p.kind)}</span></header>
 <div class="st-intro"><span>${esc(c.brand)}业务研究　·　国文独立样例</span><h1>${esc(p.title)}</h1><p>${esc(p.lead)}</p></div>${buildStage(p,c)}${workNotes(p,c,src)}
 <footer class="st-credit">本页是国文基于公开资料开发的互动作品。示例数据不代表对方实际订单、委托或验收。${photo?`<div>行业配图　${ref(credit.source,credit.author+' · '+credit.title)}　${ref(credit.license_url,credit.license)}　${esc(credit.modification)}。非项目现场。</div>`:''}</footer>`
 bindStage(target.querySelector('[data-studio]'),p,c,src,photo)
}
