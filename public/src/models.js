import {headline} from '../data/editorial.js'
import {outcome} from '../data/outcomes.js'
import a from './solutions/01-05.js'
import b from './solutions/06-10.js'
import c from './solutions/11-15.js'
import d from './solutions/16-20.js'
import e from './solutions/21-25.js'
import f from './solutions/26-30.js'
import g from './solutions/31-35.js'
import h from './solutions/36-40.js'
import {fieldCases} from '../data/field-cases.js'
import {evidence} from '../data/evidence.js'
import {groups} from '../data/field-guide.js'
const models=[...a,...b,...c,...d,...e,...f,...g,...h]
const sectorMap={pack:'manufacturing',parts:'manufacturing',machine:'manufacturing',freight:'trade',stage:'trade',support:'service',check:'service'}
const whichPain={quote:[1,4,5,6,9,12,13,15,16,18,20,21,23,28,30,31,35],knowledge:[10,14,27,32,33,37,39,40],docs:[2,3,7,11,17,22,24,26,29,36,38],support:[8,19],workflow:[25,34]}
export const projects=fieldCases.map(c=>{
 const m=models.find(m=>m.id===c.id)
 const type=[2,3,7,11,17,22,24,26,29,36,38].includes(c.n)?'compare':[8,10,14,19,23,27,32,33,37,39,40].includes(c.n)?'lookup':[12,18,31,34].includes(c.n)?'timeline':'draw'
 return {...c,...evidence[c.id],m,type,groupName:groups[c.group].name,sector:[4,14,35,37].includes(c.n)?'trade':sectorMap[c.group],pain:Object.keys(whichPain).find(k=>whichPain[k].includes(c.n))||'workflow'}
})
export const findCase=id=>projects.find(p=>p.id===id)
export function matches(q){
 const keyword=(q.get('q')||'').trim().toLowerCase().split(/\s+/)
 return projects.filter(c=>['city','sector','pain','industry'].every(k=>!q.get(k)||(k==='sector'?c.group:k==='industry'?c.sector:c[k])===q.get(k))&&keyword.every(token=>[...headline(c),c.name,c.brand,c.industry,c.city,c.groupName,c.m.title,c.title,c.m.question,c.output,c.input,c.m.method,c.trial,c.owner,outcome(c).title,outcome(c).body].join(' ').toLowerCase().includes(token)))
}
