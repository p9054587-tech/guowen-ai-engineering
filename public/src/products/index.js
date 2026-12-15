import a from './01-10.js'
import b from './11-20.js'
import c from './21-30.js'
import d from './31-40.js'
import {exampleRows,runBatch} from './logic.js'
export const editions=[...a,...b,...c,...d]
export const edition=c=>editions.find(x=>x.n===c.n)
export function sampleBatch(c){
 const spec=edition(c)
 return runBatch(c.m,spec,exampleRows(c.m,spec))
}
export const productFile=c=>'./products/'+c.id+'.html'

