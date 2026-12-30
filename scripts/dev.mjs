import {createServer} from 'node:http';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {localD1} from './sqlite-d1.mjs';
import {api} from '../src/api.js';
const db=localD1(process.env.RENTEIA_DB||':memory:'),root=resolve('public');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.txt':'text/plain'};
createServer(async(req,res)=>{
 try{
  let host=req.headers['x-forwarded-host']||req.headers.host,proto=req.headers['x-forwarded-proto']||'http',url=proto+'://'+host+req.url,path=new URL(url).pathname;
  if(path==='/responsive-check'){
   res.setHeader('Content-Type','text/html; charset=utf-8');
   res.end('<!doctype html><html lang="pt-BR"><meta name="viewport" content="width=device-width"><title>Revisão responsiva</title><style>body{margin:0;background:#ddd;font:16px system-ui}main{display:flex;gap:20px;align-items:flex-start;padding:16px}iframe{border:0;background:white;box-shadow:0 3px 16px #0003;height:780px}section{flex:none}h2{font-size:16px}</style><main><section><h2>Celular · 375 px</h2><iframe title="Celular" width="375" src="/?viewport=mobile"></iframe></section><section><h2>Tablet · 768 px</h2><iframe title="Tablet" width="768" src="/?viewport=tablet"></iframe></section></main></html>');return
  }
  if(path.startsWith('/api/')){
   let chunks=[];for await(const c of req)chunks.push(c);
   let r=await api(new Request(url,{method:req.method,headers:req.headers,...(chunks.length?{body:Buffer.concat(chunks)}:{})}),{DB:db});
   res.statusCode=r.status;for(let [k,v] of r.headers)if(k!=='set-cookie')res.setHeader(k,v);
   let cookies=r.headers.getSetCookie();if(cookies.length)res.setHeader('Set-Cookie',cookies);
   res.end(Buffer.from(await r.arrayBuffer()));return;
  }
  let file=resolve(root,'.'+(path==='/'?'/index.html':decodeURIComponent(path)));
  if(!file.startsWith(root+sep)||!existsSync(file)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(readFileSync(file));
 }catch(e){console.error(e);res.writeHead(500);res.end('Erro interno')}
}).listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('Renteia em '+(process.env.PORT||3000)));
