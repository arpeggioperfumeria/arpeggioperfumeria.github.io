/* ===== mejoras "pro" de la página: parecidos, test, sonido, entrada, reseñas, entrega y compartir =====
   Usa lo que ya define la página (TODOS, BY, L, act, F, foto, esc, abrir, irA, alterna, toast, waLink...). */
(function(){
const TI=typeof TIENDA!='undefined'?TIENDA:{};
const acor=c=>(typeof ACORDES!='undefined'&&ACORDES[c])||[];
const ficha=c=>(typeof FICHAS!='undefined'&&FICHAS[c])||{};
const ok=(p,g)=>!g||p.g==g||p.u;

/* ---------------- sonido (apagado por defecto) ---------------- */
let ctx=null, sonOn=false;
try{sonOn=localStorage.getItem('ac_sonido')=='1'}catch(e){}
const bSon=$('bSon');
const marcaSon=()=>{bSon.setAttribute('aria-pressed',sonOn);bSon.setAttribute('aria-label',sonOn?'Apagar sonido':'Activar sonido')};
marcaSon();
function tono(f,cuando,dur,vol){
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+cuando;
  o.type='sine';o.frequency.setValueAtTime(f,t);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+dur+.02);
}
function suena(tipo){
  if(!sonOn) return;
  try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)(); if(ctx.state=='suspended') ctx.resume()}catch(e){return}
  if(tipo=='paso'){ tono(2350,0,.16,.05); tono(3520,0,.09,.025) }                 // clic de cristal
  else if(tipo=='agrega'){ tono(1318,0,.5,.06); tono(1975,.09,.6,.05); tono(2637,.18,.7,.035) }   // campanita
  else if(tipo=='abre'){ tono(880,0,.35,.04); tono(1760,.05,.3,.025) }
}
bSon.onclick=()=>{sonOn=!sonOn;try{localStorage.setItem('ac_sonido',sonOn?'1':'0')}catch(e){};marcaSon();suena('agrega');toast(sonOn?'Sonido activado':'Sonido apagado')};
// solo suena cuando la persona mueve el carrusel (no en el pase automático)
let manual=0; const marca=()=>{manual=Date.now()};
['ant','sig'].forEach(id=>$(id).addEventListener('click',marca,true));
$('inicio').addEventListener('pointerdown',marca,true); $('inicio').addEventListener('wheel',marca,{capture:true,passive:true});
addEventListener('keydown',e=>{if(e.key=='ArrowLeft'||e.key=='ArrowRight')marca()},true);
const irOrig=window.ir;
window.ir=function(i,entrada){ const antes=act; irOrig(i,entrada); if(Date.now()-manual<1200&&act!==antes) suena('paso') };
const alternaOrig=window.alterna;
window.alterna=function(c){ const estaba=cart.includes(c); alternaOrig(c); if(!estaba) suena('agrega') };

/* ---------------- perfumes parecidos ---------------- */
function vec(c){const v={};acor(c).forEach(([n,x])=>v[n]=x);return v}
function parecidos(c,n=6){
  const p=BY[c]; if(!p) return []; const a=vec(c), na=Math.hypot(...Object.values(a))||1;
  const gen=p.u?'':p.g;
  return TODOS.filter(q=>q.c!=c&&(!gen||q.g==gen||q.u)).map(q=>{
    const b=vec(q.c); let d=0; for(const k in a) if(b[k]) d+=a[k]*b[k];
    const nb=Math.hypot(...Object.values(b))||1;
    return [d/(na*nb)+(q.f==p.f?.12:0)+(q.m==p.m?.03:0),q];
  }).sort((x,y)=>y[0]-x[0]).slice(0,n).map(x=>[Math.round(Math.min(.99,x[0])*100),x[1]]);
}
function pintaPare(){
  const p=L[act]; if(!p){$('dPare').innerHTML='';return}
  const lista=parecidos(p.c);
  $('dPare').innerHTML=lista.length?`<h4>Si te gusta ${esc(p.n)}</h4><h3>también te van a encantar</h3><div class="lista-p">${
    lista.map(([s,q])=>`<button data-c="${q.c}"><img src="${foto(q.c)}" alt="" loading="lazy"><b>${esc(q.n)}</b><span>${esc(q.m)}</span><i>${s}% parecido</i></button>`).join('')}</div>`:'';
}
$('dPare').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;const c=b.dataset.c;
  if(!L.some(q=>q.c==c)){F={g:'',s:'',f:''};aplica(c)}
  const k=L.findIndex(q=>q.c==c); const d=$('det'); d.classList.remove('abierto');
  setTimeout(()=>{ir(k);d.style.setProperty('--ox','50%');d.style.setProperty('--oy','55%');llena();d.scrollTop=0;d.classList.add('abierto');guardaURL(true)},600);
};
const llenaOrig=window.llena;
window.llena=function(){ llenaOrig(); pintaPare() };
const abrirOrig=window.abrir;
window.abrir=function(el){ abrirOrig(el); suena('abre') };

