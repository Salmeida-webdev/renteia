const accessImages={owner:0,manager:1,reception:2,barber:3,client:4,platform:5};
const roleDescriptions={
 owner:'Indicadores, equipe e resultados',manager:'Rotina e operação da barbearia',
 reception:'Agenda, atendimento e caixa',barber:'Horários e comissões',
 client:'Reservas e benefícios',platform:'Barbearias e planos da plataforma'
};
const workflowSteps=[
 ['Reserva','O cliente escolhe serviço, profissional e horário na página da barbearia. A disponibilidade considera a agenda e os bloqueios.','calendar'],
 ['Atendimento','A recepção acompanha a chegada e o andamento. O profissional consulta seus horários e atualiza o atendimento.','user'],
 ['Pagamento','No caixa, a equipe registra a comanda e a forma de pagamento. Os valores alimentam o financeiro e as comissões.','wallet'],
 ['Relacionamento','A equipe acompanha o histórico, os créditos de planos e as avaliações para dar continuidade ao atendimento.','chat']
];
function workflowPanel(i=0){
 let [name,copy]=workflowSteps[i]||workflowSteps[0];
 return '<img class="workflow-photo" src="/images/workflow-'+Number(i)+'.webp" alt="" width="768" height="512"><div class="workflow-copy"><span class="section-label">Etapa '+(Number(i)+1)+'</span><h3>'+name+'</h3><p>'+copy+'</p></div>';
}
function accessCards(selected='',compact=false){
 return '<div class="access-grid '+(compact?'compact':'')+'">'+roles.map(([id,label])=>
  '<button type="button" class="access-card '+(id===selected?'selected':'')+'" data-act="'+(compact?'role-choice':'login-role')+'" data-id="'+id+'" '+(compact?'aria-pressed="'+(id===selected)+'"':'')+'>'+
  '<img src="/images/access-'+accessImages[id]+'.webp" alt="" loading="lazy" width="80" height="80"><span><strong>'+esc(label)+'</strong><small>'+esc(roleDescriptions[id])+'</small></span><span class="access-indicator" aria-hidden="true">'+ico('check')+'</span></button>').join('')+'</div>';
}
function previewPanel(tab='agenda'){
 if(tab==='finance')return '<div class="preview-window"><div class="preview-window-head"><strong>Financeiro</strong><span>Últimos 7 dias</span></div><div class="preview-balance"><small>Recebimentos</small><strong>R$ 2.480,00</strong><div class="preview-bars">'+[35,52,42,74,58,91,68].map(v=>'<i style="height:'+v+'%"></i>').join('')+'</div></div><div class="preview-line"><span>Serviços</span><b>R$ 1.960,00</b></div><div class="preview-line"><span>Assinaturas</span><b>R$ 520,00</b></div></div>';
 if(tab==='clientes')return '<div class="preview-window"><div class="preview-window-head"><strong>Relacionamento</strong><span>Clientes</span></div><div class="preview-list">'+[['João Silva','Corte masculino'],['Pedro Santos','Corte e barba'],['Matheus Oliveira','Barba clássica']].map(([n,s],i)=>'<div class="preview-line"><span class="preview-person"><img src="/images/client-'+i+'.webp" alt="" width="42" height="42"><span><b>'+n+'</b><small>'+s+'</small></span></span><em>Ativo</em></div>').join('')+'</div></div>';
 return '<div class="preview-window"><div class="preview-window-head"><strong>Agenda do dia</strong><span>Visão diária</span></div><div class="preview-list">'+[['09:00','João Silva','Corte masculino'],['10:00','Pedro Santos','Corte e barba'],['11:30','Matheus Oliveira','Barba clássica']].map(([h,n,s],i)=>'<div class="preview-line"><time>'+h+'</time><span class="grow"><b>'+n+'</b><small>'+s+'</small></span><em>'+['Confirmado','Presente','Confirmado'][i]+'</em></div>').join('')+'</div></div>';
}
function renderProduct(){
 const tab=S.previewTab||'agenda';
 const features=[
  ['service-3.webp','Agenda e atendimento','Organize horários, profissionais e serviços. Acompanhe cada atendimento desde a reserva até a conclusão.','agenda'],
  ['interior.webp','Caixa e gestão','Registre pagamentos, despesas e comissões. Consulte o resultado da operação no período desejado.','finance'],
  ['service-2.webp','Clientes e planos','Mantenha fichas, histórico e créditos de assinatura próximos da equipe que atende.','clientes']
 ];
 $('#app').innerHTML='<div class="product-site"><header class="product-header"><button class="product-brand" data-act="home" aria-label="Renteia, início">'+brandDark+'</button>'+
 '<nav class="product-nav '+(S.publicMenu?'open':'')+'" aria-label="Navegação da plataforma"><button data-act="section" data-id="recursos">Recursos</button><button data-act="section" data-id="painel">Painel</button><button data-act="section" data-id="barbearias">Barbearias</button><button data-act="section" data-id="acessos">Perfis</button></nav>'+
 '<div class="product-head-actions">'+(isAuth()?btn('Meu painel','my-panel','grid','btn-peach'):'')+btn(isAuth()?'Trocar perfil':'Acessar painel','login','user',isAuth()?'btn-header':'btn-peach')+iconBtn('menu','public-menu','Abrir navegação')+'</div></header>'+
 '<main><section class="product-hero"><picture><source media="(max-width: 650px)" srcset="/images/renteia-hero-small.webp"><img class="product-hero-photo" src="/images/renteia-hero.webp" alt="Barbeiro trabalhando em um estúdio contemporâneo" fetchpriority="high" width="1536" height="1024"></picture><div class="product-hero-copy"><span class="product-kicker"><i></i> Gestão de barbearias</span><h1>A gestão da barbearia, <em>no ritmo certo.</em></h1><p>Agenda, equipe, caixa e relacionamento conectados em uma plataforma feita para a rotina da barbearia.</p><div class="hero-buttons">'+btn('Acessar painel','login','user','btn-peach')+btn('Explorar recursos','section','','btn-hero-outline','data-id="recursos"')+'</div></div><div class="hero-caption"><span class="caption-line"></span> Da reserva ao fechamento do caixa</div></section>'+
 '<section class="product-intro" id="recursos"><div class="product-section-heading"><div><span class="section-label">Recursos da plataforma</span><h2>Uma operação conectada.</h2></div><p>Ferramentas para acompanhar o atendimento e tomar decisões com os dados da própria barbearia.</p></div>'+
 '<div class="feature-stories">'+features.map(([img,title,copy,key])=>'<article class="feature-story"><img src="/images/'+img+'" alt="" loading="lazy" width="600" height="380"><div><span class="story-rule"></span><h3>'+title+'</h3><p>'+copy+'</p><button class="text-action" data-act="preview" data-id="'+key+'">Ver no painel '+ico('down')+'</button></div></article>').join('')+'</div></section>'+
 '<section class="product-preview" id="painel"><div class="preview-copy"><span class="section-label">Visão do painel</span><h2>O dia inteiro em uma visão.</h2><p>Alterne entre as áreas para conhecer como a equipe acompanha horários, recebimentos e clientes.</p><div class="preview-tabs" role="group" aria-label="Área da prévia">'+[['agenda','Agenda'],['finance','Financeiro'],['clientes','Clientes']].map(([k,n])=>'<button data-act="preview-tab" data-id="'+k+'" aria-pressed="'+(tab===k)+'" class="'+(tab===k?'active':'')+'">'+n+'</button>').join('')+'</div>'+btn('Abrir acesso','login','user','btn-peach')+'</div><div class="preview-stage" id="preview-stage">'+previewPanel(tab)+'</div></section>'+
 '<section class="workflow-section"><div class="product-section-heading"><div><span class="section-label">Fluxo de trabalho</span><h2>Da reserva ao fechamento.</h2></div><p>Conheça a sequência de trabalho que conecta a página pública ao painel da equipe.</p></div><div class="workflow-layout"><div class="workflow-tabs" role="group" aria-label="Etapas do atendimento">'+workflowSteps.map(([n],i)=>'<button data-act="workflow-step" data-id="'+i+'" aria-pressed="'+(i===0)+'" class="'+(i===0?'active':'')+'"><span>'+String(i+1).padStart(2,'0')+'</span>'+n+'</button>').join('')+'</div><div class="workflow-panel" id="workflow-panel">'+workflowPanel(0)+'</div></div></section>'+
 '<section class="product-shops" id="barbearias"><div class="product-section-heading"><div><span class="section-label">Páginas públicas</span><h2>Conheça as barbearias.</h2></div><p>Explore os catálogos, profissionais e opções de agendamento de cada espaço.</p></div><div class="shop-showcase">'+
 [['estudio-fio','Estúdio Fio','hero.webp','Corte, barba e cuidados em um estúdio de atendimento reservado.'],['casa-navalha','Casa Navalha','gallery-4.webp','Atendimento próximo e uma equipe com diferentes especialidades.']].map(([slug,name,img,copy])=>'<article class="showcase-card"><img src="/images/'+img+'" alt="" loading="lazy" width="600" height="360"><div><h3>'+name+'</h3><p>'+copy+'</p><button class="btn btn-light" data-act="open-shop" data-id="'+slug+'">Conhecer barbearia</button></div></article>').join('')+'</div></section>'+
 '<section class="product-access" id="acessos"><div class="product-section-heading"><div><span class="section-label">Acesso por perfil</span><h2>Entre na sua área.</h2></div><p>Escolha um perfil para acessar as ferramentas correspondentes.</p></div>'+accessCards()+'</section>'+
 '<section class="install-section" id="instalar"><div><span class="section-label">Aplicativo instalável</span><h2>Renteia no seu dispositivo.</h2><p>Instale o aplicativo pelo navegador e abra direto da tela inicial.</p></div><button class="btn btn-dark" data-act="install-pwa">'+ico('download')+' Instalar aplicativo</button></section></main>'+footer()+'</div>';
}
