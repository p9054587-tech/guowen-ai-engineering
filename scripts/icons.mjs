import {readFile,writeFile} from 'node:fs/promises'
import sharp from 'sharp'
const pub=name=>new URL('../public/'+name,import.meta.url)
const draw=async (n,opaque=false)=>{
 if(!opaque&&[16,24,32,64].includes(n))return readFile(pub('assets/brand/G-'+n+'.png'))
 const svg=await readFile(pub(opaque?'assets/brand/avatar.svg':n<64?'assets/mark.svg':'assets/brand/symbol.svg'))
 return sharp(svg,{density:560}).resize(n,n,{fit:'contain',background:'#00000000'}).png().toBuffer()
}
const sizes=[16,24,32,48,64,128,256]
const data=await Promise.all(sizes.map(n=>draw(n)))
const index=Buffer.alloc(6+sizes.length*16)
index.writeUInt16LE(1,2)
index.writeUInt16LE(sizes.length,4)
let cursor=index.length
sizes.forEach((n,i)=>{
 const start=6+16*i
 index[start]=index[start+1]=n%256
 index.writeUInt16LE(1,start+4)
 index.writeUInt16LE(32,start+6)
 index.writeUInt32LE(data[i].length,start+8)
 index.writeUInt32LE(cursor,start+12)
 cursor+=data[i].length
})
await writeFile(pub('favicon.ico'),Buffer.concat([index,...data]))
await writeFile(pub('apple-touch-icon.png'),await draw(180,true))
console.log('ICO '+sizes.join('/')+' and touch icon 180 exported')
