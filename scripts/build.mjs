import {readFileSync,writeFileSync,cpSync,mkdirSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
const hash=s=>createHash('sha256').update(s).digest('base64');
rmSync('dist',{recursive:true,force:true});
mkdirSync('dist',{recursive:true});
cpSync('public','dist/site',{recursive:true});
let html=readFileSync('dist/site/index.html','utf8'), hashes=[];
for(const name of ['catalog','product','app']){
 const h=hash(readFileSync('public/'+name+'.js'));hashes.push("'sha256-"+h+"'");
 html=html.replace('src="/'+name+'.js?v=11"','src="/'+name+'.js?v=11" integrity="sha256-'+h+'"');
}
writeFileSync('dist/site/index.html',html);
const csp="default-src 'self'; script-src "+hashes.join(' ')+" 'strict-dynamic' 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'";
writeFileSync('dist/site/_headers','/*\n  Content-Security-Policy: '+csp+'\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(self), geolocation=()\n  X-Frame-Options: SAMEORIGIN\n/sw.js\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n');
let bundle='';
for(const file of ['data.js','api.js','worker.js']){
 let src=readFileSync('src/'+file,'utf8').replace(/^import .*?;\s*$/gm,'').replace(/^export (?=(?:const|async|function|class))/gm,'');
 bundle+=src+'\n';
}
writeFileSync('dist/worker.js',bundle);
console.log('Site Netlify em dist/site e Worker em dist/worker.js.');
