
import {rolldown} from 'rolldown'
import {readFile,writeFile,cp,mkdir,stat,readdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
const root=fileURLToPath(new URL('../',import.meta.url))
const destination=path.resolve(process.argv[2]||path.join(root,'out','离线官网'))
if(destination===root||destination.startsWith(path.join(root,'public'))||destination.startsWith(path.join(root,'dist')))throw Error('请选择独立的导出目录')
await mkdir(destination,{recursive:true})
const bundle=await rolldown({input:path.join(root,'public/src/app.js'),platform:'browser'})
const {output}=await bundle.generate({format:'iife',codeSplitting:false,esModule:false,minify:false})
await bundle.close()
if(output.length!==1||!output[0].code)throw Error('Offline bundle must be a single classic script')
const shell=(await readFile(path.join(root,'shell.html'),'utf8'))
.replace('<script type="module" src="./src/app.js"></script>', '<script src="./guowen.js"></script>')

.replace('<meta name="description"','<meta name="robots" content="noindex"><meta name="description"')
const appScript=(await readFile(path.join(root,'scripts/offline-assets.js'),'utf8'))+';\n'+output[0].code
await writeFile(path.join(destination,'guowen.js'),appScript)
for(const f of ['field-guide.pdf','company.pdf','company.html','favicon.ico','apple-touch-icon.png'])await cp(path.join(root,'public',f),path.join(destination,f))
await writeFile(path.join(destination,'index.html'),shell)
for(const d of ['assets','styles','products','examples','briefs'])await cp(path.join(root,'public',d),path.join(destination,d),{recursive:true,force:true,filter:file=>!file.endsWith('.DS_Store')&&!file.endsWith('.mp4')})
for(const type of ['film','screen','workflow','app','editorial']){
 const dir=path.join(root,'public','assets',type)
 for(const file of await readdir(dir)){
   if(!/^gw-\d\d(-[vh])?\.(mp4|webp|svg)$/.test(file))continue
   const link='./assets/'+type+'/'+file
   const packed=(await readFile(path.join(dir,file))).toString('base64')
   await writeFile(path.join(destination,link+'.js'),'window.gwInstallAsset('+JSON.stringify(link)+',"'+packed+'")\n')
 }
}
for(const file of ['assets/brand/guowen-light.svg','field-guide.pdf','company.pdf','company.html',...(await readdir(path.join(root,'public/products'))).filter(f=>/^gw-\d\d\.html$/.test(f)).flatMap(f=>['products/'+f,'examples/'+f,'briefs/'+f.replace(/\.html$/,'.pdf')])]){
 const link='./'+file,packed=(await readFile(path.join(root,'public',file))).toString('base64')
 await writeFile(path.join(destination,link+'.js'),'window.gwInstallAsset('+JSON.stringify(link)+',"'+packed+'")\n')
}
await writeFile(path.join(destination,'使用说明.txt'),[
'国文信息科技 · 企业 AI 工程官网｜离线演示',
'',
'完整解压后，用 Chrome 或 Safari 打开 index.html。请保留整个离线官网文件夹。',
'打开行业应用可编辑样本、导入文件并保存本机结果。工作流、实拍配图和短片均已内置。公司业务资料和图片原始出处需联网查阅。',
'离线版提供咨询提纲和试点简报，无法提交预约。只用模拟或脱敏数据。',
'可单独转发 company.html 或 company.pdf。网页内含 40 个可试用的程序和单项估价器。briefs 目录的 PDF 适合手机阅读，案例页另可下载互动版。',
'独立应用以公开业务为研究背景，虚构样本只用于演示。资料与照片署名见“行业应用 → 作品与来源”。'
].join('\n'))
console.log('Portable site at',destination,'bundle bytes',(await stat(path.join(destination,'guowen.js'))).size)
