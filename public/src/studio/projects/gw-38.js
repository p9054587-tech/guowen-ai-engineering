import {pick,input,act,file,csv,portal,tabs,pair,ref} from '../kit.js'
const tests=['砂浆中氯离子含量','预拌砂浆','其他项目'],forms=['W-124','W-082','尚未下载']
export default {
 kind:'服务网站',title:'砂浆委托单预检页',role:'建材受理',craft:'资料预审网站',
 lead:'样品都叫砂浆，申请的项目不同，拿的表也不同。寄件前对上表号、批号和委托项目。',
 action:'把检测项目从氯离子含量换成预拌砂浆，再按页面提示修改表号。',output:'送样前核对页与待补清单',
 story:[
 ['委托填写','先选要委托的项目，再填已经下载的表号。保留“其他项目”选项，目录没有涵盖的内容交给受理人。'],
 ['前台预审','按公开目录建立两个项目和表号的对应关系。来样标签批号与申请批号分别记录，原始大小写和连字符均保留。'],
 ['寄件前复核','输出个人核对页，写明去哪里找对应申请表。即使检查通过，也不生成带公章、受理号或检测结论的文件。']
 ],
 boundary:'本页为寄件前个人检查，演示批号为虚构。表号依据公开目录，正式材料以机构最新要求为准。页面不提交申请或出具受理凭证。',
 fields:[pick('item','委托项目',tests),pick('form','现有表号',forms),input('labelNo','来样标签批号','M-241-A',25),input('docNo','申请批号','M-241-A',25),pick('page','预审步骤',['查找表号','核对批次','寄件前自查'])],
 presets:[['核对委托',{}],['套用旧表',{item:tests[1]}],['换成对应表',{item:tests[1],form:forms[1],page:'寄件前自查'}]],
 compute({item,form,labelNo,docNo,page},ctx){
  const idx=tests.indexOf(item),known=idx<2,match=known&&forms[idx]===form,lot=!!labelNo.trim()&&labelNo.trim()===docNo.trim()
  const issues=[!match?(known?'需要核对 '+forms[idx]:'请联系受理处确认表号'):'',!lot?'核对两处批号':''].filter(Boolean),bad=!!issues.length
  const doc=known?forms[idx]:'待受理人确认'
  const body=page==='查找表号'?`<div>${tests.slice(0,2).map((k,i)=>act('item',k,forms[i]+' · '+k,k===item)).join('')}</div>${pair('已下载',form)}${match?ref(ctx.source.url,'前往机构下载园地'):known?act('form',doc,'更新为 '+doc):'暂不自动选表'}`:
   page==='核对批次'?pair('来样',labelNo)+pair('申请',docNo):pair('对照表号',doc)+pair('自查结果',bad?issues.join('，'):'本页三项相符')
  const rows=[['项目',item],['需查表号',doc],['批号',lot?'两处相同':'待核']]
  return {visual:portal({tag:'送样准备   /   砂浆类',heading:'寄件前核对委托单',lead:'目录选表    ·    批次对读',photo:ctx.photo,body,tone:'teal',nav:tabs('page',page,['查找表号','核对批次','寄件前自查']),layout:'panorama',foot:'个人自查页   /   不产生受理记录'}),bad,
   title:bad?issues.length+' 处待核对':'已完成寄件自查',detail:bad?issues.join('，')+'。请对照机构目录后再准备文件。':'项目、表号和标签批号相符。请另核样品数量和正式受理条件。',
   rows,files:[file('sample-precheck.txt',['个人寄件自查 · 非受理凭证',item,form,'样品 '+labelNo,'申请 '+docNo,...issues,'目录 '+ctx.source.url].join('\n')),csv('mortar-check',[...rows,['需处理',issues.join('、')||'转正式申请']])]}
 }
}
