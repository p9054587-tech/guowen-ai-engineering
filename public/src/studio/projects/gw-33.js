import {pick,input,rect,line,label,mid,right,group,sheet,file,csv} from '../kit.js'
const ids=['Q63','Q63-11N','Q63-11P'],endings=['CR + LF','CR','LF','无'],suffix=['\r\n','\r','\n','']
export default {
 kind:'业务工具',title:'读码收尾字符试验台',role:'设备集成',craft:'接口数据验证',
 lead:'屏幕上都显示同一个货号，为什么下一个字段没收到？把不可见的回车和换行展开，再拿一行样码试传。',
 action:'切换输出尾符，对比接收端预期。改机型后还要重新选规格书。',output:'样码字节表与接口测试记录',
 story:[
 ['设备资料','从下载中心保留 Q63、Q63-11N、Q63-11P 的完整名称和文档格式。同系列后缀不同，先向供应商确认用哪份。'],
 ['接口联调','把文本经 UTF-8 编成字节，末尾的 CR、LF 单独着色。发送侧和接收侧各选一次，避免同时改动掩盖差异。'],
 ['验收复现','用同一条非敏感测试串导出字节值与接收规则，工程师可对照业务软件中的文本框复测，另记真机结果。']
 ],
 boundary:'在浏览器内模拟文字编码。示例尾符不是所列产品的默认配置，不读写串口，不访问扫码硬件。文档格式仅按目录索引。',
 fields:[pick('model','读码模块',ids),pick('doc','规格书',ids),input('value','测试字符','PK-204',16),pick('send','输出尾符',endings),pick('receive','预期尾符',endings)],
 presets:[['一行样码',{}],['缺少换行',{send:'CR'}],['改为单回车',{send:'CR',receive:'CR',model:ids[2],doc:ids[2]}]],
 compute({model,doc,value,send,receive}){
  const end=suffix[endings.indexOf(send)],encoder=new TextEncoder(),bytes=[...encoder.encode(value+end)],len=bytes.length-end.length,hex=x=>x.toString(16).toUpperCase().padStart(2,'0')
  const bad=model!==doc||!len||send!==receive,ext=doc===ids[2]?'DOCX':'PDF'
  const out=bytes.slice(0,24).map((v,i)=>group(50+i%8*101,144+Math.floor(i/8)*81,
   rect(0,0,86,67,i>=len?'#185857':'#162e49',4)+mid(43,29,hex(v),24,i>=len?'#73ffdc':'#edf3fa',600)+mid(43,55,v===13?'CR':v===10?'LF':v>31&&v<127?String.fromCharCode(v):'字节',16,'#b8d5e2'))).join('')
  const v=sheet('UTF-8 字节试传',label(48,56,'读取样例  /  UTF-8',23)+right(851,55,model+'   ·   '+ext,19,'#89cbee')+label(48,113,'TX    '+(bytes.length>24?'前 24 字节':'十六进制')+'   /   '+bytes.length+' B',19,'#9fbed6')+out+
   line(49,401,849,401,'#324e63',1)+label(48,453,'输出 '+send+'     /     预期 '+receive,22)+label(48,495,send===receive?'尾符一致':'尾符不一致',22,bad?'#ffb88d':'#83f2ca',600),'#091729')
  return {visual:v,bad,title:model!==doc?'规格书后缀不一致':!len?'请输入样码':send===receive?'接收条件相符':'尾符不一致',
   detail:`正文 ${len} 字节，尾符 ${end.length} 字节。${model!==doc?'切换到完整型号一致的规格书。':send!==receive?'单独改变发送端或接收端重试，核对尾符约定。':'仍需在真实设备与业务系统间复测。'}`,
   rows:[['规格书',doc+'.'+ext.toLowerCase()],['末尾字节',end?[...encoder.encode(end)].map(hex).join(' '):'无'],['接收约定',receive]],
   files:[csv('utf8-bytes',[[model,doc,send,receive,bad?'待核':'演练相符'],['索引','十进制','十六进制','分段'],...bytes.map((x,i)=>[i,x,hex(x),i>=len?'尾符':'正文'])]),file('frame.json',JSON.stringify({model,document:doc,charset:'utf-8',value,send,receive,bytes},null,2),'application/json')]}
 }
}
