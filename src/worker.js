import {api,maintenance} from './api.js';
export default {
 async fetch(request,env){
  let path=new URL(request.url).pathname;
  if(path.startsWith('/api/'))return api(request,env);
  return new Response('Renteia API',{status:404,headers:{'Cache-Control':'no-store'}});
 },
 async scheduled(event,env,ctx){ctx.waitUntil(maintenance(env.DB))}
};
