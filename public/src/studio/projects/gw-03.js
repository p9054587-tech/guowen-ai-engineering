import {words,unique,memo,pick,esc,act,portal,tabs,svgFile,csv,ref} from '../kit.js'
import {labels} from '../labels.js'
const names=['外壳','按键','底座','线缆']
const codes=names.map((_,i)=>'K07-0'+(i+1))
const pages=['送样须知','逐袋核对','打印袋签']
export default {
 kind:'服务网站',title:'零部件自助送样站',craft:'客户自助网站',role:'检测受理',
 lead:'把送检须知做成寄出前能走一遍的网页。客户逐袋核对零件，还能带走对应袋签。',
 action:'切换到逐袋核对，模拟重复扫码，找出少装的是哪一袋。',output:'四联条码袋签与收样表',
 story:[
 ['送检方','先选一个具体的检测项目。遇到 REACH，回到受理人员确认适用流程，不能沿用演示中的拆分要求。'],
 ['收样前台','给四种零部件一袋一码。收到四条扫描记录，也要看是不是四个不同的袋号。重扫保留在原始记录中。'],
 ['分样人员','下载带部件名的袋签和逐袋结果。交接时按实物重新核一轮，重复扫码不直接当作收到两份。']
 ],
 boundary:'K07 和四个部件均为自拟样品，条码采用 Code 39。只做寄件自查，正式受理、样品拆分和检测项目需由实验室确认。',
 fields:[pick('page','服务页签',pages,pages[1]),pick('test','委托方向',['整机拆分示例','REACH']),memo('scans','逐袋扫码记录',codes.join('\n'),360)],
 presets:[['四袋齐全',{}],['重扫第 2 袋',{scans:'K07-01\nK07-02\nK07-02\nK07-04'}],['补齐底座',{page:pages[2]}]],
 compute({page,test,scans},ctx){
  const events=words(scans),unexpected=unique(events.filter(t=>!codes.includes(t))),counts=codes.map(t=>events.filter(e=>e===t).length)
  const missing=names.filter((t,i)=>!counts[i]),dupe=names.filter((t,i)=>counts[i]>1),outside=test==='REACH',bad=!!(outside||missing.length||dupe.length||unexpected.length)
  const qr=labels(codes.map((c,i)=>[c,names[i]]),'K07 · 样签')
  const body=outside?`<b>请先向实验室确认 REACH 送样要求</b><p>公开说明将这类项目排除在此流程之外。</p>${ref(ctx.source.url,'核对受理说明')}`:page===pages[0]?`<b>整机拆分送检</b><p>分袋标名，随件附零部件清单。请逐一核对每袋标签是否和清单相符。</p>${act('page',pages[1],'开始核对')}`:page===pages[2]?`<div class="st-tags">${qr}</div><p>用下方的 SVG 文件打印。重新贴签后按实物复扫。</p>`:`<div class="st-specimens">${codes.map((c,i)=>`<div class="${counts[i]!==1?'st-flag':''}"><span>${c}</span><b>${names[i]}</b><em>${!counts[i]?'缺袋':counts[i]===1?'已核对':'重复 '+counts[i]+' 次'}</em></div>`).join('')}</div>`
  return {visual:portal({tag:'K07   /   送样服务',heading:outside?'核对委托范围':'寄出之前，逐袋确认',lead:'整机零部件   ·   4 项清单',photo:ctx.photo,nav:tabs('page',page,pages),body,tone:'teal',foot:'预登记   /   不产生实验室受理号'}),bad,
   title:outside?'请改走专门流程':bad?`${events.length} 次扫码，${counts.filter(v=>v===1).length} 袋无异常`:'4 袋与清单逐一对应',
   detail:outside?'暂不生成拆分标签。请从送检说明确认项目范围。':bad?[dupe.length?'重扫了'+dupe.join('、'):'',missing.length?'缺少'+missing.join('、'):'',unexpected.length?'清单外 '+unexpected.length+' 种编号':''].filter(Boolean).join('，')+'。按实物复查后再寄出。':'已生成四联条码袋签，随样品附一份清单，收件人可逐袋复扫。',
   rows:[['申请范围',test],['清单外编号',unexpected.join('、')||'无'],['待核袋签',outside?'不适用':dupe.concat(missing).join('、')||'无']],
   files:[...(outside?[]:[svgFile('K07-labels',qr)]),csv('K07-register',[['自查',test,bad?'待复核':'预登记'],['袋号','部件','扫描次数'],...codes.map((c,i)=>[c,names[i],counts[i]]),['原始记录'],...events.map((v,i)=>[i+1,v])])]}
 }
}
