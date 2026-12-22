import {number,pick,letter,dim,mid,label,rect,right,line,group,grad,seq,sheet,svgFile} from '../kit.js'
export default {
 kind:'工程图台',title:'快递袋双语打样稿',craft:'双语制图',role:'包装跟单',
 lead:'客户说的 35 厘米含不含封口？把同一个数字按两种口径并排画，随邮件发给客户勾选。',
 action:'切换长度口径，比较可用袋身，再把确认稿切成法语。',output:'尺寸对照图与外语邮件草稿',
 story:[
 ['海外业务','保留客户原写法 28 × 35。遇到目录简写，另起一行标出翻边，防止把 5 厘米算两次。'],
 ['版房','以袋底为同一条基线，画出袋口折线和胶条，再叠加实物需要的袋身长度。红线露出就说明袋身不够。'],
 ['客户确认','草稿把宽、袋身、翻边、展开总长写成四个值。要求对方确认其中一种写法后再调工单，保留这一版尺寸图。']
 ],
 boundary:'黑色快递袋以公开法语规格举例。未计热封损耗和包装厚度，图稿用于确认尺寸口径。邮件无收件人，需要人工核对后发送。',
 fields:[number('w','宽 / cm',28,12,65),number('h','来信长度 / cm',35,20,75),number('f','翻边 / cm',5,2,10),number('item','所需袋身 / cm',33,10,70),pick('basis','来信长度指',['袋身','展开总长']),pick('lang','回信语言',['英语','法语'])],
 presets:[['分列翻边',{}],['含翻边计长',{basis:'展开总长'}],['法语确认',{basis:'展开总长',h:40,lang:'法语'}]],
 compute({w,h,f,item,basis,lang}){
  const fr=lang==='法语',inH=basis==='展开总长',body=h-(inH?f:0),bad=body<item,scale=Math.min(304/Math.max(h+f,item+1),237/w)
  const art=[h,h-f].map((len,i)=>{
   const full=(len+f)*scale,b=len*scale,a=w*scale,focus=i===+inH,ink=focus?'#10364b':'#607983'
   return group(234+i*425,422,
    mid(0,-373,(i?'B    ':'A    ')+(fr?(i?'Longueur totale':'Hors rabat'):(i?'Total length':'Body length')),23,ink,650)+
    rect(-a/2,-full,a,full,'url(#film)',3,'filter="url(#ds)"')+rect(-a/2,-full,a,f*scale,'#475563')+
    rect(-a/2+3,-full+3,a-6,Math.min(13,f*scale*.5),'url(#foil)')+line(-a/2,-b,a/2,-b,'#bcf6ff',2,'stroke-dasharray="8 6"')+
    seq(3,j=>line(-a/2+4,-3-j*2,a/2-4,-3-j*2,'#8996a1',.8))+
    line(-a/2-10,-item*scale,a/2+10,-item*scale,len<item?'#ed512b':'#15c4a2',3)+
    mid(0,-b*.42,`${w} × ${len}`,Math.min(29,a*.18),'white',600)+
    dim(-a/2,37,a/2,37,w+' cm',ink)+dim(a/2+36,-b,a/2+36,0,len+' cm',ink)+
    label(a/2+12,-b-f*scale/2+5,'+'+f,17,ink,600)+mid(0,79,focus?'●  当前选用':'○  另一种读法',20,ink,550)
   )
  }).join('')
  const v=sheet('封口和袋身',art,'#ece9e1',grad('film',['#14191e','#303941','#101519','#2b363d'],true)+grad('foil',['#b6bec5','#fff','#aec1cb'],true))
  const note=fr?`Merci de confirmer les dimensions à plat (cm).\nLargeur : ${w}\nLongueur utile : ${body}\nRabat : ${f}\nLongueur totale : ${body+f}\n${bad?'Longueur utile insuffisante. Il faut au moins '+item+' cm.':'Merci de confirmer la longueur du corps hors rabat avant échantillonnage.'}`:`Please confirm the flat dimensions in cm.\nWidth: ${w}\nBody: ${body}\nFlap: ${f}\nOverall: ${body+f}\n${bad?'The body needs at least '+item+' cm. Please revise.':'Please confirm the body length excluding the flap before sampling.'}`
  return {visual:v,bad,title:bad?'袋身短了 '+(item-body)+' cm':'袋身可余 '+(body-item)+' cm',
   detail:`选用 ${inH?'B':'A'}。${inH?`总长 ${h} 减去翻边 ${f}`:`另加 ${f} cm 翻边`}，可用袋身 ${body} cm。${bad?'红线为所需长度，先改尺寸。':'绿线标出最低需求。'}`,
   rows:[['袋宽 × 袋身 + 翻边',`${w} × ${body} + ${f} cm`],['展开总长',body+f+' cm'],['确认稿',lang+' · '+(bad?'改稿':'待确认')]],
   files:[svgFile('mailer-'+w+'x'+body+'-'+f,v),letter('mailer-proof',fr?'Dimensions du sachet':'Mailer dimensions',note)]}
 }
}
