import {fmt,number,pick,input,act,rect,label,mid,svgFile,csv,portal,pair,ref} from '../kit.js'
import {barcode,labels} from '../labels.js'
const models=['M110','M120','M221','其他机型'],nav=['适配机型','我的标签','备货数量'],enNav=['Printers','Label preview','Roll count']
export default {
 kind:'服务网站',title:'中英标签纸选购页',role:'海外渠道',craft:'双语商品网站',
 lead:'选打印机，填货架短码，下载一张 45 × 15 毫米试印标签，再算本批货要备几卷。',
 action:'在英文页面点机型，切换到 Label preview 查看标签。更换货架短码可重新下载。',output:'等尺寸标签 SVG 与备货清单',
 story:[
 ['买家选品','从白色标签的商品页提取三款明确列出的机型，其他机型留给客服核实。已列机型的手册入口也独立保留。'],
 ['门店试印','保持 45 × 15 mm 物理尺寸，生成 Code 39 货位短码和可读字符。限制长度，让用户先以实际尺寸试印复扫。'],
 ['经销备货','用每卷 400 张向上取整，额外备损由门店输入。把计划量、损耗、整卷余数单列，避免拿计划数直接下整卷单。']
 ],
 boundary:'兼容列表为欧洲商品页的部分摘录。标签为国文生成的样稿。实际尺寸、打印设置和可读性需真机复核，未连库存或交易系统。',
 fields:[pick('lang','网页语言',['English','中文']),pick('machine','机型',models),input('sku','英数短码 · 最长 8 位','A-1207',8),number('total','计划张数',1080,1,120000),number('spare','另备张数',35,0,3000),pick('page','页面',nav)],
 presets:[['海外选购',{}],['未列机型',{machine:'其他机型'}],['试印一张',{machine:'M221',page:nav[1],lang:'中文'}]],
 compute({lang,machine,sku,total,spare,page},ctx){
  const en=lang==='English',key=sku.trim().toUpperCase(),valid=/^[A-Z0-9.-]{1,8}$/.test(key),known=machine!==models[3],bad=!known||!valid,i=nav.indexOf(page),num=Math.ceil((total+spare)/400),left=num*400-total-spare
  const labelSVG=`<svg xmlns="http://www.w3.org/2000/svg" width="45mm" height="15mm" viewBox="0 0 450 150" font-family="Arial,sans-serif"><title>Code 39 · 45×15 mm</title>${rect(0,0,450,150,'white')}${barcode(key,18,12,414,92)}${mid(225,135,key,24,'#15191b',600)}</svg>`
  const body=i===0?`<div>${models.map((k,j)=>act('machine',k,en&&j===3?'Other':k,k===machine)).join('')}</div><p>${known?(en?'Listed on the product page. Test before bulk orders.':'商品页列有此机型，请先试印。'):(en?'Please check the full model name with support.':'未收录此机型，请联系客服核对。')}</p>`:i===1?valid?`<div class="st-printlabel">${labelSVG}</div>`:(en?'Enter a short alphanumeric code.':'请核对短码。'):pair(en?'Labels required':'需求张数',total+spare)+pair(en?'Full rolls':'整卷数量',num)+pair(en?'Remaining labels':'剩余标签',left)
  const rows=[['机型',machine],['需求量',fmt(total+spare)+' 张'],['余量',left+' 张']]
  return {visual:portal({tag:en?'LABEL SUPPLY':'耗材选购',heading:en?'White / 45 × 15 mm':'白色标签 · 45 × 15 mm',lead:en?'400 labels per roll':'每卷 400 张',photo:ctx.photo,nav:nav.map((k,j)=>act('page',k,en?enNav[j]:k,i===j)).join(''),body,tone:'iris',layout:'split',foot:ref(ctx.source.url,en?'Check the full product list':'核对公开商品说明')+'　'+ref('https://www.qu-in.life/manual/',en?'Manuals':'手册目录')}),bad,
   title:!known?'需查完整兼容清单':!valid?'短码格式需修改':'计划备 '+num+' 卷',detail:!valid?'仅使用英文字母、数字、短横线和点号。':`${total} 张加备损 ${spare} 张，按每卷 400 张计算，整卷还余 ${left} 张。${known?'先打印一张复扫。':'机型另核，先不下单。'}`,
   rows,files:[...(valid?[svgFile('label-'+key,labelSVG)]:[]),csv('roll-count',[['机型','打印量','备损','卷数','剩余','状态'],[machine,total,spare,num,left,bad?'待核':'试印']])]}
 }
}