/* ---------------- compartir ---------------- */
function enlace(c){
  const nom=(typeof ENLACES!='undefined'&&ENLACES[c])||c;
  if(TI.url) return TI.url.replace(/\/?$/,'/')+'p/'+nom+'.html';                // página con foto para WhatsApp
  const u=new URL(location.href.split('?')[0]); u.searchParams.set('c',c); u.searchParams.set('ver','1'); return u.href;
}
// Compartir = copiar el enlace del perfume, nada más
$('dComp').onclick=async()=>{
  const p=L[act]; if(!p) return; const url=enlace(p.c);
  let ok=false; try{ await navigator.clipboard.writeText(url); ok=true }catch(e){}
  if(!ok){ const t=document.createElement('textarea'); t.value=url; t.style.cssText='position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try{ok=document.execCommand('copy')}catch(e){} t.remove() }
  toast(ok?'Enlace copiado: '+url.replace(/^https?:\/\//,''):url);
};

/* ---------------- test "Encuentra tu aroma" ---------------- */
const PREG=[
  {k:'g',t:'¿Para quién es?',o:[['M','Para ella','✿','Femenino'],['H','Para él','◆','Masculino'],['','Me da igual','◎','Unisex o cualquiera']]},
  {k:'m',t:'¿Cuándo lo vas a usar más?',o:[['dia','De día','☀','Trabajo, universidad, diario'],['noche','De noche','☾','Salir, cenas, fiestas'],['','Siempre','∞','Un todoterreno']]},
  {k:'e',t:'¿Qué te gusta oler?',o:[['dulce','Dulce','◉','Vainilla, caramelo, ámbar'],['fresco','Fresco','≈','Cítricos, marino, limpio'],['madera','Amaderado','▲','Maderas, cuero, oud'],['floral','Floral','✾','Flores, rosas, jazmín'],['especiado','Especiado','✦','Canela, pimienta, tabaco']]},
  {k:'t',t:'¿Para qué época?',o:[['calor','Calor','☀','Verano, playa, mediodía'],['frio','Fresquito','❄','Noches frescas, invierno'],['','Todo el año','○','Para cualquier momento']]}
];
const ESTILO={dulce:['Dulce','Avainillado','Ámbar','Caramelo','Cacao','Chocolate','Coco','Almendrado','Amielado','Lactónico','Balsámico'],
  fresco:['Cítrico','Fresco','Acuático','Marino','Ozónico','Verde','Aromático','Fresco especiado','Lavanda','Herbal'],
  madera:['Amaderado','Cuero','Oud','Terrosos','Pachulí','Ahumado','Musgoso','Animálico'],
  floral:['Florales','Floral blanco','Rosas','Atalcado','Floral amarillo','Iris','Violeta','Nardos','Afrutados'],
  especiado:['Cálido especiado','Especiado suave','Canela','Tabaco','Café','Fresco especiado','Anís']};
let resp={}, paso=0;
function cuando(c){ const w=ficha(c).when||[], o={}; w.forEach(([n,v])=>o[n]=v); return o }
function gusto(c){ const r=ficha(c).rating; if(!r) return .6; const t=r.reduce((a,x)=>a+x[1],0)||1; return (r[0][1]+r[1][1])/t }
function puntos(p){
  if(!ok(p,resp.g)) return -1;
  const v=vec(p.c), w=cuando(p.c); let s=0;
  if(resp.e){ s+=ESTILO[resp.e].reduce((a,n)=>a+(v[n]||0),0)/100*1.2 }
  const dia=w['Día']||0, noche=w['Noche']||0, dn=dia+noche||1;
  if(resp.m=='dia') s+=dia/dn; else if(resp.m=='noche') s+=noche/dn; else s+=.5;
  const ver=(w['Verano']||0)+(w['Primavera']||0)*.6, inv=(w['Invierno']||0)+(w['Otoño']||0)*.6, vi=ver+inv||1;
  if(resp.t=='calor') s+=ver/vi; else if(resp.t=='frio') s+=inv/vi; else s+=.5;
  s+=gusto(p.c)*.9;
  if(typeof PEDIDOS!='undefined'&&PEDIDOS[p.c]) s+=Math.min(.3,PEDIDOS[p.c]*.05);  // un empujón a los que más te piden
  return s;
}
function porQue(p){
  const v=vec(p.c), est=resp.e?ESTILO[resp.e].filter(n=>v[n]).sort((a,b)=>v[b]-v[a]).slice(0,2).map(n=>n.toLowerCase()):[];
  const g=Math.round(gusto(p.c)*100);
  return (est.length?`Tiene notas ${est.join(' y ')}`:'Va con lo que buscas')+(ficha(p.c).rating?` · le gusta al ${g}%`:'');
}
function pintaTest(){
  const c=$('tCuerpo'); $('tBarra').style.width=(paso/PREG.length*100)+'%';
  if(paso<PREG.length){
    const q=PREG[paso];
    c.innerHTML=`<div class="tpaso"><small>Pregunta ${paso+1} de ${PREG.length}</small><h3>${q.t}</h3>
      <div class="tops">${q.o.map(([v,t,em,d])=>`<button data-v="${v}"><span class="em">${em}</span><b>${t}</b><span>${d}</span></button>`).join('')}</div>
      ${paso?'<button class="tvolver" data-atras>← Volver</button>':''}</div>`;
    return;
  }
  const top=TODOS.map(p=>[puntos(p),p]).filter(x=>x[0]>=0).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1]);
  const orden=[top[1],top[0],top[2]].filter(Boolean);   // el mejor en el centro
  c.innerHTML=`<div class="tpaso"><small>Tu resultado</small><h3>Estos tres van contigo</h3>
    <div class="gana">${orden.map(p=>`<div class="g"><div class="f3" data-ver="${p.c}"><img src="${foto(p.c)}" alt="${esc(p.n)}"></div><div class="sombra"></div>
      <div class="pos">${p===top[0]?'Nº 1':p===top[1]?'Nº 2':'Nº 3'}</div><b>${esc(p.n)}</b><span>${esc(p.m)}</span><div class="por">${esc(porQue(p))}</div>
      <div class="bts"><button class="btn" data-ver="${p.c}">Ver</button><button class="btn lleno" data-add="${p.c}">${cart.includes(p.c)?'✓ En tu carrito':'Agregar'}</button></div></div>`).join('')}</div>
    <button class="tvolver" data-otra>Hacer el test otra vez</button></div>`;
  suena('agrega');
}
function abreTest(){ resp={}; paso=0; pintaTest(); $('test').classList.add('on'); document.body.style.overflow='hidden' }
function cierraTest(){ $('test').classList.remove('on'); document.body.style.overflow='' }
$('tCerrar').onclick=cierraTest;
$('test').onclick=e=>{
  const o=e.target.closest('[data-v]'); if(o){ resp[PREG[paso].k]=o.dataset.v; paso++; suena('paso'); pintaTest(); return }
  if(e.target.closest('[data-atras]')){ paso=Math.max(0,paso-1); pintaTest(); return }
  if(e.target.closest('[data-otra]')){ resp={}; paso=0; pintaTest(); return }
  const a=e.target.closest('[data-add]'); if(a){ alterna(a.dataset.add); a.textContent=cart.includes(a.dataset.add)?'✓ En tu carrito':'Agregar'; return }
  const v=e.target.closest('[data-ver]'); if(v){ cierraTest(); irA(v.dataset.ver,true) }
};
document.addEventListener('click',e=>{ if(e.target.closest('[data-test],#bTest')) abreTest() });
addEventListener('keydown',e=>{ if(e.key=='Escape'&&$('test').classList.contains('on')) cierraTest() });

/* ---------------- reseñas (solo si hay reseñas reales en datos/tienda.js) ---------------- */
const RS=(TI.resenas||[]).filter(r=>r&&r.texto);
if(RS.length){
  const s=$('resenas'); s.hidden=false;
  s.innerHTML=`<div class="cab"><small>Lo que dicen</small><h3>Nuestros clientes</h3></div><div class="lres">${RS.map(r=>{const p=r.perfume&&BY[r.perfume];
    return `<div class="res1"><div class="est">${'★'.repeat(Math.max(1,Math.min(5,r.estrellas||5)))}</div><p>“${esc(r.texto)}”</p>
      <div class="quien">${r.foto?`<img class="av" src="${esc(r.foto)}" alt="">`:''}<b>${esc(r.nombre||'Cliente')}</b>${p?`<button data-c="${p.c}"><span>${esc(p.n)}</span><img src="${foto(p.c)}" alt=""></button>`:''}</div></div>`}).join('')}</div>`;
  s.onclick=e=>{const b=e.target.closest('[data-c]');if(b)irA(b.dataset.c,true)};
}

/* ---------------- entrega y pago ---------------- */
(function(){
  const en=TI.entrega||{}, pagos=(TI.pago||[]).map(x=>x.toLowerCase());
  const listos=typeof ETIQUETAS!='undefined'?Object.values(ETIQUETAS).filter(e=>e.includes('Listo para entregar')).length:0;
  const IC={
    wa:'<svg viewBox="0 0 24 24">'+REDES[2][2]+'</svg>',
    moto:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h6l-3-7h4l2 3"/><path d="M12 10H8"/></svg>',
    pago:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/></svg>',
    caja:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/></svg>'
  };
  const tarj=[
    [IC.wa,'Pides por WhatsApp','Arma tu carrito y envíanos un solo mensaje. Te confirmamos disponibilidad al momento.'],
    [IC.moto,'Entrega en '+(en.zona||'Santo Domingo'),[en.tiempo&&`<b>${esc(en.tiempo)}</b>.`,en.costo&&esc(en.costo)+'.',en.nota&&esc(en.nota)].filter(Boolean).join(' ')||'Coordinamos la entrega contigo.'],
    pagos.length&&[IC.pago,'Pagas como quieras',`Aceptamos <b>${esc(pagos.join(' y '))}</b>.`],
    listos&&[IC.caja,'Listos para llevar',`Tenemos <b>${listos} perfumes</b> preparados para entregar ya. Búscalos con la etiqueta “Listo para entregar”.`]
  ].filter(Boolean);
  $('entrega').innerHTML=`<div class="cab"><small>Así de fácil</small><h3>Entrega y pago</h3></div><div class="lent">${tarj.map(([i,t,d])=>`<div class="ent1">${i}<h5>${t}</h5><p>${d}</p></div>`).join('')}</div>`;
})();

/* ---------------- entrada: barra de carga real ---------------- */
(function(){
  const cg=$('carga'); if(!cg||cg.classList.contains('fuera')) return;
  cg.querySelector('div').insertAdjacentHTML('beforeend','<small>Perfumería</small>');
  const barra=cg.querySelector('i'); const st=document.createElement('style'); document.head.appendChild(st);
  let p=0; const t=setInterval(()=>{ p=Math.min(92,p+8+Math.random()*10); st.textContent=`.carga i::after{width:${p}%}`; if(cg.classList.contains('fuera')){st.textContent='.carga i::after{width:100%}';clearInterval(t)} },120);
})();
})();

