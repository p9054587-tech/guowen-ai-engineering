import {seq,number,range,pick,hit,rect,circle,line,label,right,group,grad,sheet,svgFile,csv} from '../kit.js'
const sections=[['开箱','Unboxing',3],['按键说明','Controls',7],['菜单索引','Menu index',11],['装箱清单','Contents',15]],languages=['英文版','中文版']
const strategy=['同步更新','保留旧页码']
export default {
 kind:'工程图台',title:'双语手册换页校对',role:'编辑排版',craft:'多语言出版',
 lead:'英文版临时加两页，中文页码不用跟着改。按章节编号找回每条批注，看看哪些交叉引用要重排。',
 action:'在第 5 页后插页，点目录切换章节。比较目录写的页码和新版实际页码。',output:'双语页码映射表和跨页校样',
 story:[
 ['编辑归档','先给同一章节一个固定编号。中英文标题可以长短不同，校改意见只跟章节走，不把旧页码当作唯一地址。'],
 ['版房插页','选定语言和插入位置，再推算后续章节页码。保留原目录模拟漏改，只有受影响的条目变红。'],
 ['终校','导出两种语言的新旧页码和批注定位。装订方式、空白页、印张与最终页序由印前人员对照实体样书核实。']
 ],
 boundary:'国文自拟 16 页说明书，仅模拟整页插入。正文重新流式排版、拼版及装订补白未自动计算，图为目录与选中页并排校样。',
 fields:[pick('lang','改动语言',languages),number('after','在哪页后插入',5,1,16),range('add','新增页数',2,0,8),pick('method','目录处理',strategy),pick('key','核对章节',sections.map(v=>v[0]),'按键说明')],
 presets:[['同步更新',{}],['漏改目录',{method:strategy[1]}],['重排四页',{add:4,key:'菜单索引'}]],
 compute({lang,after,add,method,key}){
  const en=lang==='英文版',ix=sections.findIndex(r=>r[0]===key),p=sections.map(([zh,eng,page])=>{
   const moved=page>after?page+add:page,printed=method===strategy[0]?moved:page
   return {zh,eng,name:en?eng:zh,page,moved,printed}
  })
  const bads=p.filter(v=>v.printed!==v.moved),cur=p[ix],ink='#293846',hot='#9b3522',green='#346461'
  const left=rect(70,57,380,432,'#fbf8ef',3)+rect(450,57,380,432,'#fffdf7',3)+rect(417,57,64,432,'url(#seam)')+
   label(110,125,en?'Contents':'目录',32,ink,600)+label(110,157,'01   —   04',16,ink)+
   p.map(({zh,name,printed,moved},i)=>hit('key',zh,'翻到'+zh,group(100,189+i*57,rect(0,0,311,53,i===ix?'#e1e7dd':'transparent')+label(11,34,name,21,printed===moved?ink:hot,550)+right(290,34,printed,22,printed===moved?green:hot,650)+line(0,53,311,53,'#bfc8c2',1)),ix===i)).join('')
  const rightPage=label(493,123,cur.name,30,ink,600)+label(493,159,'CH. 0'+(ix+1),16,green,600)+rect(493,181,289,139,'#d6e3dc')+
   group(630,248,rect(-71,-43,142,86,'#fdfdf9',7,'stroke="#526f6a" stroke-width="2"')+rect(-53,-27,63,54,'#7e9d93',2)+circle(39,-8,12,'#516d67')+circle(39,19,6,'#b06143'))+
   seq(4,i=>rect(493,350+i*15,i===3?144:271,5,'#bdc9bf',2))+right(786,459,cur.moved,22,cur.moved===cur.printed?green:hot,700)
  const v=sheet('手册页码核对',rect(63,64,774,434,'#364759',4,'filter="url(#ds)"')+left+rightPage+label(73,39,lang+'    /    '+(16+add)+' 页',19,ink)+right(828,39,'目录对页    /    校样',18,ink),'#b8c8c3',grad('seam',['#e5dfd600','#94938842','#f9f1db00'],true))
  return {visual:v,bad:!!bads.length,title:bads.length?bads.length+' 条页码未更新':'四条目录都能对应',detail:`${key}从第 ${cur.page} 页到第 ${cur.moved} 页，当前目录写的是第 ${cur.printed} 页。另一语种仍为 ${cur.page} 页。`,
   rows:[['修改版',lang],['影响章节',p.filter(v=>v.page!==v.moved).length+' / 4'],['当前章节编号','CH. 0'+(ix+1)]],
   files:[csv('index-map',[['固定章节','标题','旧页码','中文页','英文页','当前目录','状态'],...p.map((v,i)=>['CH0'+(i+1),v.name,v.page,en?v.page:v.moved,en?v.moved:v.page,v.printed,v.printed===v.moved?'一致':'待改'])]),svgFile('manual-proof',v)]}
 }
}
