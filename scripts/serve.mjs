import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,sep,extname} from 'node:path';
const root=fileURLToPath(new URL('../public',import.meta.url));
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.pdf':'application/pdf','.ico':'image/x-icon','.png':'image/png'};
const port=Number(process.env.PORT||4173);
const server=http.createServer(async(req,res)=>{
 try{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
  const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const target=path==='/' ? resolve(root,'../shell.html') : resolve(root,'.'+path);
  if(path!=='/' && !target.startsWith(root+sep)){res.writeHead(403).end();return;}
  const content=await readFile(target);
  if(extname(target)==='.mp4'){
   const h={'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':content.length}
   if(req.headers.range){
    const m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range)
    const a=m?+m[1]:-1,b=m&&m[2]?Math.min(+m[2],content.length-1):content.length-1
    if(a<0||b<a||a>=content.length){res.writeHead(416,{'Content-Range':'bytes */'+content.length}).end();return}
    res.writeHead(206,{...h,'Content-Length':b-a+1,'Content-Range':'bytes '+a+'-'+b+'/'+content.length})
    res.end(req.method==='HEAD'?undefined:content.subarray(a,b+1));return
   }
   res.writeHead(200,h);res.end(req.method==='HEAD'?undefined:content);return
  }
  res.writeHead(200,{'Content-Type':mime[extname(target)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:content);
 }catch{res.writeHead(404).end('Not found');}
});
server.listen(port,'127.0.0.1',()=>console.log('国文信息科技 · http://localhost:'+port));
