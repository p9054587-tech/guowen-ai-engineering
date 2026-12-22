import {pick,input,file,csv,portal,tabs,pair,ref} from '../kit.js'
const machine=['耐水试验箱','恒温恒湿箱'],parts=['喷嘴','轴承座','链条','滤水器'],pages=['资料架','查缺项','交接卡']
export default {
 kind:'服务网站',title:'试验设备资料借阅台',role:'售后培训',craft:'分类知识库',
 lead:'新同事搜到一篇旧保养文章，能直接发给眼前这台设备的用户吗？按箱型和资料年代先过一遍。',
 action:'先在网页里换部件，再切换到恒温恒湿箱。原先的耐水箱资料会停止匹配。',output:'资料索引和缺件交接卡',
 story:[
 ['新人检索','把耐水箱旧文章的四个部件做成可点目录，让新人先找到原始材料。索引与正文日期同时保留。'],
 ['主管复查','把恒温恒湿箱产品页放在另一类。仅凭“试验箱”三个字搜到旧文时，网页指出设备类别不同，要求补对应资料。'],
 ['资料交接','登记随机文件的版次、型号和检查人角色。交接卡只列需要回看的材料，不把旧文章改写成现行维护规程。']
 ],
 boundary:'网站原型只示范检索和资料流转。2015 年文章用于展示分类方法。现行维护内容应向设备厂商核对，页面不生成操作计划。',
 fields:[pick('type','设备类别',machine),pick('part','查询词',parts),pick('doc','手边资料',['耐水箱随附文件','只有旧文','恒温恒湿箱随附文件']),input('edition','样稿版次','RW-03',18),pick('page','网站栏目',pages)],
 presets:[['回看旧文',{}],['换错箱型',{type:machine[1]}],['核对随附资料',{part:'滤水器',edition:'RW-04',page:'交接卡'}]],
 compute({type,part,doc,edition,page},ctx){
  const water=type===machine[0],match=water&&doc==='耐水箱随附文件',bad=!match||!edition.trim()
  const needs=[!water?'此部件词来自另一类设备':'',!match?'核对本机正式资料':'',!edition.trim()?'随附文件版次':''].filter(Boolean)
  const content=page===pages[0]?`<b>耐水试验箱　/　2015 年文章索引</b><div>${tabs('part',part,parts)}</div><p>${water?'定位关键词 “'+part+'”':'该文和当前箱型不同'}</p>${water?ref(ctx.source.url,'查阅历史原文'):ref('http://www.lijian168.com/Product/5698141915.html','核对恒温恒湿箱产品类别')}`:page===pages[1]?pair('仍需确认',needs.join('，')||'本机适用范围'):pair('类别',type)+pair('材料',doc)+pair('记录号',edition)
  return {visual:portal({tag:'设备档案  /  资料借阅',heading:type,lead:'产品类别和文件出处一起查',photo:ctx.photo,tone:'moss',layout:'split',nav:tabs('page',page,pages),body:content}),bad,
   title:bad?'请补对应资料':'可交资料员复查',detail:bad?needs.join('。')+'。':'“'+part+'”在旧文章中出现。随附文件是否涵盖此项仍需原件核实。',
   rows:[['设备',type],['资料年份','2015 · 历史材料'],['记录号',edition||'待填']],
   files:[file('library-card.txt',[type,part,doc,edition,...needs,'仅供资料检索','旧文来源 '+ctx.source.url].join('\n')),csv('library-index',[['类别','关键词','来源日期','用途'],...parts.map(v=>['耐水试验箱',v,2015,'原文定位'])])]}
 }
}
