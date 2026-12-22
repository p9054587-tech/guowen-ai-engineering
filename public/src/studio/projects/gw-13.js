import {number,pick,range,csv,fmt} from '../kit.js'
import {solid,render} from '../solid.js'
const modes=['自动下外盖','旋盖','两段都询']
export default {
 kind:'三维模型',title:'瓶盖与工位配对模型',role:'设备售前',craft:'设备选型预演',
 lead:'同一张产品页，两个工位给了两段不同的瓶盖尺寸。先看客户要问哪一道，再对照口径。',
 action:'把 72 毫米瓶盖切到旋盖工位，观察模型顶部和范围提示的变化。',output:'工位模型与试机问题单',
 story:[
 ['销售接样','先记录瓶身和瓶盖直径，再让客户指明下外盖、旋盖或两道工序。外盖与内盖有别时分别补图。'],
 ['设备选型','两个工位各保留原始范围。单一瓶盖参数同时询两道时，不能拼成一段 30 至 100 毫米的连续范围。'],
 ['试机准备','导出每段的疑点，请厂家核对瓶盖结构、具体机型与换头方案。试机前按约定样瓶逐项记录，不给出空载产能承诺。']
 ],
 boundary:'公开参数仅供提问分流。模型为独立画的双瓶示意，无实际设备尺寸。不能据此认定兼容、安排调机或推断产能。',
 fields:[pick('mode','目标工序',modes),number('cap','瓶盖直径 / mm',72,20,105),number('body','瓶身直径 / mm',90,50,130),range('lift','模型拆分间距 / mm',48,12,90)],
 presets:[['下外盖',{}],['切到旋盖',{mode:modes[1]}],['换小盖样瓶',{mode:modes[1],cap:42,body:66}]],
 compute({mode,cap,body,lift},ctx){
  const stages=[[65,100],[30,50]],checks=stages.map(([lo,hi])=>cap>=lo&&cap<=hi),sel=modes.indexOf(mode),bad=sel===2||!checks[sel]||cap>body
  const m=solid(),c='#bfd6e1',blue='#357aa4'
  m.box('conveyor',0,0,0,401,172,18,'#497590')
  for(let i=0;i<14;i++)m.ring('roller_'+i,19+i*28,4,22,9,164,i%2?c:'#eef1f2',0,12,null,9,'y')
  for(const [i,x] of [105,298].entries()){
   const active=sel===i||sel===2,tone=active?checks[i]&&cap<=body?'#13bb93':'#ff875c':'#9db1c2',r=body/2,neck=Math.min(r-3,cap*.42)
   m.ring('bottle_'+i,x,84,31,r,83,active?'#f6ecd8':'#bdcad6',0,24)
   m.ring('body_mark_'+i,x,84,62,r+.4,27,tone,0,24)
   m.ring('shoulder_'+i,x,84,114,r,19,'#ede5d9',0,24,null,neck)
   m.ring('neck_'+i,x,84,133,neck,12,c,0,20)
   m.ring('cap_'+i,x,84,145,cap/2,16,tone,0,28)
   const z=161+lift
   m.box('column_'+i,x-13,154,30,26,17,z+13,blue)
   m.box('arm_'+i,x-22,64,z+29,44,107,15,c)
   m.ring('tool_'+i,x,84,z,stages[i][1]/2+7,29,blue,stages[i][1]/2,28)
   m.ring('head_'+i,x,84,z+26,stages[i][1]/2+7,6,'#5da1d0',0,20)
  }
  const rows=stages.map(([a,b],i)=>[modes[i],a+'–'+b+' mm · '+(checks[i]?'范围内':'范围外')])
  return {visual:render(m,ctx.camera,{name:'瓶样比较  /  '+mode,figure:'Ø '+cap+' mm',caption:'左  下外盖 65–100     /     右  旋盖 30–50     ·     mm',el:15,az:22,dark:true}),spin:true,bad,
   title:cap>body?'核对瓶身与瓶盖尺寸':sel===2?'两道工序分别确认':bad?'超出该段公开范围':'落在该段公开范围',
   detail:sel===2?'同一尺寸不能同时落入两段范围。请补充两道盖型及对应的专机参数。':`${mode}一栏为 ${stages[sel].join('–')} mm。${bad?'保留疑点，向设备方核对。':'还需实样确认盖型与工装。'}`,
   rows:[...rows,['询问对象',mode]],files:[m.obj('cap-station-'+cap),csv('trial-list',[['工序',mode,'瓶盖',cap,'瓶身',body],...rows,['复核项','盖型、专机参数、工装和样瓶']])]}
 }
}
