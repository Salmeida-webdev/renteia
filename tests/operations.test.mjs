import test from 'node:test';
import assert from 'node:assert/strict';
import {localD1} from '../scripts/sqlite-d1.mjs';
import {api} from '../src/api.js';
import {day,at} from '../src/data.js';
test('operação completa, permissões e isolamento',async()=>{
 const DB=localD1();
 function session(){return {cookies:{}}}
 async function call(s,path,body,expected=200){
  let headers={Origin:'https://renteia.test',Cookie:Object.entries(s.cookies).map(([k,v])=>k+'='+v).join('; ')};
  if(body!==undefined)headers['Content-Type']='application/json';
  let r=await api(new Request('https://renteia.test/api/'+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)}),{DB});
  for(let c of r.headers.getSetCookie()){let [k,v]=c.split(';')[0].split('=');s.cookies[k]=v}
  let data=await r.json();assert.equal(r.status,expected,path+' '+JSON.stringify(data));return data;
 }
 const guest=session(),other=session();
 try{
  await call(guest,'start',{});await call(other,'start',{});
  let publicState=await call(guest,'state?shop=estudio-fio'),foreign=await call(other,'state?shop=estudio-fio');
  assert.equal(publicState.role,null);assert.equal(publicState.entities.clients,undefined);
  assert.equal(publicState.tenant.id,undefined);assert.equal(foreign.tenant.id,undefined);
  const login=(s,email,slug='estudio-fio')=>call(s,'login',{slug,email:email+'@renteia.demo',password:'Renteia@2026'});
  const act=(s,action,body={},status=200,slug='estudio-fio')=>call(s,'action',{slug,action,...body},status);
  await login(guest,'proprietario');await login(other,'proprietario');
  let owner=await call(guest,'state?shop=estudio-fio');assert.equal(owner.role,'owner');assert.ok(owner.entities.clients.length>=60);
  let otherOwner=await call(other,'state?shop=estudio-fio');assert.notEqual(owner.tenant.id,otherOwner.tenant.id);await call(other,'logout',{});
  await act(guest,'entity',{kind:'clients',id:'c0',data:{name:'Cliente atualizado',active:true}});
  let otherPublic=await call(other,'state?shop=casa-navalha');assert.equal(otherPublic.tenant.name,'Casa Navalha');
  await act(guest,'entity',{kind:'clients',id:'c0',data:{name:'Intrusão'}},403,'casa-navalha');
  let date=day(2);while(![2,3,4,5,6].includes(new Date(date+'T12:00:00Z').getUTCDay())){let d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);date=d.toISOString().slice(0,10)}
  let slots=await call(guest,'availability',{slug:'estudio-fio',pro:'p0',services:['s0'],date});
  assert.ok(slots.slots.length);let start=slots.slots.at(-1);
  let booking=await act(guest,'book',{client:'c0',pro:'p0',services:['s0'],start});
  await act(guest,'book',{client:'c1',pro:'p0',services:['s0'],start},409);
  if(slots.slots.length>2){
   let simultaneous=await Promise.all(['c1','c2'].map(client=>api(new Request('https://renteia.test/api/action',{
    method:'POST',headers:{Origin:'https://renteia.test','Content-Type':'application/json',Cookie:Object.entries(guest.cookies).map(([k,v])=>k+'='+v).join('; ')},
    body:JSON.stringify({slug:'estudio-fio',action:'book',client,pro:'p0',services:['s0'],start:slots.slots[1]})
   }),{DB})));
   assert.deepEqual(simultaneous.map(r=>r.status).sort(),[200,409]);
   let winner=await simultaneous.find(r=>r.status===200).json();
   await act(guest,'transition',{id:winner.id,status:'cancelado'});
  }
  await act(guest,'transition',{id:booking.id,status:'presente'});
  await act(guest,'transition',{id:booking.id,status:'em_atendimento'});
  await act(guest,'transition',{id:booking.id,status:'concluido'});
  await act(guest,'checkout',{booking:booking.id,discount:0,payments:[{method:'Pix',amount:6000}]});
  await act(guest,'checkout',{booking:booking.id,discount:0,payments:[{method:'Pix',amount:6000}]},409);
  let client=session();client.cookies.rw=guest.cookies.rw;await login(client,'cliente');
  let cs=await call(client,'state?shop=estudio-fio');
  assert.ok(cs.bookings.every(b=>b.client_id==='c0'));assert.ok(cs.entities.clients.every(c=>c.id==='c0'));
  await act(client,'entity',{kind:'clients',data:{name:'Intrusão'}},403);
  await act(client,'review',{booking:booking.id,rating:5,comment:'Ótimo',public:true});
  await act(client,'review',{booking:booking.id,rating:5,comment:'Duplicada',public:true},409);
  await act(client,'profile',{name:'João atualizado',phone:'81999999999',birth:'1990-01-01',preferred:'p0'});
  let sub=cs.subscriptions.find(x=>x.id==='sub0');
  let credited=await act(client,'book',{pro:'p0',services:['s0'],start:slots.slots[0],credit:sub.id});
  for(let status of ['presente','em_atendimento','concluido'])await act(guest,'transition',{id:credited.id,status});
  let updated=await call(client,'state?shop=estudio-fio');
  assert.equal(updated.subscriptions.find(x=>x.id===sub.id).credits,sub.credits-1);
  assert.ok(updated.sales.some(x=>x.booking_id===credited.id&&x.total===0));
  let platform=session();platform.cookies.rw=guest.cookies.rw;
  await call(platform,'demo-access',{slug:'estudio-fio',role:'platform'});
  let created=await act(platform,'provision',{name:'Barbearia Nova',newSlug:'barbearia-nova'});
  assert.ok(created.email&&created.password);
  let shops=await call(platform,'state?shop=estudio-fio');assert.ok(shops.tenants.some(x=>x.slug==='barbearia-nova'));
  let plans=shops.platformConfig.plans.map(p=>({...p,features:p.features.filter(k=>k!=='finance')}));
  await act(platform,'platform-config',{trialDays:21,plans});
  await act(platform,'platform-assign',{target:'casa-navalha',plan:'essencial'});
  let second=session();second.cookies.rw=guest.cookies.rw;await login(second,'proprietario','casa-navalha');
  let secondState=await call(second,'state?shop=casa-navalha');assert.ok(!secondState.permissions.includes('finance'));
  await act(second,'entity',{kind:'expenses',data:{name:'Despesa',amount:100}},403,'casa-navalha');
  let chat=await call(other,'chat-public',{slug:'estudio-fio',message:'Quanto custa o corte?'});
  assert.ok(chat.messages.at(-1).text.includes('R$'));
  let handoff=await call(other,'chat-public',{slug:'estudio-fio',id:chat.id,message:'Quero falar com um atendente'});
  assert.equal(handoff.mode,'aguardando');
  await act(guest,'entity',{kind:'services',id:'s0',data:{name:'Corte masculino',price:6000,minutes:40,buffer:5,commissionMode:'fixo',commissionValue:1200,active:true}});
  let series=await act(guest,'book-series',{client:'c1',pro:'p0',services:['s0'],start:slots.slots[3],count:2,weeks:1});
  assert.ok(series.created.length>=1);
  let sid=series.created[0].id;
  for(let status of ['presente','em_atendimento','concluido'])await act(guest,'transition',{id:sid,status});
  await act(guest,'checkout',{booking:sid,payments:[{method:'Pix',amount:6000}]});
  let commissions=await call(guest,'state?shop=estudio-fio');
  assert.equal(commissions.sales.find(s=>s.booking_id===sid).commission,1200);
  await call(other,'demo-access',{slug:'barbearia-nova',role:'owner'},403);
  let barber=session();barber.cookies.rw=guest.cookies.rw;await login(barber,'barbeiro');
  let bs=await call(barber,'state?shop=estudio-fio');assert.ok(bs.bookings.every(b=>b.pro_id==='p0'));
  await act(barber,'checkout',{booking:booking.id,payments:[]},403);
  await call(other,'state?shop=estudio-fio');
  await call(guest,'logout',{});let after=await call(guest,'state?shop=estudio-fio');assert.equal(after.role,null);
 }finally{DB.close()}
});
