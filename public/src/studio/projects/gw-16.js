import {number,range,pick,rect,line,path,label,mid,right,group,grid,grad,sheet,dim,file,svgFile} from '../kit.js'
const grips=['平口示例','异形待定']
export default {
 kind:'工程图台',title:'试样夹持区标绘',role:'仪器选型',craft:'试样标注',
 lead:'两端各夹进去一截，试样中间还能留多长？在寄样前把夹持区涂出来，让双方对着同一张图说话。',
 action:'缩短试样，观察中间标距越界。再调整两端夹持区，核算剩余自由段。',output:'试样尺寸图与寄样说明',
 story:[
 ['试样提供方','同时给总长、两端夹持长度和要观察的标距。只发总长时，左右夹具实际会覆盖哪里还看不出来。'],
 ['应用工程','先算几何自由段，再对照标距。机器的有效行程和有效宽度保留在旁边，避免拿机器行程充当夹持长度。'],
 ['样品确认','异形试样单独补端部特写，附材料、厚度和预计载荷。请供应商在寄样前确认夹具和费用，不根据轮廓直接配型。']
 ],
 boundary:'RW-8718 的公开行程与宽度只用作背景。图中几何关系为自拟试样，不构成夹具适用性、试验力或操作结论。',
 fields:[number('total','试样总长 / mm',180,90,360),number('span','目标标距 / mm',80,20,200),range('grip','每端夹持 / mm',35,10,54),pick('ends','端部',grips)],
 presets:[['原试样',{}],['缩短试样',{total:132}],['重画夹持区',{total:132,grip:24}]],
 compute({total,span,grip,ends}){
  const free=total-2*grip,delta=free-span,bad=delta<0||ends!==grips[0],sc=Math.min(680/total,780/span),l=total*sc/2,g=grip*sc,m=span*sc/2
  const r=l*.54,q=l*.28,ink='#274656',red='#bd3524',mint='#047866',c=delta<0?red:mint
  const spec=path(`M${-l} -63 H${-r} C${-r*.72} -63 ${-q*1.2} -29 ${-q} -29 H${q} C${q*1.2} -29 ${r*.72} -63 ${r} -63 H${l} V63 H${r} C${r*.72} 63 ${q*1.2} 29 ${q} 29 H${-q} C${-q*1.2} 29 ${-r*.72} 63 ${-r} 63 H${-l}Z`,'url(#metal)','#7395a2',2)
  const jaw=group(-l,0,rect(0,-83,g,166,'url(#hatch)',5,'stroke="#426983" stroke-width="2"')+rect(0,-105,g,28,'#395972',4)+rect(0,77,g,28,'#395972',4)+mid(g/2,7,grip,19,'#254860',650))
  const v=sheet('试样标距和夹持区',grid(30,'#687f8f',.16)+label(30,41,'拉伸试样   /   夹持草图',22,ink,600)+right(867,40,'mm',21,ink)+group(450,265,spec+jaw+group(0,0,jaw,'scale(-1 1)')+dim(-l,-135,l,-135,'总长 '+total,ink)+
   (free>0?dim(-l+g,147,l-g,147,'自由段 '+free,ink):'')+line(-m,-62,-m,55,c,3)+line(m,-62,m,55,c,3)+dim(-m,-62,m,-62,span,c)+mid(0,7,'标距',18,c,600))+
   mid(450,499,ends+'   /   每端 '+grip+' mm',20,ink,600),'#edf2f3',grad('metal',['#b5c7cd','#f3f7f9','#a1b5c1'])+'<pattern id="hatch" patternUnits="userSpaceOnUse" width="9" height="9" patternTransform="rotate(45)"><rect width="9" height="9" fill="#a2c4d4" opacity=".8"/><path d="M0 0V9" stroke="#567789" stroke-width="2"/></pattern>')
  return {visual:v,bad,title:delta<0?'标距还差 '+(-delta)+' mm':bad?'需补端部照片':'标距外余 '+delta+' mm',detail:`${total} − 2 × ${grip} = ${free} mm。${free<0?'两端夹持区重叠。':delta<0?'需与工程师重议试样或夹持区。':bad?'异形端部另核夹具。':'只通过长度核对，需再确认材料与夹具。'}`,
   rows:[['剩余自由段',free+' mm'],['公开有效行程','0–800 mm'],['公开有效宽度','400 mm']],
   files:[svgFile('grip-zones',v),file('grip-inquiry.txt',`试样示例 / ${ends}\n总长 ${total} mm\n夹持 ${grip} mm × 2\n目标标距 ${span} mm\n自由段 ${free} mm\n需补材料、厚度、预计载荷与端部照片。`)]}
 }
}
