import {memo,pick,unique,fmt,clip,sheet,rect,mid,label,right,line,group,hit,csv,svgFile} from '../kit.js'
const groups=['冷冻蛋糕','速冻食品'],anchor=[500000,1000000],original='冷冻蛋糕 50万箱\n速冻食品 100万箱'
const parse=t=>{
 const lines=t.split(/\r?\n/).filter(x=>x.trim()),notes=[]
 const rows=groups.map(k=>{
  const hits=lines.filter(r=>r.trim().startsWith(k))
  if(hits.length!==1)return {text:hits.length?'重复行':'未列出',value:null}
  const raw=hits[0].trim().slice(k.length).trim(),m=raw.match(/^(\d{1,9}(?:\.\d{1,4})?)\s*(万箱|箱)$/)
  return {text:clip(raw,12),value:m?+m[1]*(m[2]==='万箱'?10000:1):null}
 })
 return {rows,extra:lines.filter(r=>!groups.some(k=>r.trim().startsWith(k))).length}
}
export default {
 kind:'业务工具',title:'两份公示稿逐项对读',craft:'文档比对',role:'报告编制',
 lead:'两份稿件总数都是 150 万箱，里面的两项可能写反了。把项目名称和单位一起核对，直接圈出原行。',
 action:'把两项数互换，再把“50 万箱”写成“500000 箱”，看哪些差异会保留。',output:'差异批注页与校对底表',
 story:[
 ['编制人员','从公示标题中逐项抄录产品和产量，建立本次对照值。只取标题能支持的字段，不补写未读取的报告正文。'],
 ['复核人员','把万箱换算成箱，再按产品名配对。即便总量相同，两个分项倒置仍各算一条差异。重复行和单位不明保留为待核。'],
 ['签发前','将稿号、原写法、换算量和差值放入同一底表。复核人回到来源修正文稿，工具不替换原文件，也不代签。']
 ],
 boundary:'参照值仅取自公示标题。右侧为自拟校样。只识别“产品名 数量 箱或万箱”的逐行文本，不能据此判断项目合规性。',
 fields:[pick('focus','聚焦产品',groups),pick('rev','校样版次',['初稿','复校','三校']),memo('draft','待校文本',original,480)],
 presets:[['逐项一致',{}],['调换两项',{draft:'冷冻蛋糕 100万箱\n速冻食品 50万箱'}],['换算单位',{draft:'冷冻蛋糕 500000箱\n速冻食品 100万箱',rev:'复校'}]],
 compute({focus,rev,draft}){
  const {rows,extra}=parse(draft),n=rows.filter((r,i)=>r.value!==anchor[i]).length+extra,bad=n>0
  const sum=rows.some(r=>r.value===null)||extra?null:rows[0].value+rows[1].value
  const ink='#1b2e3d',blue='#195c8d',red='#b43e2d',green='#176450',sel=groups.indexOf(focus)
  const compare=rows.map(({value,text},i)=>{
   const diff=value===null?'核对单位':value===anchor[i]?'一致':(value>anchor[i]?'+':'')+fmt((value-anchor[i])/10000,4)+' 万箱',c=value===anchor[i]?green:red
   return hit('focus',groups[i],'核对'+groups[i],group(0,164+i*104,rect(43,0,814,91,sel===i?'#e2eef5':'#ffffff',2)+
    label(69,53,groups[i],23,ink,600)+label(266,53,anchor[i]/10000+' 万箱',23,ink)+label(475,53,text,21,c,600)+right(836,53,diff,20,c,600)+(value!==anchor[i]?line(472,65,627,65,c,2):'')),sel===i)
  }).join('')
  const v=sheet('公示标题与录入稿对照',rect(22,22,856,496,'#fdfcf7',2,'filter="url(#ds)"')+label(55,79,'逐项校对单',34,ink,650)+right(842,76,rev+'    /    年产量',21,blue)+
   line(53,102,844,102,ink,2)+['项目','公示标题','录入值','差异'].map((k,i)=>label([69,266,475,753][i],141,k,19,'#586774')).join('')+compare+
   line(53,375,844,375,ink,1)+label(69,419,'合计',22,ink,600)+label(266,419,'150 万箱',23,ink,550)+label(475,419,sum===null?'待核':fmt(sum/10000,4)+' 万箱',22,ink,550)+
   label(69,482,'复核标记    /    '+(bad?'保留原值，退回核对':'两项数值对应'),20,bad?red:green,600),'#c0c5bf')
  return {visual:v,bad,title:bad?(sum===1500000?'总量没变，':'')+n+' 处待核':'两项数值均相符',
   detail:`${focus}原为 ${anchor[sel]/10000} 万箱，校样${rows[sel].value===null?'无法换算':('折合 '+fmt(rows[sel].value)+' 箱')}。${extra?'另有 '+extra+' 行未识别。':'点击表格可切换核对项。'}`,
   rows:[['稿件',rev],['校样合计',sum===null?'待核':fmt(sum)+' 箱'],['核对结果',bad?'退回复核':'转人工复校']],
   files:[svgFile('proof',v),csv('proof-list',[['项目','公开标题（箱）','校样原值','换算（箱）','差量（箱）'],...rows.map((r,i)=>[groups[i],anchor[i],r.text,r.value??'',r.value===null?'待核':r.value-anchor[i]]),['未匹配行数',extra],['校样原文',draft]])]}
 }
}
