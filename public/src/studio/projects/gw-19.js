import {pick,input,act,mid,sheet,svgFile,csv,portal,tabs,pair} from '../kit.js'
import {barcode} from '../labels.js'
const scans=['读取测试','匹配教程','交给客服'],models=['H018','H018L','H018H','不清楚']
const goal='GW-018-4'
export default {
 kind:'服务网站',title:'扫码枪自助复测页',role:'扫码售后',craft:'交互排障',
 lead:'扫描样码，把实际读到的字符和原码逐位比对。先查首尾有没有多一位，再决定给客服哪一版教程编号。',
 action:'在扫码框输入或粘贴测试码，也可用键盘模式扫码枪读图。保留多出的前后字符。',output:'测试样码与逐字符读数',
 story:[
 ['报修人','用同一张 Code 39 测试图复现。保留前缀、大小写和空格，不用私人订单码做演练。'],
 ['客服分流','分别记录网页里收到了什么、是否与源串一致、机身后缀是否清楚。H018、H018L 和 H018H 保留独立目录。'],
 ['售后复测','把第一个差异位置、实收字符码和机型汇成工单附件。用户复测时使用同一份样码，两次文件可以逐行对照。']
 ],
 boundary:'样码为国文自拟。网页只处理焦点框内的字符，不接管设备。教程名称只核到下载索引，未验证固件、教程正文或售后资格。',
 fields:[pick('model','机身后缀',models),pick('page','支持页面',scans),input('scan','扫码框 · 测试用码',goal,42)],
 presets:[['正常读码',{}],['出现前缀',{scan:'X'+goal}],['核对后缀',{model:'H018L',page:scans[1]}]],
 compute({model,page,scan},ctx){
  const code=sheet('Code 39 测试码',barcode(goal,33,100,834,235)+mid(450,424,goal,58,'#133348',650)+mid(450,491,'CODE 39     /     GUOWEN TEST',24,'#576b80'),'#fff')
  const got=[...scan],valid=scan===goal,missing=model==='不清楚',bad=!valid||missing,i=Array.from({length:Math.max(goal.length,got.length)},(_,k)=>k).find(k=>goal[k]!==got[k])
  const state=!scan?'未读取到字符':valid?'8 位完全一致':`第 ${i+1} 位起不同`
  const bytes=got.map(t=>t.codePointAt(0).toString(16).toUpperCase().padStart(2,'0'))
  const body=page===scans[0]?`<div class="st-read-code"><div>${code}</div><div><b>${state}</b><p>实收 ${got.length} 位</p>${act('scan',goal,'载入标准码')}</div></div>`:page===scans[1]?`<b>${missing?'需补拍机身后缀':model+' 无线扫描枪教程'}</b><p>公开索引中的三份教程各对应一种后缀。请客服核对当前下载地址。</p>`:
   pair('型号',model)+pair('实收',scan||'未收到')+pair('字符编号',bytes.join(' '))
  return {visual:portal({tag:'SCAN TEST   /   本地测试',heading:'复现一次读码',lead:'测试图与读数比对',photo:ctx.photo,nav:tabs('page',page,scans),body,tone:'earth',layout:'paper'}),bad,
   title:missing?'先核对机身铭牌':state,detail:!scan?'请在扫码框内读入样码。':valid?'测试串与样码一致。仍需核对原使用软件中的读数。':`期望“${goal[i]||'结束'}”，实际“${got[i]??'结束'}”。请保留原串，勿直接删除多余字符。`,
   rows:[['预期值',goal],['读入值',scan||'空'],['资料目录',missing?'未定':model]],
   files:[svgFile('code39-sample',code),csv('scanner',[['演示码',goal,model,state],['位置','应收','实收','Unicode 十六进制'],...Array.from({length:Math.max(goal.length,got.length)},(_,k)=>[k+1,goal[k]||'',got[k]||'',bytes[k]||''])])]}
 }
}
