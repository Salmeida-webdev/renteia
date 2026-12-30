export const roles = [
  {id:'platform',name:'Administrador da plataforma',email:'plataforma@renteia.demo'},
  {id:'owner',name:'Proprietário',email:'proprietario@renteia.demo'},
  {id:'manager',name:'Gerente',email:'gerente@renteia.demo'},
  {id:'reception',name:'Recepção e caixa',email:'recepcao@renteia.demo'},
  {id:'barber',name:'Barbeiro',email:'barbeiro@renteia.demo'},
  {id:'client',name:'Cliente',email:'cliente@renteia.demo'}
];
export const demoPassword='Renteia@2026';
export const uid=()=>crypto.randomUUID();
export const now=()=>Date.now();
export const day=(n=0)=>{let d=new Date(Date.now()+n*86400000);let p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);let v=Object.fromEntries(p.map(x=>[x.type,x.value]));return v.year+'-'+v.month+'-'+v.day};
export const at=(date,time='09:00')=>Date.parse(date+'T'+time+':00-03:00');
export const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(v=>v.toString(16).padStart(2,'0')).join('');
export const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
export async function passwordHash(p,salt){let k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);let b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:100000,hash:'SHA-256'},k,256);return Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('')}
export const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
export const all=async(db,sql,...args)=>(await q(db,sql,...args).all()).results||[];
export const one=async(db,sql,...args)=>await q(db,sql,...args).first();
export const run=async(db,sql,...args)=>await q(db,sql,...args).run();
export function insertRows(db,table,cols,rows){
  let out=[],size=200;
  for(let i=0;i<rows.length;i+=size){let chunk=rows.slice(i,i+size);out.push(q(db,'INSERT INTO '+table+' ('+cols.join(',')+') SELECT '+cols.map((_,j)=>"json_extract(value,'$["+j+"]')").join(',')+' FROM json_each(?)',JSON.stringify(chunk)))}
  return out;
}
export async function seed(db, rawToken) {
  const w=uid(),salt=token(),pw=await passwordHash(demoPassword,salt),ts=now();
  let jobs=[q(db,'INSERT INTO workspaces VALUES (?,?,?)',w,await hash(rawToken),ts)];
  for(let shop=0;shop<2;shop++){
    let t=w+(shop?'-b':'-a');
    let data={name:shop?'Casa Navalha':'Estúdio Fio',slug:shop?'casa-navalha':'estudio-fio',address:shop?'Av. Boa Viagem, 820 · Recife, PE':'Rua da Aurora, 142 · Recife, PE',phone:shop?'(81) 3333-0190':'(81) 3333-0142',hours:'Terça a sábado · 09h às 19h',open:9,close:19,days:[2,3,4,5,6],color:shop?'#283c48':'#343A0F',accent:shop?'#f1be81':'#FFAE9D',description:shop?'Uma barbearia de bairro com uma equipe completa e atendimento próximo.':'Corte, barba e cuidado pessoal em um estúdio de atendimento reservado.',policy:'Cancelamentos até 2 horas antes do horário.',hero:shop?'/images/interior.webp':'/images/hero.webp',active:true};
    jobs.push(q(db,'INSERT INTO tenants VALUES (?,?,?,?)',t,w,data.slug,JSON.stringify(data)));
    const proNames=['Rafael Mendes','Lucas Ferreira','André Ribeiro','Caio Oliveira','Bruno Costa','Diego Lima'];
    const serviceNames=['Corte masculino','Barba clássica','Corte e barba','Degradê','Corte infantil','Acabamento','Sobrancelha','Hidratação','Pigmentação','Tratamento capilar','Barba premium','Corte tesoura','Lavagem','Camuflagem','Combo especial'];
    const prices=[6000,3500,9000,7000,5000,2500,2000,4000,6500,5500,5000,7500,1800,4500,10500];
    const mins=[40,25,65,45,35,15,15,30,40,35,35,50,15,30,75];
    let ent=[],pros=shop?6:1,sv=shop?15:8,cn=shop?250:60;
    const add=(kind,id,d)=>ent.push([t,kind,id,JSON.stringify(d),ts]);
    for(let i=0;i<pros;i++)add('professionals','p'+i,{name:proNames[(i+shop)%6],specialty:['Corte clássico e barba','Degradê e acabamento','Corte na tesoura','Cuidados com a barba','Corte infantil','Tratamentos capilares'][(i+shop)%6],commission:40+i*2,image:'/images/barber-'+(i+1)+'.webp',active:true,services:Array.from({length:sv},(_,j)=>'s'+j),startHour:9,endHour:19});
    const descriptions=['Corte personalizado com finalização.','Barba com toalha quente e acabamento.','Corte e barba com acabamento completo.','Degradê com acabamento preciso.','Atendimento infantil com corte personalizado.','Finalização de contornos e detalhes.','Design de sobrancelhas com acabamento.','Hidratação e cuidado dos fios.','Pigmentação com tonalidade personalizada.','Tratamento de cuidado capilar.','Barba premium com acabamento.','Corte na tesoura com finalização.','Lavagem e preparação dos fios.','Camuflagem de fios com tonalização.','Combo completo de cuidados.'];
    for(let i=0;i<sv;i++)add('services','s'+i,{name:serviceNames[i],category:i===1?'Barba':i>5?'Cuidados':'Cortes',description:descriptions[i],price:prices[i],minutes:mins[i],active:true,image:'/images/service-'+(i+1)+'.webp',commission:40});
    const first=['João','Pedro','Matheus','Gabriel','Felipe','Daniel','Gustavo','Henrique','Tiago','Vinícius','Lucas','Bruno','André','Diego','Eduardo','Samuel','Renato','Arthur','Caio','Rafael'];
    const last=['Silva','Santos','Oliveira','Souza','Ferreira','Almeida','Costa','Pereira','Rodrigues','Lima','Ribeiro','Mendes','Carvalho'];
    for(let i=0;i<cn;i++)add('clients','c'+i,{name:first[i%first.length]+' '+last[(Math.floor(i/first.length)+i%first.length)%last.length],phone:'(81) 9'+String(82000000+i*137).padStart(8,'0'),email:'cliente'+i+'@exemplo.demo',birth:'199'+(i%9)+'-'+String(i%12+1).padStart(2,'0')+'-'+String(i%27+1).padStart(2,'0'),preferred:'p'+(i%pros),origin:i%2?'Indicação':'Instagram',notes:'',active:true});
    for(let i=0;i<(shop?4:2);i++)add('plans','plan'+i,{name:['Corte mensal','Corte e barba','Frequência livre','Plano familiar'][i],description:['Quatro cortes por mês','Dois cortes e duas barbas','Oito utilizações mensais','Créditos compartilhados autorizados'][i],price:[18000,21000,32000,35000][i],credits:4+i*2,days:30,active:true});
    add('categories','cat0',{name:'Cortes',active:true});add('categories','cat1',{name:'Barba',active:true});add('categories','cat2',{name:'Cuidados',active:true});
    add('expenses','e0',{name:'Insumos e produtos',amount:18500,category:'Materiais',due:day(5),status:'pendente',method:'Pix'});
    add('expenses','e1',{name:'Energia elétrica',amount:32700,category:'Operação',due:day(-3),status:'pago',method:'Pix'});
    jobs.push(...insertRows(db,'entities',['tenant_id','kind','id','data','created_at'],ent));
    for(const role of roles)jobs.push(q(db,'INSERT INTO users VALUES (?,?,?,?,?,?,?)',t+'-'+role.id,t,role.email,role.id,role.id==='barber'?'p0':role.id==='client'?'c0':null,salt,pw));
    if(shop){
     jobs.push(q(db,'INSERT INTO users VALUES (?,?,?,?,?,?,?)',t+'-reception2',t,'recepcao2@renteia.demo','reception',null,salt,pw));
     for(let i=1;i<pros;i++)jobs.push(q(db,'INSERT INTO users VALUES (?,?,?,?,?,?,?)',t+'-barber'+i,t,'barbeiro'+(i+1)+'@renteia.demo','barber','p'+i,salt,pw));
    }
    let bookings=[],sales=[],ledger=[],reviews=[];
    for(let d=-90;d<=7;d++){
      if([0,1].includes(new Date(day(d)+'T12:00:00Z').getUTCDay()))continue;
      let count=d<0?(shop?5:3):(shop?9:4);
      for(let j=0;j<count;j++){
        let pro=j%pros,slot=Math.floor(j/pros),start=at(day(d),String(9+slot*2).padStart(2,'0')+':'+(j%2?'30':'00'));
        let si=(j+Math.abs(d)*3)%sv,price=prices[si],id='b'+d+'_'+j,cl='c'+((Math.abs(d)*7+j)%cn);
        let status=d<0?(j%19===18?'cancelado':j%23===22?'falta':'concluido'):d===0&&j===0?'confirmado':'confirmado';
        bookings.push([t,id,cl,'p'+pro,JSON.stringify(['s'+si]),start,start+mins[si]*60000,price,status,null,'']);
        if(status==='concluido'){
          let sale='sale'+id,method=['Pix','Crédito','Débito','Dinheiro'][j%4],commission=Math.round(price*(40+pro*2)/100);
          sales.push([t,sale,id,cl,'p'+pro,price,0,price,commission,JSON.stringify([{method,amount:price}]),start+mins[si]*60000]);
          ledger.push([t,'l'+id,'sale:'+id,'receita','Serviços',price,method,start+mins[si]*60000]);
          if(j===0&&d%6===0)reviews.push([t,'r'+id,id,cl,'p'+pro,4+(Math.abs(d)%2),'Atendimento cuidadoso e pontual.',1,'',start]);
        }
      }
    }
    jobs.push(...insertRows(db,'bookings',['tenant_id','id','client_id','pro_id','services','start','finish','price','status','credit_id','notes'],bookings));
    jobs.push(...insertRows(db,'sales',['tenant_id','id','booking_id','client_id','pro_id','gross','discount','total','commission','payments','created_at'],sales));
    jobs.push(...insertRows(db,'ledger',['tenant_id','id','source','type','category','amount','method','created_at'],ledger));
    jobs.push(...insertRows(db,'reviews',['tenant_id','id','booking_id','client_id','pro_id','rating','comment','public','reply','created_at'],reviews));
    if(shop)for(let sale of sales.slice(-12,-4))jobs.push(q(db,'INSERT INTO commission_payments VALUES (?,?,?,?)',t,sale[1],sale[10]+3600000,'proprietario@renteia.demo'));
    for(let i=0;i<3;i++)jobs.push(q(db,'INSERT INTO subscriptions VALUES (?,?,?,?,?,?,?,?)',t,'sub'+i,'c'+i,'plan'+i%(shop?4:2),4,0,at(day(shop&&i===2?-2:20+i)), shop&&i===1?'suspensa':'ativa'));
    jobs.push(q(db,'INSERT INTO cash VALUES (?,?,?,?,?,?,?,?,?,?)',t,'cash0','recepcao@renteia.demo',10000,null,null,'aberto',ts,null,'Abertura demonstrativa'));
    jobs.push(q(db,'INSERT INTO notifications VALUES (?,?,?,?,?,?,?,?)',t,'n0','c0','b0_0','lembrete','Lembrete de atendimento',ts,'pendente'));
  }
  for(let i=0;i<jobs.length;i+=40)await db.batch(jobs.slice(i,i+40));
  return w;
}
