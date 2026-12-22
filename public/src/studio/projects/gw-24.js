import {fmt,seq,range,pick,rect,circle,line,path,label,mid,right,group,grad,sheet,svgFile} from '../kit.js'
const layers=['叠印预览','印刷底图','烫金版','刀线'],editions=['深杉绿','暮光蓝']
export default {
 kind:'工程图台',title:'茶罐标签分版校样',role:'印前设计',craft:'包装视觉设计',
 lead:'一张茶罐标签，底图、烫金和刀线分别交给谁？切换三个图层，拖动烫金字样，检查与裁切边的距离。',
 action:'点选烫金版，向右移动字样。回到叠印预览检查边距。三张分版图可独立下载。',output:'原创标签与三张分版图',
 story:[
 ['品牌改稿','为练习单独设计“山雾”茶罐标签。品牌方可以在深杉绿和暮光蓝之间切换，公共图形和每款的校样号分开。'],
 ['印前分版','把底图、金字和刀线各自保留为独立图层。移动金字时保持底图原位，按装饰框右边界计最小净距。'],
 ['复核发版','给每张分版图写入同一款号和偏移量。出图前分别看三张图，核对烫印位置、刀线和版本，再让印厂做实物打样。']
 ],
 boundary:'国文原创示范稿。100 × 60 mm 版面、3 mm 提醒线均为练习条件。导出为校样 SVG，未做专色、出血或字体转曲处理。',
 fields:[pick('edition','款式',editions),pick('layer','查看图层',layers),range('offset','金版右移 / mm',0,0,25,.5),pick('type','金版内容',['山 雾','青 岚'])],
 presets:[['叠印校样',{}],['移近刀线',{offset:24}],['金版回移',{offset:7,edition:'暮光蓝',type:'青 岚'}]],
 compute({edition,layer,offset,type}){
  const green=edition===editions[0],paper=green?'#0e453f':'#182d52',ink=green?'#acd4b7':'#afc3df',foil='url(#gold)',delta=23-offset,bad=delta<3,no=green?'01':'02'
  const artwork=rect(0,0,600,360,paper,20)+seq(27,i=>{
   const y=261+i*3.5
   return path(`M0 ${y+3} C98 ${y-13},90 ${y-124+i*2},207 ${y-64} S308 ${y+12},403 ${y-30} S513 ${y-136+i*2},600 ${y-117}`,'none',ink,1,'opacity=".47"')
  })+rect(22,22,556,316,'none',10,'stroke="'+ink+'" stroke-width="1" opacity=".6"')+mid(300,68,'G U O W E N     •     T E A    S T U D Y',14,'#fffceb',550)+mid(300,307,'S I N G L E   O R I G I N     /     0'+(green?1:2),15,'#fffceb',500)
  const gold=group(offset*6,0,rect(138,87,324,142,'none',70,'stroke="url(#gold)" stroke-width="3"')+mid(300,181,type,65,foil,550)+circle(420,123,11,foil))
  const knife=rect(0,0,600,360,'none',20,`stroke="${bad?'#da442f':'#b7466c'}" stroke-dasharray="9 6" stroke-width="2"`)
  const defs=grad('gold',['#b58844','#fff0ac','#c79945','#f7df95'],true)
  function preview(i){
   return sheet('分版 '+layers[i],label(42,49,'山间茶  /  '+no+'   '+edition,21,'#4c514f',600)+right(856,49,layers[i],21,'#555a59')+
    group(150,85,(i===1||i===0?artwork:rect(0,0,600,360,'#ffffff',20))+(i===0||i===2?gold:'')+(i===3||i===0?knife:'')+
    (i===3?rect(18,18,564,324,'none',14,'stroke="#478699" stroke-dasharray="6 4" stroke-width="2"'):'')+
    (bad&&i===0?line(582,0,582,360,'#ff7252',3):''))+
    mid(450,505,`100 × 60 mm    /    金版偏移 +${offset}    /    ${i===3?'内线 3 mm':'右侧净距 '+delta+' mm'}`,20,bad?'#a93424':'#424b44',550),'#e6e3d8',defs)
  }
  const id='tea-'+no+'-'+(type=== '山 雾'?'M':'Q')+'-'+offset
  return {visual:preview(layers.indexOf(layer)),bad,title:delta<0?'金版超出 '+(-delta)+' mm':'右侧净距 '+delta+' mm',
   detail:`金框居中时左右各留 23 mm。${bad?'右移后越过 3 mm 提醒线，需回移至少 '+fmt(3-delta)+' mm。':'右移 '+offset+' mm，底图与刀线保持原位。'}`,
   rows:[['款号',id],['版面','100 × 60 mm'],['复核',bad?'先改金版':'三版对照']],
   files:['底图','烫金版','刀线'].map((text,i)=>({...svgFile(id+'-'+['base','foil','die'][i],preview(i+1)),linkLabel:text}))}
 }
}
