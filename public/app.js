'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const icons={
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 10h18m-13 4h3m3 3h3"/>',
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m13-6a4 4 0 0 1 4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M16 3a4 4 0 0 1 0 8"/>',
 scissors:'<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="m8.5 8.5 12 10m-12-3 12-10"/>',
 wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18m-5 5h3"/>',
 chart:'<path d="M3 20h18M5 16v-5m5 5V7m5 9V9m5 7V4"/>',
 credit:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18m-14 5h4"/>',
 layers:'<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',
 star:'<path d="m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3-5.7-3-5.7 3 1.1-6.3L2.8 9.7l6.4-.9L12 3Z"/>',
 chat:'<path d="M20 11a8 8 0 0 1-8 8H5l-3 3V11a9 9 0 1 1 18 0Z"/>',
 settings:'<path d="m9 3-.7 3-2.7 1.5-2.8-.7-1.5 2.6 2 2.2v3l-2 2.2 1.5 2.6 2.8-.7L8.3 20l.7 3h3l.7-3 2.7-1.5 2.8.7 1.5-2.6-2-2.2v-3l2-2.2-1.5-2.6-2.8.7L12.7 6 12 3Z" transform="translate(1 -1) scale(.92)"/><circle cx="11.8" cy="11.4" r="3"/>',
 shop:'<path d="M3 9 5 3h14l2 6m-17 0v12h16V9M3 9c0 4 4 4 5 0 1 4 4 4 4 0 1 4 4 4 5 0 1 4 5 4 4 0M9 21v-7h6v7"/>',
 shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m8 12 3 3 5-6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 plus:'<path d="M12 4v16M4 12h16"/>', menu:'<path d="M3 6h18M3 12h18M3 18h18"/>', x:'<path d="m6 6 12 12M18 6 6 18"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>', down:'<path d="m6 9 6 6 6-6"/>',
 check:'<path d="m4 12 5 5L20 6"/>', edit:'<path d="m4 20 5-1L21 7l-4-4L5 15l-1 5Zm11-15 4 4"/>',
 logout:'<path d="M10 4H4v16h6m4-12 5 4-5 4m-6-4h11"/>', filter:'<path d="M3 6h18M6 12h12m-9 6h6"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 print:'<path d="M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6Z"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
 spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',
 receipt:'<path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Zm3 5h8m-8 4h8m-8 4h5"/>',
 user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
 trend:'<path d="m3 17 6-6 4 4 8-10m-6 0h6v6"/>', lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'
};
const ico=n=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+(icons[n]||icons.grid)+'</svg>';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format((Number(v)||0)/100);
const cents=v=>Math.round(Number(String(v).replace(',','.'))*100);
const tz='America/Sao_Paulo';
const dateKey=(v=Date.now())=>{let p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(v).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day};
const shift=(d,n)=>{let x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const time=v=>new Intl.DateTimeFormat('pt-BR',{timeZone:tz,hour:'2-digit',minute:'2-digit'}).format(v);
const fmt=(d,opts={day:'2-digit',month:'short'})=>new Intl.DateTimeFormat('pt-BR',{timeZone:tz,...opts}).format(typeof d==='string'&&d.length===10?Date.parse(d+'T12:00:00-03:00'):d);
const stamp=(d,t)=>Date.parse(d+'T'+t+':00-03:00');
const roles=[['platform','Administrador da plataforma','plataforma'],['owner','Proprietário','proprietario'],['manager','Gerente','gerente'],['reception','Recepção e caixa','recepcao'],['barber','Barbeiro','barbeiro'],['client','Cliente','cliente']];
const roleName=r=>roles.find(a=>a[0]===r)?.[1]||'Visitante';
const navigation=[
 ['Visão geral','dashboard','grid','Gestão'],['Agenda','agenda','calendar','Gestão'],['Clientes','clients','users','Gestão'],['Profissionais','professionals','user','Gestão'],['Serviços','services','scissors','Gestão'],
 ['Comandas e caixa','pos','receipt','Operação'],['Financeiro','finance','wallet','Operação'],['Comissões','commissions','credit','Operação'],['Planos','plans','layers','Operação'],['Assinaturas','subscriptions','credit','Operação'],
 ['Notificações','notifications','bell','Relacionamento'],['Avaliações','reviews','star','Relacionamento'],['Atendimento','conversations','chat','Relacionamento'],['Relatórios','reports','chart','Análise'],['Configurações','settings','settings','Administração'],['Auditoria','audit','shield','Administração'],['Plataforma','platform','shop','Administração']
];
const requestedShop=new URLSearchParams(location.search).get('shop');
let S={shop:requestedShop||localStorage.getItem('renteia-shop')||'estudio-fio',view:'landing',data:null,period:7,date:dateKey(),search:'',filter:'todos',pro:'todos',roleChoice:'owner',loginShop:'estudio-fio',menu:false,limit:24};
if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(S.shop))S.shop='estudio-fio';
S.data=structuredClone(window.RENTEIA_CATALOG[S.shop]||window.RENTEIA_CATALOG['estudio-fio']);
if(requestedShop)S.view='shop';
let sessionPromise,liveData=false;
function ensureSession(){
 if(!sessionPromise)sessionPromise=api('start',{}).catch(e=>{sessionPromise=null;throw e});
 return sessionPromise;
}
async function ensureData(){await ensureSession();if(!liveData){
 if(S.view==='shop'){S.data=await api('public-state?shop='+encodeURIComponent(S.shop));liveData=true}
 else await load();
}}
let toastTimer;
function toast(m,error=false){let el=$('#toast');el.textContent=m;el.className='show'+(error?' error':'');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.className='',4200)}
async function api(path,body){let r=await fetch('/api/'+path,{method:body===undefined?'GET':'POST',headers:body===undefined?{}:{'Content-Type':'application/json'},credentials:'same-origin',body:body===undefined?undefined:JSON.stringify(body)});let v;try{v=await r.json()}catch{throw Error('Resposta inválida do servidor.')}if(!r.ok)throw Error(v.error||'Não foi possível concluir.');return v}
async function load(){try{S.data=await api('state?shop='+encodeURIComponent(S.shop))}catch(e){if(S.shop!=='estudio-fio'){S.shop='estudio-fio';S.data=await api('state?shop=estudio-fio')}else throw e}liveData=true;localStorage.setItem('renteia-shop',S.shop)}
const ent=k=>S.data?.entities?.[k]||[];
const find=(k,id)=>ent(k).find(x=>x.id===id);
const nm=(k,id)=>find(k,id)?.name||'Não informado';
const perm=k=>(S.data?.permissions||[]).includes(k);
const isAuth=()=>!!S.data?.role;
const brand='<img class="brand-logo" src="/renteia-logo-olive.png" alt="Renteia" width="309" height="67">';
const brandDark='<img class="brand-logo" src="/renteia-logo-peach.png" alt="Renteia" width="309" height="67">';
const btn=(label,action,icon='',cls='btn-dark',attrs='')=>'<button type="button" class="btn '+cls+'" data-act="'+action+'" '+attrs+'>'+(icon?ico(icon):'')+esc(label)+'</button>';
const iconBtn=(icon,action,label,attrs='')=>'<button type="button" class="icon-btn" data-act="'+action+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" '+attrs+'>'+ico(icon)+'</button>';
const footer=()=>'<footer class="site-footer"><span>'+brand+'</span><span>Desenvolvido por LMX Soluções Digitais/Segundo Almeida</span><span class="demo-label">DEMO</span></footer>';
const tag=(label,cls='neutral')=>'<span class="tag '+cls+'"><span class="dot"></span>'+esc(label)+'</span>';
const statusMap={confirmado:['Confirmado','info'],pendente:['Pendente','warn'],presente:['Presente','good'],em_atendimento:['Em atendimento','warn'],concluido:['Concluído','good'],cancelado:['Cancelado','bad'],falta:['Falta','bad'],ativa:['Ativa','good'],suspensa:['Suspensa','warn'],cancelada:['Cancelada','bad'],pago:['Pago','good'],aberto:['Aberto','good'],fechado:['Fechado','neutral'],processada:['Processada','good'],invalidado:['Invalidado','neutral'],falha:['Falha','bad']};
const stat=v=>{let a=statusMap[v]||[v,'neutral'];return tag(...a)};
const empty=m=>'<div class="empty">'+esc(m)+'</div>';
function modal(title,body,submitLabel='',submit=null,opts={}){
 let host=$('#dialogs');host.innerHTML='<dialog aria-labelledby="dialog-title"><div class="dialog-head"><h2 id="dialog-title">'+esc(title)+'</h2>'+iconBtn('x','close','Fechar')+'</div>'+(opts.copy?'<p class="dialog-copy">'+esc(opts.copy)+'</p>':'')+'<form id="modal-form">'+body+(submitLabel?'<div class="form-actions"><button type="button" class="btn btn-light" data-act="close">Cancelar</button><button class="btn btn-dark" type="submit">'+esc(submitLabel)+'</button></div>':'')+'</form></dialog>';
 let d=$('dialog',host);d.showModal();d.addEventListener('close',()=>{if(host.contains(d))host.innerHTML=''});
 $('#modal-form').addEventListener('submit',async e=>{e.preventDefault();if(!submit)return;let b=$('button[type=submit]',d),form=e.target;
  $('.dialog-error',form)?.remove();if(b){b.disabled=true;b.dataset.label=b.textContent;b.textContent='Aguarde…'}
  try{await submit(Object.fromEntries(new FormData(form)),form)}catch(err){if(d.isConnected){let msg=document.createElement('p');msg.className='dialog-error';msg.setAttribute('role','alert');msg.textContent=err.message;form.prepend(msg)}else toast(err.message,true)}
  finally{if(b){b.disabled=false;b.textContent=b.dataset.label}}});
 return d;
}
function field(label,name,value='',type='text',opts=''){return '<label class="field">'+esc(label)+'<input name="'+esc(name)+'" type="'+type+'" value="'+esc(value)+'" '+opts+'></label>'}
function select(label,name,values,current='',attrs=''){return '<label class="field">'+esc(label)+'<select name="'+esc(name)+'" '+attrs+'>'+values.map(v=>{let [id,n]=Array.isArray(v)?v:[v,v];return '<option value="'+esc(id)+'" '+(String(id)===String(current)?'selected':'')+'>'+esc(n)+'</option>'}).join('')+'</select></label>'}
const options=k=>ent(k).map(x=>[x.id,x.name]);
const full=s=>'<div class="full">'+s+'</div>';
const formGrid=s=>'<div class="form-grid">'+s+'</div>';
function readPhoto(file){
 if(!file?.size)return Promise.resolve(null);
 if(file.size>250000)throw Error('A imagem deve ter até 250 KB.');
 if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Selecione PNG, JPEG ou WebP.');
 return new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error('Não foi possível ler a imagem.'));r.readAsDataURL(file)});
}
async function action(a,values={}){let r=await api('action',{...values,action:a,slug:S.shop});await load();return r}
function close(){let d=$('dialog');if(d)d.close()}
function go(view){S.view=view;S.search='';S.filter='todos';S.pro='todos';S.segment='todos';S.limit=24;S.menu=false;S.publicMenu=false;
 let query=view==='shop'?'?shop='+encodeURIComponent(S.shop):'';
 if(location.search!==query)history.replaceState(null,'',location.pathname+query+location.hash);
 location.hash=view==='landing'?'inicio':view==='shop'?'barbearia':view;render();window.scrollTo({top:0,behavior:'instant'})}
