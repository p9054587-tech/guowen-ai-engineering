import {pick,number,esc,portal,tabs,act,ref,letter,csv,pair} from '../kit.js'
const sampleTypes=['成鞋','鞋面革','服装面料','混合送样'],forms=['鞋包成品','鞋包原材料','纺织品','分开申请']
const names=['鞋包类成品委托检测申请单','鞋包类原材料委托检测申请单','纺织品委托检测申请单','鞋包成品、原材料两张表']
export default {
 kind:'服务网站',title:'送检申请选表网站',role:'样品受理',craft:'表单分流',
 lead:'一双鞋和一片鞋面革，送检时拿的表不一样。选实物，先看应该找的表名，再到原站取最新版。',
 action:'在网页里把成鞋换成鞋面革，观察原先选好的委托单还能不能沿用。',output:'申请准备清单和邮件',
 story:[
 ['委托方','先按拿在手里的样品选，暂时不要求客户知道“原材料”的业务分类。混合送样特指成鞋与鞋面革同时送达。'],
 ['前台分流','对照公开目录，把两个发布时间相同的文件按表名与大小区分。文件大小只是辅助定位，改版后以原站为准。'],
 ['收样跟进','把样品类型和套数写入邮件草稿。混合样给出两行清单，收样人再确认能否合单、是否还缺样品。']
 ],
 boundary:'示例仅为选表和寄样前沟通。文件名按类别整理，不代替机构原件。检测项目、所需样本量和实际受理以机构回复为准。',
 fields:[pick('item','实物',sampleTypes),pick('form','已准备的表',forms),number('qty','送样套数',2,1,100)],
 presets:[['成鞋',{}],['换成鞋面革',{item:'鞋面革'}],['分两类备表',{item:'混合送样',form:'分开申请'}]],
 compute({item,form,qty},ctx){
  const i=sampleTypes.indexOf(item),ok=forms[i]===form,docs=i===3?[0,1]:[i],sizes=['66.7 KB','62.8 KB','查目录']
  const note=docs.map(k=>names[k]+' · '+sizes[k]).join('\n')
  const body=docs.map(k=>pair(names[k],sizes[k])).join('')+(ok?ref(ctx.source.url,'前往公开下载目录'):act('form',forms[i],'改为'+forms[i]))
  return {visual:portal({tag:'样品服务   /   下载中心',heading:'您手里是哪种样品？',lead:'按实物找表，寄件前再核对一次。',nav:tabs('item',item,sampleTypes),body,photo:ctx.photo,tone:'wine',layout:'paper',foot:'目录中的文件大小只作定位参考'}),bad:!ok,title:ok?'准备 '+docs.length+' 类委托单':'已选表与样品不符',
   detail:`${item}应选“${forms[i]}”。${ok?'可保存清单，去下载目录核对文件版次。':'现在选的是“'+form+'”，先改表再准备寄件。'}`,
   rows:[['寄件',qty+' 套'],['实物',item],['查找文件',note]],
   files:[csv('forms',[['样品','套数','准备文件','查找提示','状态'],...docs.map(k=>[item,qty,names[k],sizes[k],ok?'待受理核实':'先换表'])]),letter('forms','询问寄样材料',`您好，拟送检${item} ${qty} 套。\n准备的表格类别为${form}。\n公开目录参考\n${note}\n请确认对应申请表和样品数量。`)]}
 }
}
