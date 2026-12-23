// The 40 works act for themselves. Each film feeds changing input to the same compute()
// that powers the interactive page, so nothing here is a recording or a mock-up.
import {ramp,track,clamp,mix,flat,land} from './ease.js'
import {projects} from '../models.js'
import {piece} from '../studio/selection.js'
import {loaders} from '../studio/catalog.js'
import {initial} from '../studio/runtime.js'
import {sources} from '../studio/sources.js'
import {stories} from '../../data/field-stories.js'
import {photos} from '../../data/photography.js'
// Three beats: the customer asks, the sample goes wrong, the correction lands.
export const ASK=0,WRONG=3.7,FIXED=7.1,END=10.4
const lines=(text,n,by='\n')=>text.split(by).slice(0,Math.max(0,n)).join(by)
const turn=(t,list,every,from=.5)=>list[clamp(Math.floor((t-from)/every),0,list.length-1)]
// say: what went wrong, what fixed it. at: where the camera looks when it goes wrong [x, y, zoom].
// tight: the same on a phone, where the sheet is nearly square.
// open: values it starts from. close: values it ends on. play: extra changes over time.
const script={
 36:{say:['外盒和说明书换成英文，彩卡还是中文。','彩卡也换过来，三件才算对齐。'],spin:[-64,36],open:{lift:0},close:{lift:0}},
 2:{say:['料单数量没变，R3 却漏了。','补回 R3，再按 120 块板算料。'],at:[330,190,1.9],play:t=>t<3.4&&{piece:turn(t,['U1','J1','C1','C2','C3','C4','R1','R2','R3'],.32)}},
 34:{say:['每台灯改用 15 个通道，相邻两台抢同一段地址。','重排地址，六台灯各用各的。'],cover:.6,rest:[450,215,1],at:[260,130,1.75],tight:[240,165,1.75],play:t=>({crossing:Math.round(52+44*Math.sin(t*1.25-1.2))})},
 1:{say:['产品宽 154，内盒只有 150，差 4 毫米。','外套放宽到 170，产品落进去了。'],spin:[-56,34],open:{pull:0},close:{pull:6}},
 26:{say:['数量还是六件，CM-41 换成了别的机身。','找回原机，六件逐一对上。'],at:[230,180,1.65],play:(t,s)=>t<3.5&&{log:lines(s.log,Math.floor((t-.2)/.45),' ')}},
 24:{say:['金字往右挪，超出刀线 1 毫米。','移回来，换一款底色也不碰线。'],at:[690,245,2],tight:[640,245,2.1],fix:{offset:7},play:t=>t<3.1?{layer:turn(t,['印刷底图','烫金版','刀线','叠印预览'],.72,.35)}:t>8.8?{edition:'暮光蓝',type:'青 岚'}:null},
 8:{say:['蓝牙是选配，得先看一眼机身。','照片确认有蓝牙，客服直接接手。'],glow:'#1d3b58',steps:[[3.9,{port:'蓝牙'}],[7.3,{seen:'已确认此接口'}],[8.5,{page:'客服摘要'}]]},
 20:{say:['外箱加长到 1,250 毫米，伸出托盘了。','拆成 48 个短箱，4 托装下。'],spin:[-48,38],open:{n:1}},
 35:{say:['目标加宽到 5 米，两盏灯都照不满。','灯移远 2 米，角度开到 40 度，都盖住了。'],at:[450,330,1.16],tight:[450,330,1.22],open:{distance:2,degrees:12},fix:{width:5,distance:8,degrees:40}},
 28:{say:['每根只差 0.04 毫米，到第 12 根错开 0.44。','换成同针距的候选，两排重新对齐。'],at:[735,255,2.1],open:{n:3}},
 39:{say:['面板换成银色，订单尾号还是黑色那款。','尾号改成 22，颜色和订单对上了。'],at:[735,235,1.8],tight:[735,262,2.1],play:t=>t<3.2&&{mood:turn(t,['离家','夜间','阅读','会客'],.75,.3)}},
 12:{say:['备货推到 15 日，比截单晚了一天。','顺延一班，运费跟着重算。'],glow:'#1c4a80',steps:[[3.9,{ready:13}],[4.25,{ready:14}],[4.6,{ready:15}],[7.3,{sail:'23'}],[8.7,{page:'费用明细'}]]},
 15:{say:['沿岸转折要走 13 米线，标配还差 3 米。','出线口拉近 3 米，标配刚好够用。'],cover:.5,start:[450,190,1],rest:[450,270,1],at:[395,265,1.3],tight:[410,290,1.3],open:{depth:1,reach:1}},
 5:{say:['孔扩到 24，板边只剩 2 毫米。','孔心往里挪 5 毫米，留边回到 7 毫米。'],spin:[-50,26],tilt:34,open:{dia:4},at:[330,190,1.5],fix:{dia:24,edge:19}},
 40:{say:['P02 出现了两次，第四行待查。','六个点，每个都能回到原始那一行。'],at:[548,205,1.4],tight:[540,215,1.62],play:(t,s)=>{if(t<3.5){const n=clamp(Math.floor((t-.1)/.5)+1,2,6);return {src:lines(s.src,n),at:n}}return t>7.6&&{at:turn(t,[1,2,3,4,5,6],.34,7.7)}}},
 9:{say:['盒子改小，两个槽重叠了 6 毫米。','充电头转 90 度，隔墙留出 22 毫米。'],spin:[-46,34],open:{lift:105},close:{lift:0}},
 17:{say:['B2 空着，B3 接了两根。','对调两根线，四个孔各接一根。'],at:[745,250,1.75],play:t=>t<3.3&&{a:turn(t,['1','2','3','4'],.7)}},
 30:{say:['体积没变，箱子变长，A 渠道多收超长费。','核完地址再比，改走 B 省 156 元。'],at:[590,240,1.3],tight:[600,235,1.6],open:{l:30,w:30,h:30}},
 3:{say:['扫了四次，底座那袋没扫到。','补扫底座，四袋齐了，再打袋签。'],glow:'#0a5a50',steps:[[0,{scans:''}],[.9,{scans:'K07-01'}],[2.3,{scans:'K07-01\nK07-02'}],[3.9,{scans:'K07-01\nK07-02\nK07-02'}],[4.9,{scans:'K07-01\nK07-02\nK07-02\nK07-04'}],[7.3,{scans:'K07-01\nK07-02\nK07-03\nK07-04'}],[8.8,{page:'打印袋签'}]]},
 11:{say:['02 孔挪了 3 毫米，检验单还写着旧版。','两张单一起换版，加工和检验用同一张图。'],at:[690,265,1.6],tight:[690,255,1.75],open:{shift:0},fix:{shift:5}},
 21:{say:['从背面拍，定位销跑到了另一边。','先统一观察面，9 点方向对上了。'],spin:[-72,40]},
 4:{say:['都写 35，含不含翻边，袋身差 5 厘米。','总长改成 40，确认信换成法语一起发。'],at:[625,300,1.3],tight:[625,300,1.5],open:{h:20}},
 19:{say:['前面多出一个 X，软件就搜不到货号。','去掉前缀，八位全对上。'],glow:'#7a5a2c',steps:[[0,{scan:''}],[.8,{scan:'GW'}],[1.2,{scan:'GW-018'}],[1.6,{scan:'GW-018-4'}],[3.9,{scan:'XGW-018-4'}],[7.4,{scan:'GW-018-4'}],[8.8,{page:'匹配教程',model:'H018L'}]]},
 13:{say:['72 毫米的盖，超出旋盖工位的范围。','换成 42 毫米的盖，旋盖工位能接。'],spin:[-36,28],play:t=>({lift:Math.round(50+36*Math.cos(t*1.9))})},
 33:{say:['货号一字不差，结尾少了一个换行符。','两边约好同一种结尾，就接上了。'],at:[432,292,1.06],tight:[450,292,1.06],play:(t,s)=>t<2.6&&{value:s.value.slice(0,clamp(Math.floor(t/.38),1,6))}},
 16:{say:['两端夹掉 70 毫米，标距还差 18 毫米。','夹持区收到 24 毫米，80 毫米标距留得出。'],at:[450,265,1.22],tight:[450,265,1.3],open:{total:320}},
 10:{say:['换成鞋面革，原来的表就不对了。','按实物换表，再寄出去。'],glow:'#8c3440',steps:[[3.9,{item:'鞋面革'}],[7.4,{form:'鞋包原材料'}]]},
 25:{say:['图朝 3 号，工单写了 4 号。','翻转图案，两处都指向 4 号。'],spin:[-34,26],open:{qty:200}},
 7:{say:['合计一样，两行却写反了。','换成统一单位，逐项都对上。'],at:[455,262,1.14],tight:[562,262,1.54],play:t=>t<3.2&&{focus:turn(t,['冷冻蛋糕','速冻食品','冷冻蛋糕'],1,.4)}},
 29:{say:['英文版加了两页，目录还是旧页码。','插页以后，四条目录一起改。'],at:[285,275,1.5],open:{add:0}},
 14:{say:['旧件是 W2180，要寄的却是 W2190。','核到完整编号，再寄样。'],glow:'#453f94',steps:[[1.3,{colour:'青色'}],[2.4,{colour:'黑色'}],[3.9,{want:'W2190'}],[7.3,{prefix:'W2190'}],[8.6,{page:'核对清单'}]]},
 23:{say:['只知道材料名，对得上两个型号。','补上卷标字样，再按编号询样。'],at:[640,265,1.4],open:{d:.3},play:t=>t<1.6&&{n:'7'}},
 31:{say:['最后一段派送，谁付还没说定。','收货人付派送，本票小计 4,125 元。'],at:[700,255,1.6],play:t=>t<1.7&&{end:'到港'}},
 38:{say:['检测项目换了，表号也得跟着换。','换成 W-082，寄件前自查通过。'],glow:'#0a5a50',steps:[[3.9,{item:'预拌砂浆'}],[7.4,{form:'W-082'}],[8.8,{page:'寄件前自查'}]]},
 6:{say:['上下两个标记写反了。','按位置再核一遍，两处都对上。'],at:[610,280,1.35],play:t=>t<1.2?{high:'未标',low:'未标'}:t<2.1&&{low:'未标'}},
 18:{say:['程序改版 600 元，还没说好谁付。','定下付款方，再合并一批测试，每片 7.64 元。'],at:[560,300,1.3],tight:[560,300,1.45],open:{batches:1}},
 27:{say:['手册找对了，列看错了一位。','按铭牌找回那一列，再转技术。'],glow:'#24476e',steps:[[3.9,{doc:'TI'}],[7.4,{doc:'TH'}],[8.7,{tab:'转技术'}]]},
 37:{say:['机型不在清单里，先别寄纸。','换到清单内的机型，先试印一张。'],glow:'#453f94',steps:[[1.8,{lang:'中文'}],[3.9,{machine:'其他机型'}],[7.4,{machine:'M221'}],[8.7,{page:'我的标签'}]]},
 22:{say:['四行还是四行，其中三处变了。','再调一次用量，第四处也标出来。'],at:[450,225,1.12],tight:[432,225,1.12],play:(t,s)=>t<3.2&&{next:lines(s.next,clamp(Math.floor((t-.2)/.6),1,4))}},
 32:{say:['部件名搜得到，箱型却换了一台。','按交机那一台，找回对应的资料。'],glow:'#40611f',steps:[[1.4,{part:'轴承座'}],[2.5,{part:'喷嘴'}],[3.9,{type:'恒温恒湿箱'}],[7.4,{type:'耐水试验箱'}],[8.7,{page:'交接卡'}]]}
}
// Strongest pictures first, kinds mixed so that neighbours never look alike.
export const running=[36,2,34,8,1,26,24,20,28,39,12,35,5,40,9,17,3,30,21,15,11,19,13,33,4,10,25,7,29,14,16,23,38,31,6,27,18,37,22,32]
const round=(f,v)=>{const s=f.step||1,p=(String(s).split('.')[1]||'').length;return +(Math.round(v/s)*s).toFixed(p)}
// Numbers travel, words switch when the beat begins.
function blend(fields,from,to,k){
 if(k<=0)return from
 if(k>=1)return to
 return Object.fromEntries(fields.map(f=>[f.k,Number.isFinite(f.min)?round(f,mix(from[f.k],to[f.k],k)):to[f.k]]))
}
export function stateAt(n,p,t){
 const w=script[n],base=initial(p)
 if(w.steps)return w.steps.reduce((s,[at,patch])=>t>=at?{...s,...patch}:s,base)
 const wrong={...base,...p.presets[1][1]},fixed={...base,...(w.fix||p.presets[2][1])}
 let s=t<WRONG?blend(p.fields,{...base,...w.open},base,ramp(t,.35,2.7)):t<FIXED?blend(p.fields,base,wrong,ramp(t,WRONG+.1,WRONG+1.25)):blend(p.fields,wrong,fixed,ramp(t,FIXED+.1,FIXED+1.35))
 if(w.close&&t>END-1.5)s=blend(p.fields,fixed,{...fixed,...w.close},ramp(t,END-1.5,END-.45))
 return {...s,...w.play?.(t,s)}
}
export function cameraAt(n,t){
 const w=script[n]
 if(!w.spin)return {a:0,e:0}
 // Callouts are only drawn when both angles are exactly zero.
 const a=t<3.3?w.spin[0]*(1-ramp(t,0,3.3)):t<FIXED?0:w.spin[1]*ramp(t,FIXED,END+.4)
 const e=t<3.3?9*(1-ramp(t,0,3.3)):t<FIXED?0:(w.tilt||5)*ramp(t,FIXED+.6,END-.3)
 return {a:+a.toFixed(3),e:+e.toFixed(3)}
}
// Where the lens points. Ends slightly tighter than it starts so a still picture keeps breathing.
export function lookAt(n,t,near=1){
 const w=script[n],rest=w.rest||[450,270,1],first=w.start||rest,at=near>1&&w.tight||(w.at?[w.at[0],w.at[1],w.at[2]*near]:[rest[0],rest[1],rest[2]*1.05])
 const v=track(t,[[0,first],[3,rest],[WRONG,rest],[WRONG+1.4,at],[FIXED-.1,at],[FIXED+1.2,rest]])
 return [v[0],v[1],v[2]*(1+.03*clamp(t/END))]
}
// The drawings end at 900 by 540. Carry their backdrop past the edges so any sheet shape is filled.
const strip=(y,h,fill,more='rx="0" /')=>`<rect x="-1800" y="${y}" width="4500" height="${h}" fill="${fill}" ${more}>`
const spread=svg=>svg.replace(/<rect x="0" y="(-?[\d.]+)" width="900" height="([\d.]+)" fill="([^"]+)" ([^>]*)>/g,(m,top,tall,fill,more)=>{
 const y=+top,h=+tall,up=y===0?1080:0,down=y+h===540?1080:0,id=/^url\(#(.+)\)$/.exec(fill)?.[1]
 if(!id)return strip(y-up,h+up+down,fill,more)
 const stops=svg.split(`id="${id}"`)[1].split('Gradient>')[0].match(/stop-color="[^"]+"/g)?.map(s=>s.slice(12,-1))||[]
 return (up&&stops.length?strip(-1080,1081,stops[0]):'')+(down&&stops.length?strip(539,1081,stops.at(-1)):'')+strip(y,h,fill,more)
})
export function filmOf(n){
 const c=projects[n-1],w=piece(c),web=!!script[n].steps
 let p,held,picture
 return {
  id:c.id,n,name:w.title,title:w.title,note:c.brand+'业务研究',kind:w.kind,dur:END,poster:web?8.2:w.kind==='三维模型'?2.6:5.6,web,glow:script[n].glow,
  thumb:'./assets/showroom/'+c.id+'.webp',link:['打开这件作品','#cases?case='+c.id],
  cues:[[ASK,'“'+stories[c.id].request+'”'],[WRONG,script[n].say[0]],[FIXED,script[n].say[1]]],
  get ready(){return !!p},
  async prepare(){p=p||(await loaders[c.id]()).default;return this},
  // view: size of the sheet in CSS pixels. Returns finished markup for one instant.
  frame(t,view){
   const s=stateAt(n,p,t),camera=cameraAt(n,t),now=JSON.stringify([s,camera])
   // Between two beats nothing in the work changes. Keep the picture and move only the lens.
   if(now!==held){
    const {visual}=p.compute(s,{camera,brand:c.brand,id:c.id,source:sources[c.id],photo:'./assets/'+photos[c.id].file})
    held=now;picture=web?visual:spread(visual)
   }
   if(web){
    const step=script[n].steps.find(([at])=>at>t-.5&&at>.7)
    return {html:picture,step:step&&{at:step[0],patch:step[1]},push:ramp(t,1.1,2.6)}
   }
   const a=view.w/900,b=view.h/540,k=mix(Math.min(a,b),Math.max(a,b),script[n].cover||0),[x,y,z]=lookAt(n,t,view.near),W=view.w/k/z,H=view.h/k/z
   return {html:picture,lens:[x-W/2,y-H/2,W,H].map(v=>+v.toFixed(2)).join(' ')}
  }
 }
}
export const works=running.map(filmOf)
