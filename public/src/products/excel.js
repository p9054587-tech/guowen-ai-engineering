// Read one worksheet from a small, values-only .xlsx. Never execute formulas or follow external links.
import {headings,readRows} from './logic.js'
const bad=()=>{throw Error('文件不是可读取的 Excel 样表，请另存为标准 .xlsx 或 UTF-8 CSV。')}
async function readParts(file){
 if(file.size>2e6)throw Error('请将工作簿精简到 2 MB 以内，仅保留一张数据表。')
 const raw=new Uint8Array(await file.arrayBuffer()),v=new DataView(raw.buffer)
 const i16=(i)=>v.getUint16(i,true),i32=(i)=>v.getUint32(i,true)
 const decode=(bytes)=>new TextDecoder('utf-8',{fatal:true}).decode(bytes)
 let end=raw.length-22
 while(end>=0&&end>raw.length-66000&&i32(end)!==0x06054b50)end--
 if(end<0||i32(end)!==0x06054b50||i16(end+10)>180)bad()
 const files={},count=i16(end+10)
 let at=i32(end+16),nSheets=0
 for(let item=0;item<count;item++){
   if(i32(at)!==0x02014b50)bad()
   const method=i16(at+10),size=i32(at+20),full=i32(at+24),len=i16(at+28),head=i32(at+42)
   const name=decode(raw.subarray(at+46,at+46+len))
   at+=46+len+i16(at+30)+i16(at+32)
   if(/^xl\/worksheets\/sheet[0-9]+\.xml$/.test(name))nSheets++
   if(name!=='xl/worksheets/sheet1.xml'&&name!=='xl/sharedStrings.xml')continue
   if(i32(head)!==0x04034b50||full>2400000||(i16(head+6)&1)||files[name])bad()
   const pos=head+30+i16(head+26)+i16(head+28)
   if(pos+size>raw.length)bad()
   const bytes=raw.slice(pos,pos+size)
   let data
   if(method===0)data=bytes
   else if(method===8){
    let reader
    try{reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()}
    catch{throw Error('当前浏览器无法解压表格。可将样表另存为 UTF-8 CSV 后导入。')}
    data=new Uint8Array(full)
    let offset=0
    while(true){
     const chunk=await reader.read()
     if(chunk.done)break
     if(offset+chunk.value.length>full){await reader.cancel();bad()}
     data.set(chunk.value,offset);offset+=chunk.value.length
    }
    if(offset!==full)bad()
   }else bad()
   if(data.length!==full)bad()
   const xml=decode(data)
   if(/<!DOCTYPE|<!ENTITY/i.test(xml))bad()
   const dom=new DOMParser().parseFromString(xml,'application/xml')
   if(dom.getElementsByTagName('parsererror').length)bad()
   files[name]=dom
 }
 if(nSheets>1)throw Error('请只保留需要导入的一张数据表，避免漏掉其他工作表。')
 if(!files['xl/worksheets/sheet1.xml'])bad()
 return files
}
const tags=(root,t)=>Array.from(root.getElementsByTagNameNS('*',t))
const strings=x=>tags(x,'t').map(s=>s.textContent).join('')
export async function readExcel(c,file){
 let parts
 try{parts=await readParts(file)}catch(e){if(/[\u4e00-\u9fff]/.test(e.message))throw e;bad()}
 const shared=parts['xl/sharedStrings.xml'],db=shared?tags(shared,'si').map(strings):[]
 const rows=tags(parts['xl/worksheets/sheet1.xml'],'row')
 const matrix=[]
 const head=headings(c.m).map(v=>v.replaceAll(' · ',' '))
 const normalize=v=>String(v).replaceAll(' · ',' ').trim()
 let idx
 for(const row of rows){
  const line=Array(41).fill('')
  for(const cell of tags(row,'c')){
   if(tags(cell,'f').length||cell.getAttribute('t')==='e')throw Error('导入区只接收已确认的值，请先粘贴为数值并清除单元格错误。')
   const ref=cell.getAttribute('r')?.match(/^[A-Z]+/)?.[0]
   if(!ref)bad()
   const at=[...ref].reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0)-1
   const raw=tags(cell,'v')[0]?.textContent||'',t=cell.getAttribute('t')
   const value=t==='s'?db[Number(raw)]:t==='inlineStr'?strings(cell):raw
   if(at>=line.length&&value)throw Error('请按样表列名填写，在同一张表内导入。')
   if(at<line.length)line[at]=String(value??'')
  }
  if(!idx){
   const ns=line.map(normalize)
   if(head.every(k=>ns.includes(k))){
    if(head.some(k=>ns.lastIndexOf(k)!==ns.indexOf(k)))throw Error('列名重复，请保留唯一表头。')
    idx=head.map(k=>ns.indexOf(k))
    matrix.push(headings(c.m))
   }
   continue
  }
  const chosen=idx.map(n=>line[n])
  if(chosen.some(x=>x.trim()))matrix.push(chosen)
 }
 if(!idx)throw Error('未找到匹配的列名，请使用本应用的 Excel 样表。')
 return readRows(c,matrix.map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\n'))
}

