import {fmt,number,pick,memo,words,hit,circle,line,label,mid,right,group,grid,sheet,svgFile,csv} from '../kit.js'
const list='P01 0 0\nP02 14 9\nP03 22 7\nP04 27 19\nP05 40 15\nP06 46 23'
const variants=['手簿软件','手簿固件','Boat 手册'],versions=['Hi-Survey V5.1.1','V1.1.5','Boat A7']
function parse(src){
 const seen=new Set(),errors=[],pts=[]
 src.split(/\r?\n/).forEach((row,i)=>{
  if(!row.trim())return
  const [id,x,y,extra]=words(row)
  if(!/^[A-Z]\d{1,4}$/.test(id)||extra||![x,y].every(n=>/^-?\d{1,5}(\.\d{1,3})?$/.test(n))){errors.push(i+1);return}
  if(seen.has(id))errors.push(i+1)
  seen.add(id);pts.push({id,x:+x,y:+y,row:i+1})
 })
 return {pts,errors}
}
export default {
 kind:'业务工具',title:'测点回放与版本交接',role:'测绘支持',craft:'测点数据可视化',
 lead:'把测试点号画出来，按采集顺序回放。发现重复点时，连同手簿软件和固件版本一起交给支持人员。',
 action:'点图上的测点反查源行，或改一条坐标。再看把固件版本填进软件栏会发生什么。',output:'点序回放图与版本记录',
 story:[
 ['外业记录','选用一组自拟局部坐标。按记录顺序连线，保留点名和原行号，不把点号相近当作距离相近。'],
 ['内业复查','逐行检查编号复用和坐标格式。重复编号保留两处位置并提示源行，不让最后一次录入覆盖第一次。'],
 ['产品支持','手簿软件、手簿固件和船用手册是三个目录。把对应版本与问题记录一起交接，避开仅凭相似编号判断升级或兼容。']
 ],
 boundary:'局部平面点为虚构教学数据，无地理坐标。请勿粘贴真实测区或敏感点位。公开版本用于目录分类，不代表最新版本或升级建议。图不可用于导航或工程放样。',
 fields:[pick('type','查找类别',variants),pick('edition','目录条目',versions),number('at','查看源行',4,1,80),memo('src','局部坐标 · 点号 X Y',list,880)],
 presets:[['逐点回放',{}],['重用点号',{src:list.replace('P04','P02'),edition:versions[1]}],['核对固件',{type:variants[1],edition:versions[1],at:6}]],
 compute({type,edition,at,src}){
  const {pts,errors}=parse(src),selected=pts.find(p=>p.row===at),correct=variants.indexOf(type)===versions.indexOf(edition),bad=!correct||!!errors.length||!selected||pts.length<2
  const lo=k=>Math.min(...pts.map(v=>v[k])),hi=k=>Math.max(...pts.map(v=>v[k]))
  const s=pts.length?Math.min(692/Math.max(.01,hi('x')-lo('x')),310/Math.max(.01,hi('y')-lo('y'))):1
  const plot=pts.map(v=>({...v,u:450+s*(v.x-(hi('x')+lo('x'))/2),v:259-s*(v.y-(hi('y')+lo('y'))/2)}))
  const length=pts.slice(1).reduce((a,p,i)=>a+Math.hypot(p.x-pts[i].x,p.y-pts[i].y),0)
  const tr=plot.map(({u,v},i)=>i?line(plot[i-1].u,plot[i-1].v,u,v,'#72dcc6',4):'').join('')+plot.map(({id,u,v,row},i)=>{
   const focus=row===at,tone=errors.includes(row)||plot.filter(p=>p.id===id).length>1?'#ffb38c':focus?'#fff2ae':'#90e9f3'
   return hit('at',row,'查看源行 '+row,group(u,v,circle(0,0,focus?19:14,tone,'opacity=".2"')+circle(0,0,7,tone)+line(-16,0,16,0,tone,1)+line(0,-16,0,16,tone,1)+(pts.length<=14||focus?mid(0,i%2?-28:40,id,18,tone,600):'')),focus)
  }).join('')
  const v=sheet('示例点序回放',grid(32,'#7aafae',.42)+label(41,48,'局部点序   /   '+pts.length+' 点',22)+right(854,48,edition,20,'#a6cce0')+
   (tr||mid(450,275,'请按 点号 X Y 录入两行',26))+label(41,507,selected?selected.id+'   /   ('+selected.x+', '+selected.y+')':'源行待核',21)+right(854,506,'折线长 '+fmt(length)+' m',22,'#98ebcc',600),'#092432')
  const rows=[['资料类别',type],['待核源行',errors.join('、')||'无'],['查看点',selected?.id||'无有效记录']]
  return {visual:v,bad,title:errors.length?'第 '+errors.slice(0,3).join('、')+' 行待查':!correct?'资料类别与版本不符':!selected?'请选有记录的行':pts.length<2?'至少填两个点':pts.length+' 个点可回看',
   detail:(errors.length?'请核对点名重复或行格式。':'按源行顺序绘制，不改动数据。')+(correct?'对应目录为 '+edition+'。':'该类参考目录是 '+versions[variants.indexOf(type)]+'。'),
   rows,files:[svgFile('local-points',v),csv('survey-review',[[type,edition,bad?'需复核':'样本可读'],['源行','点号','局部 X','局部 Y'],...pts.map(v=>[v.row,v.id,v.x,v.y]),['问题行',errors.join('、')],['原文',src]])]}
 }
}
