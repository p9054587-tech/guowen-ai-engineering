// An explicit, non-personal handoff. Do not add raw notes or any form of identity.
import {systems,byNeed} from './offers.js'
import {industries} from './cases.js'
import {scales} from './rules.js'

const valid=(list,max,check)=>list.length>0&&list.length<=max&&new Set(list).size===list.length&&list.every(check)
export function readSelection(value){
 if(typeof value!=='string'||value.length>260||!/^[A-Za-z0-9,|_-]+$/.test(value))return
 const values=value.split('|')
 if(values.length!==6||!['GW1','GW2'].includes(values[0]))return
 const [,industry,scale,stack,items,caseId]=values
 const chosen=stack.split(','),issues=items.split(',')
 if(!Object.hasOwn(industries,industry)||!Object.hasOwn(scales,scale))return
 if(!valid(chosen,Object.keys(systems).length,k=>Object.hasOwn(systems,k))||chosen.length>1&&chosen.includes('none'))return
 if(!valid(issues,3,k=>Boolean(byNeed(k))))return
 if(caseId&&!/^gw-(?:0[1-9]|[1-3]\d|40)$/.test(caseId))return
 return {industry,scale,systems:chosen,issues,caseId,...(values[0]==='GW2'?{compact:true}:{})}
}
export function selectionTag(d){
 const value=[d.compact===true?'GW2':'GW1',d.industry,d.scale,d.systems.join(','),d.issues.join(','),/^gw-\d{2}$/.test(d.caseId||'')?d.caseId:''].join('|')
 return readSelection(value)?'<meta name="guowen-plan" content="'+value+'">':''
}
