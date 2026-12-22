import {number,range,pick,fmt,file,act,svgFile,sheet,dim,rect,line,mid,label,grid} from '../kit.js'
import {solid,render} from '../solid.js'

export default {
 kind:'三维模型', title:'抽拉盒结构设计台', craft:'参数化建模', role:'结构设计',
 lead:'先拉开内盒，再把样品放进去。分清客户说的 160 毫米是外套宽，还是要装下的产品宽。',
 action:'拖动盒子换角度，调节打开程度或查看纸板展开图。', output:'分件模型与内盒展开图',
 story:[
 ['业务接单','把成品外宽、实物最宽处、是否留取物间隙分成三列。客户只给外尺寸时，先标出能用的净宽。'],
 ['结构打样','外套两侧、滑动间隙和内盒侧板分别占宽。图上保留外套与内盒两个零件，纸样只画内盒，不把外套当成同一块纸。'],
 ['质检回看','把三个尺寸写回开样单。试装时拍一张合盖照和一张抽出照，再量最窄处。表面裱纸、胶位和摩擦都要靠白样确认。']
 ],
 boundary:'演示统一按 2 毫米板厚、两侧各 1 毫米滑动间隙估算。展开线省略粘口、刀缝和回弹，供沟通与白样复核。',
 fields:[number('w','外套宽 / mm',160,100,280),number('d','盒深 / mm',115,80,200),number('p','产品宽 / mm',144,50,270),range('pull','拉开 / %',62,0,100),pick('view','图纸',['立体结构','内盒展开'])],
 presets:[['原始包装',{}],['换宽款产品',{p:154}],['放宽外套',{p:154,w:170,pull:85}]],
 compute({w,d,p,pull,view},ctx){
  const tray=w-6,clear=tray-4,delta=clear-p,t=2,h=48,th=h-6,y=-d*pull/100
  const m=solid(),c='#255ca3',paper='#f0dac0',ivory='#fff9ec'
  m.box('shell_base',0,0,0,w,d,t,c);m.box('shell_left',0,0,t,t,d,h-4,c);m.box('shell_right',w-t,0,t,t,d,h-4,c)
  m.box('shell_top',0,0,h-t,w,d,t,'#3b84db')
  for(let i=0;i<7;i++)m.box('foil_line_'+i,w*.17+i*w*.048,d*.28+i*d*.028,h,w*.024,d*(.43-.032*i),.15,ivory)
  m.open('tray',3,y,3,tray,d,th,t,paper)
  m.box('tab',w*.43,y-6,19,w*.14,6,4,'#d59959')
  m.box('item',(w-p)/2,y+6,delta>=0?5:h+9,p,d-12,24,delta>=0?'#fafafa':'#f5795a')
  const scale=Math.min(680/(tray+th*2),355/(d+th*2)),x=450-tray*scale/2,z=260-d*scale/2,a=tray*scale,b=d*scale,r=th*scale
  const blank=sheet('内盒折线示意',grid(25)+rect(x,z-r,a,b+2*r,'#f8e4c6')+rect(x-r,z,a+2*r,b,'#f8e4c6')+rect(x,z,a,b,'none',0,'stroke="#385777" stroke-width="2" stroke-dasharray="10 7"')+dim(x,z-r-12,x+a,z-r-12,tray+' mm')+dim(x+a+r+30,z,x+a+r+30,z+b,d+' mm')+mid(450,257,'底板',25,'#59422c')+mid(450,287,tray+' × '+d,19,'#59422c')+label(27,40,'内盒 / 内折虚线',20,'#174765')+mid(450,508,'纸板外接尺寸  '+(tray+th*2)+' × '+(d+th*2)+' mm   ·   未含粘口',20,'#354962'),'#eff5fa')
  const model=render(m,ctx.camera,{name:'抽拉盒  /  外套与内盒',figure:'BOX   01   /   mm',caption:`外套宽 ${w}     ·     内盒净宽 ${clear}     ·     产品宽 ${p}`,az:37,el:32,marks:[[[w*.9,d*.65,h],774,102,'外套'],[[5,y,36],133,385,'内盒']]})
  return {visual:view==='立体结构'?model:blank,spin:view==='立体结构',bad:delta<0,
   title:delta<0?`产品宽了 ${ -delta } mm`:`两侧合计余量 ${delta} mm`,
   detail:delta<0?`橙色样品无法落入内盒。外套至少做到 ${p+10} mm 才齐边，另留取放余量。`:`${w} − 4（外套）− 2（滑动间隙）− 4（内盒）= ${clear} mm。${delta?'将余量平分，每侧 '+fmt(delta/2)+' mm。':'正好齐边，试装需另留间隙。'}`,
   rows:[['外套外形',`${w} × ${d} × ${h} mm`],['内盒外形',`${tray} × ${d} × ${th} mm`],['最低齐边外宽',p+10+' mm']],
   files:[m.obj('drawer-'+w,`Net ${clear}mm; test part ${p}mm`),svgFile('tray-'+tray,blank)]}
 }
}