/* ---------------- app instalable ---------------- */
(function(){
  if('serviceWorker' in navigator && location.protocol=='https:') navigator.serviceWorker.register('sw.js').catch(()=>{});
  const yaEsApp=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  const ua=navigator.userAgent, ios=/iPhone|iPad|iPod/.test(ua)||(ua.includes('Mac')&&'ontouchend' in document), android=/Android/.test(ua);
  let aviso=null; const b=$('bApp');
  // No se ataja el aviso: Chrome muestra solo su «Instalar» / «Agregar a la pantalla principal», como antes.
  addEventListener('beforeinstallprompt',e=>{aviso=e});
  addEventListener('appinstalled',()=>{b.hidden=true;$('cApp').classList.remove('on');toast('¡Listo! Arpeggio quedó instalada')});
  const WEB='https://arpeggioperfumeria.github.io/3d/';
  const local=location.protocol=='file:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const dentroDeApp=/Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|Line\/|Snapchat|WhatsApp/i.test(ua);
  const iosOtro=ios&&/CriOS|FxiOS|EdgiOS/.test(ua);
  // El botón propio solo sale donde Chrome no puede instalar por su cuenta: iPhone, dentro de Instagram/TikTok/WhatsApp, o la copia de la computadora.
  if(!yaEsApp && (ios||dentroDeApp||local)) b.hidden=false;
  const SVGC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  function pasos(){
    if(local) return `<p class="avi">Estás viendo la copia guardada en la computadora. Una copia así no se puede instalar: la app se descarga desde la página en internet.</p><a class="btn lleno" href="${WEB}" target="_blank" rel="noopener">Abrir arpeggioperfumeria.github.io/3d</a>`;
    if(dentroDeApp) return `<p class="avi">Estás dentro de ${/Instagram/i.test(ua)?'Instagram':/TikTok|musical_ly|Bytedance/i.test(ua)?'TikTok':/WhatsApp/i.test(ua)?'WhatsApp':'otra app'}, y desde ahí no se pueden instalar apps.</p><ol><li>Toca los <b>tres puntitos ⋯</b> arriba a la derecha.</li><li>Toca <b>${ios?'Abrir en Safari':'Abrir en Chrome'}</b> (o «Abrir en el navegador»).</li><li>Ahí toca otra vez el botón <b>Descargar</b>.</li></ol><button class="btn" data-copiar>Copiar el enlace</button>`;
    if(iosOtro) return `<ol><li>Toca <b>Compartir</b> ${SVGC} en la barra de dirección.</li><li>Toca <b>Agregar a inicio</b> (si no sale, baja en la lista o toca «Más»).</li><li>Toca <b>Agregar</b>. Si no te sale, abre la página en <b>Safari</b> y repite.</li></ol>`;
    if(ios) return `<ol><li>Toca <b>Compartir</b> ${SVGC} abajo en Safari.</li><li>Baja y toca <b>Agregar a inicio</b>.</li><li>Toca <b>Agregar</b>. Ya está en tu pantalla.</li></ol>`;
    if(android) return `<ol><li>Toca los <b>tres puntitos ⋮</b> arriba en Chrome.</li><li>Toca <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.</li><li>Confirma con <b>Instalar</b>.</li></ol><p class="avi">Si dice «Abrir en la app», ya la tienes instalada.</p>`;
    return `<ol><li>En Chrome, toca el ícono de <b>instalar</b> al final de la barra de dirección (una pantallita con una flecha).</li><li>O en el menú <b>⋮ → Transmitir, guardar y compartir → Instalar página como app</b>.</li><li>Confirma con <b>Instalar</b>. Queda en tus aplicaciones.</li></ol><p class="avi">Si sale «Abrir en Arpeggio», ya la tienes instalada. En Safari de Mac: menú <b>Archivo → Agregar al Dock</b>.</p>`;
  }
  b.onclick=async()=>{
    if(aviso&&!local){ aviso.prompt(); const r=await aviso.userChoice; if(r.outcome=='accepted'){aviso=null;b.hidden=true} return }
    $('aPasos').innerHTML=pasos(); $('cApp').classList.add('on');
  };
  // en el pie de página siempre hay un «Descargar la app» con los pasos
  $('pApp').onclick=async()=>{ if(aviso&&!local){ aviso.prompt(); await aviso.userChoice; aviso=null; return } $('aPasos').innerHTML=pasos(); $('cApp').classList.add('on') };
  $('aPasos').onclick=async e=>{ if(e.target.closest('[data-copiar]')){ try{await navigator.clipboard.writeText(WEB);toast('Enlace copiado: pégalo en Safari o Chrome')}catch(_){toast(WEB)} } };
  $('aCerrar').onclick=()=>$('cApp').classList.remove('on');
  $('cApp').onclick=e=>{if(e.target.id=='cApp')$('cApp').classList.remove('on')};
  // atajo del ícono: "Encuentra tu aroma"
  if(new URLSearchParams(location.search).get('test')) setTimeout(()=>document.querySelector('[data-test]')?.click(),900);
})();

