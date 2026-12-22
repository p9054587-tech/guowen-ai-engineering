// Small shared vocabulary for the 40 portable works. No telemetry, requests or DOM dependency.
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const fmt=(v,p=2)=>Number(v.toFixed(p)).toLocaleString('zh-CN',{maximumFractionDigits:p})
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
export const number=(k,label,value,min,max,step=1)=>({k,label,value,min,max,step,type:'number'})
export const range=(...args)=>({...number(...args),type:'range'})
export const pick=(k,label,opts,value=opts[0])=>({k,label,value,opts,type:'select'})
export const input=(k,label,value,max=48)=>({k,label,value,max,type:'text'})
export const memo=(k,label,value,max=1200)=>({k,label,value,max,type:'textarea'})
export const words=v=>v.trim().split(/[\s,，、;；]+/).map(t=>t.trim().toUpperCase()).filter(Boolean)
export const unique=v=>[...new Set(v)]
export const act=(key,val,label,selected=false)=>`<button type="button" data-switch="${esc(key)}" data-value="${esc(val)}" aria-pressed="${selected}">${esc(label)}</button>`
export function hit(key,val,label,body,sel=false){
 const drawn=[...body.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(r=>r[1]).join('').trim()
 const action=esc(label),accessible=drawn&&!action.includes(drawn)?drawn+' · '+action:action
 return `<g role="button" tabindex="0" class="gw-tap" aria-label="${accessible}" aria-pressed="${sel}" data-switch="${esc(key)}" data-value="${esc(val)}"><title>${action}</title>${body}</g>`
}
export const rect=(x,y,w,h,fill,r=0,attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" ${attrs}/>`
export const circle=(x,y,r,fill,attrs='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attrs}/>`
export const line=(x,y,u,v,c='#8eacc6',w=2,a='')=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" fill="none" stroke-width="${w}" ${a}/>`
export const path=(d,fill='none',c='none',w=2,a='')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" ${a}/>`
export const label=(x,y,txt,size=21,fill='#e6f5ff',weight=500,anchor='start',attrs='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}" ${attrs}>${esc(txt)}</text>`
export const mid=(x,y,t,s,c,w)=>label(x,y,t,s,c,w,'middle')
export const right=(x,y,t,s,c,w)=>label(x,y,t,s,c,w,'end')
export const group=(x,y,b,extra='')=>`<g transform="translate(${x} ${y}) ${extra}">${b}</g>`
export const grid=(gap=40,c='#457995',a=.19)=>`<defs><pattern id="draftgrid" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse"><path d="M${gap} 0 H0 V${gap}" fill="none" stroke="${c}" stroke-width="1.2"/></pattern></defs>${rect(0,0,900,540,'url(#draftgrid)',0,`opacity="${a}"`)}`
export const grad=(id,stops,horizontal=false)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${horizontal?1:0}" y2="${horizontal?0:1}">${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
export function sheet(name,body,bg='#0b2037',def=''){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 540" role="group" aria-label="${esc(name)}" font-family="Arial, PingFang SC, Microsoft YaHei, sans-serif"><title>${esc(name)}</title><defs>${def}<filter id="ds" x="-.4" width="1.8" y="-.45" height="2"><feDropShadow dx="0" dy="10" stdDeviation="14" flood-opacity=".2"/></filter></defs>${rect(0,0,900,540,bg)}${body}</svg>`
}
export const dim=(x,y,x2,y2,t,color='#446277')=>{
 const a=Math.atan2(y2-y,x2-x)*180/Math.PI,l=Math.hypot(x2-x,y2-y)
 return group(x,y,line(0,0,l,0,color,1.5)+line(0,-7,0,7,color)+line(l,-7,l,7,color)+mid(l/2,-10,t,19,color,600),`rotate(${a})`)
}
export const file=(filename,body,type='text/plain;charset=utf-8')=>({filename,body,type})
export const svgFile=(name,v)=>file(name+'.svg',v.replace(/ (tabindex|role|data-switch|data-value|aria-pressed)="[^"]*"/g,''),'image/svg+xml')
export const csv=(name,rows)=>file(name+'.csv','\ufeff'+rows.map(row=>row.map(v=>{
 let s=String(v??'').replaceAll('"','""')
 if(typeof v==='string'&&/^[\s\u0000-\u0020]*[=+\-@＝＋－＠]/.test(s))s="'"+s
 return '"'+s+'"'
}).join(',')).join('\r\n'),'text/csv;charset=utf-8')
export function letter(name,subject,body){
 const base64=t=>btoa(unescape(encodeURIComponent(t)))
 return file(name+'.eml',`Subject: =?UTF-8?B?${base64(subject)}?=\r\nX-Unsent: 1\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${base64(body.replace(/\r?\n/g,'\r\n')).match(/.{1,72}/g).join('\r\n')}\r\n`,'message/rfc822')
}
export function portal({tag,heading,lead,photo,nav,body,tone='sky',foot='',layout='split'}){
 return `<div class="st-web web-${tone} is-${layout}"><div class="web-top"><strong>${esc(tag)}</strong><span>网站样稿</span></div><div class="web-hero"><img src="${esc(photo)}" alt=""><div><h4>${esc(heading)}</h4><p>${esc(lead)}</p></div></div><div class="web-tabs">${nav}</div><div class="web-paper">${body}</div>${foot?`<p class="web-foot">${foot}</p>`:''}</div>`
}
export const tabs=(k,current,opts)=>opts.map(t=>act(k,t,t,current===t)).join('')
export const smallList=(rows)=>`<dl class="st-tiny">${rows.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`
export const pair=(a,b)=>`<div class="st-side"><span>${esc(a)}</span><b>${esc(b)}</b></div>`
export const clip=(t,n)=>[...t].length>n?[...t].slice(0,n-1).join('')+'…':t
export const ref=(src,label)=>`<a href="${esc(src)}" rel="noreferrer noopener" target="_blank">${esc(label)}</a>`

