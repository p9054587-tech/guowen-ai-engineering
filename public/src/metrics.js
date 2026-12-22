import {esc,icon,caseUrl} from './common.js'
import {outcome} from '../data/outcomes.js'
import {storyLine} from './type.js'
import {stories} from '../data/field-stories.js'
import {piece} from './studio/selection.js'
import {caseNeeds,byNeed,byOffer} from '../data/offers.js'
import {productFile} from './products/index.js'
// A buyer-editable scenario: active minutes per unit, inclusive of final review.
// No timings or estimates are attributed to named companies.
const models=[
 ['整理一份彩盒询盘',15,5,80],['核对一份 BOM 位号表',30,6,60],['登记一批检测样品',12,4,120],
 ['整理一张双语工单',18,6,90],['核齐一份机加报价资料',20,8,60],['整理一次仪表选型条件',16,6,80],
 ['复核一组报告与附件',35,12,60],['分流一张驱动安装工单',10,2,240],['计算一种内衬开孔',8,3,100],
 ['选取一份纺织送检表',12,5,160],['核对一组图纸与模型',16,4,140],['核对一票船期与运价',15,3,120],
 ['准备一份灌装试机工单',25,8,40],['查询一款耗材地区编码',9,3,180],['核对一次水下布线',12,5,60],
 ['检查一个试样夹持条件',16,6,50],['核算一批线束变更量',25,7,80],['复核一张 PCBA 增项单',18,5,70],
 ['分流一张扫码故障单',10,3,220],['归一一票混合单位箱单',14,4,100],['确认一组插头配对资料',15,6,80],
 ['比对两版物料清单',45,6,60],['筛查一份线材规格',12,4,110],['分配一批标签改稿任务',18,6,100],
 ['核准一组卷标方向',10,4,80],['核销一批往返展品',60,8,20],['定位一份冷水机手册',12,2,150],
 ['复核一种连接器针距',9,3,120],['审校一批多语手册改动',50,10,30],['比较一票多箱附加费',18,5,100],
 ['整理一票到门费项',20,7,100],['按批次定位一份手册',15,4,80],['检查一组读码器接入条件',16,6,90],
 ['核查一组灯具通道',30,4,60],['核准一组灯具覆盖范围',18,5,55],['复核一套礼盒改版文件',40,6,45],
 ['核对一条海外耗材咨询',12,3,220],['受理一批建材送检单',20,4,150],['检查一套渠道选型条件',22,8,70],
 ['匹配一组主机和软件资料',18,3,140]
]
export function measure(c){
 const [unit,before,after,count]=models[c.n-1]
 const need=byNeed(caseNeeds[c.n-1])
 return {unit,before,after,count,need,offer:byOffer(need.offer)}
}
export const splitTime=(before,after)=>`<span class="time-pair"><b>${before}<small>分钟</small></b><span aria-hidden="true">→</span><span class="sr-only">变为</span><strong>${after}<small>分钟</small></strong></span>`
export function impactCard(c,i,pricing=null){
 const w=piece(c),{offer}=measure(c)
 return `<article class="impact">
 <a class="impact-link" data-case="${c.id}" href="${caseUrl(c.id)}">
  <div class="work-art"><img ${i>=3?'loading="lazy"':''} src="./assets/scenes/${c.id}-1.webp" alt="${esc(w.title)} · ${esc(w.results[1][0])}运行截图" width="900" height="540"></div>
  <div class="work-caption">
   <div class="work-index"><span>${esc(c.brand)} · 业务研究</span><span>${w.format}</span></div>
   <h3>${storyLine(stories[c.id].title)}</h3>
   <p><b>${esc(w.value)}</b>${esc(w.context)}</p><span class="case-tool">${esc(w.title)}</span>${typeof pricing==='string'&&pricing?`<span class="price-inline">${esc(pricing)}</span>`:''}
  </div>
 </a>
 <div class="impact-actions"><a href="${caseUrl(c.id)}" data-case-link="${c.id}" aria-label="查看案例 · ${esc(w.title)}" title="案例详情、试点预算与工时假设">查看案例</a>
 <a href="${productFile(c)}" target="_blank" rel="noopener noreferrer" data-open-app="${c.id}" aria-label="配套程序 · ${c.m.title}" title="${esc(c.m.title+' · '+outcome(c).result)}">配套程序</a>
 <button data-play="${c.id}" aria-label="播放 66 秒案例 · ${c.brand}业务研究">${icon('play',13)} 66 秒</button></div>
 </article>`
}
