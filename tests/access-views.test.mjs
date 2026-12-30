import test from 'node:test';
import assert from 'node:assert/strict';
import {localD1} from '../scripts/sqlite-d1.mjs';
import {api} from '../src/api.js';

test('perfis e catálogo público permanecem acessíveis e isolados',async()=>{
 const DB=localD1(),cookies={};
 async function call(path,body){
  const headers={Origin:'https://renteia.test',Cookie:Object.entries(cookies).map(([k,v])=>k+'='+v).join('; ')};
  if(body!==undefined)headers['Content-Type']='application/json';
  const r=await api(new Request('https://renteia.test/api/'+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)}),{DB});
  for(const c of r.headers.getSetCookie()){let [k,v]=c.split(';')[0].split('=');cookies[k]=v}
  const data=await r.json();assert.equal(r.status,200,path+' '+JSON.stringify(data));return data;
 }
 try{
  await call('start',{});
  for(const role of ['owner','manager','reception','barber','client','platform']){
   await call('demo-access',{slug:'estudio-fio',role});
   const s=await call('state?shop=estudio-fio');assert.equal(s.role,role);
   if(role==='client'){assert.equal(s.entities.clients.length,1);assert.equal(s.entities.clients[0].id,'c0')}
   const publicShop=await call('public-state?shop=casa-navalha');
   assert.equal(publicShop.role,null);assert.equal(publicShop.entities.clients,undefined);
   assert.equal(publicShop.ledger,undefined);assert.equal(publicShop.tenant.slug,'casa-navalha');
   assert.ok(publicShop.entities.services.every(x=>x.commission===undefined));
  }
  await call('demo-access',{slug:'casa-navalha',role:'owner'});
  const s=await call('state?shop=casa-navalha');assert.equal(s.role,'owner');assert.equal(s.tenant.slug,'casa-navalha');
 }finally{DB.close()}
});
