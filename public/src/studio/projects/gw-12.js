import {input,pick,number,fmt,portal,act,esc,tabs,pair,letter,file,seq} from '../kit.js'
const sailings=[[9,1180,60],[16,1220,110],[23,1310,90],[30,1370,80]]
const pages=['选择船期','费用明细','询价摘要']
export default {
 kind:'服务网站',title:'海运选期与询价网站',role:'海运报价',craft:'在线询价系统',
 lead:'客户把备货日向后挪三天，原船期还赶得上吗？选日期，逐班看截单日和适用的费用。',
 action:'把货好日推到 15 日，试下一班，打开费用明细。',output:'英文询价草稿与截单日历',
 story:[
 ['海外发货人','把官网提到的货描、起运地、目的地、计划时间放在同一份询价里。演练固定一个月份，来回切班次不丢货描。'],
 ['操作人员','每个班次单算截单日，不以离港日代替。货好时间过晚时保留原选择，另推下一班，让客户自己决定。'],
 ['运价复核','基础费和临时附加费跟着班次走，按柜量相乘。无合适班次时只导出询问草稿，避免把旧报价带进下一月。']
 ],
 boundary:'2027 年 6 月的航线、班期、提前两日截单和美元费率均为虚构演练。未查询舱位和实时价格，未包含关税或目的港费用。',
 fields:[input('cargo','货物英文描述','Paper cartons',54),pick('from','起运港',['Yantian','Nansha']),pick('to','目的港',['Sydney','Melbourne']),number('ready','6 月货好日',12,1,30),number('boxes','柜量',2,1,18),pick('sail','6 月离港日',['9','16','23','30'],'16'),pick('page','查看',pages)],
 presets:[['原定班次',{}],['备货推迟',{ready:15}],['顺延一班',{ready:15,sail:'23',page:pages[1]}]],
 compute({cargo,from,to,ready,boxes,sail,page},ctx){
  const [day,base,extra]=sailings.find(s=>s[0]===+sail),cut=day-2,next=sailings.find(s=>s[0]-2>=ready)
  const bad=ready>cut||!cargo.trim(),cost=base+(from==='Nansha'?35:0)+(to==='Melbourne'?52:0),total=(cost+extra)*boxes,port=from+' – '+to
  const body=page===pages[0]?`<div class="st-sailing">${sailings.map(([d,b,f])=>act('sail',d,`6/${d}   ·   ${d-2>=ready?'可询':'已过截单'}`,day===d)).join('')}</div><p>6 月 ${ready} 日备妥　/　${next?'最早可询 6 月 '+next[0]+' 日班次':'本月无匹配班次'}</p>`:
   page===pages[1]?pair('海运基本费','USD '+fmt(cost)+' × '+boxes)+pair('班次附加费','USD '+extra+' × '+boxes)+pair('模拟小计',bad?'暂缓':'USD '+fmt(total)):
   pair('Cargo',cargo)+pair('Route',port)+pair('Ready','2027-06-'+ready)
  const subject='Ocean freight inquiry',note=`Please check availability for ${boxes} container(s).\nCargo: ${cargo||'TBC'}\nRoute: ${port}\nCargo ready: 2027-06-${ready}\n${bad?'Please propose a later sailing and confirm cut-off.':'Preferred departure: 2027-06-'+day+'. Please confirm charges and cut-off before booking.'}`
  const date='202706'+String(cut).padStart(2,'0'),fileList=[letter('freight-request',subject,note)]
  if(!bad)fileList.push(file('sample-cutoff.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Guowen//Freight sample//EN','BEGIN:VEVENT','UID:gw12-'+date+'-'+from+'-'+to+'@sample.invalid','DTSTAMP:20261221T000000Z','DTSTART;VALUE=DATE:'+date,'SUMMARY:Sample cut-off - '+from+' to '+to,'END:VEVENT','END:VCALENDAR',''].join('\r\n'),'text/calendar'))
  return {visual:portal({tag:'OCEAN   /   2027.06',heading:port,lead:'模拟班次   ·   '+boxes+' 个标准柜',nav:tabs('page',page,pages),body,photo:ctx.photo,layout:'panorama',tone:'sky'}),bad,
   title:!cargo.trim()?'需要补充货物描述':bad?`晚于截单日 ${ready-cut} 天`:'海运段小计 USD '+fmt(total),
   detail:bad?ready>cut?(next?`本班 6 月 ${cut} 日截单。可改询 6 月 ${next[0]} 日。`:'请另询下月船期，本月金额不再沿用。'):'请用简短英文描述货物。':`每柜基本费 ${cost} 加附加费 ${extra}，乘以 ${boxes} 柜。只供核价演示。`,
   rows:[['货好日','6 月 '+ready+' 日'],['截单日','6 月 '+cut+' 日'],['离港日','6 月 '+day+' 日']],files:fileList}
 }
}
