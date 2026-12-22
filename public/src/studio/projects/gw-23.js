import {fmt,number,pick,circle,line,label,right,group,grad,sheet,svgFile,letter} from '../kit.js'
const families=['1015 22a','1007','尚无编号'],mats=['PVC','硅胶','未指定'],swatches=['海蓝','朱红','墨黑']
export default {
 kind:'工程图台',title:'线材截面询样图',role:'线材销售',craft:'产品配置制图',
 lead:'只说“要硅胶线”仍有两个目录条目。把线身字样、股数和单丝直径放在一张截面图上，请客户认样。',
 action:'更改股数和单丝直径，观察截面。取消线身编号，看看还剩几个候选条目。',output:'线材截面图和样品请求稿',
 story:[
 ['客户选材','客户口头说的材料名不能独立定位目录条目。另问线身连续印字和卷筒标签，避免把叫法近似的产品合成一个料号。'],
 ['工程记录','自填的股数和单丝直径只用来画截面、算圆面积之和。样品口述和官网已知字段分开存放。'],
 ['供应确认','把目录候选和假设截面发出，请供应方回传准确型号与规格书。资料未写明的温度、电压和认证不自动补值。']
 ],
 boundary:'颜色、股数和单丝直径为独立演示参数，未绑定任何目录规格。截面只作几何说明，不作为载流量、绝缘或选材建议。',
 fields:[pick('series','线身字样',families),pick('mat','外皮材料',mats),pick('n','示例股数',['7','19','37'],'19'),number('d','单丝 Ø / mm',.16,.05,.6,.01),pick('color','线身颜色',swatches)],
 presets:[['识别线身',{}],['只知材料',{series:families[2],mat:'硅胶'}],['补录卷标',{series:'1007',mat:'硅胶',n:'37',d:.1,color:'朱红'}]],
 compute({series,mat,n,d,color}){
  const bad=series===families[2]||mat==='未指定',count=series===families[2]?2:1,area=+n*Math.PI*d*d/4,tone=['#1877b2','#b53723','#223442'][swatches.indexOf(color)]
  const levels=+n===7?1:+n===19?2:3,r=123/(2*levels+1)
  const strands=(x,y)=>circle(x,y,r*.96,'url(#cu)','stroke="#994f26" stroke-width="1.4"')
  let metal=strands(0,0)
  for(let k=1;k<=levels;k++)for(let i=0;i<6;i++){
   const a=Math.PI*i/3,b=a+Math.PI/3
   for(let j=0;j<k;j++)metal+=strands(2*r*((k-j)*Math.cos(a)+j*Math.cos(b)),2*r*((k-j)*Math.sin(a)+j*Math.sin(b)))
  }
  const v=sheet('线材结构示意',label(41,48,'截面样卡  /  '+color,23,'#243c46',600)+right(860,49,'SECTION   23',18,'#345862')+
   group(268,282,circle(0,0,185,tone,'filter="url(#ds)"')+circle(0,0,158,'#ffffff22')+circle(0,0,132,'#532f17')+metal)+
   group(544,148,label(0,0,'目录字样',19,'#496774')+label(0,49,series,33,'#193342',650)+label(0,107,'模拟绞线',19,'#496774')+label(0,155,n+' × Ø'+d+' mm',29,'#193342',650)+line(0,191,290,191,'#adbec2',1)+label(0,232,'单丝截面合计',19,'#496774')+label(0,287,fmt(area,4)+' mm²',37,tone,650)),'#e7eeeb',grad('cu',['#f8d494','#e49555','#bc6434'],true))
  return {visual:v,bad,title:count===2?'材料名对应两个条目':bad?'还需核对外皮材料':'可按目录字样询样',detail:`${n} × π × (${d} ÷ 2)² ≈ ${fmt(area,4)} mm²。${bad?'请补充线身印字与卷标照片。':'把输入参数随样图交给供应方核规格。'}`,
   rows:[['目录候选',count===2?families.slice(0,2).join('、'):series],['外皮',mat],['单丝截面合计',fmt(area,4)+' mm²']],
   files:[svgFile('cable-sample',v),letter('cable-request','线材样品规格核对',`目录记号为 ${series}，材质 ${mat}，颜色 ${color}。\n自报参数 ${n} 股，单丝直径 ${d} mm，仅供查找。请核对卷标和准确料号，附对应规格书。`)]}
 }
}
