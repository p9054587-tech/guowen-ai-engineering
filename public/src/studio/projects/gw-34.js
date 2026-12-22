import {seq,number,range,pick,hit,rect,circle,line,path,label,mid,right,group,grad,sheet,svgFile,csv} from '../kit.js'
const colors=['冰川蓝','紫金','青柠']
export default {
 kind:'工程图台',title:'舞台灯位与通道预演',role:'舞台工程',craft:'灯光可视化',
 lead:'同一排灯切到 15 通道模式，沿用 9 通道的间距就会撞号。选中一盏灯，查看它占用的地址段。',
 action:'切换通道模式，查看红色冲突标记。调节光束交叉程度，点灯头定位地址。',output:'灯位效果稿与地址分配表',
 story:[
 ['演出需求','先定本场示意用几盏灯、单灯模式和首地址。资料只支持两种通道数；色彩和光束为独立设计的舞台预览。'],
 ['灯位排布','每个灯位单独计算首尾地址。间距小于通道数就标出重叠的地址，超出单个 512 地址范围另列，不悄悄跳到下一个域。'],
 ['控台复核','效果稿和地址表一起交给灯光师。现场仍要对照灯具配置与厂商通道表，逐灯确认模式和地址。']
 ],
 boundary:'以 YLMH206 公开的 9 / 15 通道作地址练习。色彩与光束不模拟该机的实际通道映射或光学性能。没有连接设备。',
 fields:[pick('mode','通道模式',['9','15']),number('step','地址间距',9,1,40),number('start','首地址',1,1,512),pick('chosen','查看灯位',['1','2','3','4','5','6'],'2'),pick('palette','配色',colors),range('crossing','光束交叉 / %',72,0,100)],
 presets:[['9 通道',{}],['换 15 通道',{mode:'15'}],['重排地址',{mode:'15',step:15,palette:'紫金',crossing:89}]],
 compute({mode,step,start,chosen,palette,crossing}){
  const addresses=Array.from({length:6},(_,i)=>[start+step*i,start+step*i+Number(mode)-1]),end=addresses[5][1]
  const overlap=step<+mode,over=end>512,bad=over||overlap
  const beams=[['#61c3ff','#b0f6ff','#4c81ff'],['#b799ff','#ffe593','#bc81f4'],['#c1fa80','#86fff3','#33cdcc']][colors.indexOf(palette)]
  const active=+chosen-1
  const defs=grad('sky',['#060810','#13132a','#090e19'])+beams.map((c,i)=>grad('cone'+i,[c,c+'6e',c+'22'])).join('')+
   '<filter id="glow" x="-.7" y="-.6" width="2.4" height="2.2"><feGaussianBlur stdDeviation="8"/></filter><radialGradient id="haze"><stop stop-color="#899dde" stop-opacity=".3"/><stop offset="1" stop-color="#272c43" stop-opacity="0"/></radialGradient>'
  const coords=i=>[102+i*139,102+i*139+(2.5-i)*2.08*crossing]
  const beamsArt=seq(6,i=>{
   const [x,y]=coords(i),h=47+(i%2)*17,c=beams[i%3],d=`M${x-11} 146 L${y-h} 424 Q${y} 438 ${y+h} 424 L${x+11} 146 Z`
   return path(d,c,'none',1,'filter="url(#glow)" opacity=".26"')+path(d,'url(#cone'+i+')','none',1,'opacity=".85"')+`<ellipse cx="${y}" cy="424" rx="${h+8}" ry="8" fill="${c}" opacity=".54" filter="url(#glow)"/><ellipse cx="${y}" cy="424" rx="${h}" ry="5" fill="${c}" opacity=".56"/>`
  })
  const lamps=addresses.map(([from,to],i)=>{
   const [x,y]=coords(i),c=beams[i%3],flag=overlap||to>512
   return hit('chosen',i+1,'灯位 '+(i+1)+'，地址 '+from+' 至 '+to,group(x,107,rect(-42,-48,84,96,'transparent')+
    rect(-40,-28,80,17,'#2b3650',4)+rect(-28,-13,56,38,'#445173',6)+group(0,20,rect(-25,-10,50,30,'#101824',7,'stroke="#78869c" stroke-width="2"')+rect(-18,15,36,7,c,3)+circle(0,22,12,c,'filter="url(#glow)"'),`rotate(${-Math.atan2(y-x,278)*180/Math.PI})`)+
    mid(0,-67,from+'–'+to,20,flag?'#ffac8e':i===active?'#fff':'#b7c6de',650)+(i===active?line(-31,-56,31,-56,c,3):'')),i===active)
  }).join('')
  const truss=seq(19,i=>path(`M${i*48} 80l24 -20 24 20`,'none','#414c64',3))+line(0,60,900,60,'#415070',3)+line(0,80,900,80,'#55647f',3)
  const v=sheet('六灯舞台预演',truss+'<ellipse cx="450" cy="326" rx="470" ry="280" fill="url(#haze)"/>'+seq(10,i=>line(450,302,-800+i*280,450,'#1f2942',1.4))+beamsArt+lamps+
   rect(0,452,900,88,'#070f1d')+label(36,507,'灯位 0'+chosen+'   /   '+addresses[active].join('–'),22,'#d9f2ff',600)+right(864,507,over?'地址越界':overlap?'地址重叠':mode+' CH    /    6 台',22,bad?'#ffad90':'#7eddff',600),'url(#sky)',defs)
  return {visual:v,bad,title:over?'末地址超出 '+(end-512):overlap?'相邻灯重叠 '+(+mode-step)+' 个地址':'6 台灯地址互不重叠',
   detail:`单灯占 ${mode} 个地址，下一台从前一台首地址加 ${step} 开始。${over?'该排布超过 512。':overlap?'把间距改到至少 '+mode+'。':'当前地址从 '+start+' 到 '+end+'。'}`,
   rows:[['已选灯位','0'+chosen],['地址范围',addresses[active].join('–')],['分配状态',bad?'调整地址':'待灯光师核对']],
   files:[svgFile('stage-look',v),csv('address-plan',[['灯位','模式','首地址','末地址','状态'],...addresses.map(([a,b],i)=>[i+1,mode,a,b,b>512?'越界':overlap?'重叠':'待核实'])])]}
 }
}
