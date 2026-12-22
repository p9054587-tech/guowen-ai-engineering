import {fmt,seq,number,range,pick,rect,circle,line,path,label,right,group,grad,sheet,dim,svgFile,csv} from '../kit.js'
const route=['直线示意','沿岸转折']
export default {
 kind:'工程图台',title:'水下摄像布线剖面',role:'勘察售前',craft:'工程剖面绘制',
 lead:'水深 8 米，标配 10 米线就够吗？把岸上那一段也画出来，比较直达和转折两条线路。',
 action:'切换走线方式，移动水下机位。图中橙色段表示标配长度以外的部分。',output:'勘察剖面图与分段长度',
 story:[
 ['需求澄清','先问使用水域、摄像机深度和接线位置。公开产品写的是淡水环境；选到其他水域后，软件只保留几何草图。'],
 ['方案制图','把出线端、岸边转角和镜头作为三个点。直达按两点距离，转折按水平段加垂直段，余量另外列。'],
 ['销售跟进','“使用水深”和“标配线缆”分别抄在清单上。需要加长时让供应商核对定制规格，图中距离不替代现场测量。']
 ],
 boundary:'公开参考为 IPC5MPW-PBX10 淡水机型。剖面按比例简化，不含水流、坡度与固定方式。用于询样，不给出施工或潜水建议。',
 fields:[pick('pathType','走线',route),pick('water','水域',['淡水','海水','污水']),range('depth','机位水深 / m',8,1,18,.5),range('reach','水平距离 / m',4,1,16,.5),number('extra','另留线长 / m',1,0,6,.5)],
 presets:[['直达机位',{}],['沿岸转折',{pathType:route[1]}],['拉近出线口',{reach:1,pathType:route[1]}]],
 compute({pathType,depth,reach,extra,water}){
  const direct=pathType===route[0],ok=water==='淡水',L=direct?Math.hypot(depth,reach):depth+reach,total=L+extra,bad=!ok||depth>15||total>10
  const scale=Math.min(290/depth,506/reach),x=202+reach*scale,y=134+depth*scale
  const cable=`M202 134 ${direct?'':'H'+x} L${x} ${y}`,colors=['#9ccee4','#1c6287','#06283d']
  const scene=rect(0,0,900,134,'#e5f3f0')+path('M0 129 L97 60 181 93 337 68 484 127 681 92 900 106 V134 H0Z','#b1d0cb')+rect(0,119,206,19,'#35565a')+
   rect(153,74,54,47,'#183e50',4)+rect(163,81,34,20,'#73cfca',1)+seq(12,i=>line(0,140+i*30,900,140+i*30,'#d2f7ff',1,'opacity=".16"'))+
   path('M0 512 Q214 432 436 490 T900 465 V540 H0Z','#082a3c')+
   path(cable,'none',ok?'#ff9755':'#a6bfc7',7)+path(cable,'none','#fff9cb',5,ok?`stroke-dasharray="${10*scale} 5000"`:'')+
   group(x,y,path('M-8 -4 L-165 -45 V61 Z','#99faff40')+rect(-22,-16,48,32,'#dbeced',6)+rect(-26,-12,10,24,'#263e4c',2)+circle(14,0,4,'#115e76'))+
   dim(202,66,x,66,reach+' m','#22435b')+dim(799,134,799,y,depth+' m','#ecfbff')+
   label(30,45,'水下机位  /  '+water,20,'#17384c',600)+right(864,44,'剖面  A—A',20,'#17384c')+
   label(42,502,'路径 '+fmt(L)+' m     +     余量 '+extra+' m',22)+right(854,501,ok?'标配 10 m':'需重选机型',23)
  const v=sheet('勘察布线',scene,'url(#water)',grad('water',colors))
  const rows=[['几何长度',fmt(L)+' m'],['单列余量',extra+' m'],['参考条件',ok?'淡水 · 15 m 水深':'机型待定']]
  return {visual:v,bad,title:!ok?'水域不匹配':depth>15?'超出公开水深':total>10?'标配还差 '+fmt(total-10)+' m':'标配可余 '+fmt(10-total)+' m',
   detail:`${direct?'直线按斜边计算':'水平段加垂直段'}，连余量共 ${fmt(total)} m。${!ok?'请另查适合此水域的产品。':bad?'将水域、深度和分段长度发给设备方确认。':'仅表示几何长度覆盖，仍需核实实际路径。'}`,rows,
   files:[svgFile('underwater-profile',v),csv('route',[[water,pathType],['水平',reach],['深度',depth],...rows,['总长',fmt(total)]])]}
 }
}
