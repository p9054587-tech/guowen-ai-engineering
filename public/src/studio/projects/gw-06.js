import {pick,input,hit,label,mid,right,rect,circle,group,line,path,grad,sheet,svgFile,csv,dim,grid,seq} from '../kit.js'
export default {
 kind:'工程图台',title:'仪表标注复核图',craft:'工艺图交互',role:'仪表售前',
 lead:'把手绘图的上、下两个标记录到同一张示意图，和产品资料逐项比对，发回有疑问的部分。',
 action:'点图里的 L 或 H 标签可翻转标记。切到其他型号时，原有规则立即停用。',output:'探头标注图与疑点表',
 story:[
 ['售前收图','来图的上下方向、测点编号和设备型号分开填。示例只录入两个探头标注，不猜测现场安装环境。'],
 ['资料校核','给 DT800 单设比对规则。切到其他设备即撤销规则，避免把同一张图跨型号沿用。上、下端相同也要退回。'],
 ['技术回信','把原标记和公开页的文字放进同一份表，图上只圈出差异。由设备方依据正式文件确认，不在软件中签发操作指令。']
 ],
 boundary:'仅作售前文字与图签比对。公开资料来自厂商展台，需复查正式图纸。示意图不得作为安装、调试或测量依据。',
 fields:[pick('model','型号',['DT800','其他型号']),input('tag','演示点号','D-014',12),pick('high','来图上端',['L','H','未标']),pick('low','来图下端',['H','L','未标'])],
 presets:[['原图标记',{}],['上下写反',{high:'H',low:'L'}],['复核新版',{tag:'D-014B'}]],
 compute({model,high,low,tag}){
  const known=model==='DT800',mistakes=+(high!=='L')+(low!=='H'),bad=!!(!known||mistakes||!tag.trim()),ref=known?['L','H']:['—','—']
  const color='#a5c9d8'
  const points=[high,low].map((mark,i)=>{
   const c=known&&mark===ref[i]?'#60eac4':'#ffbd8a'
   return group(0,176+188*i,rect(190,-16,171,32,'url(#pipe)',4)+rect(254,-32,35,64,'url(#pipe)',4)+rect(143,-21,104,42,'url(#sensor)',4)+rect(138,-17,10,34,'#4c99bd')+
   rect(346,-49,102,98,'url(#head)',14)+circle(397,0,42,'#0d4772','stroke="#82adc1" stroke-width="3"')+circle(397,0,27,'#0b2a43')+mid(397,7,i?'02':'01',21,'white',600)+
   line(456,0,500,0,c,2,'stroke-dasharray="6 4"')+hit(i?'low':'high',mark==='L'?'H':'L','切换'+(i?'下端':'上端')+'标记',
   rect(500,-38,107,76,'#1d3449',8,`stroke="${c}" stroke-width="2"`)+mid(553,12,mark,34,c,650))+
   mid(754,-3,ref[i],35,'#d6eafa',600)+mid(754,28,known?(mark===ref[i]?'标注相符':'有差异'):'未核实',18,c,550))
  }).join('')
  const v=sheet('仪表来图标注',grid()+rect(72,80,153,380,'#274864',60,'stroke="#779aad" stroke-width="3"')+rect(86,117,124,308,'url(#fluid)',34)+
    seq(13,i=>line(76,142+i*21,88+(i%3?4:15),142+i*21,color,2))+
    rect(64,102,171,14,'url(#pipe)',3)+rect(64,422,171,14,'url(#pipe)',3)+points+label(35,45,model+'   /   '+tag,22)+mid(553,75,'来图',20,color)+mid(754,75,'资料标记',20,color)+
    line(646,97,646,438,'#476579',1)+line(482,270,841,270,'#476579',1)+mid(450,508,'技术问询用图    /    示意比例',19,color),'#0b2031',
    grad('head',['#64c1ef','#1573a2','#174b72'])+grad('pipe',['#62798d','#e2e9ee','#879eac','#233847'])+grad('sensor',['#365565','#87bacf','#132433'])+grad('fluid',['#277190','#183e5a']))
  return {visual:v,bad,title:!known?'需索取对应型号资料':!tag.trim()?'补充测点编号':mistakes?mistakes+' 处图签不同':'两处标记相符',
   detail:known?`来图上 ${high}、下 ${low}。资料写作上 L、下 H。${bad?'请标记原图页码并发技术人员复查。':'仅完成标记对照，下一步核对设备文件版次。'}`:'没有这个型号的标记依据。两个位置保留来图原文。',
   rows:[['点号',tag||'待补'],['资料范围',known?'DT800 产品页':'待提供'],['交接',bad?'技术澄清':'复核文件版次']],
   files:[svgFile('instrument-review',v),csv('graphic-notes',[['型号','点位','位置','来图','参考标记'],[model,tag,'上',high,ref[0]],[model,tag,'下',low,ref[1]]])]}
 }
}
