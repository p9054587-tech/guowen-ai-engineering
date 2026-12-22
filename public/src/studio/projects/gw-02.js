import {memo,pick,number,words,unique,hit,esc,rect,line,circle,mid,label,right,group,grad,seq,sheet,csv,fmt} from '../kit.js'

const refs=['U1','U2','R1','R2','R3','R4','C1','C2','C3','C4','J1','D1']
const parts=[['主控',4.8],['稳压',1.2],['电阻',.03],['电容',.08],['接口',1.1],['指示灯',.32]]
const ok='主控 U1\n稳压 U2\n电阻 R1 R2 R3 R4\n电容 C1 C2 C3 C4\n接口 J1\n指示灯 D1'
const trouble=ok.replace('R3 R4','R2 R4')
const xy=[[245,190],[470,214],[171,90],[235,90],[299,90],[363,90],[138,162],[138,210],[138,258],[138,306],[32,222],[482,86]]
export default {
 kind:'工程图台',title:'电路板上的漏料定位',role:'电子工程',craft:'图形化核对',
 lead:'料单数量相同，也可能贴错位置。在板上点一个位号，查它写在哪一行、对应哪颗料。',
 action:'把 R3 改成 R2。板上会同时亮出缺位和重号，点器件能反查清单。',output:'逐位号采购核对表',
 story:[
 ['询价入口','先把两个附件的板号和版次并排。示例只接收清单文本，板图用一块预先标过 12 个位置的教学板。'],
 ['工程核料','将同一行的 R1、R2 展开，反向查每个位置在哪些行出现。两行冲突时两行都留下，采购无需再猜删哪行。'],
 ['采购交接','缺料、重号和清单里多出的位号分开列。只有图纸版次和位号都对得上，才汇总模拟单价，交采购复核。']
 ],
 boundary:'教学板为独立绘图，未解析真实 Gerber。示例单价仅用于算术测试。改动料名请用板上示例词，未识别的物料单独列出。',
 fields:[pick('board','板图版次',['P07-B','P07-C']),pick('bom','清单版次',['P07-B','P07-C']),number('qty','样板数量',50,1,20000),pick('piece','查看位号',refs,'R3'),memo('list','物料清单 · 每行填料名和位号',ok)],
 presets:[['齐料清单',{}],['错贴一颗',{list:trouble}],['修正并扩批',{qty:120,piece:'R2'}]],
 compute({board,bom,qty,piece,list}){
  const positions={},issues=[]
  list.trim().split(/\r?\n/).forEach((row,i)=>{
   if(!row.trim())return
   const [name,...xs]=words(row)
   if(!parts.some(([t])=>t===name)||!xs.length){issues.push(`第 ${i+1} 行待辨认`);return}
   for(const code of xs){
    if(!refs.includes(code)){issues.push(`图外 ${code.slice(0,12)}`);continue}
    ;(positions[code]??=[]).push([name,i+1])
   }
  })
  const state=r=>!positions[r]?'缺位':positions[r].length>1?'重号':positions[r][0][0]!==parts[refs.indexOf(r)<2?refs.indexOf(r):'RCJD'.indexOf(r[0])+2][0]?'料名冲突':'一致'
  const bads=refs.filter(r=>state(r)!=='一致')
  const subtotal=refs.reduce((a,r)=>a+(state(r)==='一致'?parts.find(([name])=>name===positions[r][0][0])[1]:0),0)
  const bad=!!(bads.length||issues.length||board!==bom),focus=positions[piece]||[]
  const accent='#54efc4',alert='#ff9b72',edge='#277f72'
  const wires=seq(20,i=>`<path d="M${70+i*6} 340 H${205+i*9} L${232+i*9} 313 V${180+i*5} L${300+i*9} ${112+i*5} H529" fill="none" stroke="${edge}" stroke-width="2"/>`)+
   seq(9,i=>line(76,110+i*17,220,110+i*17,edge,2)+circle(73,110+i*17,4,'#c7c48c'))
  const art=rect(0,0,574,383,'#053e3a',15,'stroke="#3b947d" stroke-width="3" filter="url(#ds)"')+wires+
   [[24,24],[550,24],[24,359],[550,359]].map(([x,y])=>circle(x,y,11,'#eac678')+circle(x,y,6,'#0d2032')).join('')+
   label(54,38,'PX   /   '+board+'     ·     TOP',17,'#a3dfcf',600)+seq(13,i=>rect(343+i*14,354,10,29,'#efd292',2))+
   refs.map((r,i)=>{
    const [x,y]=xy[i],w=[108,58][i]||35,h=[102,60][i]||21
    const col=state(r)!=='一致'?alert:piece===r?'#fff3a1':accent
    let part=rect(0,0,w,h,'#192430',3)
    if(r.startsWith('U')){
     part+=seq(i?5:10,j=>seq(4,k=>group(w/2,h/2,rect(j*(i?10:9)-(i?21:43),h/2-1,5,12,'#b8c5bc',1),`rotate(${k*90})`)))+circle(10,10,3,'#97aca8')+mid(w/2,h*.6,i?'LDO':'G 07',16,'#a4bcbd',600)
    }else if(r==='J1')part=rect(-32,-18,62,72,'url(#silver)',5)+rect(-32,-12,7,60,'#46505a')
    else part+=rect(0,0,7,h,'#e2deda',1)+rect(w-7,0,7,h,'#e2deda',1)+rect(8,1,w-16,h-2,r==='D1'?'#d9fd70':r[0]==='C'?'#cb925d':'#0c1826')
    const box=rect(-12,-13,w+24,h+26,'transparent',6,`stroke="${col}" stroke-width="${r===piece||bads.includes(r)?3.5:.7}"`)
    return hit('piece',r,'查位号 '+r,group(x,y,box+part+label(i>=6&&i<=9?-24:w/2,i>=6&&i<=9?16:-19,r,17,col,650,i>=6&&i<=9?'end':'middle')),piece===r)
   }).join('')
  const v=sheet('教学板位号反查',label(42,48,'BOM   /   位号反查',22,'#bdccda')+right(853,48,'12   POSITIONS',17,'#88b9c7',600)+group(43,77,art)+label(670,151,piece,62,'white',650)+label(670,191,state(piece),24,state(piece)==='一致'?accent:alert,650)+line(670,222,849,222,'#314c62')+label(670,267,'清单行号',18,'#9bb5ca')+label(670,302,focus.length?focus.slice(0,3).map(v=>v[1]).join(' / '):'—',24,'#e7f3fa',600)+label(670,361,'物料',18,'#9bb5ca')+label(670,398,focus[0]?.[0]||'未列出',23,'#e7f3fa',600)+label(44,506,'板图 '+board+'     /     清单 '+bom,19,'#9dbdcf')+right(855,506,bad?'暂停汇总':'可核料价',21,bad?alert:accent,650),'#091a29',grad('silver',['#919da2','#f7f6eb','#9ca7aa']))
  return {visual:v,bad,title:board!==bom?'板图和清单版次不同':bad?`${bads.length+issues.length} 处需要核对`:`${qty} 块板 · ${12*qty} 个贴装位置`,
   detail:bad?[...(board!==bom?['请先确认版次']:[]),...bads.map(r=>r+' '+state(r)),...issues].slice(0,5).join('，')+'。暂不汇总采购金额。':`12 个位号各出现一次。每板示例料费 ¥${fmt(subtotal)}，共 ¥${fmt(subtotal*qty)}，不含损耗与加工。`,
   rows:[['反查 '+piece,focus.length?focus.slice(0,4).map(v=>'第 '+v[1]+' 行 '+v[0]).join(' / '):'无记录'],['一致位号',(12-bads.length)+' / 12'],['版本',board+' / '+bom]],
   files:[csv('P07-review',[['板图',board,'清单',bom,'模拟批量',qty,bad?'待复核':'待采购确认'],['位号','物料','来源行','结果','需求数'],...refs.map(r=>[r,positions[r]?.map(v=>v[0]).join('/')||'',positions[r]?.map(v=>v[1]).join('/')||'',state(r),bad?'':qty]),...issues.map(t=>[t])])]}
 }
}
