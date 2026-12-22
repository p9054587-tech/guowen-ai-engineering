import {fmt,range,pick,rect,line,path,mid,group,grid,grad,sheet,svgFile,letter} from '../kit.js'
export default {
 kind:'工程图台',title:'双光束覆盖比较器',role:'海外技术销售',craft:'光学几何演示',
 lead:'同样照到 6 米外，45° 和 25° 的光圈各有多宽？让海外买家改距离，同时看光路和实际尺寸。',
 action:'把目标宽度拉到 5 米，移动距离，看哪一个光圈先覆盖目标线。',output:'双语光路图与选型邮件',
 story:[
 ['客户简报','先问垂直投射距离和目标宽度。只知道功率或灯珠数量，无法画出所需的几何光圈。'],
 ['方案对比','A 固定使用公开页 45°，B 是可调假设角。两组保持同一比例，地面白线标出目标宽度，避免自动缩放让小光圈看起来一样大。'],
 ['海外跟进','把距离、角度和几何直径写进英文邮件，请厂商补实测光度资料。只比较几何覆盖，不把看起来更宽说成更亮。']
 ],
 boundary:'正投、圆锥、平面近似。A 取公开 45°，B 为假设值。未计算照度、衰减、遮挡或边缘亮度，不代表灯具实测效果。',
 fields:[range('distance','投射距离 / m',6,2,12,.5),range('degrees','B 光束角 / °',25,12,60),range('width','目标宽 / m',2.5,1,8,.5),pick('lang','图纸',['中文','English'])],
 presets:[['6 米正投',{}],['目标加宽',{width:5}],['调整距离与角度',{width:5,distance:8,degrees:40,lang:'English'}]],
 compute({distance,degrees,width,lang}){
  const en=lang==='English',angles=[45,degrees],D=angles.map(x=>2*distance*Math.tan(x*Math.PI/360)),scale=Math.min(267/distance,355/Math.max(width,...D)),Y=108+distance*scale
  const bad=D.some(v=>v<width),colors=['#00e0ff','#fda769']
  const defs=angles.map((a,i)=>grad('beam'+i,[colors[i],colors[i]+'8a',colors[i]+'22'])).join('')+'<filter id="halo" x="-.5" y="-2" width="2" height="5"><feGaussianBlur stdDeviation="11"/></filter>'
  const lights=angles.map((a,i)=>{
   const r=D[i]*scale/2,span=width*scale/2,color=colors[i]
   return group(i?659:240,0,mid(0,51,(i?'B   /   ':'A   /   ')+a+'°',24,color,650)+
    path(`M0 108 L${-r} ${Y} Q0 ${Y+25} ${r} ${Y}Z`,'url(#beam'+i+')')+
    path('M-22 78H22L12 110H-12Z','#455366','#90a3ba',1)+rect(-15,105,30,6,color,3)+
    `<ellipse cx="0" cy="${Y}" rx="${r}" ry="14" fill="${color}" filter="url(#halo)"/><ellipse cx="0" cy="${Y}" rx="${r}" ry="14" stroke="${color}" fill="${color}" fill-opacity=".25"/>`+
    line(-span,Y+31,span,Y+31,'#e9f1ff',3)+line(-span,Y+22,-span,Y+40,'#fff')+line(span,Y+22,span,Y+40,'#fff')+
    mid(0,469,'Ø '+fmt(D[i])+' m',31,color,600)+mid(0,506,D[i]>=width?(en?'Meets width':'达到目标宽度'):(en?'Short by ':'差 ')+fmt(width-D[i])+' m',19,'#c7dcf7'))
  }).join('')
  const v=sheet('A / B '+distance+' m',grid(40)+lights+mid(450,51,distance+' m',21,'#d0e0f1')+mid(450,419,(en?'Target ':'目标 ')+width+' m',18),'#0c1629',defs)
  return {visual:v,bad,title:bad?D.filter(v=>v<width).length+' 组未盖满目标':'两组都达到目标宽度',detail:`光圈直径 = 2 × 距离 × tan（光束角 ÷ 2）。两组相差 ${fmt(Math.abs(D[0]-D[1]))} m，实际亮度需另看光度文件。`,
   rows:[['A · 45°',fmt(D[0])+' m'],['B · '+degrees+'°',fmt(D[1])+' m'],['目标宽度',width+' m']],
   files:[svgFile('beam-width',v),letter('optics','Beam angle comparison',`At a perpendicular throw of ${distance} m, the geometric diameters are:\nA / 45 degrees: ${fmt(D[0])} m\nB / ${degrees} degrees (hypothetical): ${fmt(D[1])} m\nTarget width: ${width} m.\nPlease provide measured photometry. This is a geometry estimate only.`)]}
 }
}
