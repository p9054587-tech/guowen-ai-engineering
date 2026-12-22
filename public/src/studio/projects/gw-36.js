import {range,pick,csv,letter} from '../kit.js'
import {solid,render} from '../solid.js'
const editions=['简中','英文','日文'],which=['整套','彩卡','说明书','上盖']
export default {
 kind:'三维模型',title:'多语礼盒分件样稿',role:'包装设计',craft:'礼盒分件建模',
 lead:'一套礼盒有上盖、彩卡和说明书。拖动拆分，把旧版卡片从整盒里找出来，再按语言导出一份配套清单。',
 action:'切到英文订单，观察橙色错版件。可把其中一件单独拿出来看，核对稿号。',output:'礼盒分件模型与装配对版表',
 story:[
 ['设计提案','围绕一套自拟香氛产品做礼盒。上盖图形共用，翻译发生在说明书和彩卡上。套装语言和单件语言分别保存。'],
 ['印前送审','彩卡与说明书各有自己的编号。切换套装不自动替换已选文件，预览把错配件着成橙色，保留原始稿号。'],
 ['组装复核','导出一套盒子需要的各件清单，装配前按版号拿样比对，再检查折页能否入盒、印刷文字和配色是否一致。']
 ],
 boundary:'国文独立创作的示例礼盒。模型演示配套关系，稿号和语言为假设。未包含实际印刷文件、卡槽公差或客户审稿签字。',
 fields:[pick('lang','订单语言',editions),pick('card','彩卡',editions),pick('book','说明书',editions),pick('part','单独看部件',which),range('lift','分解程度 / %',74,0,100)],
 presets:[['中文套装',{}],['错用旧彩卡',{lang:'英文',book:'英文'}],['英文配齐',{lang:'英文',card:'英文',book:'英文',lift:92}]],
 compute({lang,card,book,part,lift},ctx){
  const c=card===lang,b=book===lang,m=solid(),show=k=>part===which[0]||part===which[k]
  const warm='#ff784b',ink='#23465f',foil='#efc281',base='#fff0d8',paper=['#95cfcc','#99b7ee','#eb9bb3'],codex=t=>['CN','EN','JP'][editions.indexOf(t)]
  const id1='C-'+codex(card)+'-02',id2='F-'+codex(book)+'-03',cZ=59+lift*.81,bZ=53+lift*.4,lZ=45+lift*1.5
  if(show(0)){
   m.open('case',0,0,0,222,132,44,4,ink)
   m.box('lining',5,5,4,212,122,13,base)
   for(let i=0;i<3;i++){
    const x=18+i*66
    m.box('bottle_'+i,x,20,17,53,74,30,paper[i])
    m.box('cap_'+i,x+11,94,20,31,19,24,foil)
    m.box('label_'+i,x+7,43,47,39,25,.5,base)
   }
  }
  if(show(2)){
   m.box('leaflet_'+codex(book),13,12,bZ,196,108,4,b?base:warm)
   for(let i=0;i<5;i++)m.box('copy_'+i,25,88-10*i,bZ+4,80-i*6,3,.3,'#63839a')
   m.box('fold',112,12,bZ+4,1,108,.3,foil)
  }
  if(show(1)){
   m.box('card_'+codex(card),42,23,cZ,138,86,1.8,c?paper[editions.indexOf(card)]:warm)
   m.ring('badge',111,66,cZ+1.8,22,.3,base,17,28)
   m.box('letter',109,56,cZ+1.8,4,20,.4,base)
  }
  if(show(3)){
   m.open('lid',-5,-5,lZ,232,142,19,3,'#355574',false)
   m.box('top',-5,-5,lZ+19,232,142,3,'#396581')
   m.box('wrap_x',-5,51,lZ+22,232,24,.5,foil)
   m.box('wrap_y',99,-5,lZ+22.5,24,142,.5,foil)
   m.ring('seal',111,63,lZ+23,20,3,'#f5d89a',0,24)
   m.ring('seal_line',111,63,lZ+26,16,.5,'#895c35',14,24)
  }
  const rows=[['上盖','L-00 · 通用'],['彩卡',id1+(c?'':' · 需替换')],['说明书',id2+(b?'':' · 需替换')]]
  return {spin:true,visual:render(m,ctx.camera,{name:'香氛礼盒   /   '+part,figure:'SET   '+codex(lang),caption:`彩卡   ${id1}      /      说明书   ${id2}`,el:18,az:23,dark:true,paper:['#20283d','#171525'],maxHeight:403}),bad:!c||!b,title:c&&b?'三件稿号与语言对应':(!c+!b)+' 件语言错配',
   detail:`${lang}套装配${card}彩卡、${book}说明书。${c&&b?'按清单复核印刷样。':'橙色是需要换稿的部件。'}`,
   rows,files:[m.obj('gift-'+codex(lang)+'-'+which.indexOf(part)),csv('gift-parts',[['套装',lang],...rows,['原始选择',card,book]])]}
 }
}
