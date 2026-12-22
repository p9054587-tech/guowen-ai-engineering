import {fmt,number,range,pick,csv} from '../kit.js'
import {solid,render} from '../solid.js'
const ways=['自动比较','长边向前','旋转 90°']
export default {
 kind:'三维模型',title:'托盘装箱推演器',role:'货代操作',craft:'空间排布建模',
 lead:'先把纸箱按外尺寸放上托盘。换个方向也许能少占一托，询价时把同一个排法发给仓库复核。',
 action:'切换两种齐列方向，对照每层能放几箱。模型展示第一托，清单包含余下各托。',output:'首托装箱模型与逐托唛头表',
 story:[
 ['货主报数','把产品尺寸和外箱尺寸分开，统一换成毫米。托盘底面用示例的 1200 × 1000，托盘自身高度另列。'],
 ['仓库试排','分别沿两条边试排，每层只用一种朝向。以每托件数为依据分配尾托，首托模型标出胶带和标签面。'],
 ['订舱询价','把托序、箱号范围和按整托外形计的体积写到一张表。先请仓库确认承重与能否叠放，再询价。']
 ],
 boundary:'只做同向、齐列的几何比较。未优化混排、重量和受力，不作装载或运输安全判断。体积为示例占位，非承运人计费结果。',
 fields:[number('w','外箱长 / mm',500,300,1300,10),number('d','外箱宽 / mm',400,250,1100,10),number('h','外箱高 / mm',260,100,700,10),number('n','总箱数',24,1,180),range('layers','演练层数',3,1,4),pick('way','摆放',ways)],
 presets:[['比较方向',{}],['外箱超长',{w:1250}],['拆分长箱',{w:600,d:400,n:48}]],
 compute({w,d,h,n,layers,way},ctx){
  const fits=[[w,d],[d,w]].map(([a,b])=>({a,b,x:Math.floor(1200/a),y:Math.floor(1000/b)}))
  const caps=fits.map(v=>v.x*v.y),idx=way===ways[0]?+(caps[1]>caps[0]):ways.indexOf(way)-1
  const {a,b,x,y}=fits[idx],cap=caps[idx]*layers,bad=!cap,count=bad?0:Math.ceil(n/cap),m=solid()
  for(let i=0;i<3;i++)m.box('beam_'+i,0,i*445,0,1200,110,112,'#bc864f')
  for(let i=0;i<8;i++)m.box('deck_'+i,i*153,0,112,129,1000,28,'#edc28a')
  for(let i=0;i<(bad?1:Math.min(n,cap));i++){
   const X=bad?(1200-a)/2:(1200-x*a)/2+i%x*a,Y=bad?(1000-b)/2:(1000-y*b)/2+Math.floor(i/x)%y*b,Z=bad?270:140+Math.floor(i/(x*y))*h
   m.box('case_'+i,X+3,Y+3,Z,a-6,b-6,h-1,bad?'#ff8464':i%2?'#dbab73':'#eac08e')
   m.box('tape_'+i,X+a*.44,Y+2,Z+2,a*.12,b-4,h-2,'#e3ca9e')
   m.box('label_'+i,X+23,Y,Z+h*.38,a*.25,4,h*.34,'#f9f9f7')
  }
  const table=Array.from({length:count},(_,i)=>{
   const num=Math.min(cap,n-i*cap),height=140+Math.ceil(num/caps[idx])*h
   return ['PL-'+String(i+1).padStart(2,'0'),i*cap+1,i*cap+num,num,height,1200*1000*height/1e9]
  })
  const cbm=table.reduce((s,r)=>s+r[5],0)
  return {spin:true,visual:render(m,ctx.camera,{name:'托盘 01  /  '+(bad?'越界':ways[idx+1]),figure:'1200 × 1000 mm',caption:bad?'当前方向超出底面':`本托 ${table[0][3]} 箱   ·   每层 ${x} × ${y}   ·   最高 ${layers} 层`,az:35,el:24,dark:true}),bad,
   title:bad?'这个方向放不下':`${n} 箱需 ${count} 托`,detail:bad?(caps[1-idx]?'另一方向每层可排 '+caps[1-idx]+' 箱。':'两个方向都有外伸。请复核托盘底面或改箱规。'):`按每托最多 ${cap} 箱分配，末托 ${table.at(-1)[3]} 箱。整托占位合计 ${fmt(cbm,3)} m³。`,
   rows:[['长边向前',caps[0]+' 箱 / 层'],['旋转 90°',caps[1]+' 箱 / 层'],['裸箱合计',fmt(n*w*d*h/1e9,3)+' m³']],
   files:[m.obj('pallet-01'),csv('pallet-list',[['外箱 mm',w,d,h,n,bad?'待重排':ways[idx+1]],['托号','首箱号','末箱号','箱数','整托高 mm','体积 m³'],...table])]}
 }
}
