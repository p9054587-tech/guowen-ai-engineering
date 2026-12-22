import {seq,pick,hit,rect,circle,path,label,mid,right,group,grid,sheet,svgFile,csv} from '../kit.js'
const pins=['1','2','3','4'],colours=['#e76953','#ffc249','#4ee0cb','#63acff'],names=['橘','黄','青','蓝']
const heads=['0.6 mm','0.8 mm','1.25 mm']
export default {
 kind:'工程图台',title:'四芯线束接点编辑器',role:'线束打样',craft:'接线图编辑',
 lead:'两张图看着一样，线序可能正好相反。选左端线色，再点右端孔位，导出一张两端都能认的点表。',
 action:'点左端选一根线，再点右端要接的孔位。两根线占同一孔时会同时标出。',output:'彩色线束图与逐针点表',
 story:[
 ['样品核对','标清两端观察面，示例统一看插合面。间距来自目录分类，颜色和孔位专为练习编排，不推断实际物料。'],
 ['制图改稿','用 A 端端子号作为稳定标识。点击 B 端后，只改当前一根线的去向；其他线不会被软件暗中挪走。'],
 ['检验交接','按目标孔分组查重和查空。确认清单会记录端子间距、两端孔号和线色，请复核人员对照正式接线图重查。']
 ],
 boundary:'只画四芯端对端的假想配对，不对应产品接线定义。未包含电气、端子和压接规范，不能作为生产接线依据。',
 fields:[pick('a','正在编辑的 A 端',pins,'2'),pick('pitch','端子间距',heads,'0.8 mm'),...pins.map((v,i)=>pick('p'+v,`A${v} · ${names[i]}线接 B`,pins,v))],
 presets:[['直通样稿',{}],['B3 被占两次',{p2:'3'}],['对调两根线',{p2:'3',p3:'2'}]],
 compute(s){
  const to=pins.map(p=>s['p'+p]),counts=pins.map(p=>to.filter(x=>x===p).length),empty=pins.filter((_,i)=>!counts[i]),busy=pins.filter((_,i)=>counts[i]>1),bad=!!empty.length
  const active=+s.a-1,ys=i=>145+82*i
  const sockets=rect(126,92,88,348,'#b8cbd3',10)+rect(686,92,88,348,'#b8cbd3',10)+seq(4,i=>{
   const y=ys(i),r=counts[i]!==1?'#ff8e70':'#f0f7fc'
   return hit('a',pins[i],'选择 A'+pins[i],group(0,y,rect(83,-29,125,58,'transparent')+mid(85,8,'A'+pins[i],22,colours[i],650)+circle(170,0,26,'#253a4c',active===i?'stroke="white" stroke-width="5"':'')+circle(170,0,11,colours[i])),active===i)+
    hit('p'+s.a,pins[i],'接到 B'+pins[i],group(0,y,rect(691,-29,136,58,'transparent')+mid(819,8,'B'+pins[i],22,r,650)+circle(730,0,26,'#253a4c',`stroke="${r}" stroke-width="3"`)+circle(730,0,10,counts[i]===0?'#758da1':counts[i]>1?'#ff845c':colours[to.indexOf(pins[i])])),to[active]===pins[i])
  })
  const routes=[0,1,2,3].sort((i,j)=>+(i===active)-+(j===active)).map(i=>{
   const y=ys(i),t=ys(+to[i]-1),d=`M196 ${y} C415 ${y},485 ${t},704 ${t}`
   return path(d,'none','#0d1727',19)+path(d,'none',colours[i],active===i?13:9)+path(d,'none','#ffffff55',2)
  }).join('')
  const v=sheet('四芯线束点表',grid()+label(44,52,'A    /    插合面',22)+right(852,52,'插合面    /    B',22)+mid(450,55,s.pitch,20,'#8daac1')+sockets+routes+mid(450,500,`A${s.a}    ──────    B${to[active]}    /    ${names[active]}线`,23,colours[active],650),'#0c1b2a')
  return {visual:v,bad,title:bad?'重复 B'+busy.join('、B'):'4 个目标孔各接一根线',detail:bad?'空位 B'+empty.join('、B')+'。图中保留冲突线，确认后再改。':`${to.filter((v,i)=>+v!==i+1).length} 根线偏离直通顺序。须由打样人员核实两端观察方向。`,rows:[['A 端','1 · 2 · 3 · 4'],['B 端',to.join(' · ')],['间距',s.pitch]],
   files:[svgFile('harness',v),csv('pinout',[['演练点表',s.pitch,'插合面'],['A','线色','B','B 端占用'],...to.map((t,i)=>['A'+(i+1),names[i],'B'+t,counts[t-1]])])]}
 }
}
