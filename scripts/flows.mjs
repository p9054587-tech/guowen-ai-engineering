import {projects} from '../public/src/models.js'
import {esc} from '../public/src/common.js'
import {evaluate} from '../public/src/solutions/schema.js'
import {plate} from '../public/src/figures.js'
import fs from 'node:fs'
const signature=fs.readFileSync(new URL('../public/assets/brand/guowen-light.svg',import.meta.url),'utf8').trim().replace(/<svg\b[^>]*>/,tag=>{
 const view=tag.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)
 if(!view)throw Error('Missing mark viewBox')
 const width=207,h=width*Number(view[2])/Number(view[1])
 return tag.replace(/\s(?:width|height)="[^"]+"/g,'').replace('>',' x="60" y="'+(60-h/2)+'" width="'+width+'" height="'+h+'">')
})
const white='#f4f6f6',dim='#aebac1',black='#0b1019',accent='#74d3ff',green='#6fe1bb'
const len=s=>Array.from(s).reduce((l,ch)=>l+(ch.charCodeAt(0)>255?1:.58),0)
const text=(x,y,t,size=22,color=white,weight=500)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}">${esc(t)}</text>`
function para(x,y,s,n,size,color=white){
 let lines=['']
 for(const char of s){if(len(lines.at(-1)+char)>n)lines.push('');lines[lines.length-1]+=char}
 return lines.map((t,i)=>text(x,y+i*size*1.53,t,size,color)).join('')
}
export function flow(c){
 const m=c.m,r=evaluate(m,m.samples[0]),r2=evaluate(m,m.samples[1])
 const diagram=plate(c,r).replace('<svg class="plate"','<svg x="69" y="246" width="545" height="322" class="plate"')
 const stepNotes=['接收', '整理','校验','签认','输出']
 const lane=m.path.map((t,i)=>{
  let x=64+i*280
  return `<circle cx="${x+7}" cy="704" r="10" fill="${i===2?accent:i>2?green:white}"/>`+text(x,754,stepNotes[i],17,dim)+text(x,799,t,Math.min(22,252/len(t)),i===2?accent:white,600)
 }).join('')
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 914" width="1500" height="914" font-family="Helvetica Neue,Arial,PingFang SC,Microsoft YaHei,sans-serif">
 <title>国文信息科技 · ${m.title} · 独立模拟工作流</title>
 <rect width="1500" height="914" fill="${black}"/>
 ${signature}
 ${text(277,68,'／   '+c.id.toUpperCase(),20,dim,550)}
 ${text(1043,68,'国文独立开发   ·   虚构工单   ·   未接入',20,accent)}
 ${text(64,152,m.title,53,white,600)}
 ${text(660,144,'研究对象    /    '+c.name,25,dim)}
 <path d="M64 194H1432M64 638H1432" stroke="#39424a" stroke-width="2"/>
 <rect x="64" y="241" width="556" height="332" rx="4" fill="#161f26" stroke="#414c54"/>
 ${diagram}
 ${text(664,258,'收到的材料',21,dim)}
 ${para(664,302,c.input,33,23)}
 ${text(664,409,'暂停并补问',21,accent)}
 ${para(664,453,r.issues.join('。')+'。',38,20)}
 ${text(664,550,'补齐示例',21,green)}
 ${text(664,592,r2.rows.slice(0,2).map(x=>x.join('  ')).join('   /   '),20,white)}
 <path d="M72 704H1190" stroke="#4c5962" stroke-width="3"/><path d="M630 704v-36H351v36" stroke="${accent}" stroke-width="2" fill="none" stroke-dasharray="5 7"/>
 ${lane}
 <path d="M64 847H1432" stroke="#39424a"/>${text(64,886,'人工复核    /    '+c.review,19,dim)}
 ${text(1058,886,'拟交接    /    '+c.owner,17,dim)}
 </svg>`
}
const dir=new URL('../public/assets/workflow/',import.meta.url)
fs.mkdirSync(dir,{recursive:true})
for(const c of projects)fs.writeFileSync(new URL(c.id+'.svg',dir),flow(c))
console.log(projects.length+' independent workflow sheets built.')
