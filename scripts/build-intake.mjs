// Build the portable study from exactly the same interface and sample files used on the website.
import {readFile,writeFile} from 'node:fs/promises'
import {rolldown} from 'rolldown'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const url=s=>new URL('../public/'+s,import.meta.url)
const logo=(await readFile(url('assets/brand/guowen-light.svg'))).toString('base64')
const style=await readFile(url('styles/intake.css'),'utf8')
const bundle=await rolldown({input:fileURLToPath(url('src/intake.js')),platform:'browser'})
const {output}=await bundle.generate({format:'iife',name:'GuowenIntake',codeSplitting:false,esModule:false,minify:true})
await bundle.close()
assert.equal(output.length,1)
const code=output[0].code
assert(!/<\/script\b/i.test(code))
const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1,viewport-fit=cover">
<meta name="referrer" content="no-referrer"><meta name="robots" content="noindex">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-src 'self' blob: data:; connect-src 'none'; base-uri 'none'; form-action 'none'">
<title>换了联系人，工程师收到的文件会变吗？ · 国文信息科技</title><style>
*{box-sizing:border-box}html{color-scheme:dark}body{font:16px/1.7 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;background:#070d15;margin:0;color:#edf6ff}
a,button,summary{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}button{background:none;border:none;padding:0}a{text-decoration:none}:focus-visible{outline:3px solid #95e6ff;outline-offset:4px}.wrap{width:min(90%,1320px);margin:auto}.paper-head{border-bottom:1px solid #33465c}.paper-head div{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:80px}.paper-head img{width:171px;height:auto}.paper-head span{color:#acdafc;font-size:.95rem}
.gh-steps{scroll-margin-top:12px}.gh-sign{padding:23px 0 32px;color:#b4c4d5;border-top:1px solid #33465c;font-size:.96rem;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px}.gh-sign a{color:#99dfff;text-decoration:underline;text-underline-offset:4px}
@media(max-width:600px){.paper-head img{width:141px}.paper-head div{min-height:64px}.paper-head span{font-size:.88rem}}
@media(max-width:365px){.paper-head img{width:123px}.paper-head span{font-size:.875rem}}
${style}
</style></head><body>
<header class="paper-head"><div class="wrap"><img width="174" alt="国文信息科技" src="data:image/svg+xml;base64,${logo}"><span>自研项目实录</span></div></header>
<main></main>
<div class="gh-sign wrap"><span>东莞市国文信息科技有限公司</span><a href="tel:+8618925589564">业务咨询　189 2558 9564</a></div>
<noscript>请在浏览器中开启 JavaScript，或查看同名 PDF。</noscript>
<script>${code}
const study=GuowenIntake.intake(true);document.querySelector('main').innerHTML=study.html;study.bind()
</script></body></html>`
assert(!/localhost|127\.0\.0\.1|\/Users\/|@example\.invalid|chatgpt\.site|appgprj_|内部询价/.test(html))
await writeFile(url('intake.html'),html)
console.log('Portable study',Buffer.byteLength(html),'bytes')

