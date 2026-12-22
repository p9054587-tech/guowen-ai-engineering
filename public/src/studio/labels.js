import {rect,mid,label,group,sheet} from './kit.js'
// Code 39, 3:1 bars, 12 narrow modules per quiet zone. No checksum.
const alphabet='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%*'
const widths=[0x034,0x121,0x061,0x160,0x031,0x130,0x070,0x025,0x124,0x064,0x109,0x049,0x148,0x019,0x118,0x058,0x00d,0x10c,0x04c,0x01c,0x103,0x043,0x142,0x013,0x112,0x052,0x007,0x106,0x046,0x016,0x181,0x0c1,0x1c0,0x091,0x190,0x0d0,0x085,0x184,0x0c4,0x0a8,0x0a2,0x08a,0x02a,0x094]
export function barcode(value,x,y,w,h){
 if(!value||!/^[0-9A-Z. \-$/+%]+$/.test(value))return ''
 let p=12,body=''
 for(const v of '*'+value+'*'){
  const u=widths[alphabet.indexOf(v)]
  for(let i=0;i<9;i++){
   const n=(u&(1<<(8-i)))?3:1
   if(i%2===0)body+=rect(p,0,n,h,'#101721')
   p+=n
  }
  p++
 }
 return group(x,y,rect(0,0,p+12,h,'white')+body,'scale('+(w/(p+12))+' 1)')
}
export function labels(rows,name='SAMPLE'){
 return sheet(name+' / Code 39',rows.map(([v,t],i)=>group(28+426*(i%2),28+249*Math.floor(i/2),
 rect(0,0,410,232,'#fff',2,'stroke="#b1bdc6" stroke-dasharray="6 5"')+label(18,34,name+'     /     '+t,17,'#214863',550)+barcode(v,14,61,382,103)+mid(205,208,v,24,'#152a3a',600)
 )).join(''),'#fff')
}
