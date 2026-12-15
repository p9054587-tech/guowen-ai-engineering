import {model as M,amount as N,choice as C,entry as T,report as R,words,unique,ask,number as fmt,round,mismatch} from './schema.js'
export default [
M(21,'插头配对台','看得到四个触点，为什么还不能配对？','记录端面照片|核触点与视角|比对配对端和定位键|技术销售签认|出具配对确认单',
'照片只能记录可见触点。把正反视角、接口系列、定位方式和配对端分开确认。演示键位均为虚构，不能用于实际接线。','混入相同芯数但不同定位键的样本。以不应直接匹配的样本为分母，检查误配数及追问轮次。',
[N('pins','可见触点',4,'个',10,2),C('photo','照片','仅正面|正反面齐全'),C('mate','配对端样号','未提供|A-4|B-6|C-8'),C('key','定位标记','未辨明|A|B|C'),N('len','线束长度',1.5,'m',30,0.1,0.1)],
{photo:'正反面齐全',mate:'A-4',key:'A'},{key:'B'},d=>{
 const [k,n]=d.mate.split('-'),known=!!n
 return R([d.photo==='仅正面'&&'请补反面图',!known?'请提供配对端样号':+n!==d.pins&&'可见触点数与样号不同',d.key==='未辨明'?'定位标记待核对':known&&k!==d.key&&'定位标记与配对端不一致'],
 [['端面',d.pins+' 个可见触点'],['配对端',d.mate],['定位标记',d.key],['线长',d.len+' m']],
 x=>ask(x,`两面图与样号 ${d.mate} 已记录，线长 ${d.len} m。请技术人员核实系列、尺寸和接口资料。`),{known})
}),
M(22,'物料版本差异台','两份表行序全变，真正改了哪几个料？','导入 A 与 B 版|按位号重排|拆分增删与替换|工程师签认变更|冻结待采办清单',
'每行填位号与型号，中间用逗号分开。以大写位号为键，仅移动行序不计变更。重复位号或空型号直接退回，批准必须覆盖全部差异。','用固定答案核对新增、删除、替换三种计数。调换整表顺序应保持结果不变，重复行不得被覆盖。',
[T('a','A 版 · 位号,型号','C08,C100\nU3,X1\nR2,R10',true),T('b','B 版 · 位号,型号','R2,R10\nC18,C200\nU3,X2',true),C('approve','签认进度','未签认|已逐项核对')],
{approve:'已逐项核对'},{b:'C18,C200\nU3,X2\nU3,X1'},d=>{
 const errors=[]
 function parse(s,tag){let map=new Map()
 s.split('\n').forEach((line,i)=>{if(!line.trim())return
 const [ref,part,...other]=line.toUpperCase().split(/[,，]/).map(x=>x.trim())
 if(!ref||!part||other.length||!/^[A-Z]+\d+$/.test(ref))errors.push(`${tag} 第 ${i+1} 行格式有误`)
 else if(map.has(ref))errors.push(`${tag} 第 ${i+1} 行重复 ${ref}`)
 else map.set(ref,{part,line:i+1})
 });return map}
 const a=parse(d.a,'A'),b=parse(d.b,'B')
 if(errors.length)return R(errors,[['比较','暂停'],['异常行',errors.length+' 处']],'请逐行修改原表，再发起比较。',{changes:[]})
 const changes=Array.from(new Set([...a.keys(),...b.keys()])).sort().filter(k=>a.get(k)?.part!==b.get(k)?.part).map(k=>[!a.has(k)?'新增':!b.has(k)?'删除':'替换',k,a.get(k),b.get(k)])
 const rows=['新增','删除','替换'].map(k=>[k,changes.filter(x=>x[0]===k).map(x=>x[1]).join('、')||'无'])
 return R([changes.length&&d.approve!=='已逐项核对'&&'变更需逐项签认'],rows,changes.length?changes.map(([kind,k,a,b])=>`${kind} ${k}（${a?'A'+a.line+' '+a.part:'原表无'} / ${b?'B'+b.line+' '+b.part:'新版无'}）`).join('。')+'。采购只采用签认版。':'两版没有物料差异，行序变化已忽略。',{changes})
}),
M(23,'线材规格筛选台','客户只说“耐热线”，如何缩小料号范围？','归一客户俗称|按温度筛目录|核线规与绝缘材料|物料工程核用途|生成候选料号表',
'按请求温度不高于样例目录标称值做初筛，再精确匹配线规及材料。演示目录提供多解和无解，不能替代实际产品认证或适用性判断。',
'由工程师核对每个候选集合。多解应保留全部候选，缺规格与无答案时统计误推荐率。',
[N('temp','需求温度',200,'℃',350,50),C('awg','线规','未说明|22 AWG|24 AWG|26 AWG'),C('ins','绝缘材料','未说明|硅胶|氟塑料'),C('use','用途','未说明|家电内部|照明模组')],
{awg:'22 AWG',ins:'硅胶',use:'家电内部'},{temp:300},d=>{
 const list=[['S22',200,'22 AWG','硅胶'],['F24',200,'24 AWG','氟塑料'],['S26',150,'26 AWG','硅胶']]
 const hits=list.filter(([,t,g,m])=>t>=d.temp&&(d.awg==='未说明'||d.awg===g)&&(d.ins==='未说明'||d.ins===m)).map(x=>x[0])
 return R([d.awg==='未说明'&&'还缺线规',d.ins==='未说明'&&'还缺绝缘材料',d.use==='未说明'&&'请注明使用场景',!hits.length?'样例库没有合适记录':hits.length>1&&'存在多个候选，暂不指定料号'],
 [['需求',d.temp+' ℃ · '+d.awg],['绝缘',d.ins],['候选',hits.join(' / ')||'无'],['用途',d.use]],
 x=>ask(x,`模拟目录剩余 ${hits[0]}，请物料工程核对 ${d.use} 的实际要求，未批准替代。`),{list,hits})
}),
M(24,'标签改稿分层台','改净重的那句话，也适用于第二款标签吗？','登记两款底稿|提取文字变更|单列刀线覆盖范围|印前逐款对样|签出改稿核对表',
'文字和刀线是两条独立指令。没有确认适用范围时保留底稿，不能把同一邮件中所有附件自动应用给所有款式。','逐款将净重、刀线和原始批注比对。以无需变动的图层为分母，统计误改率。留一张两层范围不同的工单复测。',
[N('g','目标净重',250,'g',5000),C('text','文字改动范围','未指定|仅 A|仅 B|A 与 B'),C('cut','新版刀线范围','未指定|仅 A|仅 B|A 与 B|沿用原版'),C('seal','客户校样','待确认|已确认范围')],
{text:'A 与 B',cut:'仅 A',seal:'已确认范围'},{cut:'未指定'},d=>{
 const cards=['A','B'].map((k,i)=>({k,g:d.text.includes(k)?d.g:i?180:200,cut:d.cut.includes(k)?'D2':'D1'}))
 return R([d.text==='未指定'&&'请指定净重改动的款号',d.cut==='未指定'&&'请单独确认刀线范围',d.seal==='待确认'&&'尚未确认校样范围'],
 [...cards.map(c=>[c.k+' 款草图',c.g+' g · '+c.cut]),['授权范围',d.seal]],
 x=>ask(x,cards.map(c=>c.k+' 款 '+c.g+' g，刀线 '+c.cut).join('。')+'。请印前再次核尺寸与版心。'),{cards})
}),
M(25,'卷标方向预演','图案朝向和内外绕，是同一件事吗？','记录标签尺寸|辨别图案朝向|核内外绕与纸芯|贴标员实机比对|生成试卷规格卡',
'以走纸方向为参照，图案先出的边和内外绕分别确认。旋转只改变预览。模拟纸芯尺寸用于对照需求，不保证真实机器适配。','让贴标人员按实际装卷观察朝向、卷面和纸芯。统计三项同时相符的样卷数除以总试卷数。',
[C('side','先出边','未说明|上边|右边|下边|左边'),C('wrap','卷绕','待确认|外绕|内绕'),C('core','纸芯内径','未提供|40 mm|76 mm'),C('machine','设备要求','76 mm|40 mm'),N('qty','每卷标签',1000,'枚',50000)],
{side:'右边',wrap:'外绕',core:'76 mm'},{core:'40 mm'},d=>{
 const angle={'上边':0,'右边':90,'下边':180,'左边':270}[d.side]
 return R([angle===undefined&&'标明图案先出边',d.wrap==='待确认'&&'确认内绕或外绕',d.core==='未提供'?'请提供纸芯内径':d.machine!==d.core&&'设备要求和纸芯直径不符'],
 [['标签','40 × 60 mm'],['朝向',d.side],['卷面 / 芯径',d.wrap+' · '+d.core],['每卷',fmt(d.qty)+' 枚']],
 x=>ask(x,`40 × 60 mm，${d.side}先出，${d.wrap}，芯径 ${d.core}，每卷 ${d.qty} 枚。请安排一卷试贴。`),{angle})
})]
