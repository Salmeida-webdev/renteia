import test from 'node:test';
import assert from 'node:assert/strict';
import {localD1} from '../scripts/sqlite-d1.mjs';
import {api} from '../src/api.js';
import {day} from '../src/data.js';

test('assistente consulta, propõe e confirma reservas com isolamento e atendimento humano',async()=>{
 const DB=localD1();
 function session(){return {cookies:{}}}
 async function call(s,path,body,status=200){
  let r=await api(new Request('https://renteia.test/api/'+path,{
   method:body===undefined?'GET':'POST',
   headers:{Origin:'https://renteia.test',Cookie:Object.entries(s.cookies).map(([k,v])=>k+'='+v).join('; '),'Content-Type':'application/json'},
   body:body===undefined?undefined:JSON.stringify(body)
  }),{DB});
  for(let c of r.headers.getSetCookie()){let [k,v]=c.split(';')[0].split('=');s.cookies[k]=v}
  let data=await r.json();assert.equal(r.status,status,path+' '+JSON.stringify(data));return data;
 }
 let client=session(),staff=session(),guest=session(),other=session(),slug='estudio-fio';
 try{
  await call(client,'start',{});
  for(let s of [staff,guest])s.cookies.rw=client.cookies.rw;
  await call(other,'start',{});
  await call(client,'demo-access',{slug,role:'client'});
  await call(staff,'demo-access',{slug,role:'owner'});
  const chat=(s,data,status=200)=>call(s,'action',{slug,action:'chat',...data},status);
  let r=await chat(client,{message:'Quero agendar'});
  let id=r.id;
  let read=()=>call(client,'chat-read',{slug,id});
  assert.match((await read()).messages.at(-1).text,/Qual serviço/);
  let date=day(7);
  while(![2,3,4,5,6].includes(new Date(date+'T12:00:00Z').getUTCDay())){
   date=new Date(Date.parse(date+'T12:00:00Z')+86400000).toISOString().slice(0,10);
  }
  let [y,m,d]=date.split('-');
  await chat(client,{id,message:'Corte masculino em '+d+'/'+m+'/'+y});
  let choice=(await read()).messages.at(-1).choices;
  assert.ok(choice?.length);
  await chat(client,{id,choose:0});
  assert.equal((await read()).messages.at(-1).proposal.kind,'book');
  await chat(client,{id,confirm:true});
  let state=await call(client,'state?shop='+slug);
  let booking=state.bookings.find(b=>b.status==='confirmado'&&b.start===choice[0].proposal.start);
  assert.ok(booking);
  await chat(client,{id,confirm:true},403);
  let available=await call(client,'availability',{slug,pro:'any',services:['s0'],date});
  assert.ok(available.options.length&&available.options.every(x=>x.pro==='p0'));
  await chat(client,{id,message:'Quero remarcar minha reserva'});
  let reschedules=(await read()).messages.at(-1).choices;
  await chat(client,{id,choose:reschedules.findIndex(c=>c.proposal.id===booking.id)});
  await chat(client,{id,message:'Quero um horário'});
  assert.ok((await read()).messages.at(-1).choices.length);
  await chat(client,{id,choose:0});
  await chat(client,{id,confirm:true});
  state=await call(client,'state?shop='+slug);
  assert.notEqual(state.bookings.find(b=>b.id===booking.id).start,booking.start);
  await chat(client,{id,message:'Quero cancelar minha reserva'});
  assert.ok((await read()).messages.at(-1).choices.length);
  await chat(client,{id,choose:0});
  await chat(client,{id,confirm:true});
  state=await call(client,'state?shop='+slug);
  assert.equal(state.bookings.find(b=>b.id===booking.id).status,'cancelado');
  await call(other,'chat-read',{slug,id},401);
  let pub=await call(guest,'chat-public',{slug,message:'Quero falar com um atendente'});
  assert.equal(pub.mode,'aguardando');
  await chat(staff,{id:pub.id,take:true});
  await chat(staff,{id:pub.id,message:'Olá, como posso ajudar?'});
  let received=await call(guest,'chat-public',{slug,id:pub.id,read:true});
  assert.equal(received.mode,'humano');assert.equal(received.messages.at(-1).from,'Equipe');
  await call(other,'chat-public',{slug,id:pub.id,read:true},403);
  await call(staff,'action',{slug,action:'settings',assistantEnabled:false});
  await call(guest,'chat-public',{slug,message:'Olá'},403);
 }finally{DB.close()}
});
