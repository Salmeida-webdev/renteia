import test from 'node:test';
import assert from 'node:assert/strict';
import {localD1} from '../scripts/sqlite-d1.mjs';
import {api} from '../src/api.js';

test('barbearia cadastrada pode receber outro dispositivo sem atravessar a fronteira de empresa',async()=>{
 const DB=localD1();
 function device(){
  const cookies={};
  return async(path,body,status=200)=>{
   const headers={Origin:'https://renteia.test',Cookie:Object.entries(cookies).map(([k,v])=>k+'='+v).join('; ')};
   const r=await api(new Request('https://renteia.test/api/'+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)}),{DB});
   for(const c of r.headers.getSetCookie()){let [k,v]=c.split(';')[0].split('=');cookies[k]=v}
   const data=await r.json();assert.equal(r.status,status,path+' '+JSON.stringify(data));return data;
  };
 }
 try{
  const admin=device(),other=device(),stranger=device();
  await admin('start',{});await admin('demo-access',{slug:'estudio-fio',role:'platform'});
  const access=await admin('action',{action:'provision',slug:'estudio-fio',name:'Barbearia Nova',newSlug:'barbearia-nova'});
  await other('start',{});
  const pub=await other('public-state?shop=barbearia-nova');assert.equal(pub.tenant.slug,'barbearia-nova');assert.equal(pub.entities.clients,undefined);
  await other('login',{slug:'barbearia-nova',email:access.email,password:access.password});
  const state=await other('state?shop=barbearia-nova');assert.equal(state.role,'owner');
  await other('state?shop=estudio-fio',undefined,403);
  await stranger('start',{});await stranger('demo-access',{slug:'barbearia-nova',role:'owner'},403);
  await stranger('login',{slug:'barbearia-nova',email:access.email,password:'incorreta'},401);
  await other('logout',{});await other('state?shop=barbearia-nova');
 }finally{DB.close()}
});
