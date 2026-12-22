import {topics as editions} from '../data/series.js'
import {byOffer} from '../data/offers.js'
// A route may contribute one known public reference. Never forward raw search terms or product input.
import {findCase} from './models.js'
import {serviceBy} from '../data/services.js'
export const studyJobs={kuken:'knowledge',fin:'after',amns:'purchase',inventory:'production',stadler:'assistant',skyworth:'finance',manuals:'knowledge',reviews:'shop',invoice:'finance',quotation:'trade','delivery-note':'files',settlement:'finance',handoff:'workflow'}
export const toolJobs={inquiry:'trade',field:'crm',threeway:'purchase',short:'production',docs:'files',recon:'finance',card:'files',booking:'workflow',due:'contracts',buy:'purchase',change:'files',sizes:'shop'}
const own={field:'crm',gfd:'purchase'}
const entry=(map,k)=>Object.hasOwn(map,k)?map[k]:''
export function topic(route,p){
 const c=findCase(p.get('case'))
 if(route==='cases'&&p.get('view')==='sets'&&!p.has('case')){
  const t=editions.find(x=>x.key===p.get('set'))
  const step=t?.seq.find((_,i)=>String(i+1)===p.get('step'))||t?.seq[0]
  if(step)return 'case='+step
 }
 if(route==='project'&&p.get('name')==='intake')return 'solution=agents'
 if(route==='films')return 'case='+(c?.id||'gw-01')
 if(c&&['cases','demo','delivery','diagnosis'].includes(route))return 'case='+c.id
 if(['solutions','diagnosis','delivery'].includes(route)&&byOffer(p.get('solution')))return 'solution='+p.get('solution')
 const focus=p.get('focus')
 if(['cases','delivery','diagnosis'].includes(route)&&entry(studyJobs,focus))return 'focus='+focus
 const job=route==='demo'?entry(toolJobs,p.get('tool')):route==='project'?entry(own,p.get('name')):['services','delivery','diagnosis'].includes(route)?serviceBy(p.get('job'))?.id:''
 return job?'job='+job:''
}
export function specialize(link,ref){
 if(!ref)return link
 const [path,query='']=link.split('?')
 const parts=new URLSearchParams(query)
 if(['focus','job','case','solution'].some(k=>parts.has(k)))return link
 return path+(query?'?'+query+'&':'?')+ref
}
export function refreshLinks(route,p,ref=topic(route,p)){
 const scope='.nav-cta,#mobile [data-gw-book],#mobile a[href^="#delivery?part=booking"],.quick .book,.foot-nav a[href^="#delivery"],.foot-nav a[href^="#diagnosis"],.cta-strip a,.service-lead a,.main-nav a[href^="#delivery"],#mobile a[data-pilot-link],.main-nav a[href^="#diagnosis"],#mobile a[href^="#diagnosis"]'
 document.querySelectorAll(scope).forEach(a=>{
   const raw=a.dataset.origin||a.getAttribute('href')
   a.dataset.origin=raw
   a.setAttribute('href',specialize(raw,ref))
 })
 const bar=document.querySelector('.quick .book')
 bar.textContent='免费初诊'
 if(route==='diagnosis')bar.href=location.hash||'#diagnosis'
}

