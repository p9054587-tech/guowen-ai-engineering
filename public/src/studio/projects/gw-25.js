import {fmt,number,range,pick,csv} from '../kit.js'
import {solid,render} from '../solid.js'
import {labels} from '../labels.js'
const tops=['沿拉出方向','逆拉出方向'],nums=['3 号','4 号','未注明']
export default {
 kind:'三维模型',title:'卷标出纸方向预演',role:'卷标跟单',craft:'卷料三维示意',
 lead:'客户说“字朝右”，工单却填了 4 号。把卷标拉出来，比较图案顶部和出纸方向，再核对编号。',
 action:'翻转贴纸上的箭头，核对工单卷向。滑动单卷张数，查看估算卷径。',output:'标签卷模型与方向确认表',
 story:[
 ['客户确认','锁定观察方向为从纸卷向右拉出。箭头代表图案顶部。只演示资料中的外绕 3 号和 4 号，其他编号另收实样。'],
 ['制单比对','把客户描述和工单编号放在两栏，模型上的箭头随描述翻转，工单值保持原样。这样看得出两人是否说的是同一方向。'],
 ['打样复核','按照节距和张数估算走纸长度，再用假设的总厚度估算外径。发样时让设备方确认纸芯、实际厚度和卷径上限。']
 ],
 boundary:'仅示意外绕两种方向。卷径近似按紧密卷绕计算，示例纸芯外径 76 mm，未计空隙、压缩和引纸。模型为直带示意。',
 fields:[pick('top','图案顶部',tops),pick('num','工单编号',nums),number('pitch','节距 / mm',54,24,95),number('thick','含底纸厚 / mm',.14,.05,.35,.01),range('qty','每卷张数',800,200,1800,50)],
 presets:[['外绕 3 号',{}],['工单填反',{num:'4 号'}],['图案反转',{top:tops[1],num:'4 号'}]],
 compute({top,num,pitch,thick,qty},ctx){
  const rightward=top===tops[0],expect=nums[+!rightward],bad=expect!==num,len=pitch*qty,R=Math.sqrt(38**2+len*thick/Math.PI),m=solid(),c='#efdfbf'
  m.ring('paper_core',0,0,R,38,78,'#cb945e',33,44,null,38,'y')
  m.ring('labels',0,0,R,R,78,c,38,56,null,R,'y')
  for(let i=1;i<=3;i++)m.ring('coil_'+i,0,-.18,R,38+i*(R-38)/4,.18,'#dbc69e',38+i*(R-38)/4-.25,42,null,38+i*(R-38)/4,'y')
  m.box('strip',0,0,2*R-.5,pitch*3.5,78,.6,'#ead8ad')
  for(let i=0;i<3;i++){
   const x=(i+.42)*pitch,z=2*R+.1
   m.box('sticker_'+i,x,5,z,pitch*.86,68,.38,'#176696')
   const center=x+pitch*.43,sign=rightward?1:-1
   m.box('bar_'+i,center-pitch*.2,36,z+.4,pitch*.4,6,.24,'#eefaff')
   const triangle=[[center+sign*pitch*.1,24,z+.7],[center+sign*pitch*.34,39,z+.7],[center+sign*pitch*.1,54,z+.7]]
   m.face('head_'+i,rightward?triangle:triangle.reverse(),'#faffff')
  }
  const rows=[['图案顶部',top],['理论纸长',fmt(len/1000)+' m'],['估算外径','约 '+fmt(R*2,1)+' mm']]
  return {spin:true,visual:render(m,ctx.camera,{name:'外绕  /  示意编号 '+expect,figure:'出纸向右',el:36,az:18,caption:'白箭头表示图案顶部    /    外径约 '+fmt(R*2,1)+' mm',paper:['#f9f4e9','#e6dfd3']}),bad,
   title:bad?'工单与图示不一致':'两处都指向 '+expect,detail:`图案顶部${top}，对应外绕 ${expect}。工单为“${num}”。${bad?'请对方确认实物后再改稿。':'可导出确认表给贴标人员复看。'}`,
   rows,files:[m.obj('roll-'+(rightward?3:4)),csv('roll-spec',[['工单',num,'图示',expect,bad?'需核':'一致'],...rows,['节距',pitch],['张数',qty],['厚度',thick]])]}
 }
}
