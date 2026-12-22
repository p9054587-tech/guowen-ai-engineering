
// Only included in the portable copy. Local files cannot use HTTP Range or same-origin downloads.
;(() => {
 const pending=new Map()
 const types={webp:'image/webp',svg:'image/svg+xml',mp4:'video/mp4',html:'text/html;charset=utf-8',pdf:'application/pdf'}
 function binary(file,s){
  const value=atob(s),raw=new Uint8Array(value.length)
  for(let k=0;k<value.length;k++)raw[k]=value.charCodeAt(k)
  return new Blob([raw],{type:types[file.split('.').pop()]})
 }
 const load=p=>{
  if(!/^\.\/(?:assets\/(?:film|reel|screen|workflow|app|editorial|showroom|scenes)\/gw-\d\d(?:-[vh12])?\.(?:mp4|webp|svg)|assets\/brand\/(?:field-demo\.mp4|guowen-light\.svg)|(?:products|examples|showroom)\/gw-\d\d\.html|briefs\/gw-\d\d\.pdf|(?:company|intake)\.(?:html|pdf)|series\/s(?:0[1-9]|1[0-5])\.(?:html|pdf)|field-guide\.pdf)$/.test(p))return Promise.reject(new Error('未知演示文件'))
  if(pending.has(p))return pending.get(p).promise
  const script=document.createElement('script')
  const promise=new Promise((resolve,reject)=>{
   pending.set(p,{resolve,reject})
   script.onload=script.onerror=()=>{script.remove();pending.get(p)?.reject(Error('未找到离线文件'));pending.delete(p)}
   script.src=p+'.js';document.head.appendChild(script)
  })
  pending.get(p).promise=promise
  return promise
 }
 window.gwInstallAsset=(p,s)=>{const o=pending.get(p);if(o){o.resolve(binary(p,s));pending.delete(p)}}
 window.gwOfflineMedia=load
 document.addEventListener('click',async e=>{
  const el=e.target.closest('a[download][href^="./"]')
  if(!el)return
  e.preventDefault()
  try{
   const obj=await load(el.getAttribute('href'))
   const a=document.createElement('a');a.download=el.download;a.href=URL.createObjectURL(obj);a.hidden=true
   document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
  }catch{
   el.textContent='离线资源不全，请重新解压'
  }
 },true)
})()
