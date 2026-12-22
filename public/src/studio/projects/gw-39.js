import {clamp,seq,range,pick,hit,rect,circle,line,label,mid,right,group,sheet,svgFile,csv} from '../kit.js'
const rooms=['客厅','餐厨','主卧','书房'],scenes=['会客','阅读','夜间','离家']
const levels=[[86,75,14,10],[33,16,22,95],[8,6,28,0],[0,0,0,0]]
const colors=['黑色','银色'],modes=['21','22','待定']
function roomArt(i){
 const linen='#78818a',wood='#a07a55',cream='#e2d3bb',deep='#3c4956'
 const chair=(x,y)=>rect(x,y,39,34,linen,9)+rect(x+3,y+5,33,25,cream,7)
 const flower=(x,y)=>circle(x,y,15,'#42594d')+circle(x+5,y-3,10,'#62916b')+circle(x-7,y+3,8,'#8db891')
 if(i===0)return rect(37,70,183,169,'#877867',6)+rect(48,77,147,46,deep,10)+rect(48,112,47,108,deep,10)+
  seq(3,j=>rect(54+47*j,81,43,33,linen,6))+seq(2,j=>rect(54,120+47*j,35,43,linen,6))+rect(117,142,64,40,wood,18)+circle(147,163,11,cream)+rect(258,100,17,137,wood)+rect(262,111,5,114,deep)+flower(253,55)
 if(i===1)return rect(8,13,232,32,linen,3)+rect(143,17,58,21,deep,3)+circle(47,30,10,deep)+circle(73,30,10,deep)+rect(13,14,124,1,cream)+rect(104,74,110,40,wood,6)+chair(89,77)+chair(193,77)+rect(126,62,70,64,cream,13)
 if(i===2)return rect(77,17,129,94,cream,5)+rect(83,21,52,28,'#f6f0dd',6)+rect(143,21,52,28,'#f6f0dd',6)+rect(77,56,129,59,linen,4)+rect(77,93,129,12,'#c69a67')+rect(42,17,27,29,wood,2)+circle(55,32,9,cream)+rect(217,17,27,29,wood,2)
 return rect(20,15,66,114,wood,4)+rect(32,37,33,61,'#3d525e',4)+rect(58,50,16,36,cream,2)+chair(84,53)+rect(208,11,34,88,linen)+flower(188,119)
}
export default {
 kind:'工程图台',title:'智能住宅场景体验馆',role:'渠道演示',craft:'交互式空间设计',
 lead:'点户型图切到书房，调一次阅读灯。再把面板颜色换成银色，检查清单里的型号尾号有没有跟上。',
 action:'点房间，切换会客、阅读或离家场景。调整当前房亮度，预览局部效果。',output:'场景点表、户型预览与面板清单',
 story:[
 ['经销演示','用一套原创四区平面图代替型号长表。让客户按回家后的活动描述场景，逐间选择希望保留的亮度。'],
 ['项目设计','四组亮度只在演示页中联动。客户当前选中的房间可单独调节，导出的场景表把原始预设和本次微调分开。'],
 ['选型交接','把 V40 基础版面板颜色和尾号并排核查。总线与辅助供电的需求分别留给工程师复核，不把场景预演当作施工配置。']
 ],
 boundary:'原创户型和明暗效果。仅按公开页核对 V40 基础版颜色尾号。每区一面板为演练假设，未接 KNX 或真实设备，不提供接线方案。',
 fields:[pick('room','所选分区',rooms),pick('mood','体验场景',scenes),range('trim','本区增减 / %',0,-50,50),pick('tone','面板颜色',colors),pick('sku','清单尾号',modes)],
 presets:[['会客模式',{}],['换色漏改号',{tone:'银色',room:'主卧'}],['银色阅读',{tone:'银色',sku:'22',mood:'阅读',room:'书房'}]],
 compute({room,mood,trim,tone,sku}){
  const ix=rooms.indexOf(room),no=scenes.indexOf(mood),key=modes[colors.indexOf(tone)],bad=sku!==key
  const intensity=levels[no].map((v,i)=>clamp(v+(i===ix?trim:0),0,100))
  const xy=[[47,98,311,228],[365,98,257,143],[47,333,311,139],[365,248,257,224]]
  const art=rooms.map((r,i)=>{
   const [x,y,w,h]=xy[i],lit=intensity[i]/100
   return hit('room',r,'选择'+r,group(x,y,rect(0,0,w,h,'#8a8171',0,'stroke="#becacd" stroke-width="5"')+seq(10,j=>line(j*w/10,0,j*w/10,h,'#6e6556',1,'opacity=".4"'))+
    group(i===2?12:0,i===0?-18:i===3?36:0,roomArt(i),i===0?'scale(.98)':'')+
    rect(0,0,w,h,'#061323',0,`opacity="${.85-lit*.59}"`)+rect(0,0,w,h,'url(#lamp)',0,`opacity="${lit}"`)+rect(0,0,w,h,'none',0,`stroke="${ix===i?'#7aeaff':'#a9b3bb'}" stroke-width="${ix===i?5:2}"`)+
    rect(8,h-39,122,32,'#0c1b2a',4,'opacity=".94"')+label(17,h-16,r+' '+intensity[i]+'%',18,'white',600)),ix===i)
  }).join('')
  const panel=group(684,130,rect(0,0,156,192,tone==='黑色'?'#283440':'#b8c5cd',8,'filter="url(#ds)"')+rect(12,13,132,114,'#0b151e',3)+mid(78,57,room,18,'#b0d4de')+mid(78,100,intensity[ix]+'%',29,'#ffdc9e',600)+seq(3,i=>rect(14+i*45,140,37,36,tone==='黑色'?'#45545f':'#ebeff0',3))+mid(78,241,tone+' / '+sku,20,bad?'#ffbd8e':'#c3e8ff',600))
  const v=sheet('四区住宅场景',label(44,54,'场景   /   '+mood,25,'#e9f5ff',600)+right(849,52,'V40    ·    基础版',20)+art+panel+mid(450,515,'轻点房间    /    演示亮度',18,'#a4c4da'),'#101c2b','<radialGradient id="lamp"><stop stop-color="#fff4bf" stop-opacity=".87"/><stop offset="1" stop-color="#ffaf52" stop-opacity=".24"/></radialGradient>')
  return {visual:v,bad,title:bad?'面板颜色与尾号不同':mood+' · '+room+' '+intensity[ix]+'%',
   detail:bad?`${tone}基础版对照尾号 ${key}，当前填的是 ${sku}。请核对清单。`:`${room}预设 ${levels[no][ix]}%，本次调到 ${intensity[ix]}%。${tone}面板尾号和公开款式相符。`,
   rows:[['点亮分区',intensity.filter(Boolean).length+' / 4'],['模拟面板',tone+' × 4'],['清单尾号',sku]],
   files:[csv('rooms',[['场景',mood,tone,'尾号 '+sku,bad?'待换号':'核完整版号'],['区域','预设亮度','演示调整后','总线条件','辅助供电'],...rooms.map((r,i)=>[r,levels[no][i],intensity[i],'工程复核','工程复核'])]),svgFile('scene-plan',v)]}
 }
}
