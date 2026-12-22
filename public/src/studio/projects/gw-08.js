import {pick,act,portal,tabs,ref,esc,file,csv,pair} from '../kit.js'
const devices=['XP-420B','XP-T271U','铭牌不清'],ports=['USB','蓝牙','无线网络','局域网'],pages=['连接向导','客服摘要','原始资料']
const driver='https://www.xprinter.net/companyfile/13/'
export default {
 kind:'服务网站',title:'打印机连接向导',role:'渠道售后',craft:'售后网站',
 lead:'客户选了蓝牙，机身却可能只有 USB。把铭牌、所选接口和电脑系统配起来，再交给客服。',
 action:'点蓝牙，看看还缺哪张照片。用铭牌确认选配后，再打开客服摘要。',output:'排查摘要与资料索引',
 story:[
 ['用户入口','产品页列出多种接口，实物却未必全部配齐。网页先问侧标上的完整型号，选好型号后再问连接方式。'],
 ['客服初筛','XP-420B 单列标配和选配。遇到 XP-T271U 则切换到另一个资料入口，不能借用四英寸机型的接口说明。'],
 ['转给技术','交接条目保留系统、连接偏好和缺失的照片。原站的资料入口可直接打开，不把未核对的安装文件发给报修人。']
 ],
 boundary:'独立设计的客服网页。只依据列明的公开机型资料分流，不检测用户设备、不直接分发或运行驱动程序。',
 fields:[pick('model','铭牌型号',devices),pick('os','电脑系统',['Windows 11','macOS','其他']),pick('port','想用的接口',ports),pick('seen','机身选配证据',['尚无照片','已确认此接口','未装此接口']),pick('page','网站页面',pages)],
 presets:[['USB 标配',{}],['改用蓝牙',{port:'蓝牙'}],['核实选配',{port:'蓝牙',seen:'已确认此接口',page:'客服摘要'}]],
 compute({model,os,port,seen,page},ctx){
  const first=model===devices[0],has=seen==='已确认此接口',known=model!==devices[2]
  const bad=!known||seen==='未装此接口'||(!has&&(!first||port!=='USB'))
  const note=!known?'请先补拍机身铭牌，保留完整型号。':seen==='未装此接口'?'这台机器未装所选接口，需重新选择。':bad?first?port+' 属于选配，需补机身接口照片或配置单。':'此处仅核到驱动目录，仍要补齐接口证明。':'记录完整。由客服复核操作系统与驱动版本。'
  const body=page===pages[0]?`<b>您希望怎么连接？</b><div>${tabs('port',port,ports)}</div><p>${esc(note)}</p>`:page===pages[1]?pair('终端',model+' / '+os)+pair('连接',port)+pair('待办',note):
   !known?'先确认机型，才能确定查哪份资料。':first?ref(ctx.source.url,'XP-420B 规格与可选接口'):ref(driver,'标签机下载目录 · 查找 XP-T271U')
  return {visual:portal({tag:'PRINT CARE   /   设备支持',heading:known?model:'识别您的设备',lead:first?'四英寸热敏标签机':known?'查询标签机驱动目录':'先核对铭牌',photo:ctx.photo,nav:tabs('page',page,pages),body,tone:'ink',layout:'panorama'}),bad,
   title:bad?'先补充设备信息':'可交客服核版',detail:note,rows:[['型号',model],['连接',port],['依据',!known?'待补':first&&port==='USB'&&seen!=='未装此接口'?'产品页标配':seen]],
   files:[file('support-note.txt',[model,os,port,seen,note,known?(first?ctx.source.url:driver):'无对应资料'].join('\n')),csv('support-links',[['参考型号','内容','地址'],[devices[0],'接口',ctx.source.url],[devices[1],'下载目录',driver]])]}
 }
}
