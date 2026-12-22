import {seq,pick,memo,words,unique,hit,rect,circle,label,mid,right,group,sheet,svgFile,csv} from '../kit.js'
const bag=[['CM-41','机身 A'],['CM-42','机身 B'],['LN-03','定焦镜头'],['LN-04','变焦镜头'],['TX-05','发射器'],['RX-06','接收器']]
const ids=bag.map(v=>v[0])
export default {
 kind:'业务工具',title:'巡展器材回箱核对',role:'展运仓管',craft:'资产追踪',
 lead:'六件发出，六件回来，未必是原来那六件。把序列号落到箱里，点器材看它在哪条记录里出现过。',
 action:'换入同型号但不同序列号的机身，再看回程箱。直接粘贴编号也能核对。',output:'往返核销清单与箱位图',
 story:[
 ['出库装箱','按器材序列号分配固定箱位，机身和镜头各保留独立编号。演练将出库清单锁定，回程复扫不会改掉原数。'],
 ['展后撤场','回程记录逐条保留。清单外设备留在旁边，不用型号相同就自动顶替原件。重扫另标，避免和缺件相互抵消。'],
 ['中转仓交接','切换中转仓和回程站点时保留原箱位。仓管拿着差异清单现场核铭牌、箱号和移交人，处理完再重新扫描。']
 ],
 boundary:'器材与仓单均为虚构。只在浏览器里核对编号，未接仓库系统或真实运输轨迹，不产生出入库或报关记录。',
 fields:[pick('stage','复扫站点',['香港撤展','珠海中转','回程入库']),pick('asset','器材序号',ids),memo('log','扫描记录 · 空格或换行分隔',ids.join(' '),380)],
 presets:[['全箱复扫',{}],['同数换机身',{log:ids.join(' ').replace('CM-41','CM-48'),stage:'珠海中转'}],['核回原件',{stage:'回程入库',log:[...ids].reverse().join(' ')}]],
 compute({stage,asset,log}){
  const scanned=words(log),extra=unique(scanned.filter(k=>!ids.includes(k))),missing=ids.filter(k=>!scanned.includes(k)),repeat=unique(scanned.filter((k,i)=>scanned.indexOf(k)!==i)),bad=!!(missing.length||repeat.length||extra.length)
  const scene=group(49,86,rect(0,0,616,367,'#263340',14,'stroke="#8c9daa" stroke-width="5"')+rect(24,22,568,323,'#15232e',8)+seq(4,i=>rect(i%2?549:22,i>1?350:-4,48,19,'#a9bcc7',4))+
   bag.map(([id,name],i)=>{
    const miss=missing.includes(id),tone=miss||repeat.includes(id)?'#ffaf80':'#92ebcc'
    const cam=rect(-57,-25,114,58,'#516274',10)+rect(-33,-34,38,13,'#8496a1',3)+circle(7,5,31,'#8996a1')+circle(7,5,24,'#151f2a')+circle(7,5,14,'#184659')+circle(12,-1,5,'#6eabbb')
    const lens=circle(0,1,42,'#81919a')+circle(0,1,36,'#2d3848')+circle(0,1,29,'#122239')+circle(0,1,19,'#1a495a')+circle(-10,-10,6,'#6292ab')
    const tx=rect(-32,-34,64,76,'#536774',6)+rect(-23,-23,46,25,'#1c3446',3)+circle(0,21,7,'#b0dabb')+rect(13,-49,7,21,'#9aafbe',4)
    return hit('asset',id,'选择'+name,group(127+i%3*181,97+Math.floor(i/3)*153,rect(-81,-65,162,138,'#091a29',10,`stroke="${asset===id?tone:'#354554'}" stroke-width="3"`)+(miss?mid(0,10,'缺件',23,tone):i<2?cam:i<4?lens:tx)+mid(0,61,id,18,tone,600)),asset===id)
   }).join(''))
  const rows=[['缺件',missing.join('、')||'无'],['清单外',extra.join('、')||'无'],['重扫',repeat.join('、')||'无']]
  const indexes=scanned.flatMap((v,i)=>v===asset?[i+1]:[])
  const v=sheet('器材回箱',label(46,46,'ROAD CASE   /   06',21,'#b4ccda')+right(853,46,stage,22)+scene+label(706,148,asset,27,'white',600)+label(706,191,bag.find(r=>r[0]===asset)[1],20,'#a9c8e2')+label(706,285,'扫描次数',18,'#99bbce')+label(704,348,indexes.length,48,bad?'#ffb489':'#92edcc',650)+label(49,504,'扫描 '+scanned.length+' 次',21)+right(850,504,'原件返回 '+(6-missing.length)+' / 6',22,'#bef3ff',600),'#101d2a')
  return {visual:v,bad,title:bad?'暂缓整箱核销':'原箱 6 件逐一对应',detail:asset+(indexes.length?' 出现在第 '+indexes.slice(0,6).join('、')+' 条。':' 未扫到。')+(bad?'请按机身铭牌重新核号。':'可将箱位图交仓管复核。'),rows,
   files:[csv('roundtrip',[['周转箱',stage,bad?'暂缓':'原件齐'],...rows,['序号','品名','实扫次数'],...bag.map(([k,v])=>[k,v,scanned.filter(a=>a===k).length]),['原始读数'],...scanned.map((v,i)=>[i+1,v])]),svgFile('road-case',v)]}
 }
}
