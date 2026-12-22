import {pick,number,portal,ref,act,tabs,letter,csv,pair,esc,seq,rect,group,mid,label,sheet,grad} from '../kit.js'
const codes=['W2180','W2190','待辨认'],pages=['颜色与数量','核对清单','查产品页']
const colours=['黑色','青色','品红','黄色'],en=['Black','Cyan','Magenta','Yellow']
export default {
 kind:'服务网站',title:'海外耗材询样目录',role:'渠道选品',craft:'双语产品目录',
 lead:'经销商只发来打印机型号。先看产品系列，再对照旧硒鼓前缀、销售地区和芯片要求，生成一封英文询样信。',
 action:'换一个旧耗材前缀，检查拟询系列。可直接点颜色，生成对应的询样清单。',output:'英文询样邮件和选品清单',
 story:[
 ['渠道接洽','把打印机系列放在搜索入口，把耗材前缀放在第二步。只知道 HP 3201dw 时，保留两条参考系列，不提前替客户选定。'],
 ['售前核料','旧件前缀与拟询前缀分栏。销售目的地只作追问背景，资料未明确给出的地区关系不写成兼容结论。'],
 ['商务打样','草稿附颜色、数量和是否询问芯片。发样前需对方回传完整料号、地区与机器版本，确认后再建正式物料。']
 ],
 boundary:'W2180、W2190 仅作公告系列索引。颜色为客户需求，不推导各色 SKU。未查验地区兼容性、固件、库存或芯片方案。',
 fields:[pick('prefix','旧件前缀',codes),pick('want','拟询系列',codes.slice(0,2)),pick('dest','销售地区',['Europe','North America','Other']),pick('chip','芯片要求',['询问带芯片','无需芯片','暂不确定']),pick('colour','颜色',colours),number('qty','样品数',3,1,36),pick('page','目录页签',pages)],
 presets:[['按旧件询样',{}],['前缀不同',{want:'W2190'}],['核到新前缀',{prefix:'W2190',want:'W2190',colour:'品红',page:'核对清单'}]],
 compute({prefix,want,dest,chip,colour,qty,page},ctx){
  const bad=prefix!==want,idx=colours.indexOf(colour),inks=['#1d2934','#0099bb','#c7175a','#f4c618']
  const swatches=colours.map((k,i)=>`<button type="button" class="st-swatch" data-switch="colour" data-value="${k}" aria-pressed="${colour===k}"><i style="background:${inks[i]}"></i>${k}</button>`).join('')
  const body=page===pages[0]?`<b>${want}   /   ${en[idx]}   ×   ${qty}</b><div>${swatches}</div>`:page===pages[1]?pair('旧件 / 询样',prefix+' / '+want)+pair('需求',chip+' · '+colour+' × '+qty):ref(ctx.source.url,'查看两条系列的公开公告')
  const email=`Hello,\nWe are checking HP 3201dw series supplies for ${dest}.\nExisting cartridge prefix: ${prefix==='待辨认'?'unknown':prefix}.\nRequested sample family: ${want}.\nColor and quantity: ${en[idx]} × ${qty}.\nChip: ${{'询问带芯片':'please confirm availability','无需芯片':'not requested','暂不确定':'to be discussed'}[chip]}.\n${bad?'Please resolve the family mismatch before sampling.':''}\nPlease confirm the exact part number, sales region and firmware requirements. Please do not ship yet. Thank you.`
  return {visual:portal({tag:'TONER   /   SAMPLE DESK',heading:'HP 3201dw 系列',lead:'W2180   /   W2190   ·   '+dest,nav:tabs('page',page,pages),body,photo:ctx.photo,tone:'iris',layout:'paper',foot:'Sample request only    ·    Exact SKU pending'}),bad,title:bad?'先核实旧件完整编号':'可生成询样草稿',
   detail:bad?`旧件“${prefix}”，拟询“${want}”。暂不推荐互换。`:`两处前缀相同。英文邮件将追问 ${dest} 地区的完整料号和固件要求。`,
   rows:[['拟询系列',want],['颜色 / 件数',en[idx]+' × '+qty],['芯片',chip]],
   files:[letter('toner-inquiry','HP 3201dw sample inquiry',email),csv('sample-request',[['旧件','拟询系列','地区','颜色','数量','芯片','状态'],[prefix,want,dest,en[idx],qty,chip,bad?'前缀待核':'等待供应商确认']])]}
 }
}
