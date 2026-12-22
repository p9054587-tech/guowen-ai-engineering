import {pick,csv} from '../kit.js'
import {solid,render} from '../solid.js'
const marks=['12 点','3 点','6 点','9 点'],views=['插合面','线端背面'],codes=['F102T03J056-130','F102T03J056-150M']
export default {
 kind:'三维模型',title:'圆形插头观察面校对',role:'连接器选型',craft:'视角转换建模',
 lead:'同一颗定位销，从正面看在 3 点，翻到背面却在 9 点。把照片方向换到同一面，再核对料号尾缀。',
 action:'把照片翻到线端背面，改定位销方位，观察模型上的橙色标记。',output:'插头示意模型与照片标注单',
 story:[
 ['售前识图','保留目录中的完整料号。客户来图单独登记观察面和定位标记，不能只按 F102T03J056 前半段搜索就确认同款。'],
 ['样件核对','示意件先对正顶部，再沿竖轴翻面。照片读数从时钟方位转换到统一插合面，3 点与 9 点会互换。'],
 ['跟单取证','当料号尾缀不同或方向不一致，退回索取带标尺的正反面照片和配对端图纸。匹配结果只供资料员定位样件。']
 ],
 boundary:'三针几何、尺寸和方位都是自拟教学参数，未将目录料号对应到实际针位。仅核对观察方向和文字，不认定机械或电气兼容。',
 fields:[pick('sku','原始料号',codes),pick('offer','候选料号',codes),pick('face','来图方向',views),pick('clock','照片定位销',marks,'3 点'),pick('pins','演示针数',['3','4','5','6'])],
 presets:[['正面照片',{}],['翻面未换算',{face:views[1]}],['按背面重读',{face:views[1],clock:'9 点'}]],
 compute({sku,offer,face,clock,pins},ctx){
  const m=solid(),hole=marks.indexOf(clock),rev=face===views[1],i=rev?(4-hole)%4:hole
  const mismatch=sku!==offer,bad=mismatch||i!==1||pins!=='3'
  m.ring('body',0,0,0,11,17,'#a9bdcf',0,36)
  m.ring('band',0,0,1,12.2,4,'#748ba4',0,36)
  m.ring('collar',0,0,16.5,13.6,4.5,'#c9dbe3',0,40)
  m.ring('guard',0,0,21,12.7,8,'#b4cdda',10.8,40)
  m.ring('insulator',0,0,21,10.7,3.7,'#243b56',0,36)
  for(let j=0;j<+pins;j++){
   const theta=j*Math.PI*2/+pins,x=5.6*Math.sin(theta),y=5.6*Math.cos(theta)
   m.ring('pin_'+(j+1),x,y,24.7,1.46,6.7,'#ffd477',0,14)
   m.ring('tip_'+(j+1),x,y,31.4,1.46,1.2,'#ffdc87',0,14,null,.8)
  }
  const x=[0,11.8,0,-11.8][i],y=[11.8,0,-11.8,0][i]
  m.box('index',x-1.75,y-1.75,24,3.5,3.5,5.5,'#ff833c')
  return {spin:true,visual:render(m,ctx.camera,{name:'插合面  /  顶部为 12 点',figure:pins+' PIN',caption:`照片 ${clock}     /     换算到插合面 ${marks[i]}`,dark:true,el:66,az:0,maxHeight:396}),
   bad,title:mismatch?'料号后缀不同':pins!=='3'?'演示针数不同':i!==1?'定位方向不一致':'方向和文字相符',
   detail:`${rev?'背面图沿竖轴翻转':'正面图原样保留'}，换算后定位销在 ${marks[i]}。参考样件约定为 3 点、3 针。${bad?'请补配对端图纸。':'仍需查正式规格。'}`,
   rows:[['参考号',sku],['候选号',offer],['统一观察面',marks[i]]],files:[m.obj('connector-study-'+pins),csv('photo-note',[['观察面','照片方位','正面方位','针数','参考号','候选号','复核'],[face,clock,marks[i],pins,sku,offer,bad?'补件':'核图']])]}
 }
}