function render(){
 if(!S.data)return;
 if(S.view==='landing'){renderProduct();return}
 if(S.view==='shop'){renderLanding();return}
 if(!isAuth()){S.view='landing';renderProduct();return}
 if(!perm(S.view))S.view=S.data.role==='platform'?'platform':'dashboard';
 renderApp();
}
function renderLanding(){
 let d=S.data,t=d.tenant,sv=ent('services').filter(x=>x.active&&x.online!==false),pr=ent('professionals').filter(x=>x.active),plans=ent('plans').filter(x=>x.active);
 let hero=t.hero||'/images/hero.webp';
 document.documentElement.style.setProperty('--shop-color',t.color||'#343A0F');
 document.documentElement.style.setProperty('--shop-accent',t.accent||'#FFAE9D');
 let cats=[...new Set(sv.map(s=>s.category))],visible=sv.filter(s=>!S.publicCategory||S.publicCategory==='todos'||s.category===S.publicCategory);
 let gallery=t.gallery?.map(src=>({src,alt:'Trabalho da barbearia'}))||(['estudio-fio','casa-navalha'].includes(t.slug)?(t.slug==='casa-navalha'?[3,4]:[1,2]).map(i=>({src:'/images/gallery-'+i+'.webp',alt:['','Degradê em cabelo cacheado','Barba grisalha finalizada','Corte com tesoura','Acabamento lateral'][i]})):[]);
 $('#app').innerHTML='<header class="site-head"><button data-act="home" aria-label="Voltar à plataforma">'+(t.logo?'<img class="tenant-logo" src="'+esc(t.logo)+'" alt="'+esc(t.name)+'">':brand)+'</button><nav class="head-links" aria-label="Navegação da barbearia"><button data-act="home">Plataforma</button><button data-act="section" data-id="servicos">Serviços</button><button data-act="section" data-id="equipe">Equipe</button><button data-act="section" data-id="planos">Planos</button>'+(t.assistantEnabled!==false?'<button data-act="public-chat">Assistente</button>':'')+'</nav><div class="head-actions">'+btn('Trocar barbearia','shop-select','','btn-ghost')+btn('Acessar painel','login','user','btn-dark')+'</div></header>'+
 '<main><section class="landing-hero"><img class="hero-photo" src="'+esc(hero)+'" alt="Interior de uma barbearia contemporânea"><div class="hero-inner"><span class="hero-kicker"><span class="dot"></span> '+esc(t.name)+'</span><h1>Seu corte, no <em>horário certo.</em></h1><p>' +esc(t.description||'Escolha seu serviço, encontre um profissional e reserve seu atendimento em poucos passos.')+ '</p><div class="hero-buttons">'+btn('Agendar horário','booking','calendar','btn-peach')+btn('Conhecer serviços','section','scissors','btn-ghost','data-id="servicos"')+'</div></div><div class="hero-note"><span class="icon-box">'+ico('clock')+'</span><div><strong>Agendamento online</strong><span>Consulte a disponibilidade</span></div></div></section>'+
 '<section class="site-section" id="servicos"><div class="section-head"><div><div class="eyebrow muted">Catálogo</div><h2>Serviços do estúdio</h2><p>Selecione um serviço para iniciar sua reserva.</p></div>'+select('Categoria','public-category',[['todos','Todas'],...cats.map(c=>[c,c])],S.publicCategory||'todos','data-change="public-category"')+'</div><div class="service-grid">'+visible.map(s=>'<article class="photo-card">'+(s.image?'<img loading="lazy" src="'+esc(visualImage('services',s))+'" alt="'+esc(s.name)+'">':'<div class="no-photo">Serviço sem foto</div>')+'<div class="card-body"><span class="eyebrow muted">'+esc(s.category)+'</span><h3>'+esc(s.name)+'</h3><p class="small muted">'+esc(s.description)+'</p><div class="inline"><span class="price">'+money(s.price)+'</span><span class="small muted">'+s.minutes+' min</span></div>'+btn('Agendar','booking','calendar','btn-light','data-id="'+esc(s.id)+'"')+'</div></article>').join('')+'</div></section>'+
 '<section class="site-section alt" id="equipe"><div class="section-head"><div><div class="eyebrow muted">Profissionais</div><h2>Conheça a equipe</h2><p>Encontre o profissional para seu atendimento.</p></div></div><div class="people-grid">'+pr.map(p=>'<article class="person-card">'+(p.image?'<img loading="lazy" src="'+esc(p.image)+'" alt="Retrato de '+esc(p.name)+'">':'<div class="no-photo">Retrato indisponível</div>')+'<div class="card-body"><h3>'+esc(p.name)+'</h3><p class="muted">'+esc(p.specialty)+'</p>'+btn('Agendar com profissional','booking','calendar','btn-light','data-pro="'+esc(p.id)+'"')+'</div></article>').join('')+'</div></section>'+
 '<section class="site-section" id="planos"><div class="section-head"><div><div class="eyebrow muted">Fidelização</div><h2>Planos mensais</h2></div></div><div class="plan-grid">'+plans.map(p=>'<article class="plan-card public-plan">'+(p.image?'<img loading="lazy" src="'+esc(visualImage('plans',p))+'" alt="">':'')+'<div class="stack"><h3>'+esc(p.name)+'</h3><p class="muted">'+esc(p.description)+'</p><strong>'+money(p.price)+' / '+p.days+' dias</strong>'+btn('Consultar plano','plan-info','eye','btn-light','data-id="'+esc(p.id)+'"')+'</div></article>').join('')+'</div></section>'+
 (gallery.length?'<section class="site-section alt"><div class="section-head"><div><div class="eyebrow muted">Portfólio</div><h2>Galeria de trabalhos</h2></div></div><div class="gallery-grid">'+gallery.map(g=>'<img loading="lazy" src="'+esc(g.src)+'" alt="'+esc(g.alt)+'">').join('')+'</div></section>':'')+
 '<section class="site-section"><div class="section-head"><div><div class="eyebrow muted">Experiência</div><h2>Avaliações</h2></div></div><div class="plan-grid">'+(d.reviews||[]).filter(r=>r.public!==0).slice(0,6).map(r=>'<article class="plan-card"><strong class="review-stars">'+('★'.repeat(r.rating))+'</strong><p>'+esc(r.comment)+'</p>'+(r.reply?'<p class="muted">Resposta do estúdio · '+esc(r.reply)+'</p>':'')+'</article>').join('')+'</div></section>'+
 '<section class="site-section alt"><div class="feature-grid"><div class="feature"><div><h3>Localização</h3><p>'+esc(t.address)+'</p></div></div><div class="feature"><div><h3>Funcionamento</h3><p>'+esc(t.hours)+'</p></div></div><div class="feature"><div><h3>Contato</h3><p>'+esc(t.phone)+'</p>'+(t.assistantEnabled!==false?btn('Falar com assistente','public-chat','','btn-light btn-small'):'')+'</div></div></div><div class="section-head" style="margin-top:28px"><div><h2>Política de atendimento</h2><p>'+esc(t.policy)+'</p></div></div><details><summary>Como faço para agendar?</summary><p>Escolha um serviço, profissional e horário disponível. Entre na área do cliente para confirmar.</p></details><details><summary>Posso alterar uma reserva?</summary><p>Sim. Acesse sua agenda e consulte a política de cancelamento do estúdio.</p></details></section></main>'+footer();
}
function renderApp(){
 let d=S.data,role=d.role,t=d.tenant,nav=navigation.filter(n=>perm(n[1])),groups=[...new Set(nav.map(n=>n[3]))];
 let selected=navigation.find(n=>n[1]===S.view);
 $('#app').innerHTML='<div class="app-layout"><div class="mobile-shade '+(S.menu?'open':'')+'" data-act="menu"></div><aside class="sidebar '+(S.menu?'open':'')+'"><div class="sidebar-brand">'+brandDark+'<p>Gestão de barbearias</p></div><nav aria-label="Menu do painel">'+groups.map(g=>'<div class="nav-group"><div class="nav-label">'+esc(g)+'</div>'+nav.filter(n=>n[3]===g).map(n=>'<button class="nav-item '+(S.view===n[1]?'active':'')+'" data-act="navigate" data-id="'+n[1]+'" '+(S.view===n[1]?'aria-current="page"':'')+'>'+ico(n[2])+esc(n[0])+'</button>').join('')+'</div>').join('')+'</nav><div class="sidebar-foot"><button class="sidebar-switch" data-act="login">'+ico('users')+' Trocar perfil</button></div></aside>'+
 '<div class="main-area"><header class="topbar"><div class="topbar-left">'+iconBtn('menu','menu','Abrir menu')+'<span class="topbar-title">'+esc(t.name)+'</span>'+iconBtn('down','shop-select','Selecionar barbearia')+'</div><div class="topbar-right">'+btn('Trocar perfil','login','users','btn-light btn-small')+(perm('notifications')?iconBtn('bell','navigate','Notificações','data-id="notifications"'):'')+'<button class="role-chip" data-act="account"><span class="avatar">'+esc(roleName(role).slice(0,2).toUpperCase())+'</span><span class="role-text">'+esc(roleName(role))+'</span>'+ico('down')+'</button></div></header><main class="content" id="main-content">'+page()+'</main>'+footer()+'</div></div>';
 $('.menu-toggle')?.remove();
 let mt=$('.topbar-left .icon-btn');if(mt)mt.classList.add('menu-toggle');
}
function title(name,desc,actions=''){return '<div class="page-title"><div><h1>'+esc(name)+'</h1><p>'+esc(desc)+'</p></div><div class="actions">'+actions+'</div></div>'}
function pane(name,sub,body,extra=''){return '<section class="panel"><div class="panel-head"><div><h2>'+esc(name)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>'+extra+'</div>'+body+'</section>'}
const initial=s=>String(s||'?').split(' ').slice(0,2).map(x=>x[0]).join('').toUpperCase();
// Select alternate editorial crops only for the bundled sample images.
// Uploaded photographs remain untouched.
function visualImage(kind,x){
 if(!x?.image)return '';
 const maps={
  services:{'/images/service-5.webp':'/images/editorial-0.webp','/images/service-6.webp':'/images/editorial-1.webp','/images/service-14.webp':'/images/editorial-2.webp'},
  clients:{'/images/client-10.webp':'/images/portrait-new-0.webp','/images/client-5.webp':'/images/portrait-new-1.webp','/images/client-15.webp':'/images/portrait-new-2.webp','/images/client-14.webp':'/images/portrait-new-3.webp'}
 };
 if(kind==='plans'){
  const stock={'/images/service-12.webp':'/images/editorial-3.webp','/images/service-2.webp':'/images/editorial-4.webp','/images/service-14.webp':'/images/editorial-5.webp','/images/service-8.webp':'/images/workflow-2.webp'};
  return stock[x.image]||x.image;
 }
 return maps[kind]?.[x.image]||x.image;
}
function portrait(kind,x,cls='card-portrait'){
 const src=visualImage(kind,x);
 return src?'<img class="'+cls+'" src="'+esc(src)+'" alt="" loading="eager" decoding="async">':'<span class="portrait-fallback '+cls+'" aria-hidden="true">'+esc(initial(x?.name))+'</span>';
}
function bookingRow(b){let c=find('clients',b.client_id);return '<div class="list-row"><div class="time-box">'+time(b.start)+'</div>'+portrait('clients',c,'row-portrait')+'<div class="grow"><strong>'+esc(nm('clients',b.client_id))+'</strong><p>'+esc(b.services.map(s=>nm('services',s)).join(' + '))+' · '+esc(nm('professionals',b.pro_id))+'</p></div>'+stat(b.status)+'</div>'}
function rangeStart(n){return stamp(shift(S.data.today,1-n),'00:00')}
function metrics(){
 let since=rangeStart(S.period),sales=(S.data.sales||[]).filter(s=>s.created_at>=since),books=S.data.bookings||[],today=books.filter(b=>dateKey(b.start)===S.data.today&&!['cancelado','falta'].includes(b.status)),subs=(S.data.subscriptions||[]).filter(s=>s.status==='ativa'&&s.expires>Date.now());
 let receipts=perm('finance')?(S.data.ledger||[]).filter(l=>l.type==='receita'&&l.created_at>=since).map(l=>({...l,total:l.amount})):sales;
 return {sales,receipts,books,today,subs,total:receipts.reduce((a,s)=>a+s.total,0),comm:sales.reduce((a,s)=>a+s.commission,0)};
}
function metric(label,value,foot,icon,dest){return '<button class="metric" data-act="navigate" data-id="'+dest+'"><div class="metric-top"><span>'+esc(label)+'</span><span class="metric-arrow" aria-hidden="true">↗</span></div><strong>'+esc(value)+'</strong><span class="metric-foot">'+esc(foot)+'</span></button>'}
function chart(sales,n){
 let count=n<=7?7:n<=30?10:12,step=Math.ceil(n/count),vals=[];
 for(let i=0;i<count;i++){let lo=stamp(shift(S.data.today,1-(count-i)*step),'00:00'),hi=lo+step*86400000;vals.push(sales.filter(s=>s.created_at>=lo&&s.created_at<hi).reduce((a,s)=>a+s.total,0))}
 let max=Math.max(100, ...vals),W=600,H=180,x0=12,y0=154,pts=vals.map((v,i)=>[x0+i*(W-26)/(count-1),y0-v/max*125]);
 let path=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
 let area=path+' L'+pts.at(-1)[0]+' '+y0+' L'+x0+' '+y0+' Z';
 return '<svg class="chart" viewBox="0 0 600 190" role="img" aria-label="Evolução dos recebimentos no período"><defs><linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a3ad71" stop-opacity=".55"/><stop offset="1" stop-color="#e4e9cc" stop-opacity=".05"/></linearGradient></defs>'+[29,70,112,154].map(y=>'<path d="M12 '+y+' H590" stroke="#d9dccb" stroke-dasharray="4 5"/>').join('')+'<path d="'+area+'" fill="url(#chartFill)"/><path d="'+path+'" stroke="#343a0f" stroke-width="3" stroke-linejoin="round" fill="none"/>'+pts.map((p,i)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="#343a0f"><title>'+money(vals[i])+'</title></circle>').join('')+'<text x="12" y="181">'+esc(fmt(shift(S.data.today,1-n)))+'</text><text x="590" y="181" text-anchor="end">Hoje</text></svg>';
}
function occupancy(from,to,proId=''){
 let t=S.data.tenant,pros=ent('professionals').filter(p=>p.active&&(!proId||p.id===proId)),used=0,capacity=0;
 for(let d=from;d<=to;d=shift(d,1)){
  let wd=new Date(d+'T12:00:00Z').getUTCDay();
  if(!(t.days||[]).includes(wd))continue;
  for(let p of pros){
   if(p.days&&!p.days.includes(wd))continue;
   let base=stamp(d,'00:00'),lo=base+Math.max(t.open??9,p.startHour??9)*3600000,hi=base+Math.min(t.close??19,p.endHour??19)*3600000;
   let overlap=(a,b)=>Math.max(0,Math.min(hi,b)-Math.max(lo,a));
   let blocks=(S.data.blocks||[]).filter(b=>b.pro_id===p.id);
   capacity+=Math.max(0,hi-lo-blocks.reduce((a,b)=>a+overlap(b.start,b.finish),0));
   used+=(S.data.bookings||[]).filter(b=>b.pro_id===p.id&&!['cancelado','falta'].includes(b.status)).reduce((a,b)=>a+overlap(b.start,b.finish),0);
  }
 }
 return capacity?Math.min(100,Math.round(used/capacity*100)):0;
}
function dashboardInsights(m){
 if(!perm('finance')||!perm('reports'))return '';
 let today=S.data.today,begin=shift(today,1-S.period),prior=shift(begin,-S.period);
 let current=m.books.filter(b=>b.start>=rangeStart(S.period)&&b.start<stamp(shift(today,1),'00:00'));
 let previous=(S.data.ledger||[]).filter(l=>l.type==='receita'&&l.created_at>=stamp(prior,'00:00')&&l.created_at<stamp(begin,'00:00')).reduce((a,l)=>a+l.amount,0);
 let completed=current.filter(b=>b.status==='concluido'),visits={};for(let b of completed)visits[b.client_id]=(visits[b.client_id]||0)+1;
 let returning=Object.values(visits).filter(n=>n>1).length,clients=Object.keys(visits).length;
 let pending=(S.data.sales||[]).filter(s=>s.created_at>=rangeStart(S.period)&&!(S.data.paid||[]).some(p=>p.sale_id===s.id)).reduce((a,s)=>a+s.commission,0);
 let todayIncome=(S.data.ledger||[]).filter(l=>l.type==='receita'&&dateKey(l.created_at)===today).reduce((a,l)=>a+l.amount,0);
 let monthIncome=(S.data.ledger||[]).filter(l=>l.type==='receita'&&dateKey(l.created_at).slice(0,7)===today.slice(0,7)).reduce((a,l)=>a+l.amount,0);
 let fresh=ent('clients').filter(c=>c.created>=rangeStart(S.period)).length;
 return '<details class="insight-details"><summary>Mais indicadores do período</summary><div class="metric-grid">'+
 metric('Receita de hoje',money(todayIncome),'Hoje','wallet','finance')+metric('Receita do mês',money(monthIncome),'Mês atual','wallet','finance')+
 metric('Ocupação prevista',occupancy(begin,today)+'%','Agenda no período','calendar','agenda')+metric('Comissões pendentes',money(pending),'Vendas no período','credit','commissions')+
 metric('Novos clientes',fresh,'Cadastros no período','users','clients')+metric('Retorno no período',(clients?Math.round(returning/clients*100):0)+'%','Clientes com 2 ou mais visitas','users','clients')+
 '</div><div class="bottom-grid">'+pane('Formas de pagamento','Recebimentos do período',paymentBreakdown(m.sales))+
 pane('Comparação de receita','Períodos de mesma duração','<div class="bar-row"><div class="bar-label"><span>Anterior</span><strong>'+money(previous)+'</strong></div><div class="track"><span style="width:'+Math.round(previous/Math.max(1,previous,m.total)*100)+'%"></span></div></div><div class="bar-row"><div class="bar-label"><span>Atual</span><strong>'+money(m.total)+'</strong></div><div class="track"><span style="width:'+Math.round(m.total/Math.max(1,previous,m.total)*100)+'%"></span></div></div>')+'</div></details>';
}
function dashboard(){
 let m=metrics(),r=S.data.role,barber=r==='barber',client=r==='client';
 if(client)return clientHome(m);
 let overview=title(barber?'Meu painel':'Visão geral',fmt(S.data.today,{weekday:'long',day:'numeric',month:'long'}),select('Período','period',[[7,'Últimos 7 dias'],[30,'Últimos 30 dias'],[90,'Últimos 90 dias']],S.period,'data-change="period"'));
 let lead='<section class="dashboard-lead"><div class="lead-copy"><span class="eyebrow">'+esc(S.data.tenant.name)+'</span><h2>Seu dia na barbearia.</h2><p>'+m.today.length+' atendimentos na agenda de hoje.</p><div class="actions">'+btn('Ver agenda','navigate','calendar','btn-peach','data-id="agenda"')+(perm('pos')?btn('Novo agendamento','booking','plus','btn-ghost','style="color:var(--paper);border-color:#ffffff55"'):'')+'</div></div><img class="lead-art" src="/images/interior.webp" alt=""></section>';
 let cards=barber?
 metric('Atendimentos hoje',m.today.length,'Agenda individual','calendar','agenda')+metric('Concluídos',m.books.filter(b=>b.status==='concluido'&&b.start>=rangeStart(S.period)).length,'No período','check','agenda')+metric('Comissões',money(m.comm),'No período','credit','commissions'):
 metric('Receita no período',money(m.total),'Recebimentos registrados','wallet',perm('finance')?'finance':'pos')+
 metric('Agenda de hoje',m.today.length,'Atendimentos previstos','calendar','agenda')+
 metric(perm('subscriptions')?'Assinaturas ativas':'Concluídos',perm('subscriptions')?m.subs.length:m.books.filter(b=>b.status==='concluido').length,'Registros do sistema','layers',perm('subscriptions')?'subscriptions':'agenda')+
 metric('Ticket médio',money(m.sales.length?Math.round(m.sales.reduce((a,s)=>a+s.total,0)/m.sales.length):0),'Por venda no período','chart',perm('reports')?'reports':'pos');
 let upcoming=m.books.filter(b=>dateKey(b.start)===S.data.today&&!['cancelado','falta'].includes(b.status)).sort((a,b)=>a.start-b.start).slice(0,5);
 let top=ent('professionals').map(p=>({name:p.name,id:p.id,v:m.sales.filter(s=>s.pro_id===p.id).reduce((a,s)=>a+s.total,0)})).sort((a,b)=>b.v-a.v).slice(0,6),max=Math.max(1,...top.map(p=>p.v));
 let serviceCounts={};for(let b of m.books.filter(b=>b.status==='concluido'&&b.start>=rangeStart(S.period)))for(let id of b.services)serviceCounts[id]=(serviceCounts[id]||0)+1;
 let topSv=Object.entries(serviceCounts).sort((a,b)=>b[1]-a[1]).slice(0,4),svMax=Math.max(1,...topSv.map(x=>x[1]));
 return overview+lead+'<div class="metric-grid">'+cards+'</div><div class="dashboard-grid">'+
 pane('Evolução da receita','Recebimentos no período','<div class="chart-summary"><strong>'+money(m.total)+'</strong></div>'+chart(m.receipts,S.period))+
 pane('Agenda de hoje','Atendimentos por horário',upcoming.length?upcoming.map(bookingRow).join(''):empty('Nenhum atendimento hoje.'),btn('Abrir','navigate','calendar','btn-light btn-small','data-id="agenda"'))+
 '</div>'+(perm('finance')?'<div class="metric-grid">'+metric('Receita de hoje',money((S.data.ledger||[]).filter(l=>l.type==='receita'&&dateKey(l.created_at)===S.data.today).reduce((a,l)=>a+l.amount,0)),'Hoje','wallet','finance')+
 metric('Despesas',money((S.data.ledger||[]).filter(l=>l.type==='despesa'&&l.created_at>=rangeStart(S.period)).reduce((a,l)=>a+l.amount,0)),'No período','receipt','finance')+
 metric('Comissões',money(m.comm),'Geradas no período','credit','commissions')+
 metric('Faltas',m.books.filter(b=>b.status==='falta'&&b.start>=rangeStart(S.period)).length,'No período','calendar','agenda')+'</div>':'')+
 '<div class="bottom-grid">'+pane('Receita por profissional','Valores recebidos',top.map(p=>'<div class="bar-row"><div class="bar-label"><span>'+esc(p.name)+'</span><span>'+money(p.v)+'</span></div><div class="track"><span style="width:'+Math.round(100*p.v/max)+'%"></span></div></div>').join('')||empty('Sem dados no período.'))+
 pane('Serviços mais realizados','Atendimentos concluídos',topSv.map(([id,n])=>'<div class="bar-row"><div class="bar-label"><span>'+esc(nm('services',id))+'</span><span>'+n+'</span></div><div class="track"><span style="background:#bc755e;width:'+Math.round(n/svMax*100)+'%"></span></div></div>').join('')||empty('Sem dados no período.'))+'</div>'+dashboardInsights(m);
}
function clientHome(m){
 return title('Minha área','Acompanhe seus horários e benefícios.',btn('Meus dados','profile','edit','btn-light')+btn('Agendar horário','booking','calendar','btn-dark'))+
 '<div class="metric-grid">'+metric('Próximas reservas',m.books.filter(b=>b.start>Date.now()&&b.status==='confirmado').length,'Seus agendamentos','calendar','agenda')+metric('Créditos',m.subs.reduce((a,b)=>a+b.credits-b.reserved,0),'Disponíveis','credit','subscriptions')+'</div>'+
 pane('Seus próximos horários','',m.books.filter(b=>b.start>Date.now()).map(bookingRow).join('')||empty('Você ainda não possui horários futuros.'))+
 (S.data.tenant.assistantEnabled!==false&&perm('conversations')?'<div class="bottom-grid">'+pane('Assistente','Consulte preços, planos e horários',btn('Abrir atendimento','chat','chat','btn-dark'))+'</div>':'');
}
function dateControl(){return '<div class="filters">'+field('Data','agenda-date',S.date,'date','data-change="date"')+
 select('Visualização','agenda-view',[['dia','Dia'],['semana','Semana'],['mes','Mês'],['lista','Lista']],S.calendar||'dia','data-change="calendar"')+
 select('Profissional','pro',[['todos','Todos'],...options('professionals')],S.pro,'data-change="pro"')+'</div>'}
function agenda(){
 let mode=S.calendar||'dia',date=S.date;
 const weekday=d=>new Date(d+'T12:00:00Z').getUTCDay();
 const weekStart=shift(date,-((weekday(date)+6)%7));
 const monthStart=date.slice(0,7)+'-01',monthGridStart=shift(monthStart,-((weekday(monthStart)+6)%7));
 let bs=(S.data.bookings||[]).filter(b=>(S.pro==='todos'||b.pro_id===S.pro)&&(mode==='lista'||(mode==='mes'?dateKey(b.start).slice(0,7)===date.slice(0,7):mode==='semana'?dateKey(b.start)>=weekStart&&dateKey(b.start)<=shift(weekStart,6):dateKey(b.start)===date))).sort((a,b)=>a.start-b.start);
 let days=Array.from({length:7},(_,i)=>shift(date,i-3));
 let strip='<div class="calendar-strip">'+days.map(d=>'<button class="day-btn '+(d===date?'active':'')+'" data-act="day" data-id="'+d+'"><span>'+esc(fmt(d,{weekday:'short'}).replace('.',''))+'</span><strong>'+esc(fmt(d,{day:'2-digit'}))+'</strong></button>').join('')+'</div>';
 function card(b){return '<button class="agenda-card tile-click" data-act="booking-detail" data-id="'+esc(b.id)+'" style="border-left-color:'+({confirmado:'#52758c',presente:'#49845a',em_atendimento:'#bd7750',concluido:'#567044',cancelado:'#a94c42',falta:'#a94c42'}[b.status]||'#818956')+'"><span class="agenda-card-head"><span class="time">'+esc(time(b.start))+' – '+esc(time(b.finish))+'</span>'+stat(b.status)+'</span><span class="agenda-person">'+portrait('clients',find('clients',b.client_id))+'<span><strong>'+esc(nm('clients',b.client_id))+'</strong><small>'+esc(nm('professionals',b.pro_id))+'</small></span></span><span class="agenda-services">'+esc(b.services.map(s=>nm('services',s)).join(' + '))+'</span></button>'}
 let cards=bs.map(card).join(''),body=cards?'<div class="agenda-grid">'+cards+'</div>':empty('Nenhum atendimento neste período.');
 if(mode==='semana'){
  body='<div class="calendar-groups">'+Array.from({length:7},(_,i)=>shift(weekStart,i)).map(d=>{
   let rows=bs.filter(b=>dateKey(b.start)===d);
   return '<section class="calendar-group"><button class="calendar-group-title" data-act="calendar-day" data-id="'+d+'">'+esc(fmt(d,{weekday:'long',day:'numeric',month:'short'}))+' <small>'+rows.length+' atendimentos</small></button>'+(rows.length?'<div class="agenda-grid">'+rows.map(card).join('')+'</div>':'')+'</section>';
  }).join('')+'</div>';
 }
 if(mode==='mes'){
  let monthDays=Array.from({length:42},(_,i)=>shift(monthGridStart,i));
  body='<div class="month-grid">'+['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(n=>'<span class="month-label">'+n+'</span>').join('')+
   monthDays.map(d=>{let n=bs.filter(b=>dateKey(b.start)===d).length;return '<button class="month-day '+(d.slice(0,7)!==date.slice(0,7)?'outside':'')+'" data-act="calendar-day" data-id="'+d+'"><strong>'+Number(d.slice(-2))+'</strong>'+(n?'<small>'+n+' atend.</small>':'')+'</button>'}).join('')+'</div>';
 }else if(mode==='dia'&&S.pro==='todos'){
  let ids=[...new Set(bs.map(b=>b.pro_id))];
  if(ids.length>1)body='<div class="calendar-groups">'+ids.map(id=>'<section class="calendar-group"><h3>'+esc(nm('professionals',id))+'</h3><div class="agenda-grid">'+bs.filter(b=>b.pro_id===id).map(card).join('')+'</div></section>').join('')+'</div>';
 }
 return title('Agenda','Consulte e organize os atendimentos.',(S.data.role!=='barber'?btn('Agendar','booking','plus','btn-dark'):'')+(S.data.role!=='client'?btn('Bloquear horário','block','clock','btn-light'):''))+
 pane('Calendário',fmt(date,{weekday:'long',day:'numeric',month:'long'}),dateControl()+strip)+
 '<div class="panel-head" style="margin-top:20px"><h2>Atendimentos</h2><span class="tag">'+bs.length+' registros</span></div>'+body+
 '<div class="status-line">'+Object.entries(statusMap).slice(0,7).map(([k,v])=>stat(k)).join('')+'</div>'+
 ((S.data.blocks||[]).length?pane('Bloqueios','',S.data.blocks.map(b=>'<div class="list-row"><div class="grow"><strong>'+esc(nm('professionals',b.pro_id))+'</strong><p>'+esc(fmt(b.start))+' '+time(b.start)+' · '+esc(b.reason)+'</p></div>'+btn('Liberar','unblock','','btn-light btn-small','data-id="'+b.id+'"')+'</div>').join('')):'');
}
function filterBar(extra=''){return '<div class="filters"><input type="search" placeholder="Pesquisar por nome" aria-label="Pesquisar" value="'+esc(S.search)+'" data-change="search">'+extra+'</div>'}
function filtered(items){let term=S.search.toLocaleLowerCase('pt-BR');return items.filter(x=>!term||JSON.stringify(x).toLocaleLowerCase('pt-BR').includes(term))}
const kindInfo={
 clients:['Clientes','Cadastro e histórico dos clientes.','users'],professionals:['Profissionais','Equipe, disponibilidade e comissões.','user'],services:['Serviços','Catálogo de serviços e duração.','scissors'],plans:['Planos','Benefícios e valores recorrentes.','layers']
};
function clientSegment(c,segment){
 let bs=(S.data.bookings||[]).filter(b=>b.client_id===c.id),done=bs.filter(b=>b.status==='concluido');
 if(segment==='novos')return (c.created||0)>=Date.now()-30*86400000;
 if(segment==='recorrentes')return done.length>=2;
 if(segment==='inativos')return done.length>0&&Math.max(...done.map(b=>b.start))<Date.now()-90*86400000;
 if(segment==='aniversariantes')return (c.birth||'').slice(5,7)===dateKey().slice(5,7);
 if(segment==='assinantes')return (S.data.subscriptions||[]).some(s=>s.client_id===c.id&&s.status==='ativa'&&s.expires>Date.now());
 if(segment==='faltas')return bs.some(b=>b.status==='falta');
 return true;
}
function entityPage(k){
 let [label,desc]=kindInfo[k],items=filtered(ent(k)),canEdit=['owner','manager'].includes(S.data.role)||(S.data.role==='reception'&&k==='clients');
 if(k==='clients')items=items.filter(x=>clientSegment(x,S.segment||'todos'));
 let segment=k==='clients'?select('Segmento','segment',[['todos','Todos'],['novos','Novos'],['recorrentes','Recorrentes'],['inativos','Inativos'],['aniversariantes','Aniversariantes do mês'],['assinantes','Assinantes'],['faltas','Com faltas']],S.segment||'todos','data-change="segment"'):'';
 let tiles=items.slice(0,S.limit).map((x,index)=>{
  let src=visualImage(k,x);
  let image=k==='clients'?portrait(k,x):src?'<div class="entity-media"><img class="tile-photo" loading="'+(index<6?'eager':'lazy')+'" decoding="async" src="'+esc(src)+'" alt=""></div>':'';
  let detail=k==='clients'?'<p class="entity-contact">'+esc(x.phone||'Telefone não informado')+'</p>':
   k==='professionals'?(x.commission!=null?'<p class="entity-contact">Comissão <strong>'+esc(x.commission)+'%</strong></p>':''):
   '<div class="entity-price"><strong>'+money(x.price)+'</strong><span>'+esc(k==='plans'?x.days+' dias':x.minutes+' min')+'</span></div>';
  let sub=k==='clients'?x.email:k==='professionals'?x.specialty:k==='services'?x.category:x.description;
  return '<article class="tile entity-tile entity-'+k+' '+(!src?'without-image':'')+'">'+
   (k==='clients'?'':image)+'<div class="tile-body">'+
   (k==='clients'?'<div class="client-heading">'+image+'<div><h3>'+esc(x.name)+'</h3><p class="entity-sub">'+esc(sub||'E-mail não informado')+'</p></div></div>':
   '<h3>'+esc(x.name)+'</h3>'+(sub?'<p class="entity-sub">'+esc(sub)+'</p>':''))+
   detail+'<div class="tile-actions">'+stat(x.active?'ativa':'suspensa')+
   (k==='clients'?btn('Ficha','client-detail','','btn-light btn-small','data-id="'+esc(x.id)+'"'):k==='professionals'?btn('Desempenho','professional-detail','','btn-light btn-small','data-id="'+esc(x.id)+'"'):'')+
   (canEdit?btn('Editar','edit','','btn-light btn-small','data-kind="'+k+'" data-id="'+esc(x.id)+'"'):'')+'</div></div></article>';
 }).join('');
 return title(label,desc,canEdit?btn('Cadastrar','edit','plus','btn-dark','data-kind="'+k+'"'):'')+filterBar(segment)+'<div class="tile-grid tiles-'+k+'">'+tiles+'</div>'+(!tiles?empty('Nenhum registro encontrado.'):'')+(items.length>S.limit?'<div class="actions" style="margin-top:16px">'+btn('Carregar mais','more','down','btn-light')+'<span class="muted small">'+S.limit+' de '+items.length+'</span></div>':'');
}
function simpleTiles(items,fn){let html=items.map(fn).join('');return html?'<div class="tile-grid tiles-'+esc(S.view)+'">'+html+'</div>':empty('Nenhum registro disponível.')}
function pos(){
 let pending=S.data.bookings.filter(b=>b.status==='concluido'&&!(S.data.sales||[]).some(s=>s.booking_id===b.id)).slice(0,30);
 let cash=(S.data.cash||[]).find(c=>c.status==='aberto');
 return title('Comandas e caixa','Receba atendimentos e acompanhe o caixa.',btn('Atendimento sem reserva','walk-in','plus','btn-light')+(cash?btn('Fechar caixa','cash-close','wallet','btn-light')+btn('Movimentar','movement','plus','btn-dark'):btn('Abrir caixa','cash-open','wallet','btn-dark')))+
 '<div class="metric-grid">'+metric('Caixa',cash?'Aberto':'Fechado',cash?'Desde '+time(cash.created_at):'Abra para receber','wallet','pos')+metric('Comandas pendentes',pending.length,'Atendimentos concluídos','receipt','pos')+metric('Recebido hoje',money((S.data.sales||[]).filter(s=>dateKey(s.created_at)===S.data.today).reduce((a,s)=>a+s.total,0)),'Vendas registradas','credit','pos')+'</div>'+
 pane('A receber','Comandas de atendimentos concluídos',pending.length?simpleTiles(pending,b=>'<article class="tile"><h3>'+esc(nm('clients',b.client_id))+'</h3><p class="muted">'+esc(b.services.map(x=>nm('services',x)).join(' + '))+'</p><strong>'+money(b.price)+'</strong>'+btn('Receber','checkout','credit','btn-dark','data-id="'+b.id+'"')+'</article>') : empty('Nenhuma comanda pendente.'))+
 '<div class="bottom-grid">'+pane('Movimentações recentes','', (S.data.ledger||[]).slice(0,8).map(l=>'<div class="list-row"><span class="ledger-mark" aria-label="Movimentação"></span><div class="grow"><strong>'+esc(l.category)+'</strong><p>'+esc(l.method)+' · '+esc(fmt(l.created_at))+'</p></div><strong>'+money(l.amount)+'</strong></div>').join('')||empty('Sem movimentações.'))+
 pane('Fechamentos','', (S.data.cash||[]).filter(c=>c.status==='fechado').map(c=>'<div class="list-row"><div class="grow"><strong>'+esc(fmt(c.created_at))+'</strong><p>Contado '+money(c.counted)+' · Diferença '+money(c.counted-c.expected)+'</p></div>'+btn('Imprimir','receipt','print','btn-light btn-small','data-type="cash" data-id="'+c.id+'"')+'</div>').join('')||empty('Nenhum fechamento.'))+'</div>';
}
function finance(){
 let ls=(S.data.ledger||[]).filter(l=>l.created_at>=rangeStart(S.period)),inc=ls.filter(l=>l.type==='receita').reduce((a,l)=>a+l.amount,0),out=ls.filter(l=>l.type==='despesa').reduce((a,l)=>a+l.amount,0);
 return title('Financeiro','Receitas, despesas e resultado do período.',btn('Nova despesa','edit','plus','btn-dark','data-kind="expenses"'))+
 periodControl()+'<div class="metric-grid">'+metric('Receitas',money(inc),'Período selecionado','trend','reports')+metric('Despesas',money(out),'Período selecionado','wallet','finance')+metric('Resultado',money(inc-out),'Receitas menos despesas','chart','reports')+'</div>'+
 '<div class="bottom-grid">'+pane('Contas a pagar','Despesas cadastradas',simpleTiles((S.data.entities.expenses||[]).filter(x=>x.active!==false),x=>'<article class="tile"><h3>'+esc(x.name)+'</h3><strong>'+money(x.amount)+'</strong><p class="muted">Vencimento '+esc(x.due?fmt(x.due):'—')+'</p>'+stat(x.status)+(x.status==='pendente'?btn('Registrar pagamento','expense-pay','check','btn-light','data-id="'+x.id+'"'):'')+'</article>'))+
 pane('Lançamentos','Movimentações do período',ls.slice(0,20).map(l=>'<div class="list-row"><span class="ledger-mark '+(l.type==='receita'?'income':'expense')+'" aria-label="'+(l.type==='receita'?'Receita':'Despesa')+'"></span><div class="grow"><strong>'+esc(l.category)+'</strong><p>'+esc(l.method)+' · '+esc(fmt(l.created_at))+'</p></div><strong>'+money(l.amount)+'</strong></div>').join('')||empty('Sem lançamentos.'))+'</div>';
}
function periodControl(){return '<div class="filters">'+select('Período','period',[[7,'Últimos 7 dias'],[30,'Últimos 30 dias'],[90,'Últimos 90 dias']],S.period,'data-change="period"')+'</div>'}
function commissions(){
 let paid=new Set((S.data.paid||[]).map(x=>x.sale_id)),sales=(S.data.sales||[]).filter(s=>s.created_at>=rangeStart(S.period));
 return title('Comissões','Extratos calculados sobre atendimentos quitados.',btn('Exportar','export','download','btn-light','data-type="commissions"')+btn('Imprimir extrato','receipt','print','btn-light','data-type="commissions"'))+periodControl()+
 '<div class="metric-grid">'+metric('A pagar',money(sales.filter(s=>!paid.has(s.id)).reduce((a,s)=>a+s.commission,0)),'No período','credit','commissions')+metric('Pagas',money(sales.filter(s=>paid.has(s.id)).reduce((a,s)=>a+s.commission,0)),'No período','check','commissions')+'</div>'+
 simpleTiles(sales.slice(0,60),s=>'<article class="tile"><div class="tile-top">'+portrait('professionals',find('professionals',s.pro_id),'card-thumb')+'<div><h3>'+esc(nm('professionals',s.pro_id))+'</h3><p class="small muted">'+esc(fmt(s.created_at))+'</p></div></div><strong>'+money(s.commission)+'</strong><p class="small muted">Venda '+money(s.total)+'</p><div class="tile-actions">'+(paid.has(s.id)?stat('pago'):tag('Pendente','warn')+(S.data.role!=='barber'?btn('Pagar','commission-pay','check','btn-light btn-small','data-id="'+s.id+'"'):''))+'</div></article>');
}
function cardThumb(kind,id){
 return portrait(kind,find(kind,id),'card-thumb');
}
function subscriptions(){
 let subs=S.data.subscriptions||[];
 return title('Assinaturas','Acompanhe créditos, vigências e renovações.',S.data.role!=='client'?btn('Contratar plano','subscription-new','plus','btn-dark'):'')+
 simpleTiles(subs,s=>'<article class="tile"><div class="tile-top">'+cardThumb('plans',s.plan_id)+'<div><h3>'+esc(nm('plans',s.plan_id))+'</h3><p class="muted">'+esc(nm('clients',s.client_id))+'</p></div></div><strong>'+Math.max(0,s.credits-s.reserved)+' créditos disponíveis</strong><div class="track"><span style="width:'+Math.min(100,(s.credits-s.reserved)/Math.max(1,find('plans',s.plan_id)?.credits||1)*100)+'%"></span></div><p class="small muted">Até '+esc(fmt(s.expires))+' · '+s.reserved+' reservados</p><div class="tile-actions">'+stat(s.status)+btn('Recibo','receipt','print','btn-light btn-small','data-type="subscription" data-id="'+s.id+'"')+(S.data.role!=='client'?btn('Renovar','subscription','check','btn-light btn-small','data-id="'+s.id+'" data-mode="renew"')+btn('Suspender','subscription','','btn-light btn-small','data-id="'+s.id+'" data-mode="suspensa"')+btn('Cancelar','subscription','','btn-light btn-small','data-id="'+s.id+'" data-mode="cancelada"'):'')+'</div></article>');
}
function notifications(){
 return title('Notificações','Lembretes internos e entregas externas simuladas.',S.data.role==='client'?'':btn('Processar lembretes','process-notifications','bell','btn-dark'))+
 simpleTiles(S.data.notifications||[],n=>'<article class="tile"><span class="tile-kicker">Notificação · '+esc(n.type)+'</span><h3>'+esc(n.message)+'</h3><p class="muted">'+esc(fmt(n.due))+' às '+time(n.due)+'</p><div class="tile-actions">'+stat(n.status)+(S.data.role!=='client'&&(n.status==='pendente'||n.status==='falha')?btn('Processar','process-notifications','check','btn-light btn-small','data-id="'+n.id+'"'):'')+'</div></article>');
}
function reviews(){
 return title('Avaliações','Satisfação após os atendimentos concluídos.',S.data.role==='client'?btn('Avaliar atendimento','review','star','btn-dark'):'')+
 simpleTiles(S.data.reviews||[],r=>'<article class="tile"><div style="color:#8a561d;font-size:21px" aria-label="Nota '+r.rating+' de 5">'+('★'.repeat(r.rating))+'☆'.repeat(5-r.rating)+'</div><h3>'+esc(nm('professionals',r.pro_id))+'</h3><p>'+esc(r.comment||'Sem comentário')+'</p><span class="small muted">'+esc(fmt(r.created_at))+'</span>'+(r.reply?'<p class="muted">Resposta · '+esc(r.reply)+'</p>':S.data.role==='owner'||S.data.role==='manager'?btn('Responder','reply-review','chat','btn-light btn-small','data-id="'+r.id+'"'):'')+'</article>');
}
function conversationPage(){
 return title('Atendimento','Conversas do assistente e atendimento humano.',btn('Nova conversa','chat','plus','btn-dark'))+
 simpleTiles((S.data.conversations||[]),c=>'<article class="tile"><span class="tile-kicker">Conversa</span><h3>'+esc(c.mode==='aguardando'?'Aguardando equipe':c.mode==='humano'?'Atendimento humano':'Assistente guiado')+'</h3><p class="muted">'+esc(c.messages.at(-1)?.text||'')+'</p>'+btn('Abrir conversa','chat','chat','btn-light','data-id="'+c.id+'"')+'</article>');
}
function reports(){
 let m=metrics(),f=S.reportFilter||{},sales=reportSales(),books=m.books.filter(b=>b.start>=rangeStart(S.period)&&(!f.pro||b.pro_id===f.pro)&&(!f.service||b.services.includes(f.service)));
 let total=sales.reduce((a,s)=>a+s.total,0);
 return title('Relatórios','Análises operacionais e exportações.',btn('Exportar CSV','export','download','btn-dark','data-type="report"')+btn('Imprimir','print','print','btn-light'))+periodControl()+
 '<div class="filters">'+select('Relatório','report-type',[['financeiro','Financeiro'],['operacao','Operação'],['clientes','Clientes'],['profissionais','Profissionais'],['assinaturas','Assinaturas']],f.type||'financeiro','data-change="report-type"')+select('Profissional','report-pro',[['','Todos'],...options('professionals')],f.pro||'','data-change="report-pro"')+
 select('Serviço','report-service',[['','Todos'],...options('services')],f.service||'','data-change="report-service"')+
 select('Pagamento','report-method',[['','Todos'],...['Pix','Crédito','Débito','Dinheiro','Assinatura'].map(x=>[x,x])],f.method||'','data-change="report-method"')+'</div>'+
 '<div class="metric-grid">'+metric('Vendas',money(total),'Com os filtros','wallet','finance')+metric('Concluídos',books.filter(b=>b.status==='concluido').length,'Atendimentos','check','agenda')+metric('Cancelamentos',books.filter(b=>b.status==='cancelado').length,'Período','calendar','agenda')+metric('Faltas',books.filter(b=>b.status==='falta').length,'Período','users','agenda')+'</div>'+
 pane('Recebimentos por período','Valores registrados nas vendas',chart(sales,S.period))+
 '<div class="bottom-grid">'+pane('Por profissional','',ent('professionals').filter(p=>!f.pro||p.id===f.pro).map(p=>{let s=sales.filter(x=>x.pro_id===p.id);return '<div class="list-row"><div class="grow"><strong>'+esc(p.name)+'</strong><p>'+s.length+' vendas</p></div><strong>'+money(s.reduce((a,x)=>a+x.total,0))+'</strong></div>'}).join(''))+
 pane('Formas de pagamento','',paymentBreakdown(sales))+'</div>'+reportPreview();
}
function reportData(){
 let f=S.reportFilter||{},since=rangeStart(S.period),books=(S.data.bookings||[]).filter(b=>b.start>=since&&b.start<Date.now()+86400000&&(!f.pro||b.pro_id===f.pro)&&(!f.service||b.services.includes(f.service)));
 let sales=reportSales(),type=f.type||'financeiro';
 if(type==='operacao')return {head:['Data','Cliente','Profissional','Serviços','Estado'],rows:books.map(b=>[fmt(b.start),nm('clients',b.client_id),nm('professionals',b.pro_id),b.services.map(s=>nm('services',s)).join(' + '),b.status])};
 if(type==='clientes')return {head:['Cliente','Atendimentos concluídos','Faltas','Valor recebido (R$)'],rows:ent('clients').map(c=>{
  let b=books.filter(x=>x.client_id===c.id),ss=sales.filter(s=>s.client_id===c.id);
  return [c.name,b.filter(x=>x.status==='concluido').length,b.filter(x=>x.status==='falta').length,ss.reduce((a,s)=>a+s.total,0)/100];
 }).filter(r=>r[1]||r[2]||r[3])};
 if(type==='profissionais')return {head:['Profissional','Atendimentos concluídos','Faturamento (R$)','Comissão (R$)'],rows:ent('professionals').filter(p=>!f.pro||p.id===f.pro).map(p=>{
  let b=books.filter(x=>x.pro_id===p.id&&x.status==='concluido'),ss=sales.filter(s=>s.pro_id===p.id);
  return [p.name,b.length,ss.reduce((a,s)=>a+s.total,0)/100,ss.reduce((a,s)=>a+s.commission,0)/100];
 })};
 if(type==='assinaturas')return {head:['Cliente','Plano','Estado','Créditos disponíveis','Vencimento'],rows:(S.data.subscriptions||[]).filter(s=>s.expires>=since).map(s=>[nm('clients',s.client_id),nm('plans',s.plan_id),s.status,Math.max(0,s.credits-s.reserved),fmt(s.expires)])};
 let saleBookings=new Set(sales.map(s=>s.booking_id));
 let ledger=(S.data.ledger||[]).filter(l=>l.created_at>=since&&(!f.method||l.method===f.method)&&
  (!(f.pro||f.service)||[...saleBookings].some(id=>l.source?.startsWith('sale:'+id+':'))));
 return {head:['Data','Tipo','Categoria','Forma','Valor (R$)'],rows:ledger.map(l=>[fmt(l.created_at),l.type,l.category,l.method,l.amount/100])};
}
function reportPreview(){
 let r=reportData();
 return pane('Dados do relatório','Prévia dos registros filtrados · '+r.rows.length+' linhas',r.rows.slice(0,12).map(row=>'<div class="list-row"><div class="grow"><strong>'+esc(row[0])+'</strong><p>'+row.slice(1).map((v,i)=>esc(r.head[i+1])+ ' · '+esc(v)).join(' &nbsp; ' )+'</p></div></div>').join('')||empty('Sem registros para os filtros.'));
}
function reportSales(){
 let f=S.reportFilter||{};
 return metrics().sales.filter(s=>{
  let b=S.data.bookings.find(b=>b.id===s.booking_id);
  return (!f.pro||s.pro_id===f.pro)&&(!f.service||b?.services.includes(f.service))&&(!f.method||JSON.parse(s.payments).some(p=>p.method===f.method));
 });
}
function paymentBreakdown(sales){
 let sums={};for(let s of sales){let p=JSON.parse(s.payments);for(let x of p)sums[x.method]=(sums[x.method]||0)+x.amount}
 let max=Math.max(1,...Object.values(sums));return Object.entries(sums).map(([k,v])=>'<div class="bar-row"><div class="bar-label"><span>'+esc(k)+'</span><span>'+money(v)+'</span></div><div class="track"><span style="width:'+v/max*100+'%"></span></div></div>').join('')||empty('Sem pagamentos.');
}
function settings(){
 let t=S.data.tenant;
 return title('Configurações','Personalize a barbearia e os acessos.',btn('Editar identidade','settings','edit','btn-dark'))+
 '<div class="bottom-grid">'+pane('Identidade da barbearia','Página pública personalizada','<div class="stack"><h3>'+esc(t.name)+'</h3><p>'+esc(t.description)+'</p><p class="muted">'+esc(t.address)+' · '+esc(t.phone)+'</p><div class="inline"><span class="tag" style="background:'+esc(t.color)+';color:white">'+esc(t.color)+'</span><span class="tag" style="background:'+esc(t.accent)+'">'+esc(t.accent)+'</span></div>'+btn('Ver página pública','open-shop','eye','btn-light','data-id=+esc(t.slug)+')+'</div>')+
 pane('Funcionamento','Horários e políticas','<div class="stack"><strong>'+esc(t.hours)+'</strong><p class="muted">'+esc(t.policy)+'</p></div>')+'</div>'+
 (S.data.role==='owner'?'<div style="margin-top:16px">'+pane('Acessos','Perfis da barbearia',(S.data.users||[]).map(u=>'<div class="list-row"><span class="avatar">'+esc(initial(roleName(u.role)))+'</span><div class="grow"><strong>'+esc(u.email)+'</strong><p>'+esc(roleName(u.role))+'</p></div></div>').join(''),btn('Criar acesso','user-create','plus','btn-light btn-small'))+'</div>':'');
}
function settingsForm(){
 let t=S.data.tenant,days=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
 const toggle=(name,label,on)=>'<label class="check-choice"><input type="checkbox" name="'+name+'" '+(on?'checked':'')+'> '+esc(label)+'</label>';
 let body=full('<h3>Identidade e contato</h3>')+full(field('Nome da barbearia','name',t.name,'text','required'))+
 field('Endereço','address',t.address||'','text','required')+field('Telefone','phone',t.phone||'','tel','required')+
 full('<label class="field">Descrição<textarea name="description" required>'+esc(t.description||'')+'</textarea></label>')+
 field('Cor principal','color',t.color||'#343A0F','color')+field('Cor de destaque','accent',t.accent||'#FFAE9D','color')+
 full(field('Logotipo PNG transparente, até 250 KB','logo','','file','accept="image/png"'))+
 full(field('Imagem de capa, até 250 KB','hero','','file','accept="image/png,image/jpeg,image/webp"'))+
 full('<h3>Funcionamento e reservas</h3>')+
 field('Abertura (hora)','open',t.open??9,'number','min="0" max="23" required')+field('Fechamento (hora)','close',t.close??19,'number','min="1" max="24" required')+
 full(field('Horário exibido ao cliente','hours',t.hours||'','text','required'))+
 full('<div class="choice-list">'+days.map((d,i)=>'<label class="check-choice"><input type="checkbox" name="days" value="'+i+'" '+((t.days||[]).includes(i)?'checked':'')+'> '+d+'</label>').join('')+'</div>')+
 full('<label class="field">Datas de fechamento especial<textarea name="closedDates" placeholder="AAAA-MM-DD, uma data por linha">'+esc((t.closedDates||[]).join('\n'))+'</textarea></label>')+
 field('Intervalo dos horários (min)','slotMinutes',t.slotMinutes??30,'number','min="5" max="120" required')+
 field('Antecedência mínima (min)','minNotice',t.minNotice??0,'number','min="0" max="1440" required')+
 field('Máximo de dias à frente','maxDays',t.maxDays??90,'number','min="1" max="90" required')+
 field('Prazo de cancelamento (horas)','cancelHours',t.cancelHours??2,'number','min="0" max="72" required')+
 full(field('Política de atendimento','policy',t.policy||'','text','required'))+
 full('<h3>Assistente em português</h3>'+toggle('assistantEnabled','Ativar assistente guiado',t.assistantEnabled!==false)+toggle('assistantVoice','Permitir leitura e ditado em português',t.assistantVoice!==false))+
 full(field('Mensagem de boas-vindas','assistantWelcome',t.assistantWelcome||'Olá! Como posso ajudar?'))+
 full('<h3>Notificações internas</h3>'+[['reminder24','Lembrete de 24 horas'],['reminder1','Lembrete de 1 hora'],['birthday','Aniversários'],['inactive','Clientes inativos'],['subscription','Vencimento de assinatura'],['credits','Créditos próximos do fim']].map(([k,label])=>toggle(k,label,t.notificationRules?.[k]!==false)).join(''));
 modal('Configurar barbearia',formGrid(body),'Salvar configurações',async(f,form)=>{
  let fd=new FormData(form);f.days=fd.getAll('days').map(Number);
  f.closedDates=String(f.closedDates||'').split(/[\s,]+/).filter(Boolean);
  for(let k of ['open','close','slotMinutes','minNotice','maxDays','cancelHours'])f[k]=Number(f[k]);
  for(let k of ['assistantEnabled','assistantVoice'])f[k]=fd.has(k);
  f.notificationRules={};for(let k of ['reminder24','reminder1','birthday','inactive','subscription','credits']){f.notificationRules[k]=fd.has(k);delete f[k]}
  for(let k of ['logo','hero']){let image=await readPhoto(fd.get(k));delete f[k];if(image)f[k]=image}
  await action('settings',f);close();render();toast('Configurações salvas.');
 });
}
function platform(){
 let config=S.data.platformConfig||{plans:[]};
 return title('Plataforma','Administração das barbearias do ambiente.',btn('Cadastrar barbearia','provision','plus','btn-dark')+btn('Configurar planos','platform-config','settings','btn-light'))+
 simpleTiles(S.data.tenants||[],t=>'<article class="tile platform-tile">'+(['estudio-fio','casa-navalha'].includes(t.slug)?'<img class="platform-photo" src="/images/'+(t.slug==='estudio-fio'?'hero.webp':'interior.webp')+'" alt="" loading="eager">':'')+'<div class="platform-body"><span class="tile-kicker">Barbearia</span><h3>'+esc(t.name)+'</h3><p class="muted">/'+esc(t.slug)+'</p><p class="small muted">'+t.staff+' acessos de equipe · '+esc(config.plans.find(p=>p.id===t.platformPlan)?.name||'Plano padrão')+'</p><div class="tile-actions">'+stat(t.active?'ativa':'suspensa')+btn(t.active?'Suspender':'Ativar','tenant-toggle','','btn-light btn-small','data-id="'+esc(t.slug)+'" data-active="'+(!t.active)+'"')+btn('Alterar plano','platform-assign','','btn-light btn-small','data-id="'+esc(t.slug)+'"')+btn('Abrir','switch','eye','btn-light btn-small','data-id="'+esc(t.slug)+'"')+'</div></div></article>')+
 '<div class="bottom-grid" style="margin-top:18px">'+config.plans.map(p=>pane(p.name,'Plano comercial', '<div class="stack"><strong>'+money(p.price)+'</strong><p>'+p.userLimit+' acessos de equipe</p><div class="feature-chips">'+p.features.map(k=>'<span>'+esc(featureNames[k]||k)+'</span>').join('')+'</div></div>')).join('')+'</div>';
}
const featureNames={pos:'Caixa',finance:'Financeiro',commissions:'Comissões',plans:'Planos',subscriptions:'Assinaturas',notifications:'Notificações',reviews:'Avaliações',conversations:'Atendimento',reports:'Relatórios'};
function platformConfigForm(){
 let cfg=S.data.platformConfig;
 let body=field('Período inicial (dias)','trialDays',cfg.trialDays,'number','min="1" max="365" required');
 for(let p of cfg.plans){
  body+=full('<h3>'+esc(p.name)+'</h3>')+field('Nome do plano','name-'+p.id,p.name,'text','required')+
  field('Preço mensal (R$)','price-'+p.id,(p.price/100).toFixed(2),'number','min="0" step=".01" required')+
  field('Limite de acessos','limit-'+p.id,p.userLimit,'number','min="1" max="500" required')+
  full('<div class="choice-list">'+Object.entries(featureNames).map(([k,n])=>'<label class="check-choice"><input type="checkbox" name="feature-'+p.id+'" value="'+k+'" '+(p.features.includes(k)?'checked':'')+'> '+esc(n)+'</label>').join('')+'</div>');
 }
 modal('Planos da plataforma',formGrid(body),'Salvar',async(f,form)=>{
  let fd=new FormData(form),plans=cfg.plans.map(p=>({id:p.id,name:f['name-'+p.id],price:cents(f['price-'+p.id]),userLimit:Number(f['limit-'+p.id]),features:fd.getAll('feature-'+p.id)}));
  await action('platform-config',{trialDays:Number(f.trialDays),plans});close();render();toast('Planos atualizados.');
 });
}
function platformAssign(id){
 let cfg=S.data.platformConfig,t=S.data.tenants.find(x=>x.slug===id);
 modal('Alterar plano de '+t.name,select('Plano','plan',cfg.plans.map(p=>[p.id,p.name]),t.platformPlan||cfg.plans[0].id),'Aplicar',async f=>{
  await action('platform-assign',{target:id,plan:f.plan});close();render();toast('Plano aplicado.');
 });
}
function auditPage(){return title('Auditoria','Histórico de ações registradas.')+simpleTiles(S.data.audit||[],a=>'<article class="tile"><span class="tile-kicker">Registro de auditoria</span><h3>'+esc(a.action)+'</h3><p>'+esc(a.detail)+'</p><span class="muted small">'+esc(a.actor)+' · '+esc(fmt(a.created_at))+' '+time(a.created_at)+'</span></article>')}
function page(){
 if(S.view==='dashboard')return dashboard();
 if(S.view==='agenda')return agenda();
 if(kindInfo[S.view])return entityPage(S.view);
 return ({pos,finance,commissions,subscriptions,notifications,reviews,conversations:conversationPage,reports,settings,platform,audit:auditPage}[S.view]||dashboard)();
}
function login(shop=S.shop,role='owner'){
 S.loginShop=shop;S.roleChoice=role;
 let shops=(S.data.tenants||[]).filter(t=>t.active).map(t=>[t.slug,t.name]);
 if(!shops.some(([id])=>id===shop))shops.push([shop,S.data.tenant?.name||shop]);
 const demo=['estudio-fio','casa-navalha'].includes(shop);
 const emailFor=r=>(roles.find(x=>x[0]===r)?.[2]||'')+'@renteia.demo';
 let d=modal('Escolha seu acesso',
  '<p class="access-intro">Selecione a barbearia e o perfil para abrir a área correspondente.</p>'+
  select('Barbearia','shop',shops,shop,'data-login-shop')+
  '<div class="access-heading">Perfis de acesso</div>'+accessCards(role,true)+
  '<input type="hidden" name="role" value="'+esc(role)+'">'+
  '<div class="credential-details"><p class="credential-hint">'+(demo?'Ao selecionar um perfil, os dados fictícios de acesso são preenchidos.':'Informe as credenciais fornecidas pela barbearia.')+'</p><div class="credential-fields">'+field('E-mail','email',demo?emailFor(role):'','email','autocomplete="username" required')+field('Senha','password',demo?'Renteia@2026':'','password','autocomplete="current-password" required')+'</div></div>'+
  '<div class="access-extra"><button type="button" class="text-action" data-act="register">Criar conta de cliente</button></div>',
  'Entrar no painel',async f=>{
   await ensureSession();if(restorePromise)await restorePromise;
   await api('login',{slug:f.shop,email:f.email,password:f.password});
   S.shop=f.shop;S.panelSession=null;await load();close();
   if(S.pendingBooking&&S.data.role==='client'){let p=S.pendingBooking;S.pendingBooking=null;await action('book',p);toast('Agendamento confirmado.');go('agenda')}
   else {S.pendingBooking=null;go(S.data.role==='platform'?'platform':'dashboard')}
  });
 d.classList.add('access-dialog');
 const form=$('#modal-form',d);
 const sync=()=>{let available=['estudio-fio','casa-navalha'].includes(form.elements.shop.value);
  $('.access-grid',d).hidden=!available;
  form.elements.email.value=available?emailFor(form.elements.role.value):'';
  form.elements.password.value=available?'Renteia@2026':'';
  $('.credential-hint',d).textContent=available?'Ao selecionar um perfil, os dados fictícios de acesso são preenchidos.':'Informe as credenciais fornecidas pela barbearia.';
 };
 form.elements.shop.addEventListener('change',sync);sync();
}
function shopSelect(){
 let shops=(S.data.tenants||[]).filter(t=>t.active).map(t=>[t.slug,t.name]);
 modal('Selecionar barbearia',select('Barbearia','shop',shops,S.shop),'Selecionar',async f=>{
  await ensureSession();if(isAuth()&&S.data.role!=='platform'){await api('logout',{});}
  S.shop=f.shop;S.panelSession=null;
  if(isAuth()&&S.data.role==='platform')await load();
  else {S.data=await api('public-state?shop='+encodeURIComponent(S.shop));liveData=true}
  close();go('shop');toast('Barbearia selecionada.');
 });
}
function account(){
 modal('Sua sessão','<div class="stack"><strong>'+esc(roleName(S.data.role))+'</strong><p class="muted">'+esc(S.data.user?.name)+'</p><div class="actions">'+btn('Página pública','home','shop','btn-light')+btn('Trocar acesso','change-login','user','btn-light')+btn('Sair','logout','logout','btn-dark')+'</div></div>');
}
function nextOpen(d){
 let t=S.data.tenant,v=d;
 for(let i=0;i<8;i++,v=shift(v,1)){
  let wd=new Date(v+'T12:00:00Z').getUTCDay(),close=stamp(v,'00:00')+(t.close??19)*3600000;
  if(!t.closedDates?.includes(v)&&(t.days||[2,3,4,5,6]).includes(wd)&&close>Date.now()+((t.minNotice||0)+60)*60000)return v;
 }return d;
}
async function booking(service='',pro='',existing=null,suggestion=null){
 if(isAuth()&&S.data.role==='barber')throw Error('Este perfil não cria reservas.');
 let services=ent('services').filter(s=>s.active&&(isAuth()&&S.data.role!=='client'||s.online!==false)),pros=ent('professionals').filter(p=>p.active);
 let chosen=existing?.services||suggestion?.services||[service||services[0]?.id],p=existing?.pro_id||suggestion?.pro||pro||'any',date=existing?dateKey(existing.start):suggestion?.start?dateKey(suggestion.start):nextOpen(dateKey());
 let staff=isAuth()&&S.data.role!=='client',cl=existing?.client_id||ent('clients')[0]?.id||'';
 let choices='<div class="choice-list">'+services.map(s=>'<label class="check-choice"><input type="checkbox" name="services" value="'+s.id+'" '+(chosen.includes(s.id)?'checked':'')+'><span class="grow"><strong>'+esc(s.name)+'</strong><small>'+s.minutes+' min · '+money(s.price)+'</small></span></label>').join('')+'</div>';
 let body='<div class="stack"><div class="eyebrow muted">Serviços</div>'+choices+formGrid(select('Profissional','pro',[['any','Qualquer profissional disponível'],...pros.map(x=>[x.id,x.name])],p)+field('Data','date',date,'date','min="'+dateKey()+'" required'))+
 (staff?select('Cliente','client',options('clients').slice(0,300),cl,'required'):'')+
 (S.data.role==='client'&&S.data.subscriptions?.length?select('Crédito de assinatura','credit',[['','Sem crédito'],...S.data.subscriptions.filter(s=>s.status==='ativa'&&s.credits>s.reserved).map(s=>[s.id,nm('plans',s.plan_id)])],''):'')+
 '<div><strong>Horários disponíveis</strong><div id="slots" class="slots"><span class="muted small">Consultando…</span></div></div>'+
 (staff&&!existing&&['owner','manager','reception'].includes(S.data.role)?'<label class="check-choice"><input type="checkbox" name="repeat"> Repetir semanalmente</label>'+formGrid(field('Quantidade de reservas','count',4,'number','min="2" max="4"')+field('Intervalo em semanas','weeks',1,'number','min="1" max="4"')):'')+
 '<div id="booking-total" class="checkout-summary"></div><input type="hidden" name="start" required><input type="hidden" name="resolvedPro"></div>';
 let d=modal(existing?'Reagendar atendimento':'Agendar horário',body,existing?'Salvar alteração':'Confirmar horário',async(f,form)=>{
  let ids=new FormData(form).getAll('services');if(!ids.length||!f.start)throw Error('Selecione serviços e horário disponível.');
  let payload={services:ids,pro:f.pro==='any'?f.resolvedPro:f.pro,start:Number(f.start),client:f.client||'',credit:f.credit||'',id:existing?.id};
  if(!isAuth()){S.pendingBooking=payload;close();login(S.shop,'client');return}
  if(f.repeat&&!existing){
   let r=await action('book-series',{...payload,count:Number(f.count),weeks:Number(f.weeks)});
   close();toast(r.created.length+' reservas criadas'+(r.skipped.length?' · '+r.skipped.length+' conflitos ou horários indisponíveis.':'.'));go('agenda');return;
  }
  await action(existing?'reschedule':'book',payload);close();toast(existing?'Horário alterado.':'Agendamento confirmado.');go('agenda');
 },{copy:'Selecione os serviços, profissional, data e horário.'});
 let form=$('#modal-form',d),serial=0;
 async function refresh(){
  let fd=new FormData(form),ids=fd.getAll('services'),pro=fd.get('pro'),date=fd.get('date'),slot=$('#slots',d),total=$('#booking-total',d),seq=++serial;
  form.elements.start.value='';form.elements.resolvedPro.value='';let chosen=services.filter(s=>ids.includes(s.id));total.textContent=chosen.reduce((a,s)=>a+s.minutes,0)+' min · '+money(chosen.reduce((a,s)=>a+s.price,0));
  if(!ids.length||!date||!pro){slot.textContent='Selecione os serviços e a data.';return}
  slot.innerHTML='<span class="muted small">Consultando…</span>';
  try{let r=await api('availability',{slug:S.shop,services:ids,pro,date});if(seq!==serial||!d.isConnected)return;
   let choices=pro==='any'?(r.options||[]):r.slots.map(start=>({start,pro}));
   slot.innerHTML=choices.length?choices.map(o=>'<button type="button" class="slot '+(o.start===suggestion?.start?'active':'')+'" data-act="slot" data-id="'+o.start+'" data-pro="'+esc(o.pro)+'">'+time(o.start)+(pro==='any'?' · '+esc(nm('professionals',o.pro)):'')+'</button>').join(''):'<span class="muted small">Sem horários. Escolha outra data ou profissional.</span>';
   let selected=choices.find(o=>o.start===suggestion?.start);
   if(selected){form.elements.start.value=String(selected.start);form.elements.resolvedPro.value=selected.pro}
  }catch(e){if(seq===serial)slot.textContent=e.message}
 }
 form.addEventListener('change',e=>{if(['services','pro','date'].includes(e.target.name))refresh()});await refresh();
}
function bookingDetail(id){
 let b=S.data.bookings.find(x=>x.id===id);if(!b)return;
 let role=S.data.role,canStaff=['owner','manager','reception'].includes(role),moves={confirmado:['presente','cancelado','falta'],pendente:['confirmado','cancelado'],presente:['em_atendimento','cancelado'],em_atendimento:['concluido']};
 let allowed=(moves[b.status]||[]).filter(s=>canStaff||(role==='barber'&&['em_atendimento','concluido'].includes(s))||(role==='client'&&s==='cancelado'));
 modal('Detalhes do atendimento','<div class="stack"><div class="checkout-summary"><strong>'+esc(nm('clients',b.client_id))+'</strong><p>'+esc(fmt(b.start,{weekday:'long',day:'numeric',month:'long'}))+' · '+time(b.start)+' – '+time(b.finish)+'</p></div><p>'+esc(b.services.map(x=>nm('services',x)).join(' + '))+'</p><p class="muted">'+esc(nm('professionals',b.pro_id))+' · '+money(b.price)+'</p><div>'+stat(b.status)+'</div><div class="actions">'+allowed.map(s=>btn((statusMap[s]||[s])[0],'transition','check','btn-light','data-id="'+id+'" data-status="'+s+'"')).join('')+
 ((canStaff||(role==='barber'&&b.pro_id===S.data.user?.ref))&&['presente','em_atendimento'].includes(b.status)?btn('Adicionar serviço','add-services','plus','btn-light','data-id="'+id+'"'):'')+
 ((canStaff||role==='client')&&['confirmado','pendente'].includes(b.status)?btn('Reagendar','reschedule','calendar','btn-light','data-id="'+id+'"'):'')+
 (canStaff&&b.status==='concluido'&&!(S.data.sales||[]).some(s=>s.booking_id===id)?btn('Receber','checkout','credit','btn-dark','data-id="'+id+'"'):'')+
 btn('Imprimir atendimento','receipt','print','btn-light','data-type="booking" data-id="'+id+'"')+
 ((S.data.sales||[]).some(s=>s.booking_id===id)?btn('Comprovante de pagamento','receipt','print','btn-light','data-type="payment" data-id="'+id+'"'):'')+'</div></div>');
}
function confirmAction(heading,copy,operation){
 modal(heading,'<p>'+esc(copy)+'</p>','Confirmar',async()=>{
  await operation();close();render();toast('Operação registrada.');
 });
}
function checkout(id){
 let b=S.data.bookings.find(x=>x.id===id);if(!b)return;
 let canDiscount=['owner','manager'].includes(S.data.role),methods=['Pix','Crédito','Débito','Dinheiro'];
 let body='<div class="checkout-summary"><strong>'+esc(nm('clients',b.client_id))+'</strong><p>'+esc(b.services.map(s=>nm('services',s)).join(' + '))+'</p><p>'+esc(nm('professionals',b.pro_id))+' · '+money(b.price)+'</p></div>'+
 (canDiscount?field('Desconto (R$)','discount','0.00','number','min="0" step=".01"'):'<input type="hidden" name="discount" value="0">')+
 '<div class="eyebrow muted">Pagamentos</div>'+methods.map((m,i)=>'<label class="field">'+esc(m)+' (R$)<input type="number" name="pay'+i+'" min="0" step=".01" value="'+(i===0?(b.price/100).toFixed(2):'0.00')+'"></label>').join('')+
 field('Dinheiro entregue (R$), se houver','tender','0.00','number','min="0" step=".01"')+'<div id="checkout-total" class="checkout-summary" role="status"></div>';
 let d=modal('Receber comanda',body,'Registrar pagamento',async f=>{
  let discount=cents(f.discount),payments=methods.map((method,i)=>({method,amount:cents(f['pay'+i])})).filter(p=>p.amount>0),total=b.price-discount;
  if(total<0||payments.reduce((a,p)=>a+p.amount,0)!==total)throw Error('Os pagamentos devem somar o valor final.');
  let cash=payments.find(p=>p.method==='Dinheiro')?.amount||0,tender=cents(f.tender);
  if(cash&&tender&&tender<cash)throw Error('O dinheiro entregue é menor que o pagamento em dinheiro.');
  if(total===0)payments=[{method:'Dinheiro',amount:0}];
  await action('checkout',{booking:id,discount,payments});close();render();toast('Pagamento registrado.');
 });
 let form=$('#modal-form',d);
 const update=()=>{let f=Object.fromEntries(new FormData(form)),total=b.price-cents(f.discount),paid=methods.reduce((a,_,i)=>a+cents(f['pay'+i]),0),cash=cents(f.pay3),tender=cents(f.tender);
  $('#checkout-total',d).textContent='Total '+money(total)+' · Informado '+money(paid)+' · Diferença '+money(total-paid)+(cash&&tender>=cash?' · Troco '+money(tender-cash):'');
 };form.addEventListener('input',update);update();
}
function cashForm(kind){
 let cash=(S.data.cash||[]).find(c=>c.status==='aberto'),opening=kind==='cash-open',closing=kind==='cash-close';
 if(closing&&!cash)return;
 let body=opening?field('Saldo inicial (R$)','amount','0.00','number','min="0" step=".01" required')+
 '<label class="field">Observações<textarea name="notes"></textarea></label>':
 closing?field('Valor físico contado (R$)','amount','0.00','number','min="0" step=".01" required')+
 '<label class="field">Justificativa / observações<textarea name="notes"></textarea></label>':
 select('Tipo','type',[['receita','Entrada / suprimento'],['despesa','Saída / sangria']])+field('Categoria','category','','text','required')+
 field('Valor (R$)','amount','0.00','number','min=".01" step=".01" required')+select('Forma','method',['Dinheiro','Pix','Crédito','Débito']);
 modal(opening?'Abrir caixa':closing?'Fechar caixa':'Movimentar caixa',body,'Registrar',async f=>{
  await action(kind,{...f,amount:cents(f.amount)});close();render();toast('Caixa atualizado.');
 });
}
function walkInForm(){
 let pros=ent('professionals').filter(p=>p.active),services=ent('services').filter(s=>s.active);
 let body=formGrid(select('Cliente','client',options('clients'),'', 'required')+select('Profissional','pro',pros.map(p=>[p.id,p.name]),'', 'required'))+
 '<div class="choice-list">'+services.map(s=>'<label class="check-choice"><input type="checkbox" name="services" value="'+esc(s.id)+'"> '+esc(s.name)+' · '+money(s.price)+'</label>').join('')+'</div>';
 modal('Atendimento sem reserva',body,'Registrar presença',async(f,form)=>{
  let services=new FormData(form).getAll('services');if(!services.length)throw Error('Selecione pelo menos um serviço.');
  let r=await action('book',{client:f.client,pro:f.pro,services,walkIn:true});close();toast('Presença registrada.');go('agenda');bookingDetail(r.id);
 });
}
function extraServicesForm(id){
 let b=S.data.bookings.find(x=>x.id===id),p=find('professionals',b?.pro_id);if(!b||!p)return;
 let services=ent('services').filter(s=>s.active&&p.services?.includes(s.id)&&!b.services.includes(s.id));
 modal('Adicionar serviços à comanda',services.length?'<div class="choice-list">'+services.map(s=>'<label class="check-choice"><input type="checkbox" name="services" value="'+esc(s.id)+'"> '+esc(s.name)+' · '+money(s.price)+'</label>').join('')+'</div>':empty('Nenhum serviço adicional disponível.'),'Salvar serviços',async(f,form)=>{
  let services=new FormData(form).getAll('services');if(!services.length)throw Error('Selecione pelo menos um serviço.');
  await action('add-services',{id,services});close();toast('Comanda atualizada.');bookingDetail(id);
 });
}
function editEntity(kind,id){
 let x=id?find(kind,id):null,d=x||{},body=field('Nome','name',d.name||'','text','required');
 if(kind==='clients')body+=field('Telefone','phone',d.phone||'','tel')+field('E-mail','email',d.email||'','email')+field('Nascimento','birth',d.birth||'','date')+field('Origem','origin',d.origin||'Cadastro')+full('<label class="field">Observações<textarea name="notes">'+esc(d.notes||'')+'</textarea></label>');
 if(kind==='services')body+=field('Preço (R$)','price',d.price!=null?(d.price/100).toFixed(2):'60.00','number','min="0" step=".01" required')+field('Duração (min)','minutes',d.minutes||40,'number','min="5" max="240" required')+
 field('Preparação (min)','buffer',d.buffer||0,'number','min="0" max="120" required')+field('Categoria','category',d.category||'Cortes')+
 select('Regra de comissão','commissionMode',[['profissional','Percentual do profissional'],['percentual','Percentual do serviço'],['fixo','Valor fixo por serviço']],d.commissionMode||'profissional')+
 field('Valor (% ou R$)','commissionValue',d.commissionMode==='fixo'?(d.commissionValue/100).toFixed(2):d.commissionValue??40,'number','min="0" step=".01"')+
 full('<label class="check-choice"><input type="checkbox" name="online" '+(d.online!==false?'checked':'')+'> Disponível para agendamento online</label>')+full('<label class="field">Descrição<textarea name="description">'+esc(d.description||'')+'</textarea></label>');
 if(kind==='professionals')body+=field('Especialidade','specialty',d.specialty||'')+field('Comissão (%)','commission',d.commission??40,'number','min="0" max="100"')+field('Abertura (hora)','startHour',d.startHour??9,'number','min="0" max="22"')+field('Encerramento (hora)','endHour',d.endHour??19,'number','min="1" max="24"')+full('<div class="choice-list">'+ent('services').map(s=>'<label class="check-choice"><input type="checkbox" name="services" value="'+s.id+'" '+(!x||d.services?.includes(s.id)?'checked':'')+'> '+esc(s.name)+'</label>').join('')+'</div>');
 if(kind==='plans')body+=field('Valor (R$)','price',d.price!=null?(d.price/100).toFixed(2):'180.00','number','min="0" step=".01" required')+field('Créditos','credits',d.credits||4,'number','min="1" max="100"')+field('Validade (dias)','days',d.days||30,'number','min="1" max="365"')+full('<label class="field">Descrição<textarea name="description">'+esc(d.description||'')+'</textarea></label>');
 if(kind==='professionals')body+=full('<div class="eyebrow muted">Dias disponíveis</div><div class="choice-list">'+['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map((n,i)=>'<label class="check-choice"><input type="checkbox" name="workDays" value="'+i+'" '+((d.days||S.data.tenant.days||[]).includes(i)?'checked':'')+'> '+n+'</label>').join('')+'</div>');
 if(kind==='plans')body+=full('<div class="eyebrow muted">Serviços incluídos · sem seleção, todos</div><div class="choice-list">'+ent('services').map(s=>'<label class="check-choice"><input type="checkbox" name="services" value="'+s.id+'" '+(d.services?.includes(s.id)?'checked':'')+'> '+esc(s.name)+'</label>').join('')+'</div>');
 if(kind==='expenses')body+=field('Valor (R$)','amount',d.amount!=null?(d.amount/100).toFixed(2):'0.00','number','min="0" step=".01"')+field('Vencimento','due',d.due||dateKey(),'date','required')+field('Categoria','category',d.category||'Operação')+select('Pagamento','method',['Pix','Dinheiro','Crédito','Débito'],d.method||'Pix');
 if(['clients','professionals','services'].includes(kind))body+=full(field('Foto PNG, JPEG ou WebP até 250 KB','image','','file','accept="image/png,image/jpeg,image/webp"'));
 body+=full('<label class="check-choice"><input type="checkbox" name="active" '+(d.active!==false?'checked':'')+'> Ativo</label>');
 modal((x?'Editar ':'Cadastrar ')+({clients:'cliente',professionals:'profissional',services:'serviço',plans:'plano',expenses:'despesa'}[kind]||''),formGrid(body),'Salvar',async(f,form)=>{
  if('price'in f)f.price=cents(f.price);if('amount'in f)f.amount=cents(f.amount);
  for(let k of ['minutes','buffer','commission','credits','days','startHour','endHour','commissionValue'])if(k in f)f[k]=Number(f[k]);
  if(kind==='services'){f.online=new FormData(form).has('online');if(f.commissionMode==='fixo')f.commissionValue=cents(f.commissionValue)}
  if(kind==='professionals'||kind==='plans')f.services=new FormData(form).getAll('services');
  if(kind==='professionals')f.days=new FormData(form).getAll('workDays').map(Number);
  if('image'in f){let image=await readPhoto(f.image);delete f.image;if(image)f.image=image}
  f.active=new FormData(form).has('active');await action('entity',{kind,id:id||undefined,data:f});close();render();toast('Cadastro salvo.');
 });
}
function clientDetail(id){
 let c=find('clients',id);if(!c)return;
 let bs=(S.data.bookings||[]).filter(b=>b.client_id===id).sort((a,b)=>b.start-a.start),done=bs.filter(b=>b.status==='concluido');
 let sales=(S.data.sales||[]).filter(s=>s.client_id===id),total=sales.reduce((a,s)=>a+s.total,0),subs=(S.data.subscriptions||[]).filter(s=>s.client_id===id);
 let rows=items=>items.map(b=>'<div class="list-row"><div class="grow"><strong>'+esc(fmt(b.start))+' · '+time(b.start)+'</strong><p>'+esc(b.services.map(s=>nm('services',s)).join(' + '))+' · '+esc(nm('professionals',b.pro_id))+'</p></div>'+stat(b.status)+'</div>').join('')||empty('Sem registros.');
 modal(c.name,'<div class="stack"><p class="muted">'+esc(c.phone||'Telefone não informado')+' · '+esc(c.email||'E-mail não informado')+'</p>'+
 '<div class="detail-stats"><div><small>Total registrado</small><strong>'+money(total)+'</strong></div><div><small>Ticket médio</small><strong>'+money(sales.length?Math.round(total/sales.length):0)+'</strong></div><div><small>Atendimentos</small><strong>'+done.length+'</strong></div></div>'+
 '<p class="muted">Faltas '+bs.filter(b=>b.status==='falta').length+' · Cancelamentos '+bs.filter(b=>b.status==='cancelado').length+' · Último atendimento '+(done.length?esc(fmt(done[0].start)):'—')+'</p>'+
 '<p class="muted">Nascimento '+esc(c.birth||'—')+' · Preferência '+esc(c.preferred?nm('professionals',c.preferred):'—')+' · Origem '+esc(c.origin||'—')+'</p>'+
 (c.notes?'<p>Observações internas · '+esc(c.notes)+'</p>':'')+
 '<h3>Próximos horários</h3>'+rows(bs.filter(b=>b.start>Date.now()&&!['cancelado','falta'].includes(b.status)).slice().reverse().slice(0,5))+
 '<h3>Histórico</h3>'+btn('Imprimir histórico','receipt','print','btn-light btn-small','data-type="client" data-id="'+esc(id)+'"')+rows(bs.filter(b=>b.start<=Date.now()).slice(0,12))+
 '<h3>Assinaturas</h3>'+(subs.map(s=>'<div class="list-row"><div class="grow"><strong>'+esc(nm('plans',s.plan_id))+'</strong><p>'+Math.max(0,s.credits-s.reserved)+' créditos · até '+esc(fmt(s.expires))+'</p></div>'+stat(s.status)+'</div>').join('')||empty('Sem assinaturas.'))+
 '<h3>Pagamentos</h3>'+(sales.slice(0,8).map(s=>'<div class="list-row"><div class="grow">'+esc(fmt(s.created_at))+'</div><strong>'+money(s.total)+'</strong></div>').join('')||empty('Sem pagamentos.'))+'</div>');
}
function professionalDetail(id){
 let p=find('professionals',id);if(!p)return;
 let bs=(S.data.bookings||[]).filter(b=>b.pro_id===id&&b.start>=rangeStart(S.period)),sales=(S.data.sales||[]).filter(s=>s.pro_id===id&&s.created_at>=rangeStart(S.period));
 let counts={};for(let b of bs.filter(b=>b.status==='concluido'))for(let id of b.services)counts[id]=(counts[id]||0)+1;
 modal('Desempenho de '+p.name,'<div class="stack">'+portrait('professionals',p,'detail-portrait')+
 '<div class="detail-stats"><div><small>Faturamento</small><strong>'+money(sales.reduce((a,s)=>a+s.total,0))+'</strong></div><div><small>Comissões</small><strong>'+money(sales.reduce((a,s)=>a+s.commission,0))+'</strong></div><div><small>Concluídos</small><strong>'+bs.filter(b=>b.status==='concluido').length+'</strong></div></div>'+
 '<h3>Serviços no período</h3>'+(Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([id,n])=>'<div class="bar-label"><span>'+esc(nm('services',id))+'</span><strong>'+n+'</strong></div>').join('')||empty('Sem atendimentos.'))+'</div>');
}
function profileForm(){
 let c=ent('clients')[0];if(!c)return;
 modal('Meus dados',formGrid(full(field('Nome','name',c.name,'text','required'))+field('Telefone','phone',c.phone||'','tel')+field('Nascimento','birth',c.birth||'','date')+
 full(select('Profissional preferencial','preferred',[['','Sem preferência'],...options('professionals')],c.preferred||''))),'Salvar',async f=>{await action('profile',f);close();render();toast('Dados atualizados.')});
}
function registerForm(){
 modal('Criar conta de cliente',formGrid(full(field('Nome','name','','text','required'))+full(field('E-mail','email','','email','required autocomplete="email"'))+
 field('Telefone','phone','','tel')+field('Senha','password','','password','required minlength="8" autocomplete="new-password"')),'Criar conta',async f=>{
  await api('register',{...f,slug:S.shop});await load();close();
  if(S.pendingBooking){let p=S.pendingBooking;S.pendingBooking=null;await action('book',p);go('agenda')}else go('dashboard');
  toast('Conta criada.');
 });
}
function userForm(){
 modal('Criar acesso',formGrid(field('E-mail','email','','email','required')+field('Senha inicial','password','','password','minlength="8" required autocomplete="new-password"')+
 select('Perfil','role',[['manager','Gerente'],['reception','Recepção e caixa'],['barber','Barbeiro']])+select('Profissional (para barbeiro)','ref',[['','Selecione'],...options('professionals')])),'Criar acesso',async f=>{await action('user-create',f);close();render();toast('Acesso criado.')});
}
function provisionForm(){
 modal('Cadastrar barbearia',formGrid(full(field('Nome comercial','name','','text','required'))+field('Identificador','newSlug','','text','required pattern="[a-z0-9]+(-[a-z0-9]+)*"')+field('Endereço','address')),'Cadastrar',async f=>{
  let r=await action('provision',f);close();render();modal('Acesso inicial do proprietário','<p class="muted">Guarde os dados de acesso desta barbearia.</p><div class="checkout-summary"><p>E-mail</p><strong>'+esc(r.email)+'</strong><p>Senha inicial</p><strong>'+esc(r.password)+'</strong></div>');
 });
}
function blockForm(){
 let ps=ent('professionals');if(S.data.role==='barber')ps=ps.filter(p=>p.id===S.data.user.ref);
 modal('Bloquear horário',formGrid(select('Profissional','pro',ps.map(p=>[p.id,p.name]))+field('Data','date',S.date,'date','required')+field('Início','start','12:00','time','required')+field('Fim','end','13:00','time','required')+full(field('Motivo','reason','','text','required'))),'Bloquear',async f=>{
  await action('block',{pro:f.pro,start:stamp(f.date,f.start),finish:stamp(f.date,f.end),reason:f.reason});close();render();toast('Horário bloqueado.');
 });
}
function subscriptionForm(){
 modal('Contratar plano',formGrid(select('Cliente','client',options('clients'))+select('Plano','plan',options('plans').filter(([id])=>find('plans',id).active))),'Ativar',async f=>{await action('subscription',{mode:'create',...f});close();render();toast('Assinatura ativada.')});
}
function reviewForm(){
 let reviewed=new Set((S.data.reviews||[]).map(r=>r.booking_id));
 let bs=S.data.bookings.filter(b=>b.status==='concluido'&&!reviewed.has(b.id));
 modal('Avaliar atendimento',formGrid(full(select('Atendimento','booking',bs.map(b=>[b.id,fmt(b.start)+' · '+b.services.map(s=>nm('services',s)).join(', ')])))+
 select('Nota','rating',[5,4,3,2,1])+full('<label class="field">Comentário<textarea name="comment"></textarea></label>')+
 full('<label class="check-choice"><input type="checkbox" name="public"> Autorizar exibição pública</label>')),'Enviar',async f=>{
  await action('review',{...f,rating:Number(f.rating),public:!!f.public});close();render();toast('Avaliação registrada.');
 });
}
function chatDialog(id='',pub=false){
 const client=S.data.role==='client',staff=!pub&&!client;
 if(!staff&&S.data.tenant.assistantEnabled===false){toast('Assistente desativado.',true);return}
 if(staff&&!id){
  modal('Nova conversa',select('Cliente','client',options('clients'),'', 'required')+'<label class="field">Mensagem<textarea name="message" required maxlength="700"></textarea></label>','Enviar',async f=>{
   let r=await action('chat',{client:f.client,message:f.message});close();render();chatDialog(r.id);
  });return;
 }
 let convo=(S.data.conversations||[]).find(c=>c.id===id);
 if(client&&!id){
  convo=[...(S.data.conversations||[])].sort((a,b)=>b.updated_at-a.updated_at)[0];
  id=convo?.id||'';
 }
 const storageKey='renteia-chat-'+S.shop;
 if(pub&&!id)id=sessionStorage.getItem(storageKey)||'';
 let messages=convo?.messages||[],current=id,mode=convo?.mode||'guiado',recognizer=null,readAloud=false,closed=false,busy=false;
 const voiceAllowed=S.data.tenant.assistantVoice!==false&&!staff;
 let d=modal(pub?'Assistente do estúdio':'Atendimento',
  '<div id="chat-history" class="chat-history" role="log" aria-live="polite"></div>'+
  (voiceAllowed?'<div class="chat-voice"><button type="button" class="btn btn-light btn-small" id="voice-read" aria-pressed="false">Ler respostas em português</button><button type="button" class="btn btn-light btn-small" id="voice-mic">Usar microfone</button><p class="small muted">O ditado usa o reconhecimento do navegador, que pode processar o áudio pelo serviço do fabricante. O microfone só é ativado quando você solicitar.</p><p id="voice-status" class="small muted" role="status"></p></div>':'')+
  '<label class="field" style="margin-top:12px">Mensagem<input name="message" required autocomplete="off" placeholder="Escreva sua mensagem"></label>',
  'Enviar',async(f,form)=>{
   if(busy)return;
   busy=true;try{
    let r=pub?await api('chat-public',{slug:S.shop,id:current||undefined,message:f.message}):await action('chat',{id:current||undefined,message:f.message});
    current=r.id;if(pub)sessionStorage.setItem(storageKey,current);
    if(!pub)r=await api('chat-read',{slug:S.shop,id:current});
    messages=r.messages;mode=r.mode;form.elements.message.value='';draw();speakLast();
   }finally{busy=false}
  });
 const history=$('#chat-history',d),status=$('#voice-status',d),form=$('#modal-form',d);
 function draw(){
  const last=messages.at(-1);
  history.innerHTML=(mode==='aguardando'?'<p class="chat-state">Aguardando atendimento da equipe</p>':mode==='humano'?'<p class="chat-state">Atendimento humano</p>':'')+
   messages.map(m=>'<div class="bubble '+(['Cliente','Visitante','Equipe'].includes(m.from)?'me':'')+'"><small>'+esc(m.from)+'</small>'+esc(m.text)+'</div>').join('')+
   (!messages.length?'<p class="muted">'+esc(S.data.tenant.assistantWelcome||'Olá! Posso consultar serviços, preços, planos e horários.')+'</p>':'');
  if(last?.from==='Assistente'&&last.choices&&mode==='guiado'){
   let box=document.createElement('div');box.className='chat-choices';
   last.choices.forEach((c,i)=>{let b=document.createElement('button');b.type='button';b.className='btn btn-light btn-small';b.textContent=c.label;b.onclick=()=>choose(i);box.append(b)});history.append(box);
  }
  if(last?.from==='Assistente'&&last.proposal&&mode==='guiado'){
   let b=document.createElement('button');b.type='button';b.className='btn btn-dark btn-small';
   b.textContent=last.proposal.kind==='cancel'?'Confirmar cancelamento':pub?'Revisar agendamento':'Confirmar horário';
   b.onclick=async()=>{if(busy)return;busy=true;b.disabled=true;try{
    if(pub){let p=last.proposal;close();await booking('', '',null,p);return}
    await action('chat',{id:current,confirm:true});let r=await api('chat-read',{slug:S.shop,id:current});messages=r.messages;mode=r.mode;draw();speakLast();
   }catch(e){toast(e.message,true);b.disabled=false}finally{busy=false}};history.append(b);
  }
  history.scrollTop=history.scrollHeight;
 }
 async function choose(i){
  if(busy)return;busy=true;
  try{let r=pub?await api('chat-public',{slug:S.shop,id:current,choose:i}):await action('chat',{id:current,choose:i});
   if(!pub)r=await api('chat-read',{slug:S.shop,id:current});messages=r.messages;mode=r.mode;draw();speakLast();
  }catch(e){toast(e.message,true)}finally{busy=false}
 }
 async function refresh(){
  if(!current||busy||closed)return;
  try{let r=pub?await api('chat-public',{slug:S.shop,id:current,read:true}):await api('chat-read',{slug:S.shop,id:current});
   if(JSON.stringify(messages)!==JSON.stringify(r.messages)||mode!==r.mode){messages=r.messages;mode=r.mode;draw()}
  }catch(e){if(pub){sessionStorage.removeItem(storageKey);current='';messages=[];mode='guiado';draw()}}
 }
 function portugueseVoice(){
  if(!('speechSynthesis' in window))return null;
  let voices=window.speechSynthesis.getVoices();
  return voices.find(v=>/^pt[-_]BR$/i.test(v.lang))||voices.find(v=>/^pt(?:[-_]|$)/i.test(v.lang))||null;
 }
 function speakLast(){
  if(!readAloud||messages.at(-1)?.from!=='Assistente')return;
  let v=portugueseVoice();if(!v){status.textContent='Nenhuma voz em português disponível neste navegador.';return}
  speechSynthesis.cancel();let speech=new SpeechSynthesisUtterance(messages.at(-1).text);
  speech.lang=v.lang;speech.voice=v;speechSynthesis.speak(speech);
 }
 if(voiceAllowed){
  let read=$('#voice-read',d),mic=$('#voice-mic',d),Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  read.disabled=!('speechSynthesis' in window);
  read.onclick=()=>{if(!portugueseVoice()){status.textContent='Nenhuma voz em português disponível neste navegador.';return}
   readAloud=!readAloud;read.setAttribute('aria-pressed',String(readAloud));read.textContent=readAloud?'Leitura ativada':'Ler respostas em português';
   if(readAloud)speakLast();else speechSynthesis.cancel();
  };
  if(!Recognition){mic.disabled=true;status.textContent='Ditado por voz indisponível neste navegador.'}
  else mic.onclick=()=>{
   if(recognizer){recognizer.stop();return}
   let r=new Recognition();recognizer=r;r.lang='pt-BR';r.interimResults=false;r.continuous=false;
   r.onstart=()=>{mic.textContent='Parar microfone';status.textContent='Ouvindo em português do Brasil…'};
   r.onresult=e=>{form.elements.message.value=e.results[0][0].transcript;form.elements.message.focus();status.textContent='Revise o texto antes de enviar.'};
   r.onerror=()=>{status.textContent='Não foi possível usar o microfone. Confira a permissão do navegador.'};
   r.onend=()=>{recognizer=null;mic.textContent='Usar microfone'};
   try{r.start()}catch{recognizer=null;status.textContent='Não foi possível iniciar o ditado.'}
  };
 }
 const timer=setInterval(refresh,10000);
 d.addEventListener('close',()=>{closed=true;clearInterval(timer);recognizer?.abort();if(readAloud&&'speechSynthesis' in window)speechSynthesis.cancel()},{once:true});
 draw();refresh();
}
function exportData(type){
 let report=type==='report'?reportData():null;
 let rows=report?report.rows:
 type==='commissions'?(S.data.sales||[]).filter(s=>s.created_at>=rangeStart(S.period)).map(s=>[dateKey(s.created_at),nm('professionals',s.pro_id),s.commission/100]):
 (S.data.ledger||[]).filter(s=>s.created_at>=rangeStart(S.period)).map(s=>[dateKey(s.created_at),s.type,s.category,s.method,s.amount/100]);
 let head=report?report.head:type==='commissions'?['Data','Profissional','Comissão']:['Data','Tipo','Categoria','Forma','Valor'];
 const csv=[head,...rows].map(r=>r.map(x=>{let s=String(x??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}).join(';')).join('\r\n');
 let url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='Renteia-'+type+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function printDocument(type,id){
 let data='',name=S.data.tenant.name;
 if(type==='booking'||type==='payment'){let b=S.data.bookings.find(x=>x.id===id);if(!b)return;
  let sale=(S.data.sales||[]).find(s=>s.booking_id===id);
  if(type==='payment'&&!sale)return;
  data='<h2>'+(type==='payment'?'Comprovante de pagamento não fiscal':'Comprovante de atendimento')+'</h2><p>Comanda '+esc(b.id)+'</p><p>'+esc(nm('clients',b.client_id))+' · '+esc(nm('professionals',b.pro_id))+'</p><p>'+esc(fmt(b.start))+' · '+time(b.start)+'</p><p>'+esc(b.services.map(s=>nm('services',s)).join(' + '))+'</p><p>Valor original '+money(b.price)+'</p><p>Estado '+esc(b.status)+'</p>';
  if(sale)data+='<p>Desconto '+money(sale.discount)+' · Total '+money(sale.total)+'</p><p>'+JSON.parse(sale.payments).map(p=>esc(p.method)+' '+money(p.amount)).join(' · ')+'</p>';
 }
 else if(type==='cash'){let c=S.data.cash.find(x=>x.id===id);if(!c)return;data='<h2>Fechamento de caixa</h2><p>Esperado '+money(c.expected)+'</p><p>Contado '+money(c.counted)+'</p><p>Diferença '+money(c.counted-c.expected)+'</p>'}
 else if(type==='commissions'){data='<h2>Extrato de comissões</h2><p>Período de '+S.period+' dias</p>'+(S.data.sales||[]).filter(s=>s.created_at>=rangeStart(S.period)).map(s=>'<p>'+esc(fmt(s.created_at))+' · '+esc(nm('professionals',s.pro_id))+' · '+money(s.commission)+'</p>').join('')}
 else if(type==='client'){let c=find('clients',id);if(!c)return;data='<h2>Histórico de atendimento</h2><p>'+esc(c.name)+'</p>'+(S.data.bookings||[]).filter(b=>b.client_id===id).map(b=>'<p>'+esc(fmt(b.start))+' · '+esc(b.services.map(s=>nm('services',s)).join(' + '))+' · '+esc(b.status)+'</p>').join('')}
 else if(type==='subscription'){let sub=(S.data.subscriptions||[]).find(s=>s.id===id);if(!sub)return;data='<h2>Recibo de assinatura</h2><p>'+esc(nm('clients',sub.client_id))+' · '+esc(nm('plans',sub.plan_id))+'</p><p>Vencimento '+esc(fmt(sub.expires))+' · '+esc(sub.status)+'</p><p>Créditos disponíveis '+Math.max(0,sub.credits-sub.reserved)+'</p>'}
 else{let r=reportData();data='<h2>Relatório · '+esc((S.reportFilter||{}).type||'financeiro')+'</h2><p>Período de '+S.period+' dias</p><p>'+r.head.map(esc).join(' · ')+'</p>'+r.rows.map(row=>'<p>'+row.map(esc).join(' · ')+'</p>').join('')}
 modal('Impressão','<p class="muted">Escolha o formato do comprovante.</p>'+select('Formato','format',[['a4','A4'],['receipt','Térmica 80 mm']]),'Imprimir',async f=>{
  close();let p=document.createElement('section');p.id='print-document';p.innerHTML='<h1>'+esc(name)+'</h1>'+data+'<p>Desenvolvido por LMX Soluções Digitais/Segundo Almeida</p>';document.body.append(p);document.body.classList.toggle('receipt',f.format==='receipt');window.print();setTimeout(()=>{p.remove();document.body.classList.remove('receipt')},1000);
 });
}
async function handleClick(el){
 let a=el.dataset.act,id=el.dataset.id;
 if(a==='install-pwa'){
  if(window.renteiaInstallPrompt){
   let prompt=window.renteiaInstallPrompt;window.renteiaInstallPrompt=null;
   await prompt.prompt();await prompt.userChoice;
  }else{
   modal('Instalar Renteia','<div class="stack"><p>No iPhone ou iPad, abra no Safari, toque em Compartilhar e escolha Adicionar à Tela de Início.</p><p>No Android ou computador, abra o menu do navegador e procure Instalar aplicativo ou Adicionar à tela inicial.</p><p class="muted">A instalação exige uma conexão HTTPS e depende do suporte do navegador.</p></div>');
  }return;
 }
 if(a==='close'){close();return}
 if(a==='home'){close();if(S.panelSession){S.data=S.panelSession.data;S.shop=S.panelSession.shop;liveData=true;S.panelSession=null}go('landing');return}
 if(a==='navigate'){close();go(id);return}
 if(a==='menu'){S.menu=!S.menu;renderApp();return}
 if(a==='section'){S.publicMenu=false;$('.product-nav')?.classList.remove('open');document.getElementById(id)?.scrollIntoView({behavior:'smooth'});return}
 if(a==='login'){login();return}
 if(a==='my-panel'){go(S.data.role==='platform'?'platform':'dashboard');return}
 if(a==='login-role'){login(S.shop,id);return}
 if(a==='role-choice'){let d=el.closest('dialog'),f=$('#modal-form',d);f.elements.role.value=id;S.roleChoice=id;
  if(['estudio-fio','casa-navalha'].includes(f.elements.shop.value)){
   f.elements.email.value=roles.find(r=>r[0]===id)[2]+'@renteia.demo';f.elements.password.value='Renteia@2026';
  }
  $$('.access-card',d).forEach(b=>{let selected=b===el;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected))});return}
 if(a==='public-menu'){S.publicMenu=!S.publicMenu;$('.product-nav')?.classList.toggle('open',S.publicMenu);return}
 if(a==='preview-tab'){S.previewTab=id;$$('.preview-tabs button').forEach(b=>{let active=b.dataset.id===id;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});$('#preview-stage').innerHTML=previewPanel(id);return}
 if(a==='workflow-step'){$$('.workflow-tabs button').forEach(b=>{let active=b.dataset.id===id;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});$('#workflow-panel').innerHTML=workflowPanel(Number(id));return}
 if(a==='preview'){S.previewTab=id;renderProduct();$('#painel').scrollIntoView({behavior:'smooth'});return}
 if(a==='open-shop'){
  if(isAuth())S.panelSession={data:S.data,shop:S.shop};
  S.shop=id;S.data=structuredClone(window.RENTEIA_CATALOG[id]||window.RENTEIA_CATALOG['estudio-fio']);liveData=false;S.publicCategory='todos';go('shop');
  try{await ensureData();if(S.view==='shop'&&S.shop===id)render()}catch(e){toast(e.message,true)}return
 }
 if(a==='more'){S.limit+=24;render();return}
 if(a==='profile'){profileForm();return}
 if(a==='register'){let shop=new FormData($('#modal-form')).get('shop')||S.shop;await ensureSession();if(restorePromise)await restorePromise;if(isAuth())await api('logout',{});S.shop=shop;await load();close();registerForm();return}
 if(a==='shop-select'){shopSelect();return}
 if(a==='account'){account();return}
 if(a==='change-login'||a==='logout'){
  await api('logout',{});S.pendingBooking=null;await load();close();if(a==='change-login')login();else go('landing');return
 }
 if(a==='booking'){close();let wait=modal('Agendar horário','<p class="dialog-copy" role="status">Consultando a disponibilidade da barbearia…</p>');try{await ensureData();if(wait.isConnected&&wait.open){close();await booking(id||'',el.dataset.pro||'')}}catch(e){if(wait.isConnected){$('#modal-form',wait).innerHTML='<p class="dialog-error" role="alert">'+esc(e.message)+'</p>'+btn('Tentar novamente','booking','calendar','btn-dark','data-id="'+esc(id||'')+'"')}}return}
 if(a==='slot'){let f=$('#modal-form');if(!f)return;f.elements.start.value=id;f.elements.resolvedPro.value=el.dataset.pro||f.elements.pro.value;$$('.slot',f).forEach(b=>b.classList.toggle('active',b===el));return}
 if(a==='day'){S.date=id;render();return}
 if(a==='calendar-day'){S.date=id;S.calendar='dia';render();return}
 if(a==='booking-detail'){bookingDetail(id);return}
 if(a==='walk-in'){walkInForm();return}
 if(a==='add-services'){extraServicesForm(id);return}
 if(a==='reschedule'){let b=S.data.bookings.find(x=>x.id===id);close();await booking('', '',b);return}
 if(a==='transition'){
  let status=el.dataset.status;confirmAction('Alterar atendimento','Confirmar o estado '+(statusMap[status]?.[0]||status)+'?',()=>action('transition',{id,status}));return
 }
 if(a==='edit'){editEntity(el.dataset.kind,id);return}
 if(a==='client-detail'){clientDetail(id);return}
 if(a==='professional-detail'){professionalDetail(id);return}
 if(a==='checkout'){close();checkout(id);return}
 if(['cash-open','cash-close','movement'].includes(a)){cashForm(a);return}
 if(a==='block'){blockForm();return}
 if(a==='unblock'){confirmAction('Liberar horário','Remover este bloqueio da agenda?',()=>action('unblock',{id}));return}
 if(a==='expense-pay'){confirmAction('Pagar despesa','Registrar o pagamento desta despesa?',()=>action('expense-pay',{id}));return}
 if(a==='commission-pay'){confirmAction('Pagar comissão','Registrar o pagamento desta comissão?',()=>action('commission-pay',{id}));return}
 if(a==='subscription-new'){subscriptionForm();return}
 if(a==='subscription'){let mode=el.dataset.mode;confirmAction('Alterar assinatura','Confirmar a operação selecionada?',()=>action('subscription',{id,mode}));return}
 if(a==='process-notifications'){confirmAction('Processar notificações','Registrar o processamento interno dos lembretes selecionados.',()=>action('notifications',{id}));return}
 if(a==='review'){reviewForm();return}
 if(a==='reply-review'){modal('Responder avaliação','<label class="field">Resposta<textarea name="reply" required></textarea></label>','Enviar',async f=>{await action('review-reply',{id,...f});close();render();toast('Resposta registrada.')});return}
 if(a==='chat'||a==='public-chat'){if(a==='public-chat')await ensureData();chatDialog(id||'',a==='public-chat');return}
 if(a==='settings'){settingsForm();return}
 if(a==='user-create'){userForm();return}
 if(a==='provision'){provisionForm();return}
 if(a==='platform-config'){platformConfigForm();return}
 if(a==='platform-assign'){platformAssign(id);return}
 if(a==='tenant-toggle'){confirmAction('Alterar barbearia','Confirmar a alteração de acesso?',()=>action('platform',{target:id,active:el.dataset.active==='true'}));return}
 if(a==='switch'){await handleClick({dataset:{act:'open-shop',id}});return}
 if(a==='plan-info'){let p=find('plans',id);modal(p.name,'<div class="stack"><strong>'+money(p.price)+' / '+p.days+' dias</strong><p>'+esc(p.description)+'</p><p>'+p.credits+' créditos</p>'+btn('Acessar área do cliente','login','user','btn-dark')+'</div>');return}
 if(a==='export'){exportData(el.dataset.type);return}
 if(a==='print'){printDocument('report');return}
 if(a==='receipt'){printDocument(el.dataset.type,id);return}
}
document.addEventListener('click',e=>{let el=e.target.closest('[data-act]');if(!el)return;e.preventDefault();Promise.resolve(handleClick(el)).catch(err=>toast(err.message,true))});
document.addEventListener('change',e=>{
 let el=e.target;
 if(el.matches('[data-login-shop]'))return;
 if(!el.dataset.change)return;
 let k=el.dataset.change;
 if(k==='segment'){S.segment=el.value;S.limit=24}
 if(k==='period')S.period=Number(el.value);
 if(k==='date')S.date=el.value||dateKey();
 if(k==='calendar')S.calendar=el.value;
 if(k==='pro')S.pro=el.value;
 if(k.startsWith('report-')){S.reportFilter??={};S.reportFilter[k.slice(7)]=el.value;}
 if(k==='public-category'){S.publicCategory=el.value;render();return}
 if(k!=='search')render();
});
let searchTimer;
document.addEventListener('input',e=>{
 if(e.target.dataset.change!=='search')return;S.search=e.target.value;clearTimeout(searchTimer);
 searchTimer=setTimeout(()=>{let pos=S.search.length;render();let el=$('[data-change=search]');if(el){el.focus();el.setSelectionRange(pos,pos)}},180);
});
window.addEventListener('hashchange',()=>{
 let h=location.hash.slice(1);let v=h==='inicio'||!h?'landing':h==='barbearia'?'shop':h;
 if(S.data&&v!==S.view){S.view=perm(v)?v:'landing';S.menu=false;render()}
});
let restorePromise;
function boot(){
 render();
 if(requestedShop||localStorage.getItem('renteia-shop')){
  restorePromise=(async()=>{try{
   await ensureSession();
   if(requestedShop){
    S.data=await api('public-state?shop='+encodeURIComponent(S.shop));liveData=true;render();return;
   }
   await load();
   let h=location.hash.slice(1);if(h==='barbearia'){S.view='shop';liveData=false;await ensureData()}
   else if(h&&perm(h)&&isAuth())S.view=h;
   if(S.view!=='landing'||isAuth())render();
  }catch(e){
   if(requestedShop){S.shop='estudio-fio';S.data=structuredClone(window.RENTEIA_CATALOG[S.shop]);S.view='landing';render();toast('Barbearia indisponível.',true)}
   else console.warn('Não foi possível restaurar a sessão.',e.message)
  }})();
 }
}
boot();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.renteiaInstallPrompt=e});
window.addEventListener('appinstalled',()=>{window.renteiaInstallPrompt=null;toast('Renteia instalado.')});
function networkStatus(){
 let b=$('#offline-banner');if(!b){b=document.createElement('div');b.id='offline-banner';b.setAttribute('role','status');b.textContent='Sem conexão. A apresentação está disponível, mas as operações do painel exigem internet.';document.body.prepend(b)}
 b.hidden=navigator.onLine;
}
window.addEventListener('online',networkStatus);window.addEventListener('offline',networkStatus);networkStatus();
if('serviceWorker' in navigator&&window.isSecureContext)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js?v=11').catch(()=>{}));

// Replace unavailable photographs with a compact, readable fallback.
document.addEventListener('error',e=>{
 const img=e.target;
 if(!(img instanceof HTMLImageElement)||!img.matches('.tile-photo,.card-portrait,.card-thumb,.row-portrait,.photo-card img,.person-card img,.public-plan img'))return;
 const fallback=document.createElement('span');
 fallback.className='image-unavailable';
 fallback.textContent='Foto indisponível';
 img.replaceWith(fallback);
},true);
