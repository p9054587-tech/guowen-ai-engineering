import {number,pick,memo,words,unique,rect,line,label,mid,right,group,sheet,svgFile,csv,clip} from '../kit.js'
const old='U1 MC01 1\nC1 C104 2\nR8 R10K 1\nD1 LED-A 1'
const draft='U1 MC01 1\nC1 C104 2\nR8 R12K 1\nJ2 CN05 1'
function readList(text){
 const map=new Map(),err=[]
 text.split(/\r?\n/).forEach((r,i)=>{
  if(!r.trim())return
  const [k,v,q,extra]=words(r)
  if(!/^[A-Z]\d{1,3}$/.test(k)||!v||!/^[A-Z0-9.-]{1,14}$/.test(v)||!/^[1-9]\d{0,2}$/.test(q)||extra||map.has(k)){err.push(i+1);return}
  map.set(k,{v,q:+q})
 })
 return {map,err}
}
export default {
 kind:'业务工具',title:'换料影响清单',role:'电子采购',craft:'物料版本管理',
 lead:'少一行、多一行，料单行数没变。把新旧版按位号配对，就能看见换了哪颗、旧料要留多少。',
 action:'编辑新版的位号、料号和单板用量。切换客户确认状态，看看哪些采购项会被暂缓。',output:'逐项增减清单与变更记录',
 story:[
 ['项目工程','把旧版与改版单按位号关联。删项、换料、加项和单板数量变化分列，同样的四行数据也能出现三项变更。'],
 ['物料采购','按下单板数乘回每个料号，再合并相同料号的增减。减少的数量标作待核余料，不默认已下单或可退货。'],
 ['客户确认','遇到代料要核到客户意见。暂未确认时只生成待核表；演练中切到有确认记录，也仍需采购人员核对原件再下单。']
 ],
 boundary:'自拟 BOM 摘录。每行依次填位号、料号、单板用量，建议不超过 30 行。演练没有真实库存、审批和采购写入。',
 fields:[number('q','板数',240,1,5000),pick('sign','模拟确认状态',['已有确认记录','尚待客户确认']),memo('prev','原版 · 位号 料号 数量',old,960),memo('next','新版 · 位号 料号 数量',draft,960)],
 presets:[['对照两版',{}],['撤回确认',{sign:'尚待客户确认'}],['再调单板用量',{next:draft.replace('C104 2','C104 3')}]],
 compute({q,sign,prev,next}){
  const a=readList(prev),b=readList(next),ids=unique([...a.map.keys(),...b.map.keys()]),badFormat=!!a.err.length||!!b.err.length||!a.map.size||!b.map.size
  const changes=ids.map(k=>{
   const x=a.map.get(k),y=b.map.get(k),state=!x?'新增':!y?'删除':x.v!==y.v?'换料':x.q!==y.q?'改量':'相同'
   return {k,x,y,state}
  }),diff=changes.filter(r=>r.state!=='相同')
  const totals=new Map()
  for(const {x,y} of changes){
   if(x)totals.set(x.v,(totals.get(x.v)||0)-x.q*q)
   if(y)totals.set(y.v,(totals.get(y.v)||0)+y.q*q)
  }
  const added=[...totals].filter(([,n])=>n>0),removed=[...totals].filter(([,n])=>n<0)
  const pending=!!diff.length&&sign==='尚待客户确认',bad=badFormat||pending
  const colors={新增:'#88f5d0',删除:'#fb9c98',换料:'#ffdc8d',改量:'#a5c9ff',相同:'#8da4ba'}
  const term=t=>t?clip(t.v,12)+' × '+t.q:'—'
  const v=sheet('物料变更',label(46,60,'版本 A',27,'#bad3f0',600)+right(855,60,'版本 B',27,'#bad3f0',600)+mid(450,60,'BOM    /    '+q+' PCS',20,'#8ab5d0')+
   [...diff,...changes.filter(r=>r.state==='相同')].slice(0,5).map(({k,x,y,state},i)=>group(0,100+71*i,rect(38,0,824,59,'#183047',4)+label(61,37,k,20,'white',600)+label(140,37,term(x),18)+line(334,29,393,29,colors[state])+mid(450,38,state,22,colors[state],600)+line(507,29,566,29,colors[state])+label(595,37,term(y),18))).join('')+line(39,459,861,459,'#315469',1)+label(44,503,badFormat?'校验文本格式':sign,20,bad?'#ffcd82':'#96efd2')+right(855,503,ids.length>5?'图示前 5 项，清单含全部':'共 '+ids.length+' 个位号',19,'#a9c3d7'),'#0c1d30')
  const val=list=>badFormat?'暂停计算':list.map(([k,n])=>k+' × '+Math.abs(n)).join('，')||'无'
  return {visual:v,bad,title:badFormat?'有缺项或重复位号':pending?'先核实客户确认记录':diff.length+' 个位号发生变化',
   detail:badFormat?`原版第 ${a.err.join('、')||'—'} 行，新版第 ${b.err.join('、')||'—'} 行。两版都须有有效内容。`:`${diff.filter(t=>t.state==='换料').length} 处换料，${added.length} 种物料需求增加，${removed.length} 种减少。${pending?'暂停转采购。':'按料号合计，余料另核去向。'}`,
   rows:[['需求增加',val(added)],['减少待核',val(removed)],['状态',bad?'暂缓':'复核原件']],
   files:[csv('BOM-change',[['模拟变更',q,sign,bad?'暂缓':'待采购复核'],['位号','原料','新版','类型'],...changes.map(t=>[t.k,term(t.x),term(t.y),t.state]),['按料号合计','数量变化'],...(badFormat?[['检查输入']]:[...totals])]),svgFile('revision',v)]}
 }
}
