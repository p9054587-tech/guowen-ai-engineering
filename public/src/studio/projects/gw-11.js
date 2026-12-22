import {range,pick,number,fmt,grid,rect,mid,circle,line,path,label,right,group,seq,sheet,svgFile,csv,hit} from '../kit.js'
const lanes=['叠合图','只看 A','只看 B'],revs=['A 版','B 版','未注明']
export default {
 kind:'工程图台',title:'零件改图叠合比对',role:'工艺复核',craft:'版本图形比对',
 lead:'腔体外廓没变，右上孔却移了 3 毫米。把新旧两张图对到同一个基准，再核对检验单跟的是哪一版。',
 action:'拖动偏移量，观察 02 孔和检验记录。点图上的孔可以逐个看位置。',output:'变更叠图与孔位复核表',
 story:[
 ['工程变更','把零件号、坐标原点和两张图的朝向先对齐。示例固定左下角基准，只移动一个孔位，外轮廓保持一致。'],
 ['工艺复查','把每个孔的旧坐标、新坐标和偏移量分别写入表格。叠图只帮助定位，不能用整张图相似就判定版次相同。'],
 ['检验接手','新图和检验单分别选版。旧检验单随图流转时提示换单；两者更新后，再由检验员核对量具与检验程序。']
 ],
 boundary:'以独立绘制的矩形腔体为例。这里只计算名义坐标偏移，未载入原厂图纸、公差带、刀路或实物测量值。',
 fields:[range('shift','02 孔左移 / mm',3,0,12,.5),pick('view','图层',lanes),pick('point','检查孔号',['01','02','03','04'],'02'),pick('qc','检验单',revs,'B 版'),pick('job','加工单',revs,'B 版')],
 presets:[['两版叠合',{}],['漏换检验单',{qc:'A 版'}],['两单同步',{shift:5,view:'只看 B'}]],
 compute({shift,view,point,qc,job}){
  const pts=[[12,68],[108,68],[108,12],[12,12]],now=pts.map(([x,y],i)=>[i===1?x-shift:x,y]),sel=+point-1,bad=qc!=='B 版'||job!=='B 版'
  const a='#ffaf72',b='#55e7ff',both=view===lanes[0],blue='#99b6d5'
  const slots=pts.map(([x,y],i)=>{
   const X=x*4,Y=(80-y)*4,delta=(now[i][0]-x)*4
   return hit('point','0'+(i+1),'选择 0'+(i+1)+' 孔',group(X,Y,
    circle(0,0,31,'transparent')+(view!==lanes[2]?circle(0,0,15,'none',`stroke="${a}" stroke-width="3" stroke-dasharray="6 3"`):'')+
    (view!==lanes[1]?circle(delta,0,15,'#0684a44a',`stroke="${b}" stroke-width="3"`):'')+
    line(-23+delta,0,23,0,blue,1)+line(delta,-23,delta,23,blue,1)+mid(i===1||i===2?-47+delta:47,6,'0'+(i+1),18,i===sel?'white':blue,650)+
    (sel===i?circle(delta,0,25,'none','stroke="white" stroke-width="1.6"'):'')
   ),sel===i)
  }).join('')
  const body=group(55,111,rect(0,0,480,320,'#142f49',20,'stroke="#a9cde4" stroke-width="2"')+rect(64,80,352,156,'#07192d',18,'stroke="#82a8cb" stroke-width="3"')+
   seq(6,i=>rect(84+55*i,96+(i%2)*23,33,102,'#214b6c',7,'stroke="#7ba5c3" stroke-width="1.3"'))+slots)
  const dx=now[sel][0]-pts[sel][0]
  const glass=group(723,256,circle(0,0,127,'#08192a','stroke="#476a87" stroke-width="2"')+line(-115,0,115,0,'#557995',1)+line(0,-115,0,115,'#557995',1)+
   (view!==lanes[2]?circle(-dx*6,0,45,'none',`stroke="${a}" stroke-width="4" stroke-dasharray="9 4"`):'')+(view!==lanes[1]?circle(dx*6,0,45,'#1285a443',`stroke="${b}" stroke-width="4"`):'')+
   mid(0,170,`${point} 孔    ΔX   ${dx} mm`,22,'#dcf6ff',600))
  const v=sheet('孔位变更对照',grid()+label(41,52,'冷却腔体     /     '+view,24)+right(859,50,'DWG    011',17,blue)+body+glass+label(54,495,'A   /   原图',20,a)+label(237,495,'B   /   变更',20,b)+right(855,495,'基准   左下角',19,blue))
  return {visual:v,bad,title:bad?'有单据未跟到 B 版':shift?'02 孔左移 '+shift+' mm':'四个孔心均重合',
   detail:bad?`加工单为“${job}”，检验单为“${qc}”。请先核实变更通知和两张单的版次。`:`${point} 孔 X 坐标从 ${pts[sel][0]} 到 ${now[sel][0]} mm。两张单均标 B，仍需人工签发。`,
   rows:[['A 版孔心',pts[sel].join(', ')+' mm'],['B 版孔心',now[sel].join(', ')+' mm'],['单据',job+' / '+qc]],
   files:[svgFile('drawing-compare',v),csv('hole-register',[['加工单',job,'检验单',qc],['孔号','原 X','原 Y','新 X','新 Y','X 差值'],...pts.map(([x,y],i)=>['P0'+(i+1),x,y,...now[i],now[i][0]-x])])]}
 }
}
