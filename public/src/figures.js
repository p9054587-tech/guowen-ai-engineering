import {esc} from './common.js'
import {evaluate,number as fmt} from './solutions/schema.js'
// 440 × 260 engineering plates. Drawing labels come from the same calculation as the order.
const ink='#f5f7f7',muted='#aec4e2',line='#50698b',skin='#172a44',bg='#0d192a',a='#54c8ff',b='#6ee0be',blue='#94bbff'
const path=(d,s=ink,f='none',w=1.6,extra='')=>`<path d="${d}" stroke="${s}" fill="${f}" stroke-width="${w}" stroke-linejoin="round" ${extra}/>`
const rect=(x,y,w,h,f=skin,s=line,r=3)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="1.3"/>`
const circle=(x,y,r,f=skin,s=muted,w=1.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
const wire=(x1,y1,x2,y2,s=line,w=1.3,dash='')=>path(`M${x1} ${y1}L${x2} ${y2}`,s,'none',w,dash?`stroke-dasharray="${dash}"`:'')
const group=(html,transform)=>`<g transform="${transform}">${html}</g>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function txt(x,y,str,size=16,color=ink,anchor='middle',width=350,weight=550){
 const full=String(str??'—'),chars=Array.from(full)
 const units=ch=>ch.charCodeAt(0)>255?1.05:0.66
 let n=chars.reduce((sum,ch)=>sum+units(ch),0),out=full
 const target=Math.max(12,Math.min(size,width/Math.max(1,n)))
 if(n*target>width){while(chars.length&&n*target>width-target){n-=units(chars.pop())}out=chars.join('')+'…'}
 return `<text x="${x}" y="${y}" font-size="${target}" font-weight="${weight}" text-anchor="${anchor}" fill="${color}">${esc(out)}</text>`
}
const dim=(x,y,x2,label)=>wire(x,y,x2,y,muted)+wire(x,y-6,x,y+6,muted)+wire(x2,y-6,x2,y+6,muted)+txt((x+x2)/2,y-8,label,15,ink)
const vdim=(x,y,y2,l)=>group(dim(0,0,y2-y,l),`translate(${x} ${y2}) rotate(-90)`)
const bars=(x,y,w,h,n=11,col=muted)=>repeat(n,i=>rect(x+i*(w/n),y,w/n*(i%3===0?.7:.32),h,col,'none',0))
const cap=(s,color=ink)=>txt(220,240,s,16,color,'middle',408)
const label=(x,y,str,color=ink,width=130)=>txt(x,y,str,15,color,'middle',width)
function sheet(x,y,w,h,title,main,sub,high){
 return rect(x,y,w,h,skin,high,4)+txt(x+14,y+25,title,14,muted,'start',w-26)+repeat(3,i=>wire(x+14,y+43+i*9,x+w-(i===2?58:14),y+43+i*9,line,2))+rect(x+10,y+76,w-20,33,bg,high)+txt(x+w/2,y+98,main,16,high,'middle',w-30)+txt(x+w/2,y+h-14,sub,15,ink,'middle',w-18)
}
const cardRow=(y,left,right,tone=ink)=>rect(30,y,380,42,skin,line)+txt(43,y+27,left,16,muted,'start',148)+txt(397,y+27,right,16,tone,'end',193)
function cube(x,y,l,w,h,dims,filled=false){
 const u=w*.76,j=w*.46
 return path(`M${x} ${y}h${l}v${h}h-${l}Z`,ink,filled?'#1351b4':'#24323d')+
 path(`M${x+l} ${y}l${u} -${j}v${h}l-${u} ${j}Z`,ink,filled?'#5a2b1d':'#15242f')+
 path(`M${x} ${y}l${u} -${j}h${l}l-${u} ${j}z`,ink,filled?'#1351b4':'#30414d')+
 wire(x+u*.48,y-j*.48,x+u*.48+l,y-j*.48,a,3)+
 dim(x,y+h+28,x+l,dims[0])+vdim(x-12,y,y+h,dims[2])+txt(x+l+u*.68,y-j-11,dims[1],15,ink,'middle',92)
}
function makePlot(c,d,r){
 const v=r.viz,accent=r.ok?b:a,ok=r.ok,wide=440
 switch(c.n){
 case 1:{
  const L=Math.min(190,85+d.l*.44),W=Math.min(110,50+d.w*.3),H=Math.min(86,35+d.h*.45),x=215-(L+W*.76)/2,y=112-H*.4+W*.2
  return cube(x,y,L,W,H,[d.l,d.w,d.h],d.finish!=='按图，未说明')+txt(x+L*.5,y+H*.55,fmt(d.qty)+' pcs',17,ink,'middle',L-10)+cap('成品尺寸 · mm   /   '+d.finish,accent)
 }
 case 2:{
  const pins=repeat(8,i=>rect(76,52+i*17,22,7,'#77818b',ink,1)+rect(198,52+i*17,22,7,'#77818b',ink,1)+wire(52,55+i*17,76,55+i*17,line)+wire(220,55+i*17,253,55+i*17,line))
  const chip=rect(93,35,109,160,bg,muted,6)+circle(110,51,4,muted)+txt(148,117,'U1',25)+txt(148,142,'PCBA',13,muted)
  const res=(y,key,val,color)=>rect(270,y-12,87,32,skin,color)+rect(260,y-8,12,24,muted,ink,1)+rect(356,y-8,12,24,muted,ink,1)+label(314,y+9,key,color,78)+txt(314,y+41,val,14,ink,'middle',176)
  return pins+chip+path('M220 55H244L260 62M220 157H244L260 147',accent)+res(58,'R12',fmt(v.a)+' Ω',v.same?a:ink)+res(143,v.ref,v.active?fmt(v.b)+' Ω':'DNP',accent)+cap(v.verdict,accent)
 }
 case 3:{
  const count=Math.max(d.count,v.ids.length,1),n=Math.min(4,count)
  return repeat(n,i=>{const x=220-n*48+48+i*96,s=v.ids[i],tone=!s||v.ids.indexOf(s)!==i?a:b
  return rect(x-41,40,82,140,s?skin:bg,tone,8)+circle(x,56,4,bg,tone)+(s?bars(x-29,79,60,42,13,tone):txt(x,114,'?',33,a))+txt(x,151,s||'缺标签',15,tone,'middle',70)})+cap(`申报 ${d.count} 件   /   独立编号 ${v.n} 个${count>4?' · 图示前四项':''}`,accent)
 }
 case 4:{
  const w=Math.min(174,86+d.w*2),x=210-w/2,h=Math.min(48,18+d.lip*2)
  return rect(x,44,w,154,'#21313b',ink,6)+rect(x,44,w,h,'#533122',a,4)+wire(x,44+h,x+w,44+h,a,2,'5 4')+dim(x,32,x+w,d.w+' cm')+
  vdim(x-17,44,198,`${d.l} cm · 原值`)+wire(x+w,44+h/2,343,44+h/2,a)+txt(380,48+h/2,'+'+d.lip+' cm',15,a,'middle',78)+label(210,129,'袋身 / BODY',muted)+txt(210,157,v.valid?v.body+' cm':'待确认',20,accent,'middle',w-8)+cap(d.mode+'   /   '+d.gauge,accent)
 }
 case 5:{
  return path('M84 67H175V143H337V190H84Z',ink,'#24313a',2)+path('M84 67L124 36H214L175 67Z M175 67L214 36V112L175 143Z M175 143L214 112H376L337 143Z M337 143L376 112V159L337 190Z',ink,'#394650')+
  circle(128,105,19,bg,muted)+circle(128,105,28,'none',muted)+wire(87,105,167,105,muted,1,'5 4')+wire(128,71,128,140,muted,1,'5 4')+
  wire(177,142,338,142,accent,5)+path('M267 140V68H315',accent)+label(334,55,'A · '+d.tol,accent,165)+bars(220,159,98,15,17)+cap(d.drawing+'   /   '+d.rev+'   /   '+d.qty+' 件')
 }
 case 6:{
  const vertical=d.pipe!=='水平管段',pipe=rect(81,28,54,173,'#1e3440',ink)+repeat(2,i=>rect(68,48+128*i,80,9,skin,muted))+repeat(5,i=>wire(88,79+i*19,128,79+i*19,blue,2,'4 4'))+circle(108,114,20,bg,a)+circle(108,114,10,skin,ink)
  return group(pipe,vertical?'translate(9 0)':'rotate(90 113 116)')+rect(227,61,176,110,bg,line)+txt(316,97,d.temp+' ℃',24,ink)+txt(316,138,v.range,16,accent,'middle',154)+cap('糖液   /   管向 '+d.pipe+'   /   颗粒 '+d.solid,accent)
 }
 case 7:return sheet(26,39,180,150,'正文   P.06',d.title,d.id,ink)+sheet(234,39,180,150,'附件   P.01',d.annex,d.other,accent)+wire(206,130,234,130,accent,2,'3 3')+cap(!v.same?'项目名不同':!v.match?'编号不同':'两项一致',accent)
 case 8:return rect(56,68,168,114,skin,muted,13)+rect(77,41,126,59,'#38424a',muted,9)+wire(70,123,210,123,ink,4)+rect(88,124,104,75,ink,ink,2)+bars(100,140,81,32,18,bg)+circle(203,105,4,accent,accent)+path('M225 143h19V99h9',accent)+label(330,73,d.model,accent,175)+label(330,105,d.os+' / '+d.arch,ink,160)+label(330,140,d.port,muted)+cap(v.hit?'已找到目录条目':'等待机型信息',accent)
 case 9:{
  const radius=Math.min(65,22+d.dia/3)
  return rect(35,35,168,164,'#283742',muted,10)+circle(119,117,radius+d.gap,bg,accent,2)+circle(119,117,radius,skin,ink)+wire(43,117,193,117,muted,1,'4 4')+label(119,109,'Ø '+v.cut,ink)+rect(280,58,84,123,'#34414a',ink,18)+rect(289,39,66,29,skin,muted,6)+dim(280,211,364,d.dia+' mm')+label(322,137,d.weight,ink,80)+cap(d.use+'   /   单侧 '+d.gap+' mm',accent)
 }
 case 10:return ['鞋包成品','鞋包原材料','纺织品'].map((s,i)=>{
  const x=28+134*i,c=s===v.need?b:d.form===s?a:line
  return rect(x,47,116,137,skin,c)+txt(x+58,76,s,15,c===line?muted:c,'middle',108)+repeat(3,j=>wire(x+16,98+j*10,x+94,98+j*10,line,2))+txt(x+58,161,s===d.form?'当前附件':s===v.need?'候选':'',15,c)
 }).join('')+cap(d.kind+'   /   '+v.need,accent)


 case 11:return ['PDF','STEP','客户签认'].map((name,i)=>{
  const x=30+i*132,key=[d.pdf,d.step,d.signed][i],tone=key===d.signed&&d.signed.length===1?b:a
  return path(`M${x} 50h75l34 33v97h-109z`,tone,skin)+path(`M${x+75} 50v33h34`,tone)+txt(x+54,109,name,15,muted)+txt(x+54,149,key,26,tone,'middle',100)
 }).join('')+cap(d.sku+'   /   '+(ok?'三方一致':'待核版'),accent)
 case 12:{
  const x=n=>34+(n-1)*12.4,tip=x(d.sail),active=d.e>=d.s
  return txt(30,38,'DEC   /   盐田 · 鹿特丹',16,muted,'start')+txt(410,38,d.box,16,ink,'end')+
  rect(29,102,383,46,skin,line,2)+(active?rect(x(d.s)-5,102,x(d.e)-x(d.s)+10,46,'#215047',b,2):'')+
  repeat(31,i=>wire(x(i+1),110,x(i+1),i%5===0?137:126,ink,1)+(i%5===0?txt(x(i+1),173,i+1,15,muted):''))+
  wire(tip,80,tip,150,accent,3)+circle(tip,102,5,accent,ink)+txt(Math.min(388,Math.max(51,tip)),72,d.sail+' 日',16,accent)+cap(v.label,accent)
 }
 case 13:return rect(40,46,360,17,skin,muted)+repeat(6,i=>{
  const x=55+i*58,h=Math.min(62,14+Math.log2(d.ml)*3.8)
  return rect(x+10,62,12,30,muted,line)+wire(x+16,92,x+16,146,a,2,'3 3')+
  path(`M${x} 183v-54l10-10v-14h12v14l10 10v54Z`,ink,'none')+rect(x+3,180-h,26,h,'#1351b4','none',0)
 })+rect(35,189,370,9,skin,muted)+cap(`目标 ${fmt(v.hourly)} 瓶/h   ·   ${fmt(v.litres)} L/h`)
 case 14:return rect(32,72,167,95,skin,muted)+rect(51,49,114,25,'#323d43',muted)+rect(49,96,132,45,bg,line)+bars(61,105,108,28,18,ink)+rect(199,104,12,32,line,muted)+path('M212 118h23V80h18',accent)+txt(329,85,d.model,17,ink,'middle',150)+txt(329,120,d.region+' / '+d.ink,16,muted,'middle',175)+rect(249,138,159,39,bg,accent)+label(329,163,v.code,accent)+cap('区域与颜色   /   '+d.proof,accent)
 case 15:{
  const horizon=100,eye=Math.min(200,125+d.wet*.7)
  return path('M0 100H302V210H0Z','none','#183446')+repeat(5,i=>wire(0,106+i*19,298,106+i*19,'#345465',1,'10 6'))+
  path('M0 100H293V79H440',ink)+rect(332,28,75,39,skin,muted)+wire(369,68,369,78,muted,5)+wire(346,78,391,78,muted,3)+
  path(`M333 47H260V92H129V${eye-12}`,a,'none',3)+rect(97,eye-15,63,24,skin,ink,6)+path(`M160 ${eye-10}l13-5v25l-13-4z`,ink,skin)+
  label(188,72,d.land+' m 岸段')+label(56,137,d.wet+' m',ink,77)+txt(367,123,d.port,16,ink,'middle',115)+cap(d.water+'   /   总长 '+v.len+' m',accent)
 }
 case 16:{
  const ww=Math.min(109,63+d.width),jaw=Math.min(120,68+(v.jaw||50))
  return rect(134-ww/2,74,ww,111,'#1351b4',a)+repeat(2,i=>rect(80,21+i*158,108,42,skin,muted)+rect(134-jaw/2,63+i*95,jaw,24,'#4d5960',ink))+dim(134-ww/2,133,134+ww/2,d.width+' mm')+
  repeat(4,i=>{const f=[50,100,200,500][i],y=54+39*i;return label(273,y,f+' N',v.band===f?b:muted,66)+rect(312,y-14,50+i*14,16,v.band===f?'#206453':skin,v.band===f?b:line,1)})+cap('客户预计力   /   '+d.load,accent)
 }
 case 17:{
  const scale=310/Math.max(d.mail,d.drawing)
  return [d.mail,d.drawing].map((s,i)=>{
   const x=65+scale*s,y=84+84*i,tone=ok?(s===v.chosen?b:muted):i===0?a:blue
   return txt(49,y-32,i?'图纸 / DWG':'邮件 / MAIL',15,tone,'start')+txt(396,y-32,s+' mm',16,ink,'end')+wire(65,y,x,y,tone,7)+
   rect(41,y-14,24,28,skin,muted)+rect(x,y-14,24,28,skin,muted)+wire(57,y-12,57,y+12,ink,1)+wire(x+7,y-12,x+7,y+12,ink,1)+wire(x,y+15,x,i?203:109,tone,1,'4 4')
  }).join('')+cap(`差值 ${v.delta>0?'+':''}${v.delta} mm   /   ${d.source}`,accent)
 }
 case 18:return wire(52,43,52,185,muted,2)+[['原询价','标准报价',ink],['工序追加',d.service,v.burn?a:ink],['测试要求',v.test?d.test:'不适用',v.test&&d.test==='未附'?a:b],['物料批准',d.part,v.lock?a:b]].map(([k,t,h],i)=>{
   const y=44+i*48;return circle(52,y,7,bg,h,2.5)+txt(77,y+6,k,16,muted,'start')+txt(395,y+6,t,17,h,'end',208)
 }).join('')+cap(v.lock?'保留原报价 · 禁止自动替料':'转工程与商务双重复核',accent)
 case 19:{
  const code=(x,y)=>d.code==='QR 码'?repeat(11,i=>repeat(11,j=>((i*j+j*j+3*i+j)%7>3||((i<3||i>7)&&j<3)||(i<3&&j>7))?rect(x+i*6,y+j*6,6,6,bg,'none',0):'')):bars(x,y+13,66,41,14,bg)
  return rect(63,41,112,128,ink,muted,2)+code(86,72)+rect(261,24,112,158,bg,muted,15)+rect(270,34,94,138,ink,ink,10)+rect(302,39,30,5,bg,bg)+code(284,72)+label(119,203,'纸面 · '+d.paper,d.paper==='读出'?b:a)+label(317,203,'屏幕 · '+d.phone,d.phone==='读出'?b:a)+cap(v.route,accent)
 }
 case 20:{
  const max=Math.max(d.l,d.w,d.h),l=80+80*d.l/max,w=52+49*d.w/max,h=32+43*d.h/max
  const x=209-(l+w*.76)*.5,y=94-h*.26+w*.24
  return cube(x,y,l,w,h,[d.l,d.w,d.h],true)+txt(x+l/2,y+h*.6,'× '+d.count,21,ink,'middle',l-5)+cap(`${d.unit}   /   合计 ${v.total}`,accent)
 }

 case 21:return circle(135,120,89,bg,muted,3)+circle(135,120,75,skin,ink)+
 repeat(d.pins,i=>{const angle=(i/d.pins)*Math.PI*2-Math.PI*.5;return circle(135+Math.cos(angle)*50,120+Math.sin(angle)*50,9,'#aab6be',ink,2)})+
 group(rect(124,26,22,14,accent,ink,1),`rotate(${({'A':0,'B':90,'C':180})[d.key]||0} 135 120)`)+
 txt(135,127,d.pins,23)+label(325,73,'配对端',muted)+txt(325,110,d.mate,24,ink)+label(325,166,'定位 · '+d.key,accent)+cap(d.len+' m   /   '+d.photo,accent)
 case 22:{
  if(!v.changes.length)return txt(220,123,r.ok?'物料一致':'先检查原始表',24,accent)+cap(r.ok?'已忽略纯行序变化':'位号或型号有误')
  return label(66,35,'位号',muted)+label(168,35,'A 版',muted)+label(273,35,'B 版',muted)+label(371,35,'变化',muted)+
  v.changes.slice(0,4).map(([kind,k,l,u],i)=>{
   const y=69+i*42,col=kind==='新增'?b:kind==='删除'?a:blue
   return wire(26,y-22,414,y-22,line)+txt(66,y+5,k,16,ink,'middle',75)+txt(165,y+5,l?.part||'—',16,muted,'middle',96)+txt(271,y+5,u?.part||'—',16,col,'middle',98)+txt(371,y+5,kind,16,col)
  }).join('')+cap('共 '+v.changes.length+' 处变更   /   '+d.approve,accent)
 }
 case 23:return v.list.map(([id,t,g,ins],i)=>{
  const y=52+i*60,tone=v.hits.includes(id)?b:line
  return circle(44,y,17,skin,tone,3)+circle(44,y,8,'#cf8950',bg)+rect(78,y-20,330,40,skin,tone)+txt(94,y+5,id,16,tone===b?b:muted,'start')+label(199,y+5,t+' ℃')+label(284,y+5,g)+label(363,y+5,ins)
 }).join('')+cap(`${d.temp} ℃   /   ${v.hits.length} 个候选`,accent)
 case 24:return v.cards.map(({k,g,cut},i)=>{
  const x=35+i*198
  return rect(x,40,168,156,skin,line,9)+rect(x+10,50,148,136,'none',cut==='D2'?a:muted,cut==='D2'?20:5)+txt(x+84,83,k+'   /   '+cut,16,muted)+txt(x+84,124,g+' g',29,d.text.includes(k)?b:ink)+bars(x+41,142,86,20,18)
 }).join('')+cap('文字和刀线分别核准',accent)
 case 25:{
  const core=d.core==='40 mm'?16:29
  return rect(118,53,253,122,'#364049',muted)+repeat(2,i=>{
    const x=211+i*105
    return rect(x,63,97,102,ink,ink,6)+group(txt(x+48,110,v.angle===undefined?'?':'TOP',18,bg)+bars(x+25,124,47,20,11,bg),`rotate(${v.angle??0} ${x+48} 114)`)
  })+circle(113,115,82,'#303c47',ink)+repeat(6,i=>circle(113,115,35+i*7,'none','#75828d',.8))+
  circle(113,115,core,bg,accent,2)+path(d.wrap==='内绕'?'M111 47a68 68 0 0 0-60 91':d.wrap==='外绕'?'M112 33a82 82 0 0 1 83 83':'',a,'none',3)+
  label(311,200,'走纸向右 · '+d.side,accent,213)+cap(d.wrap+'   /   芯径 '+d.core)
 }
 case 26:{
  const n=Math.min(4,Math.max(v.out.length,v.back.length)),y=i=>68+i*40
  return label(110,32,'去程',muted)+label(330,32,'回程',muted)+repeat(n,i=>{
   const from=v.out[i],to=v.back[i],toIndex=v.back.indexOf(from)
   let l=v.lost.includes(from)?a:b,u=v.extra.includes(to)?a:b
   return (toIndex>=0&&toIndex<n?wire(181,y(i),259,y(toIndex),l,1.5):'')+
    rect(31,y(i)-16,151,32,skin,line)+rect(258,y(i)-16,151,32,skin,line)+txt(107,y(i)+5,from||'—',15,l,'middle',139)+txt(334,y(i)+5,to||'—',15,u,'middle',139)
  })+cap(`缺回 ${v.lost.length}   /   多回 ${v.extra.length}${Math.max(v.out.length,v.back.length)>4?' · 图示前四项':''}`,accent)
 }
 case 27:return rect(47,41,151,148,skin,muted,7)+rect(61,54,123,40,bg,line)+label(123,80,d.model,accent,117)+repeat(9,i=>wire(63,110+i*7,181,110+i*7,muted,2))+sheet(237,40,166,149,'手册  /  '+d.alarm,d.doc,v.page,accent)+cap(d.source,accent)
 case 28:{
  const count=d.pins,space=Math.min(42,330/(count-1))*(v.p?v.p/2:0.8),span=space*(count-1),x=220-span/2
  return rect(x-25,72,span+50,91,skin,muted,9)+rect(x-12,84,span+24,65,bg,line)+repeat(count,i=>rect(x+i*space-4,103,8,76,'#ddad71',ink,1))+
   dim(x,54,x+span,v.span)+label(220,205,d.pitch,accent)+cap(d.type+'   /   '+d.latch)
 }
 case 29:return ['CN','EN'].map((k,i)=>{
  const y=55+i*90
  return txt(29,y-7,k,15,muted,'start')+repeat(12,j=>{
   const on=i===Number(v.en)&&j+1===d.page,edit=i===1&&j===7,x=30+j*32
   return rect(x,y+3,26,40,on?(v.valid?'#245e54':'#773825'):skin,edit?b:on?a:line,2)+txt(x+13,y+29,j+1,14,on?ink:muted)
  })
 }).join('')+cap('指定 EN · R3 · P.08   /   '+(v.valid?'已定位':'保持锁定'),accent)
 case 30:{
  const scale=340/Math.max(145,v.max+8)
  return [100,120].map((threshold,i)=>{
    const y=80+i*87,marker=43+threshold*scale,val=i?v.b:v.a
    return txt(42,y-24,(i?'B':'A')+'   /   '+threshold+' cm',16,muted,'start')+txt(395,y-24,v.valid?'¥ '+val:'已失效',18,val?a:b,'end')+
      rect(43,y,340,14,skin,line,1)+rect(43,y,v.max*scale,14,val?'#74d3ff':'#3caa95','none',1)+wire(marker,y-9,marker,y+24,ink,2)
  }).join('')+cap('计费参考长边   /   '+v.max+' cm',accent)
 }

 case 31:return v.items.map(([key,value],i)=>{
 const tone=value==='待核'||value==='未覆盖'?a:value==='已含'?b:blue,x=61+i*106
 return (i<3?wire(x,119,x+106,119,line,2):'')+txt(x,68,key,16,ink)+circle(x,119,24,skin,tone,2.5)+
 (i===0?path('M45 119l6 8h20l6-8zM54 119v-10h14v10',ink):i===1?rect(x-9,107,18,24,skin,ink)+wire(x-5,114,x+5,114,ink)+wire(x-5,119,x+5,119,ink):i===2?txt(x,127,'¥',22):path(`M${x-13} 130v-17l13-8 13 8v17h-26Z`,ink))+
 txt(x,178,value,16,tone)
 }).join('')+cap('服务终点 · 到门   /   '+d.term,accent)
 case 32:return txt(220,40,d.model+'   /   '+d.batch,20,ink)+wire(69,106,367,106,muted,2)+
 ['纸本 R1','电子 R2'].map((s,i)=>{
  const x=96+i*246,tone=v.index===s&&d.model==='LAB-T'?b:muted
  return rect(x-60,79,120,54,skin,tone)+label(x,112,s,tone)+label(x,165,(i?'B':'A')+' 批',muted)+(s===d.rev?circle(x,69,5,accent,accent):'')
 }).join('')+cap(d.topic+'   /   '+v.page,accent)
 case 33:return rect(26,64,102,113,skin,muted)+rect(40,80,74,50,bg,accent)+wire(49,105,105,105,a,2)+repeat(4,i=>wire(53+i*15,146,53+i*15,158,muted,2))+
 path('M129 123H152V92H196M245 92H269V123H299',v.valid?b:a,'none',2)+rect(191,78,23,30,line,ink)+rect(229,78,23,30,line,ink)+
 (v.valid?wire(214,94,229,94,b,3):path('M217 86l9 14m0-14-9 14',a))+
 rect(299,59,116,103,skin,muted)+rect(307,67,100,85,bg,line)+wire(357,162,357,181,muted,5)+wire(320,181,395,181,muted,3)+
 label(78,51,d.code)+label(220,143,d.port,ink)+label(357,116,d.protocol,ink,100)+cap(d.surface+'   /   '+(v.valid?'接口路径相符':'需核接收方式'),accent)
 case 34:return [v.a,v.b].map((n,j)=>{
  const y=67+j*83
  return txt(32,y-13,(j?'台档':'灯具')+' · '+n+' ch',16,muted,'start')+txt(405,y-13,d.start+' – '+(d.start+n-1),15,ink,'end')+
   repeat(16,i=>rect(32+i*23.6,y,18.5,36,i>=n?bg:i+d.start>512||i>=Math.min(v.a,v.b)?a:'#6b93bb',i<n?muted:line,2))
 }).join('')+cap('相差 '+v.delta+' 通道   /   '+d.rev,accent)
 case 35:return [d.a,d.b,d.hi].map((angle,i)=>{
  const x=82+i*138,z=Math.min(60,Math.tan(Math.PI*angle/360)*120),j=Math.min(60,Math.tan(Math.PI*d.lo/360)*120)
  return rect(x-22,33,44,29,skin,muted,4)+rect(x-13,61,26,7,ink,muted)+path(`M${x} 69L${x-z} 182Q${x} 193 ${x+z} 182Z`,i===2?a:muted,i===2?'#6a3525':'#33414d')+
   (i===2?path(`M${x} 69L${x-j} 182Q${x} 189 ${x+j} 182Z`,a,'#1351b4'):'')+
   txt(x,223,'ABC'[i]+'   '+(i===2?d.lo+'°–':'')+angle+'°',16,i===2?accent:ink,'middle',129)
 }).join('')
 case 36:return rect(20,97,107,49,skin,muted)+label(73,128,'礼盒订单',ink,103)+wire(127,121,163,121,muted)+wire(163,50,163,192,muted)+v.parts.map((p,i)=>{
  const y=50+i*71,color=v.checks[i]?b:a
  return wire(163,y,193,y,color)+rect(193,y-23,216,46,skin,color)+txt(207,y+6,['蓝卡','红卡','说明书'][i],15,muted,'start')+txt(392,y+6,p,16,color,'end',120)
 }).join('')+cap('B2   /   '+d.old,accent)
 case 37:return label(78,39,'机型',muted)+label(172,39,'地区',muted)+label(264,39,'带宽',muted)+label(362,39,'卷号',muted)+v.db.map((row,i)=>row.map((v,j)=>{
  const y=58+i*52,yes=v===[d.model,d.region,d.width,d.code][j],x=34+j*94
  return rect(x,y,87,43,yes?'#1c413c':skin,yes?b:line)+txt(x+43,y+27,v+(j===2?' mm':''),16,yes?b:muted)
 }).join('')).join('')+cap(v.hit?'已找到候选组合':'还需确认完整编码',accent)
 case 38:{
  const items=[d.label,d.file],n=Math.min(10,Math.max(...items.map(x=>x.length)))
  return items.map((s,i)=>{
   const y=67+i*90
   return txt(41,y-12,i?'附件':'样品标签',15,muted,'start')+
   repeat(n,j=>{const tone=v.diff.includes(j+1)?a:ink,x=220-n*18+j*36
    return rect(x,y,31,41,skin,tone)+txt(x+15,y+28,s[j]||'—',19,tone)})
  }).join('')+cap(v.diff.length?'批次有 '+v.diff.length+' 处不同':'批次相符   /   '+v.expected,accent)
 }
 case 39:return rect(105,28,230,43,skin,muted)+txt(220,56,d.site,17)+path('M220 71v28M68 99h304M68 99v26M220 99v26M372 99v26',muted)+
 ['先补问','A 候选','B 候选'].map((k,i)=>{
   const x=68+152*i,tone=(v.askFirst?0:v.aux?2:1)===i?b:line
   return rect(x-53,126,106,47,skin,tone)+txt(x,155,k,16,tone===b?b:muted)
 }).join('')+cap('作答   /   '+d.answer,accent)
 case 40:return wire(56,99,387,99,line,2)+[d.host,d.pad,d.version,d.shot].map((s,i)=>{
  const x=58+i*108,tone=s.includes('未')||i===3&&!v.match?a:b
  return txt(x,57,['主机','手簿','软件','资料'][i],15,muted)+circle(x,99,12,skin,tone,2)+circle(x,99,5,tone,tone)+txt(x,149,s,16,ink,'middle',97)
 }).join('')+rect(64,182,312,45,skin,accent)+txt(220,210,v.match?v.hit.join('   /   '):'不引用未核实的操作页',16,accent)

 // additional-plates
 default: throw new Error('缺少专属图示 '+c.id)
 }
}
export function plate(c,r=evaluate(c.m,c.m.samples[0])){
 const body=r.invalid?txt(220,109,'请检查输入',22,a)+txt(220,150,r.issues[0],15,ink):makePlot(c,r.parsed,r)
 return `<svg class="plate" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(c.m.title+' · '+r.rows.map(x=>x.join(' ')).join('，'))}" viewBox="0 0 440 260" font-family="Arial, PingFang SC, Microsoft YaHei, sans-serif"><rect width="440" height="260" fill="#0d192a"/><g opacity=".19">${repeat(16,i=>wire(i*30,0,i*30,260,line,1))}${repeat(9,i=>wire(0,i*30,440,i*30,line,1))}</g>${body}</svg>`
}
