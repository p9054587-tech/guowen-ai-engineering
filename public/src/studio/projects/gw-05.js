import {number,pick,file,fmt,svgFile,sheet,grid,group,line,rect,circle,dim,mid,label} from '../kit.js'
import {solid,render} from '../solid.js'
export default {
 kind:'三维模型',title:'四孔底板建模与出图',craft:'机械制图',role:'机加工程',
 lead:'把一张只有孔距的询价草图，补成能旋转的通孔模型和可核尺寸的 DXF 俯视图。',
 action:'放大孔径，检查孔边到板边的距离。视图切到俯视图可看中心距。',output:'通孔模型与二维 DXF',
 story:[
 ['接图','图纸和邮件各写一个孔距时先明确基准。取左下角为零点，图上保留四个孔心，不把孔边当孔心。'],
 ['工程核对','把长度、宽度、厚度、孔径和边距做成参数。修改一个值，同时重画三维模型和俯视图，消除两份文件各改各的风险。'],
 ['报价准备','导出的两个文件使用同一尺寸编号。要报价还需客户给材料、精度、表面处理和数量，缺项继续留在原询价单里。']
 ],
 boundary:'独立构造的等边距四孔板。4 毫米留边是本次演练设定。图形未带公差和加工要求，不用于直接加工或强度判断。',
 fields:[number('w','长度 / mm',140,90,220),number('d','宽度 / mm',90,78,180),number('h','厚度 / mm',16,4,38),number('dia','孔径 / mm',12,4,24),number('edge','孔心边距 / mm',14,13,28),pick('view','看图方式',['立体图','俯视图'])],
 presets:[['初版底板',{}],['扩孔到 24',{dia:24}],['孔心内移',{dia:24,edge:19,view:'俯视图'}]],
 compute({w,d,h,dia,edge,view},ctx){
  const r=dia/2,min=edge-r,bad=min<4,m=solid(),points=[[edge,edge],[w-edge,edge],[w-edge,d-edge],[edge,d-edge]],col=bad?'#ee9268':'#bed3df'
  const ed=[edge,w/2-edge,edge,d/2-edge]
  points.forEach(([x,y],i)=>m.ring('bore_'+(i+1),x,y,0,r,h,col,r,28,[...(i===1||i===2?[ed[1],edge]:[edge,ed[1]]),...(i<2?[edge,ed[3]]:[ed[3],edge])]))
  const name=`P-${w}-${d}-${h}-D${dia}-E${edge}`,s=Math.min(610/w,332/d),a=w*s,b=d*s
  const plan=sheet(name,grid(28)+label(28,43,'P  /  俯视   ·   mm',20)+group(450-a/2,270-b/2,
   rect(0,0,a,b,'#153d62',1,'stroke="#b7e1ff" stroke-width="2"')+
   points.map(([x,y])=>group(x*s,y*s,circle(0,0,r*s,'#0b2037',bad?'stroke="#ff987a" stroke-width="3"':'stroke="#a9f0ff" stroke-width="2"')+line(-r*s-9,0,r*s+9,0)+line(0,-r*s-9,0,r*s+9))).join('')+
   dim(edge*s,-18,a-edge*s,-18,(w-2*edge)+' mm','#97dce9')+dim(a+35,edge*s,a+35,b-edge*s,d-2*edge+' mm','#97dce9')+dim(0,b+38,a,b+38,w+' mm','#c7e5ee'))+mid(450,520,`4 × Ø${dia}   /   孔心边距 ${edge}   /   厚 ${h}`,19))
  const coords=[[0,0],[w,0],[w,d],[0,d]]
  const entities=coords.flatMap(([x,y],i)=>[0,'LINE',8,'PROFILE',10,x,20,y,11,coords[(i+1)%4][0],21,coords[(i+1)%4][1]])
  points.forEach(([x,y])=>entities.push(0,'CIRCLE',8,'THRU',10,x,20,y,40,r))
  const dxf=[0,'SECTION',2,'HEADER',9,'$INSUNITS',70,4,0,'ENDSEC',0,'SECTION',2,'ENTITIES',...entities,0,'ENDSEC',0,'EOF',''].join('\r\n')
  const spin=view==='立体图'
  return {spin,visual:spin?render(m,ctx.camera,{name:'四孔安装板  /  通孔',figure:'P  ·  Ø'+dia+' mm',el:39,az:26,dark:true,caption:`${w} × ${d} × ${h} mm     /     孔心边距 ${edge} mm`}):plan,bad,
   title:'最小留边 '+fmt(min)+' mm',detail:`孔心到边 ${edge} − 半径 ${r} = ${min} mm。${bad?'低于本例 4 mm 要求，先调孔位或缩孔。':'符合这次演练的留边要求，可对照俯视图核对孔距。'}`,
   rows:[['横向孔距',w-2*edge+' mm'],['纵向孔距',d-2*edge+' mm'],['几何净体积',fmt((w*d-4*Math.PI*r*r)*h/1000)+' cm³']],
   files:[file(name+'.dxf',dxf,'application/dxf'),m.obj(name),svgFile(name,plan)]}
 }
}
