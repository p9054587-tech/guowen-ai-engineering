import {esc} from './common.js'
export const storyLine=t=>esc(t).replace(/(?:\d[\d,.]*\s?(?:厘米|毫米|毫升|万箱|米|位|个|元|张|针|片|箱|度)|W21\d\d|P02|(?:1|2|3|4|5|6|7|8|9)\.\d+|同一只)/g,m=>'<span class="nowrap">'+m+'</span>')
export const caseHeading=t=>{
 const cut=t.indexOf('，')
 const parts=cut<0?[t]:[t.slice(0,cut+1),t.slice(cut+1)]
 return parts.map(part=>'<span>'+storyLine(part)+'</span>').join('')
}