// casita del detalle: cierra y vuelve al principio de la página
$('dCasa').onclick=()=>{ cerrar(); scrollTo({top:0,behavior:'smooth'}) };

/* ---------------- catálogo en cuadrícula: todos los perfumes, chiquitos, para llegar rápido ---------------- */
(function(){
  const grid=$('catGrid'); let clave='';
  const ped=c=>(typeof PEDIDOS!='undefined'&&PEDIDOS[c])||0;
  function pintaCat(){
    const q=norm($('catQ').value.trim()), orden=$('catOrden').value;
    let lista=L.filter(p=>!q||norm(p.n+' '+p.m).includes(q));
    if(orden=='az') lista=[...lista].sort((a,b)=>a.n.localeCompare(b.n,'es'));
    else if(orden=='marca') lista=[...lista].sort((a,b)=>a.m.localeCompare(b.m,'es')||a.n.localeCompare(b.n,'es'));
    else lista=[...lista].sort((a,b)=>ped(b.c)-ped(a.c)||(etis(b.c).length-etis(a.c).length)||a.n.localeCompare(b.n,'es'));
    $('catLbl').textContent=F.m||F.f||(F.s?SECC[F.s]:F.g=='M'?'Mujeres':F.g=='H'?'Hombres':'Colección');
    $('catNum').innerHTML=`${lista.length} perfume${lista.length==1?'':'s'}`+((F.g||F.s||F.f||F.m)?` · <button data-todo>Ver todos los 382</button>`:'');
    const k=lista.map(p=>p.c).join()+'|'+cart.join();
    if(k===clave) return; clave=k;
    grid.innerHTML=lista.length?lista.map(p=>{const e=etis(p.c)[0], on=cart.includes(p.c);
      return `<div class="cc" data-c="${p.c}" style="--cc:${colorDe(p.c)[0]}">
        ${e?`<span class="cet" data-e="${esc(e)}">${esc(e)}</span>`:''}
        <div class="cim"><img data-src="${foto(p.c)}" alt="${esc(p.n)}, ${esc(p.m)}" decoding="async"></div>
        <b>${esc(p.n)}</b><span>${esc(p.m)}</span>
        <button class="cadd${on?' on':''}" data-add="${p.c}" aria-label="${on?'Quitar del carrito':'Agregar al carrito'}">${on?'✓':'+'}</button></div>`}).join('')
      :`<p class="cvac">No encontramos «${esc($('catQ').value)}». <a href="${waLink('Hola Arpeggio, ¿tienen '+$('catQ').value+'?')}" target="_blank" rel="noopener">Pídelo por WhatsApp</a></p>`;
    miraFotos();
  }
  // las fotos de la lista se bajan solo cuando te vas acercando a ellas
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ const im=e.target; im.src=im.dataset.src; io.unobserve(im) } }),{rootMargin:'600px 0px'});
  const miraFotos=()=>grid.querySelectorAll('img[data-src]:not([src])').forEach(im=>io.observe(im));
  grid.onclick=e=>{
    const a=e.target.closest('[data-add]'); if(a){ alterna(a.dataset.add); return }
    const t=e.target.closest('[data-c]'); if(!t) return;
    const k=L.findIndex(p=>p.c==t.dataset.c); if(k<0) return;
    ir(k); abrir(t);                                   // abre el detalle sin moverte de la lista
  };
  $('catNum').onclick=e=>{ if(e.target.closest('[data-todo]')){ F={g:'',s:'',f:'',m:''}; aplica(); } };
  let tq; $('catQ').oninput=()=>{clearTimeout(tq);tq=setTimeout(pintaCat,120)};
  $('catOrden').onchange=pintaCat;
  $('bLista').onclick=()=>$('catalogo').scrollIntoView({behavior:'smooth'});
  // se repinta cuando cambian los filtros o el carrito
  const ap=window.aplica; window.aplica=function(k){ ap(k); pintaCat() };
  const pc=window.pintaCarro; window.pintaCarro=function(){ pc(); pintaCat() };
  pintaCat();
})();

/* ---------------- si la dirección trae #frascos, #catalogo, etc. (enlaces viejos), baja hasta ahí ---------------- */
(function(){
  let h=null; try{ h=HASH0&&document.querySelector(HASH0) }catch(e){} if(!h) return;
  const ir=()=>setTimeout(()=>scrollTo(0,h.getBoundingClientRect().top+scrollY-10),700);
  const c=$('carga'); if(!c||c.classList.contains('fuera')) ir(); else new MutationObserver((m,o)=>{ if(c.classList.contains('fuera')){o.disconnect();ir()} }).observe(c,{attributes:true});
})();
