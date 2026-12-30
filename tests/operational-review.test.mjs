import test from 'node:test';
import assert from 'node:assert/strict';
import {api} from '../src/api.js';
import {day} from '../src/data.js';
import {localD1} from '../scripts/sqlite-d1.mjs';

test('comanda adicional, caixa e notificações por perfil',async()=>{
 const DB=localD1();
 const owner={cookies:{}},client={cookies:{}};
 async function call(session,path,body,status=200){
  let r=await api(new Request('https://renteia.test/api/'+path,{
   method:body===undefined?'GET':'POST',
   headers:{Origin:'https://renteia.test','Content-Type':'application/json',Cookie:Object.entries(session.cookies).map(([k,v])=>k+'='+v).join('; ')},
   body:body===undefined?undefined:JSON.stringify(body)
  }),{DB});
  for(let c of r.headers.getSetCookie()){let [k,v]=c.split(';')[0].split('=');session.cookies[k]=v}
  let data=await r.json();assert.equal(r.status,status,path+' '+JSON.stringify(data));return data;
 }
 const slug='estudio-fio',act=(session,action,data={},status=200)=>call(session,'action',{slug,action,...data},status);
 try{
  await call(owner,'start',{});client.cookies.rw=owner.cookies.rw;
  await call(owner,'demo-access',{slug,role:'owner'});
  await call(client,'demo-access',{slug,role:'client'});
  let date=day(30);
  while(![2,3,4,5,6].includes(new Date(date+'T12:00:00Z').getUTCDay()))
   date=new Date(Date.parse(date+'T12:00:00Z')+86400000).toISOString().slice(0,10);
  let {slots}=await call(owner,'availability',{slug,pro:'p0',services:['s0'],date});
  let b=await act(owner,'book',{client:'c0',pro:'p0',services:['s0'],start:slots[0]});
  await act(client,'transition',{id:b.id,status:'presente'},403);
  await act(owner,'transition',{id:b.id,status:'presente'});
  await act(owner,'add-services',{id:b.id,services:['s1']});
  await act(owner,'add-services',{id:b.id,services:['s1']},400);
  for(let status of ['em_atendimento','concluido'])await act(owner,'transition',{id:b.id,status});
  await act(owner,'checkout',{booking:b.id,discount:500,payments:[{method:'Pix',amount:4500},{method:'Dinheiro',amount:4500}]});
  let data=await call(owner,'state?shop='+slug),sale=data.sales.find(s=>s.booking_id===b.id);
  assert.equal(sale.total,9000);assert.equal(sale.commission,3600);
  let own=await call(client,'state?shop='+slug);
  assert.ok(own.notifications.every(n=>n.client_id==='c0'));
  await act(client,'notifications',{},403);
  let chat=await act(owner,'chat',{client:'c0',message:'Olá, podemos ajudar?'});
  own=await call(client,'chat-read',{slug,id:chat.id});
  assert.equal(own.mode,'humano');assert.equal(own.messages.at(-1).from,'Equipe');
  await act(owner,'settings',{closedDates:[date]});
  assert.equal((await call(owner,'availability',{slug,pro:'p0',services:['s0'],date})).slots.length,0);
  await act(owner,'settings',{notificationRules:{reminder24:false,reminder1:false,birthday:false,inactive:false,subscription:false,credits:false}});
  data=await call(owner,'state?shop='+slug);
  assert.ok(!data.tenant.notificationRules.reminder24);
  assert.ok(!data.notifications.some(n=>n.booking_id===b.id&&n.status==='pendente'));
 }finally{DB.close()}
});
