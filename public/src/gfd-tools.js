'use strict';
const lab = {};
function csvRead(text) {
  let rows=[], row=[], field='', quoted=false, closed=false;
  text=String(text).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(quoted){
      if(ch==='"' && text[i+1]==='"'){field+='"';i++;}
      else if(ch==='"'){quoted=false;closed=true;}
      else field+=ch;
    }else if(ch===',' || ch==='\n'){
      row.push(field.trim());field='';closed=false;
      if(ch==='\n'){if(row.some(Boolean))rows.push(row);row=[];}
    }else if(ch==='"' && !field && !closed){quoted=true;}
    else {if(closed && ch.trim())throw Error('引号结束后应为逗号或换行');field+=ch;}
  }
  if(quoted)throw Error('CSV 有未闭合的引号');
  row.push(field.trim());if(row.some(Boolean))rows.push(row);
  return rows;
}
function table(text,header) {
  let r=csvRead(text), h=header.split(',');
  if(!r.length || r[0].join(',')!==header)throw Error('第一行表头应为「'+header+'」');
  if(r.length<2)throw Error('请在表头下方添加至少一条数据。');
  return r.slice(1).map((a,i)=>{if(a.length!==h.length)throw Error('第 '+(i+2)+' 行应有 '+h.length+' 列');return a;});
}
function num(s,label,options={}){if(!/^-?\d+(\.\d+)?$/.test(String(s))||!Number.isFinite(Number(s))||Math.abs(Number(s))>1e10||(!options.signed&&Number(s)<0))throw Error(label+' 需要有效的'+(options.signed?'':'非负')+'数字');return Number(s);}
function currency(s){if(!/^[A-Z]{3}$/.test(s))throw Error('币种应为三位大写字母');return s;}
function key(s){if(!s.trim())throw Error('单号、编码或必填文本不能为空');return s.trim();}
function uniq(rows,position=0){const m=new Map();for(let a of rows){let k=key(a[position]);if(m.has(k))throw Error('重复编码「'+k+'」。请先核对');m.set(k,a);}return m;}
function money(v){if(!Number.isFinite(v)||Math.abs(v)*100>Number.MAX_SAFE_INTEGER)throw Error('金额超出演示范围，请核实数量和单价。');return (Math.round((v+Number.EPSILON)*100)/100).toFixed(2);}
function cents(s){if(!/^-?\d+(\.\d{1,2})?$/.test(String(s)))throw Error('金额最多保留两位小数');return Math.round(num(s,'金额',{signed:true})*100);}
function day(s){if(!/^\d{4}-\d\d-\d\d$/.test(s))throw Error('日期须为 YYYY-MM-DD');let d=new Date(s+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==s)throw Error('日期无效');return +d/86400000;}
function sample(title,heads,...rows){return [title,[heads,...rows].join('\n')];}
function showResult(summary,cols,rows){return {summary,cols,rows};}
lab.inquiry={name:'外贸询盘报价',desc:'粘贴单一 SKU 的中英文询盘，按可编辑价表取价。支持数量 + 件、卷、pcs、rolls。整单货值暂不含运费或税费。',inputs:[['客户询盘','Please quote 120 rolls of PPF-75 for Hamburg. Please confirm lead time.'],sample('批准的示例价表','SKU,计量单位,起订量,单价,币种','PPF-75,rolls,50,86,USD','FISH-45,pcs,10,120,USD')],run([msg,price]){
  const cards=[...uniq(table(price,'SKU,计量单位,起订量,单价,币种')).values()];const tokens=msg.toUpperCase().match(/[A-Z0-9]+(?:[-_][A-Z0-9]+)*/g)||[];
  const matches=cards.filter(a=>tokens.includes(a[0].toUpperCase()));const qs=[...msg.matchAll(/([+-]?\d+(?:[.,]\d+)*)\s*(rolls?\b|pcs\b|pieces?\b|件|卷)/gi)];
  const issues=[];if(matches.length!==1)issues.push(matches.length?'涉及多个型号，请逐行核价':'未匹配到有效 SKU');if(qs.length!==1)issues.push('请确认单一订购数量及单位');
  const a=matches[0], q=qs[0];let qty=q&&/^\d+$/.test(q[1])?Number(q[1]):0;
  if(q && (!Number.isSafeInteger(qty)||qty<=0))issues.push('数量须为正整数，请核实小数或千位符');
  if(a){currency(a[4]);if(!['rolls','pcs'].includes(a[1]))throw Error('示例价表单位限 rolls 或 pcs');if(num(a[3],'单价')<=0)throw Error('单价须大于零');if(q){let unit=/roll|卷/i.test(q[2])?'rolls':'pcs';if(unit!==a[1])issues.push('询盘和价表计量单位不一致');if(qty<num(a[2],'起订量'))issues.push('数量低于起订量');}}
  if(issues.length)return showResult('待确认 · 暂缓报价',['问题','下一步'],issues.map(s=>[s,'业务员补齐资料后重算']));
  return showResult('报价草稿 · '+a[4]+' '+money(qty*Number(a[3])),['字段','结果'],[['型号和数量',a[0]+' × '+qty+' '+a[1]],['单价',a[4]+' '+money(+a[3])],['货值小计',a[4]+' '+money(qty*a[3])],['英文回信','Thank you for your inquiry. Our indicative price for '+qty+' '+a[1]+' of '+a[0]+' is '+a[4]+' '+money(+a[3])+' per unit. Goods subtotal: '+a[4]+' '+money(qty*a[3])+'. Please confirm the destination and trade terms so we can check freight and lead time.'],['待业务确认','交期、贸易条款、运费、税费、有效期。草稿待审。']]);
}};
const changeHead='编码,项目,单位,数量,单价';
lab.change={name:'装修增减项比对',desc:'比较同一口径、同一币种的两版清单。单位冲突的行转人工。',inputs:[sample('原预算 · 元',changeHead,'A01,客厅地砖,㎡,40,180','A02,墙面涂刷,㎡,60,45','A03,灯带,米,6,80'),sample('变更预算 · 元',changeHead,'A01,客厅地砖,㎡,48,185','A02,墙面涂刷,㎡,60,45','A04,储物柜,组,1,2400')],run(inputs){const [a,b]=inputs.map(v=>uniq(table(v,changeHead)));const rows=[];let total=0;for(const id of new Set([...a.keys(),...b.keys()])){let x=a.get(id),y=b.get(id);const value=r=>r?Math.round(num(r[3],'数量')*num(r[4],'单价')*100):0;const old=value(x),now=value(y);let clash=x&&y&&x[2]!==y[2];if(!clash)total+=now-old;rows.push([id,(y||x)[1],!x?'新增':!y?'取消':clash?'单位待复核':x.slice(1).join('|')!==y.slice(1).join('|')?'调整':'相同',money(old/100),money(now/100),clash?'待复核':money((now-old)/100)]);}return showResult('可比部分净变更 ¥ '+money(total/100),['编码','项目','状态','原金额','新金额','净变更'],rows);}};
lab.short={name:'工单物料缺口',desc:'单张订单、单层 BOM。只将交期当日或之前的确认到料纳入。',inputs:[['订单数量（件）','120'],['交期','2026-12-20'],sample('BOM 与仓储快照','物料,单件用量,现存,已预留,确认到料,到料日期','屏幕,1,80,10,30,2026-12-18','探头,1,150,20,0,','连接线,2,180,20,90,2026-12-25')],run([q,dd,s]){const qty=num(q,'订单数量'),end=day(dd);if(!Number.isInteger(qty)||qty<1)throw Error('订单数量为正整数');let rows=[...uniq(table(s,'物料,单件用量,现存,已预留,确认到料,到料日期')).values()].map(a=>{let [u,stock,locked,incoming]=a.slice(1,5).map(x=>num(x,'物料数'));if(locked>stock)throw Error(a[0]+' 预留大于现存，请核验');let ontime=incoming>0&&day(a[5])<=end?incoming:0;let avail=stock-locked+ontime;return [a[0],+(u*qty).toFixed(4),avail,Math.max(0,+(u*qty-avail).toFixed(4)),incoming-ontime];});return showResult('缺料 '+rows.filter(r=>r[3]>0).length+' 项',['物料','毛需求','交期可用','缺口','未计入的晚到量'],rows);}};
const finHead='业务号,币种,金额';
lab.recon={name:'双表金额核对',desc:'按明确的业务号及币种汇总，支持多笔到账、负数冲账和跨表缺项。适用于已整理成同一金额口径的两张表。',inputs:[sample('应收或应付台账',finHead,'SO-101,CNY,1200','SO-102,CNY,800','SO-103,USD,100'),sample('实收或对方账单',finHead,'SO-101,CNY,700','SO-101,CNY,500','SO-102,CNY,760','SO-104,CNY,120')],run(inputs){const [a,b]=inputs.map(v=>{let m=new Map;table(v,finHead).forEach(([id,c,amt])=>{const k=JSON.stringify([key(id),currency(c)]);m.set(k,(m.get(k)||0)+cents(amt));});return m;});let rows=[...new Set([...a.keys(),...b.keys()])].map(k=>{let x=a.get(k)||0,y=b.get(k)||0;return [...JSON.parse(k),money(x/100),money(y/100),money((y-x)/100),!a.has(k)?'仅实收/对方':!b.has(k)?'仅台账':x===y?'相符':'金额差异'];});return showResult('待核 '+rows.filter(r=>r[5]!=='相符').length+' 项',['业务号','币种','台账合计','对方合计','差额','状态'],rows);}};
lab.docs={name:'三单字段核对',desc:'核对同一票、同一计量单位的订单、发票和装箱明细。示例仅验证货号与数量。运费、金额及币种的核对可另开金额核对工具。',inputs:['销售订单','商业发票','装箱明细'].map((n,i)=>sample(n,'货号,数量','FISH-45,'+(i===2?'98':'100'),'CABLE-2,200')),run(inputs){let sets=inputs.map(s=>{let m=new Map;for(const [id,v]of table(s,'货号,数量'))m.set(key(id),(m.get(id)||0)+num(v,'数量'));return m;});let rows=[...new Set(sets.flatMap(m=>[...m.keys()]))].map(k=>{let a=sets.map(m=>m.has(k)?m.get(k):'缺行');return [k,...a,new Set(a).size===1?'一致':'待复核'];});return showResult('差异 '+rows.filter(r=>r[4]==='待复核').length+' 项',['货号','订单','发票','装箱','状态'],rows);}};
lab.buy={name:'材料整包比价',desc:'同一物料、相同含税口径与币种。按整包采购，比较含一次运费的到货总价。',inputs:[['采购数量（基本单位）','97'],sample('供应商报价 · 人民币','供应商,每包数量,每包价格,运费','甲供应商,10,280,70','乙供应商,12,312,120','丙供应商,5,143,0')],run([q,s]){const n=num(q,'采购量');if(n<=0)throw Error('采购量需大于零');let rows=[...uniq(table(s,'供应商,每包数量,每包价格,运费')).values()].map(a=>{const size=num(a[1],'包装规格');if(size<=0)throw Error('每包数量须大于零');const packs=Math.ceil(n/size);return [a[0],packs,+(packs*size-n).toFixed(4),money(packs*num(a[2],'整包价格')+num(a[3],'运费'))];}).sort((x,y)=>x[3]-y[3]);return showResult('按到货成本从低到高 · 交期与质量由采购确认',['供应商','采购包数','余量','到货总价（元）'],rows);}};
lab.card={name:'小班因子制卡',desc:'把有效行整理成可打印的小班卡，逐行指出缺值、重复号和错误面积。示例面积单位为公顷。',inputs:[sample('因子表','小班号,面积公顷,林种,调查组','XB-01,2.45,防护林,一组','XB-02,1.30,用材林,二组','XB-03,-1,防护林,一组','XB-04,1.50,,二组')],run([s]){let rows=table(s,'小班号,面积公顷,林种,调查组');let counts=new Map;rows.forEach(a=>counts.set(a[0],(counts.get(a[0])||0)+1));let good=[],bad=[];rows.forEach(([id,area,kind,grp],i)=>{let why=[];if(!id)why.push('缺小班号');else if(counts.get(id)>1)why.push('小班号重复');if(!/^\d+(\.\d+)?$/.test(area)||!Number.isFinite(+area)||+area<=0)why.push('面积须为正数');if(!kind)why.push('缺林种');if(!grp)why.push('缺调查组');if(why.length)bad.push([i+2,id,'待修正',why.join('、')]);else good.push([i+2,id,'已制卡',kind+' · '+area+' 公顷 · '+grp]);});return {...showResult('有效卡 '+good.length+' 张 · 异常 '+bad.length+' 行',['输入行','小班号','状态','内容 / 原因'],[...good,...bad].sort((a,b)=>a[0]-b[0])),cards:good};}};
lab.due={name:'到期提醒队列',desc:'按参考日和提前提醒天数检查日期。可以替换成证照、耗材、设备保养或租约清单。',inputs:[['参考日期','2026-12-10'],['提前提醒天数','14'],sample('到期清单','编号,事项,责任岗,到期日','EQ-01,设备保养,设备组,2026-12-09','EQ-02,年度点检,巡检组,2026-12-23','EQ-03,服务续期,行政组,2027-01-12')],run([d,w,s]){const date=day(d),win=num(w,'提前量');if(!Number.isInteger(win))throw Error('提前量须为整数');let rows=[...uniq(table(s,'编号,事项,责任岗,到期日')).values()].map(a=>{let diff=a[3]?day(a[3])-date:null;return [...a,diff??'—',diff===null?'待补日期':diff<0?'已过期':diff===0?'当日到期':diff<=win?'临期':'正常'];}).sort((x,y)=>(typeof x[4]==='number'?x[4]:-1e9)-(typeof y[4]==='number'?y[4]:-1e9));return showResult('待处理 '+rows.filter(r=>r[5]!=='正常').length+' 项',['编号','事项','责任岗','到期日','剩余天数','状态'],rows);}};
lab.booking={name:'排班冲突检查',desc:'以同一天、同一资源检查重叠时段。资源可填技师、教室或讲师。跨店路程和技能需另行核实。',inputs:[sample('当日排班','预约单,资源,开始,结束','BK-01,技师A,09:00,10:00','BK-02,技师A,09:30,11:00','BK-03,技师A,11:00,12:00','BK-04,技师B,09:30,10:30')],run([s]){let rows=[...uniq(table(s,'预约单,资源,开始,结束')).values()];function tm(t){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))throw Error('时刻须为 HH:MM');return Number(t.slice(0,2))*60+Number(t.slice(3));}if(rows.length>500)throw Error('请每次检查最多 500 个时段，按日期或门店拆分后重试');let parsed=rows.map(a=>{key(a[1]);let start=tm(a[2]),end=tm(a[3]);if(end<=start)throw Error(a[0]+' 结束时间必须晚于开始');return [start,end];});let res=[];rows.forEach((a,i)=>rows.slice(i+1).forEach((b,k)=>{let j=i+k+1;if(a[1]===b[1]&&parsed[i][0]<parsed[j][1]&&parsed[j][0]<parsed[i][1])res.push([a[1],a[0],a[2]+'–'+a[3],b[0],b[2]+'–'+b[3]]);}));return showResult('发现 '+res.length+' 对时段冲突',['资源','预约一','时段一','预约二','时段二'],res);}};
'use strict';
lab.sizes={
 name:'鞋厂款色码订单拆行与漏码检查',
 desc:'把客户订货矩阵拆成逐个 SKU 的草单，以主档核款、色、码，以订单合计核数量。空白为待核，填 0 表示客户明确订零双。',
 inputs:[
  ['客户订货矩阵（单位：双）','款号,颜色,38,39,40,41,客户合计\nS01,黑,12,20,,8,50\nS01,白,5,0,10,5,20'],
  sample('本次认可的 SKU 主档','款号,颜色,尺码,SKU','S01,黑,38,S01-B38','S01,黑,39,S01-B39','S01,黑,40,S01-B40','S01,黑,41,S01-B41','S01,白,38,S01-W38','S01,白,39,S01-W39','S01,白,40,S01-W40','S01,白,41,S01-W41')
 ],
 run([matrix,master]){
  const data=csvRead(matrix),head=data.shift()||[],sizes=head.slice(2,-1);
  if(head[0]!=='款号'||head[1]!=='颜色'||head.at(-1)!=='客户合计'||!sizes.length||new Set(sizes).size!==sizes.length||sizes.some(s=>!s))throw Error('表头须从款号、颜色开始，接唯一尺码列，最后为客户合计。');
  if(!data.length)throw Error('请至少输入一个款色的订单。');
  const catalog=new Map(),skuIds=new Set();const composite=(k,c,s)=>JSON.stringify([k,c,s]);
  for(const [k,c,s,sku] of table(master,'款号,颜色,尺码,SKU')){const id=composite(key(k),key(c),key(s));key(sku);if(catalog.has(id)||skuIds.has(sku))throw Error('主档有重复 SKU 或重复款色码：'+sku);catalog.set(id,sku);skuIds.add(sku);}
  const rows=[],seen=new Set();let issues=0;
  for(const line of data){
   if(line.length!==head.length)throw Error('订单行列数与表头不一致。');
   const k=key(line[0]),c=key(line[1]),groupKey=JSON.stringify([k,c]);
   if(seen.has(groupKey))throw Error('同款同色出现两行：'+k+' '+c+'。请先区分批次或合并。');seen.add(groupKey);
   let sum=0;
   sizes.forEach((s,i)=>{const val=line[i+2],sku=catalog.get(composite(k,c,s));let status='';
    if(val==='')status='漏填尺码数量';else if(!/^\d+$/.test(val)||!Number.isSafeInteger(+val))throw Error('双数须为非负整数');else sum+=Number(val);
    if(!sku)status+=(status?'。':'')+'未知款色码';if(status)issues++;rows.push([k,c,s,sku||'—',val||'—',status||'已拆行']);
   });const total=line.at(-1);
   if(!/^\d+$/.test(total)||!Number.isSafeInteger(+total))throw Error('客户合计须为非负整数');
   if(sum!==Number(total)){issues++;rows.push([k,c,'合计','—',String(sum),'已填合计与客户合计 '+total+' 不符']);}
  }
  return showResult('已拆 '+(data.length*sizes.length)+' 个尺码格，发现 '+issues+' 项待核。',['款号','颜色','尺码','SKU','已填双数','检查结果'],rows);
 }
};
lab.threeway={
 name:'采购单、分批入库与发票三单匹配',desc:'按采购单号和行号对比订购、收货与发票。演示针对同一行完整结算，将分批收货合并，暂未到齐或分期发票进入人工复核。',
 inputs:[
  sample('采购订单','采购单,行号,单位,币种,订购数,税后单价','P100,1,个,CNY,10,12.50','P100,2,箱,CNY,4,80','P101,1,个,CNY,3,15'),
  sample('收货明细','收货行ID,采购单,行号,单位,实收数','R1,P100,1,个,7','R2,P100,1,个,3','R3,P100,2,箱,3','R4,P101,1,个,3'),
  sample('发票行','发票行ID,采购单,行号,单位,币种,票面数,税后金额','I1,P100,1,个,CNY,10,125','I2,P100,2,箱,CNY,4,320','I3,P101,1,个,USD,3,45')
 ],
 run([po,receipt,inv]){
  const groups=new Map();const bucket=(id,line)=>{key(id);key(line);let k=JSON.stringify([id,line]);if(!groups.has(k))groups.set(k,{id,line,p:null,r:[],i:[]});return groups.get(k)};
  for(const [id,line,u,c,n,p] of table(po,'采购单,行号,单位,币种,订购数,税后单价')){const b=bucket(id,line);if(b.p)throw Error('采购行重复：'+id+' / '+line);const price=cents(p);if(price<0)throw Error('请单独处理退货或贷项');b.p={u:key(u),c:currency(c),n:num(n,'订购数'),p:price};}
  for(const [,r] of uniq(table(receipt,'收货行ID,采购单,行号,单位,实收数'))){const [,id,line,u,n]=r;bucket(id,line).r.push({u:key(u),n:num(n,'实收数')});}
  for(const [,r] of uniq(table(inv,'发票行ID,采购单,行号,单位,币种,票面数,税后金额'))){const [,id,line,u,c,n,a]=r;const amount=cents(a);if(amount<0)throw Error('请单独处理红字发票');bucket(id,line).i.push({u:key(u),c:currency(c),n:num(n,'票面数'),a:amount});}
  if(!groups.size)throw Error('三张表均为空。');
  const rows=[];for(const b of groups.values()){const {p,r,i}=b,why=[];if(!p)why.push('缺采购行');if(!r.length)why.push('缺收货行');if(!i.length)why.push('缺发票行');let recv=r.reduce((s,x)=>s+x.n,0),billed=i.reduce((s,x)=>s+x.n,0);
   if(p){const sameU=[...r,...i].every(x=>x.u===p.u),sameC=i.every(x=>x.c===p.c);if(!sameU)why.push('单位不符');if(!sameC)why.push('币种不符');if(sameU&&r.length&&i.length&&(Math.abs(recv-billed)>1e-8||Math.abs(p.n-billed)>1e-8))why.push('数量不齐');if(sameU&&sameC&&i.length&&i.some(x=>Math.round(p.p*x.n)!==x.a))why.push('发票行金额不符');}
   rows.push([b.id,b.line,p?String(p.n):'—',r.length?String(recv):'—',i.length?String(billed):'—',why.join('。')||'相符']);
  }return showResult('共 '+rows.length+' 个采购行，'+rows.filter(r=>r[5]!=='相符').length+' 个需人工处理。',['采购单','行号','订购数','实收数','票面数','结果'],rows);
 }
};

export {lab};
