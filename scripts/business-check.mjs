
import assert from 'node:assert/strict'
import {projects} from '../public/src/models.js'
import {evaluate} from '../public/src/solutions/schema.js'
const expected=[
 '350 g/m² 白卡','R13 · 1,000 Ω','3 个','28 × 33 + 5 cm','±0.02 mm',
 '1050–1300 kg/m³','正文 P.06 / 附件 P.01','2 / 3 寸标签机目录','Ø 79 mm','鞋包原材料',
 'C / C','在有效期内','900 L/小时','D-EU-K','50 m · 已复尺',
 '100 N','2.5 m','V2 / 接口 A','核查不同载体','0.27 m³',
 'A-4','C18','S22','250 g · D2','外绕 · 76 mm',
 '3 件 / 3 件','示例 P.18','6.25 mm','仅英文第 8 页','¥ 60',
 '收货方','模拟 P.28','RS232 联调表','101–116','10°–40° 变焦',
 'B3 新版','E15 · 候选','0 个','本题通过','P.31'
]
let checks=0
function check(index,edits,ok,value){
 const m=projects[index-1].m
 const r=evaluate(m,{...m.samples[1],...edits})
 const k=m.id+' '+JSON.stringify(edits)
 assert(!r.invalid,k+' malformed test '+r.issues.join('/'))
 assert.equal(r.ok,ok,k+' '+r.issues.join(' / '))
 if(value!==undefined)assert(r.rows.map(x=>x[1]).includes(value),k+' expected '+value+' instead found '+JSON.stringify(r.rows))
 checks++;return r
}
for(const [i,item] of expected.entries())check(i+1,{},true,item)
check(1,{l:150,w:78,h:29},true,'150 × 78 × 29 mm')
check(2,{ref:'r12',unit:'Ω',b:10000},false,'同值重复')
check(2,{ref:'R12',unit:'kΩ',b:2},false,'阻值冲突')
check(2,{ref:'R12',mount:'DNP 跳装'},true,'1 只')
check(2,{ref:'RR-1'},false,'位号格式待核')
check(3,{ids:'S1, S2, S2'},false,'2 个')
check(3,{ids:'S1, S2, S3',kind:'手写，尚未核字'},false)
check(4,{mode:'仅袋身',lip:6},true,'44 cm')
check(4,{l:5,lip:5},false,'待确认')
check(5,{drawing:'7075'},false)
check(6,{lo:1.15,hi:1.15},false,'待复核')
check(6,{pipe:'水平管段'},false)
check(7,{annex:'示例厂 一期改扩建'},false)
check(7,{annex:'示例厂 二期 改扩建'},true)
check(8,{model:'其他系列'},false)
check(9,{dia:70,gap:3},true,'Ø 76 mm')
check(10,{kind:'成鞋',form:'鞋包成品'},true)
check(10,{kind:'成鞋与鞋材混送'},false)
check(11,{step:'B'},false)
check(12,{sail:20},true,'在有效期内')
check(12,{sail:21},false)
check(12,{s:21},false)
check(13,{ml:200,speed:20},true,'240 L/小时')
check(14,{region:'US'},false)
check(15,{wet:28,land:52},true,'80 m · 已复尺')
check(16,{width:30,jaw:'15 mm'},false)
check(17,{source:'按邮件'},true,'2.6 m')
check(18,{part:'拟替代，未签字'},false)
check(19,{phone:'未试'},false)
check(20,{unit:'mm',l:450,w:300,h:250},true,'0.27 m³')
check(20,{mass:'每箱',kg:13},true,'104 kg')
check(21,{key:'B'},false)
const same=check(22,{b:'U3,X1\nR2,R10\nC08,C100',approve:'未签认'},true,'无')
assert.equal(same.viz.changes.length,0)
check(22,{b:'R2,R10\nR2,R12'},false)
check(23,{temp:201},false)
check(24,{text:'仅 A',cut:'仅 B'},true)
check(25,{machine:'40 mm'},false)
check(26,{back:'DEMO-C07\nDEMO-M19\nDEMO-X45'},false,'DEMO-L12')
check(26,{back:'DEMO-C07\nDEMO-L12\nDEMO-M19\nDEMO-C07'},false)
check(27,{doc:'SIM-B / R2'},false)
check(28,{latch:'侧锁'},false)
check(29,{page:9},false,'暂不修改')
for(const [n,a,b] of [[100,0,0],[101,60,0],[120,60,0],[121,60,90]]){
 const r=check(30,{x:40,y:n,z:30},true,n+' cm')
 assert.deepEqual(r.rows.slice(1,3).map(s=>s[1]),['¥ '+a,'¥ '+b])
}
check(30,{valid:'已过期'},false,'已失效')
check(31,{tax:'待核'},false)
check(32,{batch:'A 批'},false)
check(33,{port:'USB'},false)
check(34,{start:497},true,'497–512')
check(34,{start:498},false,'超出边界')
check(34,{start:501,light:'12 通道',desk:'12 通道'},true,'501–512')
check(35,{lo:45,hi:30},false)
check(36,{red:'R2 未签样'},false)
check(37,{width:12},false)
check(38,{file:'M-21'},false)
check(39,{answer:'直接选 A'},false)
check(40,{host:'R-B'},true,'P.45')
check(40,{host:'R-B',pad:'H1'},false,'暂不引用')
check(40,{host:'R-A',pad:'H1',version:'V2.3',shot:'手册 R2'},true,'P.24')
console.log(checks+' independent business cases across all 40 companies')
