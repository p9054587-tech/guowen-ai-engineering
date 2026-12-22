import {pick,input,file,portal,tabs,pair,ref} from '../kit.js'
const suffix=['TH','DH','TI','DI','看不清'],pages=['查资料列','补件列表','转技术'],manual='https://www.teyu.com.cn/asked-detail/178.html'
export default {
 kind:'服务网站',title:'冷水机手册检索站',role:'设备服务',craft:'售后知识检索',
 lead:'只报 CW-5200 还不足以选定资料列。核对铭牌最后两位和手册来源，再把原始报码交给技术人员。',
 action:'在网页里换一列型号，检查是否跟铭牌一致。补件列表会随选择变化。',output:'手册检索记录与转交单',
 story:[
 ['报修入口','铭牌后缀只给公开页能查到的四项，另外保留“看不清”。报码保留大小写和前导零，不尝试根据数字推断故障。'],
 ['客服检索','把铭牌照片、手册来源、当前看的规格列分开。列名冲突时不抽取任何设备参数，先回到对应机器的说明书。'],
 ['技术转接','把原始报码、后缀和还缺的资料列在工单开头。确认资料齐全只表示可交接，故障解释由技术人员查原机手册。']
 ],
 boundary:'用于整理报修信息。页面不执行设备诊断、不提供维修操作。模拟报码与实际设备含义无关，产品说明需要联网核对。',
 fields:[pick('plate','铭牌后缀',suffix),pick('doc','所查资料列',suffix.slice(0,4)),pick('verified','手册来源',['机身标签对应手册','通用资料','待索取']),input('code','原始报码 · 模拟','DEMO-02',24),pick('tab','网站栏目',pages)],
 presets:[['按铭牌查找',{}],['手册列选错',{doc:'TI'}],['找回对应列',{plate:'TI',doc:'TI',tab:'转技术'}]],
 compute({plate,doc,verified,code,tab},ctx){
  const miss=[plate==='看不清'?'完整铭牌照片':plate!==doc?'对应 '+plate+' 的资料列':'',verified!=='机身标签对应手册'?'机身对应的说明书':'',!code.trim()?'屏幕报码原文':''].filter(Boolean),bad=!!miss.length
  const body=tab===pages[0]?`<b>对照产品表的最后两位</b><div>${tabs('doc',doc,suffix.slice(0,4))}</div><p>已查 CW-5200${doc}　/　铭牌 ${plate}</p>${ref(ctx.source.url,'查看规格页')}`:tab===pages[1]?pair('待补',miss.join('，')||'资料已齐')+ref(manual,'如何找原机说明书'):pair('资料',plate+' / '+doc)+pair('来电报码',code)+pair('处理',bad?'补件':'交技术人员核实')
  const rows=[['铭牌',plate],['正在查',doc],['手册',verified]]
  return {visual:portal({tag:'SERVICE LIBRARY',heading:'CW-5200 资料室',lead:'按机身后缀定位资料',photo:ctx.photo,nav:tabs('tab',tab,pages),body,tone:'ink',layout:'paper'}),bad,title:bad?'还缺 '+miss.length+' 项资料':'可转技术人员查看',
   detail:bad?'请补齐'+miss.join('、')+'，暂停套用当前资料。':'资料列与铭牌后缀一致。保留“'+code+'”原文，不推断报警含义。',
   rows,files:[file('case-review.txt',['设备资料 · 交接演练',...rows.map(v=>v.join('  ')),'原始记录  '+code,'待补  '+(miss.join('、')||'无'),ctx.source.url,manual].join('\n'))]}
 }
}
