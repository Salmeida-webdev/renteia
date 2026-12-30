import {roles,demoPassword,uid,now,day,at,hash,token,passwordHash,q,all,one,run,seed} from './data.js';
class Fault extends Error {constructor(status,message){super(message);this.status=status}}
const fail=(s,m)=>{throw new Fault(s,m)};
const json=(v,status=200,headers={})=>Response.json(v,{status,headers:{'Cache-Control':'no-store',...headers}});
const cookies=r=>Object.fromEntries((r.headers.get('cookie')||'').split(';').map(x=>x.trim().split('=')));
const cookie=(name,value,age)=>name+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+age;
const kinds=['clients','professionals','services','categories','plans','expenses','users'];
const access={
 platform:['platform','audit'],
 owner:['dashboard','agenda','clients','professionals','services','pos','finance','commissions','plans','subscriptions','notifications','reviews','conversations','reports','settings','audit'],
 manager:['dashboard','agenda','clients','professionals','services','pos','finance','commissions','plans','subscriptions','notifications','reviews','conversations','reports'],
 reception:['dashboard','agenda','clients','services','pos','subscriptions','notifications','conversations'],
 barber:['dashboard','agenda','clients','commissions','reviews'],
 client:['dashboard','agenda','subscriptions','reviews','conversations','notifications']
};
const allowed=(u,k)=>u&&access[u.role]?.includes(k);
const features=['pos','finance','commissions','plans','subscriptions','notifications','reviews','conversations','reports'];
const defaultPlatform=()=>({trialDays:14,plans:[
 {id:'essencial',name:'Essencial',price:9900,userLimit:15,features:[...features]},
 {id:'studio',name:'Studio',price:19900,userLimit:50,features:[...features]}
]});
const enabled=(td,k)=>!features.includes(k)||!Array.isArray(td.features)||td.features.includes(k);
const need=(u,k)=>{if(!allowed(u,k))fail(403,'Seu perfil não tem acesso a esta operação.')};
const clean=(x,n=180)=>String(x??'').trim().slice(0,n);
const money=x=>{let v=Number(x);if(!Number.isSafeInteger(v)||v<0||v>100000000)fail(400,'Valor inválido.');return v};
const str=(v,n=120)=>{v=clean(v,n);if(!v)fail(400,'Preencha os campos obrigatórios.');return v};
function imageData(value){
 let m=String(value).match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/);
 if(!m||m[2].length>350000)fail(400,'Imagem inválida ou maior que 250 KB.');
 let bytes;try{bytes=atob(m[2])}catch{fail(400,'Imagem inválida.')}
 let valid=m[1]==='png'?bytes.startsWith('\x89PNG\r\n\x1a\n'):m[1]==='jpeg'?bytes.startsWith('\xff\xd8\xff'):bytes.startsWith('RIFF')&&bytes.slice(8,12)==='WEBP';
 if(!valid)fail(400,'Formato de imagem inválido.');return value;
}
function logoData(value){
 imageData(value);if(!value.startsWith('data:image/png;base64,'))fail(400,'Use um logotipo PNG transparente.');
 let bytes=atob(value.split(',')[1]),type=bytes.charCodeAt(25),alpha=type===4||type===6;
 if(type===3)for(let p=8;p+12<=bytes.length;){
  let size=((bytes.charCodeAt(p)<<24)>>>0)+(bytes.charCodeAt(p+1)<<16)+(bytes.charCodeAt(p+2)<<8)+bytes.charCodeAt(p+3);
  if(bytes.slice(p+4,p+8)==='tRNS'){alpha=true;break}p+=size+12;
 }
 if(!alpha)fail(400,'O PNG do logotipo precisa de canal de transparência.');return value;
}
const entity=async(db,t,k,id)=>{let r=await one(db,'SELECT data FROM entities WHERE tenant_id=? AND kind=? AND id=?',t,k,id);return r?JSON.parse(r.data):null};
const tenantData=r=>({...JSON.parse(r.data),id:r.id});
const unpack=r=>({...JSON.parse(r.data),id:r.id});
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
async function guidedReply(db,tr,u,msg,history=[]){
 const t=tr.id,low=normalize(msg),td=JSON.parse(tr.data);
 const fmtTime=s=>new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit'}).format(s);
 const last=[...history].reverse().find(m=>m.from==='Assistente'),ctx=last?.context||{};
 const answer=(text,extra={})=>({text,...extra});
 if(/humano|pessoa|atendente|falar com alguem|falar com a equipe/.test(low))return answer('Solicitação encaminhada à equipe. Um atendente pode assumir esta conversa.',{mode:'aguardando'});
 if(/^(oi|ola|bom dia|boa tarde|boa noite)[! .]*$/.test(low))return answer(td.assistantWelcome||'Olá! Posso consultar serviços, preços, planos e horários. Como posso ajudar?');
 if(last?.choices&&/^(?:opcao |horario |numero )?([1-3])(?:[.! ]*)$/.test(low)){
  let i=Number(low.match(/[1-3]/)[0])-1,c=last.choices[i];
  if(c)return chooseAssistant(last,i);
 }
 if(/endereco|localizacao|onde fica|onde e/.test(low))return answer(td.address+' · '+(td.phone||''));
 if(/funcionamento|abre|fecha|expediente/.test(low))return answer(td.hours);
 if(/creditos|quantos cortes|saldo/.test(low)&&u?.role==='client'){
  let subs=await all(db,"SELECT credits,reserved FROM subscriptions WHERE tenant_id=? AND client_id=? AND status='ativa' AND expires>?",t,u.ref_id,now());
  return answer('Você tem '+subs.reduce((a,s)=>a+s.credits-s.reserved,0)+' créditos disponíveis em planos ativos.');
 }
 if(/meus? (horarios|reservas|agendamentos)|minhas? reservas|remarcar|reagendar|cancelar/.test(low)){
  if(u?.role!=='client')return answer('Entre na área do cliente para consultar ou alterar suas reservas.');
  let bs=await all(db,"SELECT * FROM bookings WHERE tenant_id=? AND client_id=? AND start>? AND status IN ('confirmado','pendente') ORDER BY start LIMIT 3",t,u.ref_id,now());
  if(!bs.length)return answer('Você não possui reservas futuras disponíveis.');
  let kind=/cancelar/.test(low)?'cancel':/remarcar|reagendar/.test(low)?'reschedule':null;
  if(kind==='cancel'){
   let choices=bs.map(b=>({label:dayLabel(b.start)+' às '+fmtTime(b.start),proposal:{kind:'cancel',id:b.id}}));
   return answer('Selecione a reserva que deseja cancelar.',{choices});
  }
  if(kind==='reschedule'){
   let choices=bs.map(b=>({label:dayLabel(b.start)+' às '+fmtTime(b.start),proposal:{kind:'select-reschedule',id:b.id}}));
   return answer('Selecione a reserva que deseja reagendar.',{choices});
  }
  return answer('Suas próximas reservas: '+bs.map(b=>dayLabel(b.start)+' às '+fmtTime(b.start)).join(' · ')+'.');
 }
 if(last?.proposal?.kind==='select-reschedule'){
  let old=await one(db,"SELECT * FROM bookings WHERE tenant_id=? AND id=? AND client_id=? AND status IN ('confirmado','pendente')",t,last.proposal.id,u?.ref_id||'');
  if(old)ctx.reschedule=old.id;
 }
 if(/plano|assinatura/.test(low)&&!/agend|marcar|horario/.test(low)){
  let pl=await all(db,"SELECT data FROM entities WHERE tenant_id=? AND kind='plans'",t);
  return answer(pl.map(x=>JSON.parse(x.data)).filter(s=>s.active).map(s=>s.name+' · R$ '+(s.price/100).toFixed(2).replace('.',',')+' · '+s.credits+' usos').join(' | ')||'Nenhum plano disponível.');
 }
 let rows=await all(db,"SELECT id,kind,data FROM entities WHERE tenant_id=? AND kind IN ('services','professionals')",t);
 let services=rows.filter(r=>r.kind==='services').map(unpack).filter(s=>s.active&&s.online!==false);
 let pros=rows.filter(r=>r.kind==='professionals').map(unpack).filter(p=>p.active);
 let matched=services.filter(s=>low.includes(normalize(s.name))).sort((a,b)=>b.name.length-a.name.length);
 if(matched.length>1)matched=matched.filter(s=>!matched.some(t=>t!==s&&normalize(t.name).includes(normalize(s.name))));
 if(!matched.length&&/cortar (o )?cabelo|corte de cabelo/.test(low))matched=services.filter(s=>s.name==='Corte masculino');
 if(!matched.length&&/\bcorte\b/.test(low))matched=services.filter(s=>normalize(s.name)==='corte masculino').slice(0,1);
 if(!matched.length&&/\bbarba\b/.test(low))matched=services.filter(s=>normalize(s.name)==='barba classica').slice(0,1);
 let booking=/agend|marcar|horario|amanha|hoje|reserv|cortar|reagendar|remarcar/.test(low)||!!ctx.reschedule||ctx.intent==='book';
 if(booking){
  let ids=matched.map(s=>s.id);
  if(!ids.length)ids=ctx.services||[];
  let pro=pros.find(p=>low.includes(normalize(p.name)))||pros.find(p=>p.id===ctx.pro);
  if(!pro&&u?.role==='client'&&/mesmo profissional|ultima vez/.test(low)){
   let prev=await one(db,"SELECT pro_id FROM bookings WHERE tenant_id=? AND client_id=? AND status='concluido' ORDER BY start DESC LIMIT 1",t,u.ref_id);
   pro=pros.find(p=>p.id===prev?.pro_id);
  }
  let explicit=low.match(/(?:^|\s)(\d{2})\/(\d{2})(?:\/(\d{4}))?/);
  let date=low.includes('amanha')?day(1):low.includes('hoje')?day():ctx.date||null;
  if(explicit){date=(explicit[3]||day().slice(0,4))+'-'+explicit[2]+'-'+explicit[1];if(!Number.isFinite(Date.parse(date+'T12:00:00Z')))return answer('Informe uma data válida.');}
  if(ctx.reschedule){
   let old=await one(db,"SELECT * FROM bookings WHERE tenant_id=? AND id=? AND client_id=?",t,ctx.reschedule,u?.ref_id||'');
   if(old&&!ids.length)ids=JSON.parse(old.services);
  }
  if(!ids.length)return answer('Qual serviço deseja agendar? Informe o nome do serviço.',{context:{...ctx,intent:'book',pro:pro?.id,date}});
  let h=low.match(/(?:depois das|apos as|a partir das|as)\s*(\d{1,2})(?::(\d{2})|h(\d{2})?)?/);
  let after=h?Number(h[1])*60+Number(h[2]||h[3]||0):0;
  if(after>1439)return answer('Informe um horário válido.');
  let choices=[];
  for(let n=0;n<(date?1:7)&&choices.length<3;n++){
   let ds=date||day(n);
   for(let p of (pro?[pro]:pros).filter(p=>ids.every(id=>p.services?.includes(id))).slice(0,3)){
    let slots=await availability(db,t,{pro:p.id,services:ids,date:ds});
    for(let start of slots){
     let parts=fmtTime(start).split(':').map(Number);if(parts[0]*60+parts[1]<after)continue;
     let proposal={kind:ctx.reschedule?'reschedule':'book',...(ctx.reschedule?{id:ctx.reschedule}:{}),services:ids,pro:p.id,start};
     choices.push({label:dayLabel(start)+' às '+fmtTime(start)+' com '+p.name,proposal});
     if(choices.length===3)break;
    }
    if(choices.length===3)break;
   }
  }
  let context={intent:'book',services:ids,pro:pro?.id,date,...(ctx.reschedule?{reschedule:ctx.reschedule}:{})};
  return choices.length?answer('Encontrei estas opções disponíveis. Selecione uma para continuar.',{choices,context}):answer('Não encontrei horários nesse intervalo. Informe outra data ou profissional.',{context});
 }
 if(matched.length&&/preco|custa|valor|duracao|quanto|tempo/.test(low))return answer(matched.map(s=>s.name+' · R$ '+(s.price/100).toFixed(2).replace('.',',')+' · '+s.minutes+' min').join(' | '));
 if(/preco|custa|servico|valor/.test(low))return answer(services.map(s=>s.name+' · R$ '+(s.price/100).toFixed(2).replace('.',',')+' · '+s.minutes+' min').join(' | ')||'Nenhum serviço disponível.');
 if(/profissional|barbeiro|equipe/.test(low))return answer(pros.map(p=>p.name+' · '+p.specialty).join(' | ')||'Nenhum profissional disponível.');
 return answer('Não consegui resolver essa solicitação. Encaminhei a conversa à equipe. Você também pode consultar serviços, preços e horários.',{mode:'aguardando'});
}
function chooseAssistant(last,index){
 let c=last?.choices?.[Number(index)];
 if(!c||!Number.isInteger(Number(index)))fail(400,'Opção indisponível.');
 if(c.proposal.kind==='select-reschedule')return {from:'Assistente',text:'Qual dia deseja para o reagendamento? Informe a data ou diga hoje ou amanhã.',context:{reschedule:c.proposal.id,intent:'book'},time:now()};
 return {from:'Assistente',text:'Confira a opção e confirme para continuar. '+c.label,proposal:c.proposal,context:last.context||{},time:now()};
}
const dayLabel=v=>new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit'}).format(v);
const audit=(db,t,u,act,detail)=>q(db,'INSERT INTO audit VALUES (?,?,?,?,?,?)',t,uid(),u?.email||'cliente',act,clean(detail,500),now());
const checkOrigin=(r,env)=>{let origin=r.headers.get('origin'),trusted=env.APP_ORIGIN;if(origin&&origin!==new URL(r.url).origin&&origin!==trusted)fail(403,'Origem inválida.');if(r.method==='POST'&&!origin)fail(403,'Origem ausente.')};
async function context(db,r){
 let c=cookies(r);
 if(c.rs){
  let row=await one(db,'SELECT s.workspace_id,u.id,u.tenant_id,u.email,u.role,u.ref_id FROM sessions s JOIN users u ON u.id=s.user_id JOIN tenants t ON t.id=u.tenant_id AND t.workspace_id=s.workspace_id WHERE s.token_hash=? AND s.expires>?',await hash(c.rs),now());
  if(row){let {workspace_id,...user}=row;return {w:workspace_id,u:user}}
 }
 if(!c.rw)return {};
 let w=await one(db,'SELECT id FROM workspaces WHERE token_hash=?',await hash(c.rw));
 return w?{w:w.id,u:null}:{};
}
async function tenantFor(db,w,slug){
 slug=slug||'estudio-fio';
 return await one(db,'SELECT * FROM tenants WHERE workspace_id=? AND slug=?',w,slug)
  ||await one(db,'SELECT t.* FROM public_tenants p JOIN tenants t ON t.id=p.tenant_id WHERE p.slug=?',slug);
}
async function currentTenant(db,w,u,slug){
 let t=await tenantFor(db,w,slug||'estudio-fio');if(!t)fail(404,'Barbearia não encontrada.');
 if(u&&t.workspace_id!==w)fail(403,'Acesso a outro espaço negado.');
 if(u&&u.role!=='platform'&&u.tenant_id!==t.id)fail(403,'Acesso a outra barbearia negado.');
 if(!JSON.parse(t.data).active&&u?.role!=='platform')fail(403,'Barbearia suspensa.');
 return t;
}
async function syncNotifications(db,t,td){
 let rules=td.notificationRules||{},ts=now(),today=day(),year=today.slice(0,4);
 let jobs=[];
 if(rules.birthday!==false)jobs.push(q(db,`INSERT OR IGNORE INTO notifications
  SELECT tenant_id,'birthday:'||id||':'||?,id,NULL,'aniversario','Feliz aniversário!',?,'processada'
  FROM entities WHERE tenant_id=? AND kind='clients' AND json_extract(data,'$.active')=1 AND substr(json_extract(data,'$.birth'),6,5)=?`,year,ts,t,today.slice(5)));
 if(rules.inactive!==false)jobs.push(q(db,`INSERT OR IGNORE INTO notifications
  SELECT b.tenant_id,'inactive:'||b.client_id||':'||MAX(b.start),b.client_id,NULL,'inatividade','Sentimos sua falta. Consulte os horários disponíveis.',?,'processada'
  FROM bookings b WHERE b.tenant_id=? AND b.status='concluido' GROUP BY b.tenant_id,b.client_id HAVING MAX(b.start)<?`,ts,t,ts-60*86400000));
 if(rules.subscription!==false)jobs.push(q(db,`INSERT OR IGNORE INTO notifications
  SELECT tenant_id,'expiry:'||id||':'||expires,client_id,NULL,'assinatura','Sua assinatura está próxima do vencimento.',?,'processada'
  FROM subscriptions WHERE tenant_id=? AND status='ativa' AND expires>? AND expires<=?`,ts,t,ts,ts+3*86400000));
 if(rules.credits!==false)jobs.push(q(db,`INSERT OR IGNORE INTO notifications
  SELECT tenant_id,'credits:'||id||':'||expires,client_id,NULL,'creditos','Você tem poucos créditos disponíveis.',?,'processada'
  FROM subscriptions WHERE tenant_id=? AND status='ativa' AND expires>? AND credits-reserved<=1`,ts,t,ts));
 if(jobs.length)await db.batch(jobs);
}
// Process a bounded page on each scheduled invocation.
export async function maintenance(db){
 let cursor=(await one(db,"SELECT cursor FROM job_state WHERE name='notifications'"))?.cursor||'';
 let tenants=await all(db,'SELECT id,data FROM tenants WHERE id>? ORDER BY id LIMIT 20',cursor);
 for(let t of tenants){
  let td=JSON.parse(t.data);if(!td.active||!enabled(td,'notifications'))continue;
  await syncNotifications(db,t.id,td);
  await run(db,"UPDATE notifications SET status='processada' WHERE tenant_id=? AND status='pendente' AND due<=?",t.id,now());
 }
 await db.batch([
  q(db,"INSERT INTO job_state VALUES ('notifications',?) ON CONFLICT(name) DO UPDATE SET cursor=excluded.cursor",tenants.length===20?tenants.at(-1).id:''),
  q(db,'DELETE FROM sessions WHERE expires<=?',now()),
  q(db,'DELETE FROM login_limits WHERE until_at<=?',now())
 ]);
}
async function state(db,w,u,slug){
 let tr=await currentTenant(db,w,u,slug),t=tr.id;
 let td=tenantData(tr),can=k=>allowed(u,k)&&enabled(td,k);
 if(u&&u.role!=='platform'&&can('notifications'))await syncNotifications(db,t,td);
 let result={tenant:td,role:u?.role||null,user:u?{name:u.email,role:u.role,ref:u.ref_id}:null,permissions:(access[u?.role]||[]).filter(k=>enabled(td,k)),today:day()};
 if(!u){
  let publicFields=['name','slug','address','phone','hours','open','close','days','closedDates','color','accent','description','policy','hero','logo','gallery','active','minNotice','maxDays','cancelHours','assistantEnabled','assistantVoice','assistantWelcome'];
  result.tenant=Object.fromEntries(publicFields.filter(k=>td[k]!==undefined).map(k=>[k,td[k]]));
  result.tenant.assistantEnabled=td.assistantEnabled!==false&&enabled(td,'conversations');
 }
 const queries=[],keys=[];
 const add=(key,sql,...args)=>{keys.push(key);queries.push(q(db,sql,...args))};
 add('processed',"UPDATE notifications SET status='processada' WHERE tenant_id=? AND status='pendente' AND due<=?",t,now());
 let visibleKinds=u?.role==='platform'?[]:['services','professionals','plans','categories'];
 if(u&&u.role!=='platform'){
  for(let k of ['clients','expenses'])if(can(k)||(k==='clients'&&['client','barber'].includes(u.role))||(k==='expenses'&&allowed(u,'finance')))visibleKinds.push(k);
 }
 let entityFilter=visibleKinds.length?'kind IN ('+visibleKinds.map(()=>'?').join(',')+')':'0';
 let entityArgs=[t,...visibleKinds];
 if(u?.role==='client'){entityFilter+=' AND (kind<>\'clients\' OR id=?)';entityArgs.push(u.ref_id)}
 add('entities','SELECT kind,id,data,created_at FROM entities WHERE tenant_id=? AND '+entityFilter+' ORDER BY created_at DESC',...entityArgs);
 if(u&&u.role!=='platform')add('tenants','SELECT * FROM tenants WHERE id=?',t);
 else if(!u)add('tenants','SELECT * FROM tenants WHERE workspace_id=? OR id=?',w,t);
 else add('tenants','SELECT * FROM tenants WHERE workspace_id=?',w);
 if(u?.role==='platform'){
  add('platformConfig',"SELECT e.data FROM entities e JOIN tenants t ON t.id=e.tenant_id WHERE t.workspace_id=? AND t.slug='estudio-fio' AND e.kind='platform' AND e.id='config'",w);
  add('usage',"SELECT t.id,(SELECT COUNT(*) FROM users u WHERE u.tenant_id=t.id AND u.role<>'client') AS users FROM tenants t WHERE t.workspace_id=?",w);
  add('audit',"SELECT a.* FROM audit a JOIN tenants t ON t.id=a.tenant_id WHERE t.workspace_id=? AND a.action IN ('Barbearia criada','Plataforma','Plano da plataforma','Configuração da plataforma') ORDER BY a.created_at DESC LIMIT 100",w);
 }
 if(u&&u.role!=='platform'){
  let sql='SELECT * FROM bookings WHERE tenant_id=?',args=[t];
  if(u.role==='barber'){sql+=' AND pro_id=?';args.push(u.ref_id)}
  if(u.role==='client'){sql+=' AND client_id=?';args.push(u.ref_id)}
  add('bookings',sql+' ORDER BY start DESC LIMIT 1500',...args);
  if(can('agenda')&&u.role!=='client')add('blocks','SELECT * FROM blocks WHERE tenant_id=?'+(u.role==='barber'?' AND pro_id=?':''),...(u.role==='barber'?[t,u.ref_id]:[t]));
  let scoped=u.role==='barber'?' AND pro_id=?':u.role==='client'?' AND client_id=?':'',bind=scoped?[t,u.ref_id]:[t];
  add('sales','SELECT * FROM sales WHERE tenant_id=?'+scoped+' ORDER BY created_at DESC LIMIT 1500',...bind);
  add('reviews','SELECT * FROM reviews WHERE tenant_id=?'+scoped+' ORDER BY created_at DESC LIMIT 100',...bind);
  if(can('subscriptions'))add('subscriptions','SELECT * FROM subscriptions WHERE tenant_id=?'+(u.role==='client'?' AND client_id=?':''),...(u.role==='client'?[t,u.ref_id]:[t]));
  if(can('finance'))add('ledger','SELECT * FROM ledger WHERE tenant_id=? ORDER BY created_at DESC LIMIT 2000',t);
  else if(u.role==='reception')add('ledger',"SELECT * FROM ledger WHERE tenant_id=? AND created_at>=COALESCE((SELECT created_at FROM cash WHERE tenant_id=? AND status='aberto' LIMIT 1),?) ORDER BY created_at DESC LIMIT 300",t,t,now());
  if(can('pos'))add('cash','SELECT * FROM cash WHERE tenant_id=? ORDER BY created_at DESC LIMIT 30',t);
  if(can('commissions'))add('paid','SELECT * FROM commission_payments WHERE tenant_id=?',t);
  if(can('notifications'))add('notifications','SELECT * FROM notifications WHERE tenant_id=?'+(u.role==='client'?' AND client_id=?':'')+' ORDER BY due DESC LIMIT 100',...(u.role==='client'?[t,u.ref_id]:[t]));
  if(can('conversations'))add('conversations','SELECT * FROM conversations WHERE tenant_id=?'+(u.role==='client'?' AND client_id=?':''),...(u.role==='client'?[t,u.ref_id]:[t]));
  if(allowed(u,'audit'))add('audit','SELECT * FROM audit WHERE tenant_id=? ORDER BY created_at DESC LIMIT 100',t);
  if(u.role==='owner')add('users',"SELECT id,email,role,ref_id FROM users WHERE tenant_id=? AND role<>'platform'",t);
 }else if(!u)add('reviews','SELECT rating,comment,reply FROM reviews WHERE tenant_id=? AND public=1 ORDER BY created_at DESC LIMIT 6',t);
 const batches=await db.batch(queries),data=Object.fromEntries(keys.map((key,i)=>[key,batches[i].results||[]]));
 result.entities={};
 for(let row of data.entities){
  let k=row.kind,visible=['services','professionals','plans','categories'].includes(k)||!!(u&&can(k));
  if(u?.role==='platform')visible=false;
  if(!enabled(td,k))visible=false;
  if(u?.role==='barber'&&k==='clients')visible=true;
  if(u?.role==='client'&&k==='clients')visible=row.id===u.ref_id;
  if(allowed(u,'finance')&&k==='expenses')visible=true;
  if(!visible)continue;
  let item={...unpack(row),created:row.created_at};
  if(k==='services'&&!item.image&&['estudio-fio','casa-navalha'].includes(td.slug)&&/^s([0-9]|1[0-4])$/.test(item.id))item.image='/images/service-'+(Number(item.id.slice(1))+1)+'.webp';
  if(k==='clients'&&!item.image&&['estudio-fio','casa-navalha'].includes(td.slug)&&/^c([0-9]|1[0-5])$/.test(item.id))item.image='/images/client-'+Number(item.id.slice(1))+'.webp';
  if(k==='plans'&&!item.image&&['estudio-fio','casa-navalha'].includes(td.slug)&&/^plan[0-3]$/.test(item.id))item.image='/images/service-'+[12,2,14,8][Number(item.id.slice(4))]+'.webp';
  if(k==='services'&&(!u||u.role==='client'||u.role==='reception')){
   delete item.commission;delete item.commissionMode;delete item.commissionValue;
  }
  if(k==='professionals'&&(!u||u.role==='client'||u.role==='reception'))delete item.commission;
  (result.entities[k]??=[]).push(item);
 }
 result.bookings=(data.bookings||[]).map(b=>({...b,services:JSON.parse(b.services)}));
 if(u?.role==='barber'){
  let ids=new Set(result.bookings.map(b=>b.client_id));
  result.entities.clients=(result.entities.clients||[]).filter(c=>ids.has(c.id));
 }
 for(let k of ['blocks','sales','reviews','subscriptions','ledger','cash','paid','notifications','audit','users'])if(data[k])result[k]=data[k];
 if(data.conversations)result.conversations=data.conversations.map(c=>({...c,messages:JSON.parse(c.messages)}));
 result.tenants=(data.tenants||[]).map(r=>{
  let d=tenantData(r);return u?.role==='platform'?{...d,staff:(data.usage||[]).find(x=>x.id===d.id)?.users||0}:{...(u?{id:d.id}:{}),name:d.name,slug:d.slug,active:d.active};
 });
 if(u?.role==='platform')result.platformConfig=data.platformConfig?.[0]?JSON.parse(data.platformConfig[0].data):defaultPlatform();
 return result;
}
async function getServices(db,t,ids){
 if(!Array.isArray(ids)||!ids.length||ids.length>5||new Set(ids).size!==ids.length)fail(400,'Selecione de 1 a 5 serviços diferentes.');
 let ss=[];for(let id of ids){let s=await entity(db,t,'services',clean(id,64));if(!s?.active)fail(400,'Serviço indisponível.');ss.push(s)}return ss;
}
async function scheduleInfo(db,t,b){
 let ss=await getServices(db,t,b.services),pro=await entity(db,t,'professionals',b.pro);
 if(!pro?.active||!b.services.every(s=>pro.services?.includes(s)))fail(400,'Profissional indisponível para o serviço.');
 let start=Number(b.start),mins=ss.reduce((a,s)=>a+s.minutes+(s.buffer||0),0),finish=start+mins*60000;
 if(!Number.isSafeInteger(start)||start%60000!==0||start<now()-60000||start>now()+90*86400000)fail(400,'Data ou horário fora do período permitido.');
 let dt=new Date(start),date=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(dt);
 let v=Object.fromEntries(date.map(p=>[p.type,p.value])),ds=v.year+'-'+v.month+'-'+v.day,tm=at(ds,'00:00');
 let td=JSON.parse((await one(db,'SELECT data FROM tenants WHERE id=?',t)).data);
 if(td.closedDates?.includes(ds))fail(400,'A barbearia estará fechada nesta data.');
 if((!b.walkIn&&start<now()+(td.minNotice??0)*60000)||start>now()+(td.maxDays??90)*86400000)fail(400,'Fora do prazo de agendamento.');
 let weekday=new Date(ds+'T12:00:00Z').getUTCDay(),open=tm+Math.max(pro.startHour??td.open,td.open)*3600000,close=tm+Math.min(pro.endHour??td.close,td.close)*3600000;
 if(!td.days.includes(weekday)||(Array.isArray(pro.days)&&!pro.days.includes(weekday))||start<open||finish>close)fail(400,'Horário fora do expediente.');
 return {start,finish,price:ss.reduce((a,s)=>a+s.price,0),pro};
}
async function book(db,w,u,slug,b,action){
 if(!u||!['owner','manager','reception','client'].includes(u.role))fail(403,'Entre com um perfil autorizado.');
 let tr=await currentTenant(db,w,u,slug),t=tr.id,cl=u.role==='client'?u.ref_id:clean(b.client,80);
 if(!await entity(db,t,'clients',cl))fail(400,'Cliente inválido.');
 if(b.walkIn&&(!['owner','manager','reception'].includes(u.role)||action!=='book'))fail(403,'Atendimento sem reserva restrito à equipe.');
 if(b.walkIn)b.start=Math.floor(now()/60000)*60000;
 let info=await scheduleInfo(db,t,b),id=uid(),credit=b.credit?clean(b.credit,80):null;
 if(u.role==='client'){
  let ss=await getServices(db,t,b.services);
  if(ss.some(s=>s.online===false))fail(403,'Serviço disponível apenas na recepção.');
 }
 if(credit&&!enabled(JSON.parse(tr.data),'subscriptions'))fail(403,'Assinaturas não habilitadas.');
 if(credit){
  let sub=await one(db,'SELECT plan_id FROM subscriptions WHERE tenant_id=? AND id=? AND client_id=?',t,credit,cl);
  let plan=sub?await entity(db,t,'plans',sub.plan_id):null;
  if(!plan||(plan.services?.length&&!b.services.every(id=>plan.services.includes(id))))fail(400,'O plano não cobre os serviços selecionados.');
 }
 if(action==='reschedule'){
  let old=await one(db,'SELECT * FROM bookings WHERE tenant_id=? AND id=?',t,clean(b.id,80));
  if(!old||!['confirmado','pendente'].includes(old.status)||(u.role==='client'&&old.client_id!==u.ref_id))fail(403,'Reserva não pode ser alterada.');
  let hours=JSON.parse(tr.data).cancelHours??2;
  if(u.role==='client'&&old.start-now()<hours*3600000)fail(400,'Prazo de alteração encerrado.');
  id=old.id;credit=old.credit_id;
  if(credit){
   let sub=await one(db,'SELECT plan_id FROM subscriptions WHERE tenant_id=? AND id=?',t,credit),plan=sub?await entity(db,t,'plans',sub.plan_id):null;
   if(!plan||(plan.services?.length&&!b.services.every(id=>plan.services.includes(id))))fail(400,'O plano não cobre os serviços selecionados.');
  }
  let r=await run(db,"UPDATE bookings SET pro_id=?,services=?,start=?,finish=?,price=? WHERE tenant_id=? AND id=? AND status IN ('confirmado','pendente') AND NOT EXISTS(SELECT 1 FROM bookings WHERE tenant_id=? AND pro_id=? AND id<>? AND status NOT IN ('cancelado','falta') AND start<? AND finish>?) AND NOT EXISTS(SELECT 1 FROM blocks WHERE tenant_id=? AND pro_id=? AND start<? AND finish>?)",b.pro,JSON.stringify(b.services),info.start,info.finish,info.price,t,id,t,b.pro,id,info.finish,info.start,t,b.pro,info.finish,info.start);
  if(!r.meta.changes)fail(409,'Este horário acabou de ficar indisponível.');
  await db.batch([audit(db,t,u,'Reagendamento',id),q(db,"UPDATE notifications SET status='invalidado' WHERE tenant_id=? AND booking_id=? AND status='pendente'",t,id)]);
  await scheduleReminders(db,t,cl,id,info.start);
 }else{
  let cond=credit?" AND EXISTS(SELECT 1 FROM subscriptions WHERE tenant_id=? AND id=? AND client_id=? AND status='ativa' AND expires>? AND credits>reserved)":"";
  let extra=credit?[t,credit,cl,now()]:[];
  let jobs=[q(db,"INSERT INTO bookings (tenant_id,id,client_id,pro_id,services,start,finish,price,status,credit_id,notes) SELECT ?,?,?,?,?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM bookings WHERE tenant_id=? AND pro_id=? AND status NOT IN ('cancelado','falta') AND start<? AND finish>?) AND NOT EXISTS(SELECT 1 FROM blocks WHERE tenant_id=? AND pro_id=? AND start<? AND finish>?)"+cond,t,id,cl,b.pro,JSON.stringify(b.services),info.start,info.finish,info.price,b.walkIn?'presente':'confirmado',credit,clean(b.notes),t,b.pro,info.finish,info.start,t,b.pro,info.finish,info.start,...extra)];
  if(credit)jobs.push(q(db,'UPDATE subscriptions SET reserved=reserved+1 WHERE tenant_id=? AND id=? AND EXISTS(SELECT 1 FROM bookings WHERE tenant_id=? AND id=?)',t,credit,t,id));
  jobs.push(q(db,"INSERT INTO notifications SELECT ?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM bookings WHERE tenant_id=? AND id=?)",t,uid(),cl,id,'confirmacao','Agendamento confirmado',now(),'processada',t,id));
  let rules=JSON.parse(tr.data).notificationRules||{};
  for(let [type,lead,rule] of [['lembrete24',86400000,'reminder24'],['lembrete1',3600000,'reminder1']])if(rules[rule]!==false&&info.start-lead>now())
   jobs.push(q(db,"INSERT INTO notifications SELECT ?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM bookings WHERE tenant_id=? AND id=?)",t,uid(),cl,id,type,'Lembrete de atendimento',info.start-lead,'pendente',t,id));
  jobs.push(audit(db,t,u,'Agendamento',id));
  let r=await db.batch(jobs);if(!r[0].meta.changes)fail(409,'Horário ocupado ou crédito indisponível.');
 }
 return {ok:true,id};
}
async function availability(db,t,b){
 let ss=await getServices(db,t,b.services),p=await entity(db,t,'professionals',b.pro);
 if(!p?.active||!b.services.every(x=>p.services?.includes(x)))return [];
 let date=clean(b.date,10);if(!/^\d{4}-\d\d-\d\d$/.test(date))fail(400,'Data inválida.');
 let td=JSON.parse((await one(db,'SELECT data FROM tenants WHERE id=?',t)).data);
 if(td.closedDates?.includes(date))return [];
 let weekday=new Date(date+'T12:00:00Z').getUTCDay();
 if(!td.days.includes(weekday)||(Array.isArray(p.days)&&!p.days.includes(weekday)))return [];
 let start=at(date,'00:00'),end=start+86400000,dur=ss.reduce((a,s)=>a+s.minutes+(s.buffer||0),0)*60000;
 let busy=await all(db,"SELECT start,finish FROM bookings WHERE tenant_id=? AND pro_id=? AND start<? AND finish>? AND status NOT IN ('cancelado','falta') UNION ALL SELECT start,finish FROM blocks WHERE tenant_id=? AND pro_id=? AND start<? AND finish>?",t,b.pro,end,start,t,b.pro,end,start);
 let open=start+Math.max(p.startHour??td.open,td.open)*3600000,close=start+Math.min(p.endHour??td.close,td.close)*3600000,out=[];
 let step=Math.max(5,Math.min(120,td.slotMinutes||30))*60000;
 for(let s=open;s+dur<=close;s+=step)if(s>now()+(td.minNotice||0)*60000&&s<=now()+(td.maxDays??90)*86400000&&!busy.some(x=>x.start<s+dur&&x.finish>s))out.push(s);
 return out;
}
async function transition(db,w,u,slug,b){
 if(!u)fail(401,'Entre para continuar.');
 let tr=await currentTenant(db,w,u,slug),t=tr.id,id=clean(b.id,80),old=await one(db,'SELECT * FROM bookings WHERE tenant_id=? AND id=?',t,id);
 if(!old)fail(404,'Agendamento não encontrado.');
 if(u.role==='client'&&(old.client_id!==u.ref_id||b.status!=='cancelado'||old.start-now()<(JSON.parse(tr.data).cancelHours??2)*3600000))fail(403,'Alteração não permitida.');
 if(u.role==='barber'&&(old.pro_id!==u.ref_id||!['em_atendimento','concluido'].includes(b.status)))fail(403,'Alteração não permitida.');
 if(!['owner','manager','reception','barber','client'].includes(u.role))fail(403,'Acesso negado.');
 let moves={confirmado:['presente','cancelado','falta'],pendente:['confirmado','cancelado'],presente:['em_atendimento','cancelado'],em_atendimento:['concluido']};
 if(!moves[old.status]?.includes(b.status))fail(409,'Transição de estado inválida.');
 let jobs=[q(db,'UPDATE bookings SET status=? WHERE tenant_id=? AND id=? AND status=?',b.status,t,id,old.status),audit(db,t,u,'Estado do atendimento',id+' '+b.status)];
 if(b.status==='concluido'&&old.credit_id){
  let sub=await one(db,'SELECT * FROM subscriptions WHERE tenant_id=? AND id=?',t,old.credit_id);
  if(!sub||sub.reserved<1||sub.credits<1)fail(409,'Crédito reservado indisponível.');
  let pro=await entity(db,t,'professionals',old.pro_id),plan=await entity(db,t,'plans',sub.plan_id);
  let reference=plan?Math.round(plan.price/Math.max(1,plan.credits)):old.price;
  let sale=uid(),ts=now(),comm=await commissionFor(db,t,old,pro,reference);
  jobs.push(q(db,"INSERT INTO sales SELECT ?,?,?,?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM bookings WHERE tenant_id=? AND id=? AND status='concluido') AND NOT EXISTS(SELECT 1 FROM sales WHERE tenant_id=? AND booking_id=?)",t,sale,id,old.client_id,old.pro_id,old.price,0,0,comm,JSON.stringify([{method:'Assinatura',amount:0}]),ts,t,id,t,id));
  jobs.push(q(db,'UPDATE subscriptions SET credits=credits-1,reserved=reserved-1 WHERE tenant_id=? AND id=? AND EXISTS(SELECT 1 FROM sales WHERE tenant_id=? AND id=?)',t,old.credit_id,t,sale));
 }
 if(['cancelado','falta'].includes(b.status)&&old.credit_id)jobs.push(q(db,'UPDATE subscriptions SET reserved=MAX(0,reserved-1) WHERE tenant_id=? AND id=?',t,old.credit_id));
 if(b.status==='cancelado')jobs.push(q(db,"UPDATE notifications SET status='invalidado' WHERE tenant_id=? AND booking_id=? AND status='pendente'",t,id));
 if(b.status==='cancelado'||b.status==='concluido')jobs.push(q(db,'INSERT INTO notifications VALUES (?,?,?,?,?,?,?,?)',t,uid(),old.client_id,id,b.status==='cancelado'?'cancelamento':'avaliacao',b.status==='cancelado'?'Agendamento cancelado':'Avalie seu atendimento',now(),'processada'));
 let result=await db.batch(jobs);if(!result[0].meta.changes)fail(409,'O atendimento já foi alterado.');return {ok:true};
}
async function addServices(db,w,u,slug,b){
 if(!u||!['owner','manager','reception','barber'].includes(u.role))fail(403,'Acesso negado.');
 let tr=await currentTenant(db,w,u,slug),t=tr.id,id=clean(b.id,80);
 let old=await one(db,'SELECT * FROM bookings WHERE tenant_id=? AND id=?',t,id);
 if(!old||!['presente','em_atendimento'].includes(old.status)||(u.role==='barber'&&old.pro_id!==u.ref_id))fail(403,'Comanda indisponível.');
 let ids=JSON.parse(old.services),extra=await getServices(db,t,b.services);
 if(b.services.some(s=>ids.includes(s)))fail(400,'Serviço já incluído.');
 let pro=await entity(db,t,'professionals',old.pro_id);
 if(!b.services.every(s=>pro?.services?.includes(s)))fail(400,'Profissional indisponível para o serviço.');
 let finish=old.finish+extra.reduce((a,s)=>a+s.minutes+(s.buffer||0),0)*60000,price=old.price+extra.reduce((a,s)=>a+s.price,0);
 let td=JSON.parse(tr.data),local=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(old.start));
 let v=Object.fromEntries(local.map(p=>[p.type,p.value])),mid=at(v.year+'-'+v.month+'-'+v.day,'00:00');
 if(finish>mid+Math.min(td.close,pro.endHour??td.close)*3600000)fail(409,'A comanda ultrapassa o expediente.');
 let r=await run(db,"UPDATE bookings SET services=?,finish=?,price=? WHERE tenant_id=? AND id=? AND finish=? AND status IN ('presente','em_atendimento') AND NOT EXISTS(SELECT 1 FROM bookings WHERE tenant_id=? AND pro_id=? AND id<>? AND status NOT IN ('cancelado','falta') AND start<? AND finish>?) AND NOT EXISTS(SELECT 1 FROM blocks WHERE tenant_id=? AND pro_id=? AND start<? AND finish>?)",JSON.stringify([...ids,...b.services]),finish,price,t,id,old.finish,t,old.pro_id,id,finish,old.start,t,old.pro_id,finish,old.start);
 if(!r.meta.changes)fail(409,'Não há tempo disponível para os serviços adicionais.');
 await audit(db,t,u,'Serviços adicionais',id).run();return {ok:true};
}
async function scheduleReminders(db,t,client,id,start){
 let jobs=[q(db,'INSERT INTO notifications VALUES (?,?,?,?,?,?,?,?)',t,uid(),client,id,'reagendamento','Agendamento alterado',now(),'processada')];
 let tenant=await one(db,'SELECT data FROM tenants WHERE id=?',t),rules=JSON.parse(tenant.data).notificationRules||{};
 for(let [type,lead,rule] of [['lembrete24',86400000,'reminder24'],['lembrete1',3600000,'reminder1']])if(rules[rule]!==false&&start-lead>now())
  jobs.push(q(db,'INSERT INTO notifications VALUES (?,?,?,?,?,?,?,?)',t,uid(),client,id,type,'Lembrete de atendimento',start-lead,'pendente'));
 await db.batch(jobs);
}
async function bookSeries(db,w,u,slug,b){
 if(!u||!['owner','manager','reception'].includes(u.role))fail(403,'Recorrência disponível para a equipe autorizada.');
 let count=Number(b.count),weeks=Number(b.weeks||1);
 if(!Number.isInteger(count)||count<2||count>4||!Number.isInteger(weeks)||weeks<1||weeks>4)fail(400,'Recorrência inválida.');
 let created=[],skipped=[];
 for(let i=0;i<count;i++){
  let start=Number(b.start)+i*weeks*7*86400000;
  try{let r=await book(db,w,u,slug,{...b,start},'book');created.push({id:r.id,start})}
  catch(e){if(!(e instanceof Fault))throw e;skipped.push({start,reason:e.message})}
 }
 if(!created.length)fail(409,'Nenhum horário disponível para a série.');
 return {ok:true,created,skipped};
}
async function commissionFor(db,t,book,pro,total){
 let ids=Array.isArray(book.services)?book.services:JSON.parse(book.services),items=[];
 for(let id of ids){let s=await entity(db,t,'services',id);if(s)items.push(s)}
 if(!items.length)return Math.round(total*(pro?.commission??40)/100);
 let base=items.reduce((a,s)=>a+s.price,0);
 return Math.round(items.reduce((a,s)=>{
  if(s.commissionMode==='fixo')return a+(s.commissionValue||0);
  let percent=s.commissionMode==='percentual'?s.commissionValue:(pro?.commission??40);
  return a+(base?total*s.price/base:0)*percent/100;
 },0));
}
async function checkout(db,w,u,slug,b){
 need(u,'pos');let tr=await currentTenant(db,w,u,slug),t=tr.id,id=clean(b.booking,80),book=await one(db,'SELECT * FROM bookings WHERE tenant_id=? AND id=?',t,id);
 if(!book||book.status!=='concluido')fail(400,'Conclua o atendimento antes de receber.');
 if(await one(db,'SELECT id FROM sales WHERE tenant_id=? AND booking_id=?',t,id))fail(409,'Comanda já quitada.');
 let cash=await one(db,"SELECT id FROM cash WHERE tenant_id=? AND status='aberto'",t);if(!cash)fail(400,'Abra o caixa antes de receber.');
 let discount=money(b.discount||0),credit=!!book.credit_id;
 if(discount&& !['owner','manager'].includes(u.role))fail(403,'Desconto exige gerente ou proprietário.');
 let total=credit?0:book.price-discount;if(total<0)fail(400,'Desconto maior que o valor.');
 let payments=credit?[{method:'Assinatura',amount:0}]:b.payments;
 if(!Array.isArray(payments)||!payments.length||payments.length>4||payments.some(p=>!['Pix','Crédito','Débito','Dinheiro'].includes(p.method)||!Number.isSafeInteger(p.amount)||p.amount<0)||(!credit&&payments.reduce((a,p)=>a+p.amount,0)!==total))fail(400,'Os pagamentos precisam somar o valor final.');
 let pro=await entity(db,t,'professionals',book.pro_id),commission=await commissionFor(db,t,book,pro,credit?book.price:total),sale=uid(),ts=now();
 let jobs=[q(db,'INSERT INTO sales VALUES (?,?,?,?,?,?,?,?,?,?,?)',t,sale,id,book.client_id,book.pro_id,book.price,discount,total,commission,JSON.stringify(payments),ts)];
 if(!credit)for(let i=0;i<payments.length;i++)jobs.push(q(db,'INSERT INTO ledger VALUES (?,?,?,?,?,?,?,?)',t,uid(),'sale:'+id+':'+i,'receita','Serviços',payments[i].amount,payments[i].method,ts));
 if(credit)jobs.push(q(db,'UPDATE subscriptions SET credits=credits-1,reserved=MAX(0,reserved-1) WHERE tenant_id=? AND id=? AND reserved>0 AND credits>0',t,book.credit_id));
 jobs.push(audit(db,t,u,'Pagamento',id));await db.batch(jobs);return {ok:true,id:sale};
}
async function mutateEntity(db,w,u,slug,b){
 let k=clean(b.kind,40);if(!kinds.includes(k)||k==='users')fail(400,'Tipo de cadastro inválido.');
 const perm={clients:'clients',professionals:'professionals',services:'services',categories:'services',plans:'plans',expenses:'finance'}[k];
 need(u,perm);
 if(['barber','client','reception'].includes(u.role)&&!(u.role==='reception'&&k==='clients'))fail(403,'Cadastro restrito.');
 let tr=await currentTenant(db,w,u,slug),t=tr.id,id=b.id?clean(b.id,80):uid(),old=b.id?await entity(db,t,k,id):null;
 if(b.id&&!old)fail(404,'Cadastro não encontrado.');
 let d=b.data||{},v={name:str(d.name),active:d.active!==false};
 if(k==='clients'){Object.assign(v,{phone:clean(d.phone,30),email:clean(d.email,120),birth:clean(d.birth,10),preferred:clean(d.preferred,80),origin:clean(d.origin,40)||'Cadastro',notes:clean(d.notes,800)})}
 if(k==='services'){
  let m=Number(d.minutes),buffer=Number(d.buffer||0),mode=['profissional','percentual','fixo'].includes(d.commissionMode)?d.commissionMode:'profissional',value=Number(d.commissionValue||0);
  if(!Number.isInteger(m)||m<5||m>240||!Number.isInteger(buffer)||buffer<0||buffer>120)fail(400,'Duração inválida.');
  if(mode==='fixo')value=money(value);else if(!Number.isFinite(value)||value<0||value>100)fail(400,'Comissão inválida.');
  Object.assign(v,{price:money(d.price),minutes:m,buffer,category:clean(d.category,60)||'Cortes',description:clean(d.description,400),commissionMode:mode,commissionValue:value,online:d.online!==false,image:old?.image||''});
 }
 if(k==='professionals'){
  let pc=Number(d.commission),start=Number(d.startHour??9),end=Number(d.endHour??19),days=Array.isArray(d.days)?d.days:old?.days;
  if(!Number.isFinite(pc)||pc<0||pc>100||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>24||end<=start)fail(400,'Horário ou comissão inválidos.');
  if(days&&(!days.length||days.some(n=>!Number.isInteger(n)||n<0||n>6)))fail(400,'Dias inválidos.');
  let serv=Array.isArray(d.services)?d.services:old?.services||[];for(let s of serv)if(!await entity(db,t,'services',s))fail(400,'Serviço inválido.');
  Object.assign(v,{specialty:clean(d.specialty,100),commission:pc,services:serv,startHour:start,endHour:end,...(days?{days}:{}),image:old?.image||''});
 }
 if(k==='plans'){
  let services=Array.isArray(d.services)?d.services:old?.services||[];for(let s of services)if(!await entity(db,t,'services',s))fail(400,'Serviço inválido.');
  Object.assign(v,{price:money(d.price),credits:Math.max(1,Math.min(100,Math.floor(Number(d.credits)||1))),days:Math.max(1,Math.min(365,Math.floor(Number(d.days)||30))),description:clean(d.description,400),services});
 }
 if(k==='expenses')Object.assign(v,{amount:money(d.amount),category:clean(d.category,80)||'Operação',due:clean(d.due,10),status:old?.status||'pendente',method:clean(d.method,30)||'Pix'});
 if(['clients','professionals','services'].includes(k)){
  if(d.image!=null)v.image=d.image?imageData(d.image):'';
  else if(old?.image)v.image=old.image;
 }
 if(b.remove){if(k==='expenses'&&old.status==='pago')fail(409,'Despesa paga não pode ser excluída.');v={...old,active:false}}
 let jobs=[q(db,'INSERT INTO entities (tenant_id,kind,id,data,created_at) VALUES (?,?,?,?,?) ON CONFLICT(tenant_id,kind,id) DO UPDATE SET data=excluded.data',t,k,id,JSON.stringify(v),now()),audit(db,t,u,b.remove?'Inativação':old?'Edição':'Cadastro',k+' '+id)];
 await db.batch(jobs);return {ok:true,id};
}
async function otherAction(db,w,u,slug,b){
 if(!u)fail(401,'Entre para continuar.');
 let tr=await currentTenant(db,w,u,slug),t=tr.id,action=b.action;
 if(action==='settings'){
  need(u,'settings');let d=JSON.parse(tr.data);
  for(let k of ['name','address','phone','description','policy','hours'])if(b[k]!=null)d[k]=str(b[k],k==='description'?400:140);
  for(let k of ['color','accent'])if(b[k]!=null){if(!/^#[0-9a-fA-F]{6}$/.test(b[k]))fail(400,'Cor inválida.');d[k]=b[k]}
  for(let k of ['open','close','slotMinutes','minNotice','maxDays','cancelHours'])if(b[k]!=null){
   let n=Number(b[k]),limits={open:[0,23],close:[1,24],slotMinutes:[5,120],minNotice:[0,1440],maxDays:[1,90],cancelHours:[0,72]}[k];
   if(!Number.isInteger(n)||n<limits[0]||n>limits[1])fail(400,'Configuração de horário inválida.');d[k]=n;
  }
  if(d.open>=d.close)fail(400,'O fechamento deve ocorrer após a abertura.');
  if(b.days!=null){if(!Array.isArray(b.days)||!b.days.length||b.days.some(n=>!Number.isInteger(n)||n<0||n>6))fail(400,'Selecione os dias de funcionamento.');d.days=[...new Set(b.days)]}
  if(b.closedDates!=null){
   if(!Array.isArray(b.closedDates)||b.closedDates.length>100||b.closedDates.some(v=>typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v+'T12:00:00Z'))||new Date(v+'T12:00:00Z').toISOString().slice(0,10)!==v))fail(400,'Data especial inválida.');
   d.closedDates=[...new Set(b.closedDates)].sort();
  }
  for(let k of ['logo','hero'])if(b[k]!=null){
   if(b[k]===''){d[k]=k==='hero'?'/images/hero.webp':'';continue}
   d[k]=k==='logo'?logoData(b[k]):imageData(b[k]);
  }
  if(b.gallery!=null){if(!Array.isArray(b.gallery)||b.gallery.length>4)fail(400,'Use até quatro imagens na galeria.');d.gallery=b.gallery.map(imageData)}
  if(JSON.stringify(d).length>1800000)fail(400,'Reduza o tamanho total das imagens da barbearia.');
  for(let k of ['whatsapp','social','assistantWelcome'])if(b[k]!=null)d[k]=clean(b[k],140);
  for(let k of ['assistantEnabled','assistantVoice'])if(b[k]!=null){if(typeof b[k]!=='boolean')fail(400,'Configuração inválida.');d[k]=b[k]}
  if(b.notificationRules!=null){
   let keys=['reminder24','reminder1','birthday','inactive','subscription','credits'];
   if(typeof b.notificationRules!=='object'||keys.some(k=>typeof b.notificationRules[k]!=='boolean'))fail(400,'Configuração de notificações inválida.');
   d.notificationRules=Object.fromEntries(keys.map(k=>[k,b.notificationRules[k]]));
  }
  let jobs=[q(db,'UPDATE tenants SET data=? WHERE id=?',JSON.stringify(d),t),audit(db,t,u,'Configurações','Identidade da barbearia')];
  if(b.notificationRules)for(let [rule,type] of [['reminder24','lembrete24'],['reminder1','lembrete1']])if(!d.notificationRules[rule])
   jobs.push(q(db,"UPDATE notifications SET status='invalidado' WHERE tenant_id=? AND type=? AND status='pendente'",t,type));
  await db.batch(jobs);return {ok:true};
 }
 if(action==='profile'){
  if(u.role!=='client')fail(403,'Acesso negado.');
  let old=await entity(db,t,'clients',u.ref_id);if(!old)fail(404,'Cadastro não encontrado.');
  let d={...old,name:str(b.name),phone:clean(b.phone,30),birth:clean(b.birth,10),preferred:clean(b.preferred,80)};
  await db.batch([q(db,"UPDATE entities SET data=? WHERE tenant_id=? AND kind='clients' AND id=?",JSON.stringify(d),t,u.ref_id),audit(db,t,u,'Perfil atualizado',u.ref_id)]);return {ok:true};
 }
 if(action==='platform'){
  need(u,'platform');let target=await tenantFor(db,w,clean(b.target,80));if(!target)fail(404,'Barbearia inexistente.');
  let d=JSON.parse(target.data);d.active=!!b.active;
  await db.batch([q(db,'UPDATE tenants SET data=? WHERE id=?',JSON.stringify(d),target.id),audit(db,target.id,u,'Plataforma',d.active?'Ativação':'Suspensão')]);return {ok:true};
 }
 if(action==='platform-config'){
  need(u,'platform');let root=await tenantFor(db,w,'estudio-fio');
  let trialDays=Number(b.trialDays);
  if(!Number.isInteger(trialDays)||trialDays<1||trialDays>365||!Array.isArray(b.plans)||b.plans.length!==2)fail(400,'Configuração inválida.');
  let plans=b.plans.map((p,i)=>{
   let id=['essencial','studio'][i],limit=Number(p.userLimit);
   if(!Number.isInteger(limit)||limit<1||limit>500||!Array.isArray(p.features)||p.features.some(k=>!features.includes(k)))fail(400,'Limites inválidos.');
   return {id,name:str(p.name,60),price:money(p.price),userLimit:limit,features:[...new Set(p.features)]};
  });
  await db.batch([q(db,"INSERT INTO entities VALUES (?,'platform','config',?,?) ON CONFLICT(tenant_id,kind,id) DO UPDATE SET data=excluded.data",root.id,JSON.stringify({trialDays,plans}),now()),audit(db,root.id,u,'Configuração da plataforma','Planos e limites')]);return {ok:true};
 }
 if(action==='platform-assign'){
  need(u,'platform');let target=await tenantFor(db,w,clean(b.target,80)),root=await tenantFor(db,w,'estudio-fio');
  if(!target)fail(404,'Barbearia inexistente.');
  let row=await one(db,"SELECT data FROM entities WHERE tenant_id=? AND kind='platform' AND id='config'",root.id);
  let config=row?JSON.parse(row.data):defaultPlatform(),plan=config.plans.find(p=>p.id===b.plan);
  if(!plan)fail(400,'Plano inválido.');
  let d=JSON.parse(target.data);Object.assign(d,{platformPlan:plan.id,userLimit:plan.userLimit,features:plan.features});
  await db.batch([q(db,'UPDATE tenants SET data=? WHERE id=?',JSON.stringify(d),target.id),audit(db,target.id,u,'Plano da plataforma',plan.name)]);return {ok:true};
 }
 if(action==='block'){
  need(u,'agenda');if(u.role==='client')fail(403,'Acesso negado.');
  let pro= u.role==='barber'?u.ref_id:clean(b.pro,80),p=await entity(db,t,'professionals',pro);
  let start=Number(b.start),finish=Number(b.finish);if(!p||!Number.isSafeInteger(start)||!Number.isSafeInteger(finish)||finish<=start||finish-start>86400000*7)fail(400,'Bloqueio inválido.');
  let r=await run(db,"INSERT INTO blocks SELECT ?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM bookings WHERE tenant_id=? AND pro_id=? AND start<? AND finish>? AND status NOT IN ('cancelado','falta'))",t,uid(),pro,start,finish,str(b.reason),t,pro,finish,start);
  if(!r.meta.changes)fail(409,'Há atendimento no intervalo.');await run(db,'INSERT INTO audit VALUES (?,?,?,?,?,?)',t,uid(),u.email,'Bloqueio',pro,now());return {ok:true};
 }
 if(action==='unblock'){
  need(u,'agenda');if(u.role==='client')fail(403,'Acesso negado.');
  let b0=await one(db,'SELECT * FROM blocks WHERE tenant_id=? AND id=?',t,clean(b.id,80));if(!b0||(u.role==='barber'&&b0.pro_id!==u.ref_id))fail(403,'Acesso negado.');
  await db.batch([q(db,'DELETE FROM blocks WHERE tenant_id=? AND id=?',t,b0.id),audit(db,t,u,'Liberação de horário',b0.id)]);return {ok:true};
 }
 if(action==='cash-open'){
  need(u,'pos');let id=uid();await db.batch([q(db,'INSERT INTO cash VALUES (?,?,?,?,?,?,?,?,?,?)',t,id,u.email,money(b.amount),null,null,'aberto',now(),null,clean(b.notes)),audit(db,t,u,'Abertura de caixa',id)]);return {ok:true};
 }
 if(action==='cash-close'){
  need(u,'pos');let c=await one(db,"SELECT * FROM cash WHERE tenant_id=? AND status='aberto'",t);if(!c)fail(400,'Nenhum caixa aberto.');
  let sums=await one(db,"SELECT COALESCE(SUM(CASE WHEN type='receita' THEN amount ELSE -amount END),0) AS total FROM ledger WHERE tenant_id=? AND method='Dinheiro' AND created_at>=?",t,c.created_at);
  await db.batch([q(db,"UPDATE cash SET status='fechado',counted=?,expected=?,closed_at=?,notes=? WHERE tenant_id=? AND id=? AND status='aberto'",money(b.amount),c.opening+sums.total,now(),clean(b.notes),t,c.id),audit(db,t,u,'Fechamento de caixa',c.id)]);return {ok:true};
 }
 if(action==='movement'){
  need(u,'pos');let c=await one(db,"SELECT id FROM cash WHERE tenant_id=? AND status='aberto'",t);if(!c)fail(400,'Abra o caixa primeiro.');
  let type=b.type==='receita'?'receita':'despesa',id=uid();await db.batch([q(db,'INSERT INTO ledger VALUES (?,?,?,?,?,?,?,?)',t,id,'manual:'+id,type,str(b.category),money(b.amount),['Dinheiro','Pix','Crédito','Débito'].includes(b.method)?b.method:'Dinheiro',now()),audit(db,t,u,'Movimentação',id)]);return {ok:true};
 }
 if(action==='expense-pay'){
  need(u,'finance');let id=clean(b.id,80),d=await entity(db,t,'expenses',id);if(!d||d.status==='pago'||d.active===false)fail(409,'Despesa indisponível.');
  d.status='pago';await db.batch([q(db,"UPDATE entities SET data=? WHERE tenant_id=? AND kind='expenses' AND id=? AND json_extract(data,'$.status')='pendente'",JSON.stringify(d),t,id),q(db,'INSERT INTO ledger VALUES (?,?,?,?,?,?,?,?)',t,uid(),'expense:'+id,'despesa',d.category,d.amount,d.method,now()),audit(db,t,u,'Despesa paga',id)]);return {ok:true};
 }
 if(action==='commission-pay'){
  need(u,'commissions');let s=await one(db,'SELECT id FROM sales WHERE tenant_id=? AND id=?',t,clean(b.id,80));if(!s||u.role==='barber')fail(403,'Acesso negado.');
  await db.batch([q(db,'INSERT INTO commission_payments VALUES (?,?,?,?)',t,s.id,now(),u.email),audit(db,t,u,'Comissão paga',s.id)]);return {ok:true};
 }
 if(action==='subscription'){
  if(!allowed(u,'subscriptions')||u.role==='client')fail(403,'Acesso negado.');
  let mode=b.mode,id=clean(b.id,80),sub=id?await one(db,'SELECT * FROM subscriptions WHERE tenant_id=? AND id=?',t,id):null;
  if(mode==='create'){
   let cl=clean(b.client,80),pl=await entity(db,t,'plans',clean(b.plan,80));if(!pl?.active||!await entity(db,t,'clients',cl))fail(400,'Plano ou cliente inválido.');
   id=uid();await db.batch([q(db,'INSERT INTO subscriptions VALUES (?,?,?,?,?,?,?,?)',t,id,cl,b.plan,pl.credits,0,now()+pl.days*86400000,'ativa'),q(db,'INSERT INTO ledger VALUES (?,?,?,?,?,?,?,?)',t,uid(),'subscription:'+id,'receita','Assinaturas',pl.price,'Pix',now()),audit(db,t,u,'Assinatura ativada',id)]);return {ok:true};
  }
  if(!sub)fail(404,'Assinatura não encontrada.');
  if(mode==='renew'){
   let pl=await entity(db,t,'plans',sub.plan_id);if(!pl)fail(400,'Plano indisponível.');
   let cycle=uid(),ts=now(),expires=Math.max(ts,sub.expires)+pl.days*86400000;
   let result=await db.batch([q(db,"UPDATE subscriptions SET credits=?,reserved=0,expires=?,status='ativa' WHERE tenant_id=? AND id=? AND reserved=0 AND expires=?",pl.credits,expires,t,id,sub.expires),q(db,"INSERT INTO ledger SELECT ?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM subscriptions WHERE tenant_id=? AND id=? AND expires=?)",t,uid(),'renew:'+cycle,'receita','Assinaturas',pl.price,'Pix',ts,t,id,expires),q(db,"INSERT INTO notifications SELECT ?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM subscriptions WHERE tenant_id=? AND id=? AND expires=?)",t,'renewal:'+cycle,sub.client_id,null,'renovacao','Assinatura renovada.',ts,'processada',t,id,expires),audit(db,t,u,'Renovação',id)]);
   if(!result[0].meta.changes)fail(409,'Assinatura alterada ou com créditos reservados.');return {ok:true};
  }
  if(!['suspensa','cancelada'].includes(mode))fail(400,'Estado inválido.');
  await db.batch([q(db,'UPDATE subscriptions SET status=? WHERE tenant_id=? AND id=?',mode,t,id),audit(db,t,u,'Assinatura',mode)]);return {ok:true};
 }
 if(action==='review'){
  need(u,'reviews');let b0=await one(db,'SELECT * FROM bookings WHERE tenant_id=? AND id=?',t,clean(b.booking,80));
  if(!b0||b0.status!=='concluido'||(u.role==='client'&&b0.client_id!==u.ref_id)||u.role!=='client')fail(403,'Avaliação não autorizada.');
  let rating=Number(b.rating);if(!Number.isInteger(rating)||rating<1||rating>5)fail(400,'Nota inválida.');
  let reviewId=uid(),ts=now(),jobs=[q(db,'INSERT INTO reviews VALUES (?,?,?,?,?,?,?,?,?,?)',t,reviewId,b0.id,b0.client_id,b0.pro_id,rating,clean(b.comment,800),b.public?1:0,'',ts)];
  if(rating<=2)jobs.push(q(db,'INSERT INTO notifications VALUES (?,?,?,?,?,?,?,?)',t,'review:'+reviewId,null,b0.id,'avaliacao_negativa','Uma avaliação recebeu nota '+rating+'.',ts,'processada'));
  await db.batch(jobs);return {ok:true};
 }
 if(action==='review-reply'){
  need(u,'reviews');if(u.role==='client'||u.role==='barber')fail(403,'Acesso negado.');
  await db.batch([q(db,'UPDATE reviews SET reply=? WHERE tenant_id=? AND id=?',str(b.reply,800),t,clean(b.id,80)),audit(db,t,u,'Resposta à avaliação',b.id)]);return {ok:true};
 }
 if(action==='notifications'){
  need(u,'notifications');if(u.role==='client')fail(403,'Acesso negado.');let jobs=[];
  if(b.id)jobs.push(q(db,"UPDATE notifications SET status='processada' WHERE tenant_id=? AND id=? AND due<=? AND status IN ('pendente','falha')",t,clean(b.id,80),now()));
  else {
   jobs.push(q(db,"UPDATE notifications SET status='processada' WHERE tenant_id=? AND due<=? AND status IN ('pendente','falha')",t,now()));
  }
  if(jobs.length)await db.batch(jobs);return {ok:true};
 }
 if(action==='chat'){
  need(u,'conversations');
  if(JSON.parse(tr.data).assistantEnabled===false&&u.role==='client')fail(403,'Assistente desativado.');
  let id=b.id?clean(b.id,80):uid(),existing=b.id?await one(db,'SELECT * FROM conversations WHERE tenant_id=? AND id=?',t,id):null;
  if(b.id&&!existing)fail(404,'Conversa não encontrada.');
  if(u.role==='client'&&existing&&existing.client_id!==u.ref_id)fail(403,'Acesso negado.');
  let messages=existing?JSON.parse(existing.messages):[],mode=existing?.mode||(u.role==='client'?'guiado':'humano');
  let recipient=existing?.client_id||(u.role==='client'?u.ref_id:clean(b.client,80));
  if(!existing&&u.role!=='client'&&!await entity(db,t,'clients',recipient))fail(400,'Selecione um cliente para iniciar a conversa.');
  let last=messages.at(-1);
  if(b.take){
   if(u.role==='client'||!existing)fail(403,'Acesso negado.');
   await db.batch([q(db,"UPDATE conversations SET mode='humano',updated_at=? WHERE tenant_id=? AND id=?",now(),t,id),audit(db,t,u,'Atendimento assumido',id)]);
   return {ok:true,id};
  }
  if(b.choose!=null){
   if(u.role!=='client'||mode!=='guiado'||last?.from!=='Assistente')fail(403,'Seleção indisponível.');
   messages.push(chooseAssistant(last,b.choose));
  }else if(b.confirm){
   if(u.role!=='client'||mode!=='guiado'||last?.from!=='Assistente'||!last.proposal)fail(403,'Confirmação indisponível.');
   let p=last.proposal,result;
   if(p.kind==='book'||p.kind==='reschedule')result=await book(db,w,u,slug,{...p,client:u.ref_id},p.kind);
   else if(p.kind==='cancel')result=await transition(db,w,u,slug,{id:p.id,status:'cancelado'});
   else fail(400,'Operação inválida.');
   messages.push({from:'Assistente',text:p.kind==='cancel'?'Reserva cancelada.':p.kind==='reschedule'?'Reserva reagendada.':'Agendamento confirmado.',time:now()});
  }else{
   let msg=str(b.message,700);
   messages.push({from:u.role==='client'?'Cliente':'Equipe',text:msg,time:now()});
   if(u.role!=='client')mode='humano';
   if(mode==='guiado'){
    let reply=await guidedReply(db,tr,u,msg,messages.slice(0,-1));mode=reply.mode||mode;
    messages.push({from:'Assistente',...reply,time:now()});
   }
  }
  await run(db,'INSERT INTO conversations VALUES (?,?,?,?,?,?) ON CONFLICT(tenant_id,id) DO UPDATE SET mode=excluded.mode,messages=excluded.messages,updated_at=excluded.updated_at',t,id,recipient,mode,JSON.stringify(messages.slice(-80)),now());
  return {ok:true,id};
 }
 fail(400,'Ação desconhecida.');
}
async function authenticate(db,w,b){
 let tr=await tenantFor(db,w,clean(b.slug,80));if(!tr)fail(401,'Credenciais inválidas.');
 let limit=await one(db,'SELECT * FROM login_limits WHERE workspace_id=?',w);
 if(limit&&limit.until_at>now()&&limit.attempts>=12)fail(429,'Muitas tentativas. Aguarde 10 minutos.');
 let user=await one(db,'SELECT * FROM users WHERE tenant_id=? AND lower(email)=?',tr.id,clean(b.email,120).toLowerCase());
 let good=user&&typeof b.password==='string'&&b.password.length<=200&&(await passwordHash(b.password,user.salt))===user.password_hash;
 if(!good){await run(db,'INSERT INTO login_limits VALUES (?,?,?) ON CONFLICT(workspace_id) DO UPDATE SET attempts=CASE WHEN until_at<? THEN 1 ELSE attempts+1 END, until_at=CASE WHEN until_at<? THEN excluded.until_at ELSE until_at END',w,1,now()+600000,now(),now());fail(401,'Credenciais inválidas.');}
 if(!JSON.parse(tr.data).active&&user.role!=='platform')fail(403,'Barbearia suspensa.');
 let raw=token();await db.batch([q(db,'INSERT INTO sessions VALUES (?,?,?,?)',await hash(raw),tr.workspace_id,user.id,now()+8*3600000),q(db,'DELETE FROM login_limits WHERE workspace_id=?',w)]);
 return {raw,user};
}
// Each visitor owns an isolated, synthetic workspace. Quick access is limited
// to the original seeded accounts, and never grants access to provisioned shops.
async function demoAccess(db,w,b){
 let role=clean(b.role,30),slug=clean(b.slug,80);
 if(!access[role]||!['estudio-fio','casa-navalha'].includes(slug))fail(403,'Acesso rápido indisponível.');
 let tr=await tenantFor(db,w,slug);
 if(!tr||!JSON.parse(tr.data).active)fail(403,'Barbearia indisponível.');
 let user=await one(db,'SELECT * FROM users WHERE tenant_id=? AND id=? AND role=?',tr.id,tr.id+'-'+role,role);
 if(!user)fail(403,'Acesso rápido indisponível.');
 let raw=token();await run(db,'INSERT INTO sessions VALUES (?,?,?,?)',await hash(raw),w,user.id,now()+8*3600000);
 return {raw,user};
}
async function register(db,w,b){
 let tr=await tenantFor(db,w,clean(b.slug,80));if(!tr||!JSON.parse(tr.data).active)fail(404,'Barbearia indisponível.');
 let email=str(b.email,120).toLowerCase(),name=str(b.name,120),password=String(b.password||'');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<8||password.length>200)fail(400,'Informe e-mail válido e senha de pelo menos 8 caracteres.');
 if(await one(db,'SELECT id FROM users WHERE tenant_id=? AND email=?',tr.id,email))fail(409,'E-mail já cadastrado.');
 let cl=uid(),id=uid(),salt=token(),pw=await passwordHash(password,salt);
 await db.batch([q(db,'INSERT INTO entities VALUES (?,?,?,?,?)',tr.id,'clients',cl,JSON.stringify({name,email,phone:clean(b.phone,30),origin:'Site',active:true}),now()),q(db,'INSERT INTO users VALUES (?,?,?,?,?,?,?)',id,tr.id,email,'client',cl,salt,pw)]);
 return await authenticate(db,w,{slug:b.slug,email,password});
}
async function provision(db,w,u,b){
 need(u,'platform');let name=str(b.name,100),slug=clean(b.newSlug,60).toLowerCase();
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||['estudio-fio','casa-navalha'].includes(slug)||await tenantFor(db,w,slug))fail(400,'Identificador inválido ou em uso.');
 let id=uid(),salt=token(),password=token().slice(0,14),pw=await passwordHash(password,salt),email='proprietario@'+slug+'.demo';
 let root=await tenantFor(db,w,'estudio-fio'),configRow=await one(db,"SELECT data FROM entities WHERE tenant_id=? AND kind='platform' AND id='config'",root.id);
 let config=configRow?JSON.parse(configRow.data):defaultPlatform(),plan=config.plans[0];
 let d={name,slug,address:clean(b.address,140)||'Endereço a configurar',phone:'',hours:'Terça a sábado · 09h às 19h',open:9,close:19,days:[2,3,4,5,6],color:'#343A0F',accent:'#FFAE9D',description:'Barbearia cadastrada na plataforma.',policy:'Cancelamentos até 2 horas antes do horário.',hero:'/images/hero.webp',active:true,platformPlan:plan.id,userLimit:plan.userLimit,features:plan.features,trialUntil:now()+config.trialDays*86400000};
 await db.batch([q(db,'INSERT INTO tenants VALUES (?,?,?,?)',id,w,slug,JSON.stringify(d)),q(db,'INSERT INTO public_tenants (slug,tenant_id) VALUES (?,?)',slug,id),q(db,'INSERT INTO users VALUES (?,?,?,?,?,?,?)',uid(),id,email,'owner',null,salt,pw),audit(db,id,u,'Barbearia criada',name)]);
 return {ok:true,email,password};
}
async function userCreate(db,w,u,slug,b){
 need(u,'settings');if(u.role!=='owner')fail(403,'Apenas o proprietário pode cadastrar acessos.');
 let tr=await currentTenant(db,w,u,slug),role=clean(b.role,40),email=str(b.email,120).toLowerCase(),pass=String(b.password||'');
 let limit=JSON.parse(tr.data).userLimit,count=await one(db,"SELECT COUNT(*) AS n FROM users WHERE tenant_id=? AND role<>'client'",tr.id);
 if(limit&&count.n>=limit)fail(409,'Limite de usuários do plano atingido.');
 if(!['manager','reception','barber'].includes(role)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||pass.length<8||pass.length>200)fail(400,'Dados de acesso inválidos.');
 let ref=role==='barber'?clean(b.ref,80):null;
 if(ref&&!await entity(db,tr.id,'professionals',ref))fail(400,'Profissional inválido.');
 if(role==='barber'&&!ref)fail(400,'Selecione o profissional.');
 let salt=token();await db.batch([q(db,'INSERT INTO users VALUES (?,?,?,?,?,?,?)',uid(),tr.id,email,role,ref,salt,await passwordHash(pass,salt)),audit(db,tr.id,u,'Acesso criado',email)]);return {ok:true};
}
async function publicChat(db,w,slug,b){
 let tr=await tenantFor(db,w,slug),td=tr?JSON.parse(tr.data):null;
 if(!tr||!td.active)fail(404,'Barbearia indisponível.');
 if(!enabled(td,'conversations')||td.assistantEnabled===false)fail(403,'Assistente indisponível.');
 let id=b.id?clean(b.id,80):uid(),c=b.id?await one(db,'SELECT * FROM conversations WHERE tenant_id=? AND id=? AND client_id=?',tr.id,id,'guest:'+w):null;
 if(b.id&&!c)fail(403,'Conversa indisponível.');
 let messages=c?JSON.parse(c.messages):[],mode=c?.mode||'guiado';
 if(b.read){if(!c)fail(404,'Conversa não encontrada.');return {id,messages,mode}}
 if(b.choose!=null){
  if(!c||mode!=='guiado'||messages.at(-1)?.from!=='Assistente')fail(403,'Seleção indisponível.');
  messages.push(chooseAssistant(messages.at(-1),b.choose));
 }else{
  let msg=str(b.message,700);messages.push({from:'Visitante',text:msg,time:now()});
  if(mode==='guiado'){
   let reply=await guidedReply(db,tr,null,msg,messages.slice(0,-1));mode=reply.mode||mode;
   messages.push({from:'Assistente',...reply,time:now()});
  }
 }
 await run(db,'INSERT INTO conversations VALUES (?,?,?,?,?,?) ON CONFLICT(tenant_id,id) DO UPDATE SET mode=excluded.mode,messages=excluded.messages,updated_at=excluded.updated_at',tr.id,id,'guest:'+w,mode,JSON.stringify(messages.slice(-80)),now());return {id,messages,mode};
}
export async function api(request,env){
 try{
  const db=env.DB;if(!db)throw Error('Cloudflare D1 binding missing');
  let url=new URL(request.url),path=url.pathname,method=request.method;
  if(method==='POST')checkOrigin(request,env);
  let ctx=await context(db,request),{w,u}=ctx;
  if(path==='/api/start'&&method==='POST'){
   if(w)return json({ok:true});
   let raw=token();await seed(db,raw);return json({ok:true},200,{'Set-Cookie':cookie('rw',raw,2592000)});
  }
  if(!w)fail(401,'Inicie uma sessão para continuar.');
  if(path==='/api/public-state'&&method==='GET')return json(await state(db,w,null,url.searchParams.get('shop')));
  if(path==='/api/state'&&method==='GET')return json(await state(db,w,u,url.searchParams.get('shop')));
  if(path==='/api/availability'&&method==='POST'){
   let b=await request.json(),tr=await tenantFor(db,w,clean(b.slug,80));
   if(!tr||!JSON.parse(tr.data).active)fail(404,'Barbearia indisponível.');
   if(b.pro==='any'){
    let rows=await all(db,"SELECT id,data FROM entities WHERE tenant_id=? AND kind='professionals' ORDER BY id",tr.id);
    let pros=rows.map(unpack).filter(p=>p.active&&Array.isArray(b.services)&&b.services.every(id=>p.services?.includes(id)));
    let options=[];
    for(let p of pros){
     let slots=await availability(db,tr.id,{...b,pro:p.id});
     for(let start of slots)options.push({start,pro:p.id});
    }
    options.sort((a,b)=>a.start-b.start||a.pro.localeCompare(b.pro));
    return json({slots:[...new Set(options.map(x=>x.start))],options});
   }
   return json({slots:await availability(db,tr.id,b)});
  }
  if(path==='/api/login'&&method==='POST'){
   let b=await request.json(),a=await authenticate(db,w,b);return json({ok:true,role:a.user.role},200,{'Set-Cookie':cookie('rs',a.raw,28800)});
  }
  if(path==='/api/demo-access'&&method==='POST'){
   let a=await demoAccess(db,w,await request.json());return json({ok:true,role:a.user.role},200,{'Set-Cookie':cookie('rs',a.raw,28800)});
  }
  if(path==='/api/register'&&method==='POST'){
   let b=await request.json(),a=await register(db,w,b);return json({ok:true,role:a.user.role},200,{'Set-Cookie':cookie('rs',a.raw,28800)});
  }
  if(path==='/api/logout'&&method==='POST'){
   let c=cookies(request);if(c.rs)await run(db,'DELETE FROM sessions WHERE token_hash=?',await hash(c.rs));
   return json({ok:true},200,{'Set-Cookie':cookie('rs','',0)});
  }
  if(path==='/api/reset'&&method==='POST'){
   let raw=token();await seed(db,raw);let h=new Headers({'Content-Type':'application/json','Cache-Control':'no-store'});h.append('Set-Cookie',cookie('rw',raw,2592000));h.append('Set-Cookie',cookie('rs','',0));return new Response('{"ok":true}',{headers:h});
  }
  if(path==='/api/chat-public'&&method==='POST'){let b=await request.json();return json(await publicChat(db,w,b.slug,b))}
  if(path==='/api/chat-read'&&method==='POST'){
   if(!u)fail(401,'Entre para continuar.');
   let b=await request.json(),tr=await currentTenant(db,w,u,clean(b.slug,80));
   if(!allowed(u,'conversations'))fail(403,'Acesso negado.');
   let c=await one(db,'SELECT * FROM conversations WHERE tenant_id=? AND id=?',tr.id,clean(b.id,80));
   if(!c||(u.role==='client'&&c.client_id!==u.ref_id))fail(403,'Conversa indisponível.');
   return json({id:c.id,mode:c.mode,messages:JSON.parse(c.messages)});
  }
  if(path==='/api/action'&&method==='POST'){
   let b=await request.json(),slug=clean(b.slug,80),a=b.action;
   let feature=({checkout:'pos','cash-open':'pos','cash-close':'pos',movement:'pos','expense-pay':'finance','commission-pay':'commissions',subscription:'subscriptions',notifications:'notifications',review:'reviews','review-reply':'reviews',chat:'conversations'})[a];
   if(a==='entity')feature=({expenses:'finance',plans:'plans'})[b.kind];
   if(feature&&u?.role!=='platform'){
    let tr=await currentTenant(db,w,u,slug);if(!enabled(JSON.parse(tr.data),feature))fail(403,'Recurso indisponível no plano da barbearia.');
   }
   if(a==='book'||a==='reschedule')return json(await book(db,w,u,slug,b,a));
   if(a==='book-series')return json(await bookSeries(db,w,u,slug,b));
   if(a==='transition')return json(await transition(db,w,u,slug,b));
   if(a==='add-services')return json(await addServices(db,w,u,slug,b));
   if(a==='checkout')return json(await checkout(db,w,u,slug,b));
   if(a==='entity')return json(await mutateEntity(db,w,u,slug,b));
   if(a==='provision')return json(await provision(db,w,u,b));
   if(a==='user-create')return json(await userCreate(db,w,u,slug,b));
   return json(await otherAction(db,w,u,slug,b));
  }
  fail(404,'Recurso não encontrado.');
 }catch(e){
  if(e instanceof Fault)return json({error:e.message},e.status);
  if(String(e.message).includes('UNIQUE constraint'))return json({error:'Registro já existente ou operação já concluída.'},409);
  console.error('Renteia API error',e?.message||'unknown');return json({error:'Não foi possível concluir a operação.'},500);
 }
}
