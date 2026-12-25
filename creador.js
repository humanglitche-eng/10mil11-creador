// Creador de lámparas a medida. Estado chico → ficha del motor 3D → lámpara. El diseño viaja en el link.
'use strict';
const WA='5492214545088', SITIO='https://creador.10mil11.com/', TIENDA='https://www.10mil11.com/', M=window.MODELOS;
const $=i=>document.getElementById(i), raiz=document.documentElement, quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esDia=()=>raiz.classList.contains('dia'), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plata=v=>'$\u00a0'+v.toLocaleString('es-AR'), acotar=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ── lo que se puede elegir ── */
const HIERROS={negro:['Negro','#17181c'],blanco:['Blanco','#f4f2ec'],plata:['Plata','#c3c5c8'],gris:['Gris','#858c92'],dorado:['Dorado','#c8913c'],oliva:['Dorado viejo','#b0935c'],champagne:['Champagne','#c9b08c'],cobre:['Cobre','#c58560'],oxido:['Óxido','#8a3f27'],oxidoclaro:['Óxido claro','#ad5f2a'],caoba:['Caoba','#57291f'],rosa:['Rosa','#e3b3bd'],rosafuerte:['Rosa fuerte','#e08ca8']};
// [singular, plural, largo en cm]
const PIEZAS={o:['octogonal de 14 mm','octogonales de 14 mm',1.62],i:['octogonal de 16 mm','octogonales de 16 mm',1.82],e:['octogonal de 18 mm','octogonales de 18 mm',2.02],O:['octogonal de 20 mm','octogonales de 20 mm',2.22],q:['cuadrado','cuadrados',2.28,'20 × 20 mm'],d:['rombo','rombos',2.2,'20 × 20 mm'],a:['almendra','almendras',4.2],A:['almendra grande','almendras grandes',5.5],h:['hojita','hojitas',4.8],p:['péndulo corto','péndulos cortos',4],P:['péndulo largo','péndulos largos',6.8],G8:['plaqueta de 8 cm','plaquetas de 8 cm',8],G10:['plaqueta de 10 cm','plaquetas de 10 cm',10],G12:['plaqueta de 12 cm','plaquetas de 12 cm',12],G15:['plaqueta de 15 cm','plaquetas de 15 cm',15],G20:['plaqueta de 20 cm','plaquetas de 20 cm',20]};
// el color existe solo en el octogonal de 14 mm (dato del taller, 25/12/2026)
const CON_COLOR='o', COLOR={'':['Transparente','rgba(255,255,255,.55)'],j:['Rojo','#c81e3a'],z:['Azul','#2f5fd0'],v:['Violeta','#8a4fc0'],g:['Verde','#1f8f5a'],t:['Celeste','#7fcbe6'],y:['Amarillo','#e6d23c'],s:['Surtido','conic-gradient(#c81e3a,#e6d23c,#1f8f5a,#7fcbe6,#2f5fd0,#8a4fc0,#c81e3a)']};
const FORMAS={redonda:['Redonda','<ellipse cx="25" cy="12" rx="19" ry="6"/><path d="M6 12v14M44 12v14M13 17v15M37 17v15M25 18v17"/>'],oval:['Ovalada','<rect x="3" y="7" width="44" height="11" rx="5.5"/><path d="M5 16v12M45 16v12M15 18v14M25 18v14M35 18v14"/>'],rect:['Rectangular','<path d="M4 8h42v9H4zM5 17v13M15 17v13M25 17v13M35 17v13M45 17v13"/>'],velador:['Velador','<ellipse cx="25" cy="8" rx="12" ry="4"/><path d="M13 8v9M37 8v9M19 12v9M31 12v9M25 12v22M16 35h18"/>']};
const RANGO={redonda:[15,100,5],oval:[60,140,5],rect:[60,140,5],velador:[15,25,5]};
const ESC={1:[1],2:[1,.72],3:[1,.8,.58],4:[1,.78,.56,.35]}, LMAX=60, PMAX=24;
const topePisos=(f,d)=>f==='velador'?1:f!=='redonda'?3:d<25?1:d<35?2:d<50?3:4;
const partir=s=>s.match(/(?:G\d+|.)(?:\*.)?/g)||[];
const corte=t=>{ const [b,c='']=t.split('*'); return [b,c]; }, junta=(b,c)=>c&&b===CON_COLOR?b+'*'+c:b;
const largoDe=t=>t.reduce((s,x)=>s+PIEZAS[corte(x)[0]][2]+.28,0);

/* ── estado ── */
let S, sel=-1, piso=0, tn=0, color='', pasado=[], techo=260, mesa=160, cadena=null, vista='3d', vioCasa=false;
const traducir=t=>partir(t).map(x=>(x==='c'?'o*s':x));
function deFicha(f){ const p=f.pisos.map(q=>q.tiras.map(traducir)), n=f.pisos.length, ig=p.every(q=>JSON.stringify(q)===JSON.stringify(p[0]));
  while(p.length<4) p.push(p[p.length-1].map(t=>[...t]));
  return {forma:f.forma,d:f.d,ancho:f.ancho||25,alto:f.alto||50,pie:f.pie||'campana',n,hierro:f.hierro,igual:ig,tiras:p}; }
const usados=s=>s.igual?[s.tiras[0]]:s.tiras.slice(0,s.n);
const aTexto=s=>['l',s.forma,s.d,s.ancho,s.alto,s.pie,s.n,s.hierro,...usados(s).map(p=>p.map(t=>t.join('').replace(/\*/g,'-')).join('.'))].join('/');
function deTexto(h){ // viene de un link: se acepta solo lo conocido
  const q=h.split('/'); if(q[0]!=='l'||q.length<9||q.length>12) return null;
  const [,forma,d,ancho,alto,pie,n,hierro,...ps]=q; if(!Object.hasOwn(FORMAS,forma)||!Object.hasOwn(HIERROS,hierro)) return null;
  const R=RANGO[forma], num=(v,a,b,x)=>Number.isFinite(+v)&&v!==''?acotar(Math.round(+v),a,b):x;
  const t=[]; for(const p of ps){ const u=[]; for(const s of p.split('.').slice(0,4)){ const z=partir(s.replace(/-/g,'*')); if(!z.length||z.length>PMAX||z.some(x=>!Object.hasOwn(PIEZAS,corte(x)[0])||!Object.hasOwn(COLOR,corte(x)[1]))) return null; u.push(z.map(x=>junta(...corte(x)))); } t.push(u); }
  const D=num(d,R[0],R[1],R[0]); const o={forma,d:D,ancho:num(ancho,20,40,25),alto:num(alto,40,60,50),pie:pie==='bola'?'bola':'campana',n:acotar(num(n,1,4,1),1,topePisos(forma,D)),hierro,igual:ps.length===1,tiras:t};
  while(t.length<4) t.push(t[t.length-1].map(x=>[...x])); return o; }
function ficha(s){ const p=i=>s.tiras[s.igual?0:i].map(t=>(t.length?t:['o']).join(''));
  if(s.forma==='velador') return {forma:'velador',hierro:s.hierro,d:s.d,alto:s.alto,pie:s.pie,pisos:[{d:s.d,tiras:p(0)}]};
  if(s.forma==='redonda') return {forma:'redonda',hierro:s.hierro,d:s.d,pisos:ESC[s.n].map((k,i)=>({d:s.d*k,tiras:p(i)}))};
  return {forma:s.forma,hierro:s.hierro,d:s.d,ancho:s.ancho,pisos:[1,.84,.66].slice(0,s.n).map((k,i)=>({k,tiras:p(i)}))}; }

/* ── 3D ── */
let L=null,LP=null,sucia=true,fotos={},raf=0; const lz=$('c'); let noche=esDia()?0:1,on=noche;
function cambiar(fn,{golpe=1,unir}={}){ const antes=JSON.stringify(S); fn(); S.n=acotar(S.n,1,topePisos(S.forma,S.d)); piso=S.igual?0:Math.min(piso,S.n-1); tn=Math.min(tn,S.tiras[piso].length-1); sel=Math.min(sel,S.tiras[piso][tn].length-1);
  const ya=JSON.stringify(S); if(antes!==ya){ const u=pasado[pasado.length-1]; if(!(unir&&u&&u.unir===unir)) pasado.push({s:antes,unir}); if(pasado.length>80) pasado.shift(); sucia=true; if(L&&!quieto) L.vel+=golpe; }
  pintar(); }
function rehacer(){ sucia=false; document.querySelector('.escena').classList.toggle('apoya',S.forma==='velador'); if(L){ L.poner(ficha(S)); if(quieto) L.vista=[...L.meta]; } pintarDatos(); if(vista==='casa') casa(); }
function cuadro(t){ raf=requestAnimationFrame(cuadro); const dt=Math.min(.05,(t-(cuadro.t||t))/1000); cuadro.t=t; if(sucia) rehacer(); if(!L||vista==='casa'||!L.w) return;
  L.paso(quieto&&!L.agarrada?0:dt,quieto?0:.13); L.luz(noche,on); L.dibujar(); raiz.style.setProperty('--ang',(-L.ang).toFixed(3)); }
function medir(){ const r=lz.getBoundingClientRect(); if(L&&r.width){ L.tam(Math.round(r.width),Math.round(r.height)); L.vista=[...L.meta]; } }
document.addEventListener('visibilitychange',()=>{ cancelAnimationFrame(raf); cuadro.t=0; if(!document.hidden) raf=requestAnimationFrame(cuadro); });
{ let x=null,ut=0; lz.addEventListener('pointerdown',e=>{ if(!L)return; x=e.clientX; ut=e.timeStamp; L.agarrada=true; lz.setPointerCapture(e.pointerId); });
  lz.addEventListener('pointermove',e=>{ if(x===null)return; const dt=Math.max(4,e.timeStamp-ut)/1000,dx=e.clientX-x; x=e.clientX; ut=e.timeStamp; L.vel=L.vel*.5+acotar(dx*.009/dt,-9,9)*.5; });
  const fin=()=>{ if(x!==null){ x=null; L.agarrada=false; } }; ['pointerup','pointercancel','lostpointercapture'].forEach(k=>lz.addEventListener(k,fin)); setInterval(()=>{ if(x!==null&&performance.now()-ut>90) L.vel*=.4; },60); }
function fotoPieza(t){ if(!LP) return ''; if(t==='o*s') t='o*y'; const k=t+(esDia()?'d':'n'); if(fotos[k]) return fotos[k]; const [b,c]=corte(t); LP.ponerPieza(t,ladoDe(b)); LP.luz(noche>.5?1:0,noche>.5?1:0); LP.dibujar(); return fotos[k]=LP.r.domElement.toDataURL(); }
const ladoDe=b=>Math.max(PIEZAS[b][2],3)+.6;
let animL=0; function prender(si){ raiz.classList.toggle('dia',!si); $('luz').setAttribute('aria-checked',String(si)); try{localStorage.setItem('10mil11:luz',si?'1':'0')}catch(_){}
  cancelAnimationFrame(animL); const n0=noche,o0=on,z=si?1:0,t0=performance.now(),ms=quieto?1:si?900:500; noche=z; pintarTira(); pintarBandeja(); noche=n0;
  const paso=t=>{ const k=acotar((t-t0)/ms,0,1); noche=n0+(z-n0)*k; on=o0+(z-o0)*k; if(si&&!quieto&&k>.15&&k<.3) on*=.25; raiz.style.setProperty('--on',on.toFixed(3)); if(k<1) animL=requestAnimationFrame(paso); else if(vista==='casa') casa(); }; animL=requestAnimationFrame(paso); }
$('luz').addEventListener('click',()=>prender(esDia()));

/* ── panel ── */
const boton=(at,on,h)=>`<button type="button" ${at} aria-pressed="${on}">${h}</button>`;
const pone=(el,h)=>{ if(el._h===h) return; const a=document.activeElement, i=el.contains(a)?[...el.querySelectorAll('button')].indexOf(a):-1; el.innerHTML=el._h=h; if(i>=0){ const b=el.querySelectorAll('button'); if(b.length) b[Math.min(i,b.length-1)].focus({preventScroll:true}); } };
const cm=v=>Math.round(v)+' cm', metros=v=>(v/100).toFixed(2).replace('.',',')+' m';
function pintar(){
  pone($('formas'),Object.entries(FORMAS).map(([k,[n,s]])=>boton(`data-f="${k}"`,k===S.forma,`<svg viewBox="0 0 50 38" aria-hidden="true">${s}</svg>${n}`)).join(''));
  const largo=S.forma==='oval'||S.forma==='rect', [a,b,p]=RANGO[S.forma], tp=topePisos(S.forma,S.d);
  if($('medidas').dataset.f!==S.forma){ $('medidas').dataset.f=S.forma; const r=(k,n,a,b,p)=>`<label class="regla"><span>${n} <b></b></span><input type="range" data-k="${k}" min="${a}" max="${b}" step="${p}"></label>`;
    $('medidas').innerHTML=r('d',largo?'Largo':'Diámetro',a,b,p)+(largo?r('ancho','Ancho',20,40,1):'')+(S.forma==='velador'?r('alto','Alto',40,60,1):'')+'<div class="num" role="group"></div>'; }
  $('medidas').querySelectorAll('input').forEach(i=>{ i.value=S[i.dataset.k]; i.previousElementSibling.lastElementChild.textContent=cm(S[i.dataset.k]); });
  const nu=$('medidas').querySelector('.num'); nu.setAttribute('aria-label',S.forma==='velador'?'Base':'Pisos');
  pone(nu,S.forma==='velador'?'<span>Base</span>'+boton('data-pie="campana"',S.pie!=='bola','Campana')+boton('data-pie="bola"',S.pie==='bola','Bola'):'<span>Pisos</span>'+[1,2,3,4].slice(0,largo?3:4).map(n=>`<button type="button" data-n="${n}" aria-pressed="${n===S.n}" ${n>tp?`disabled title="Necesita más diámetro"`:''}>${n}</button>`).join(''));
  pone($('hierros'),Object.entries(HIERROS).map(([k,[n,c]])=>boton(`data-h="${k}" style="--c:${c}"`,k===S.hierro,`<i></i>${n}`)).join(''));
  $('lIgual').hidden=S.n<2; $('igual').checked=S.igual;
  $('tPisos').hidden=S.n<2||S.igual; pone($('tPisos'),Array.from({length:S.n},(_,i)=>boton(`class="tab" data-i="${i}"`,i===piso,i===0?'Piso de arriba':i===S.n-1?'Piso de abajo':'Piso '+(i+1))).join(''));
  const T=S.tiras[piso]; pone($('tTiras'),(T.length>1?T.map((_,i)=>boton(`class="tab" data-i="${i}"`,i===tn,'Tira '+(i+1))).join(''):'')+(T.length<4?`<button type="button" class="tab mas" data-mas>Intercalar otra tira</button>`:'')+(T.length>1?`<button type="button" class="tab mas" data-menos>Sacar la tira ${tn+1}</button>`:''));
  $('deshacer').disabled=!pasado.length; pintarTira(); pintarBandeja(); guardar();
}
let nueva=-1;
function pintarTira(){ const t=S.tiras[piso][tn], l=largoDe(t), e=acotar(430/Math.max(l,1),innerWidth<900?8:7.5,22); document.querySelector('.hilo').style.setProperty('--fierro',HIERROS[S.hierro][1]);
  $('tira').innerHTML=t.length?t.map((x,i)=>{ const [b,c]=corte(x),h=PIEZAS[b][2]*e,w=ladoDe(b)*e; return `<button type="button" tabindex="-1" role="option" id="z${i}" class="z${i===nueva?' nueva':''}" data-i="${i}" aria-selected="${i===sel}" aria-label="${esc(nombre(x))}" style="height:${h.toFixed(1)}px"><img src="${fotoPieza(x)}" alt="" style="width:${w.toFixed(1)}px;height:${w.toFixed(1)}px"></button>`; }).join(''):'<p class="vacia">Vacía. Tocá un cairel para empezar.</p>';
  if(sel>=0) $('tira').setAttribute('aria-activedescendant','z'+sel); else $('tira').removeAttribute('aria-activedescendant');
  nueva=-1; $('largo').textContent=t.length?cm(l):'';
  pone($('acciones'),sel>=0?`<button type="button" data-a="sube">Subir</button><button type="button" data-a="baja">Bajar</button><button type="button" data-a="saca">Sacar</button><button type="button" data-a="suelta">Listo</button>`:t.length?`<button type="button" data-a="ultimo">Sacar el último</button><button type="button" data-a="vacia">Vaciar</button>`:'');
  const otro=sel>=0&&corte(t[sel])[0]!==CON_COLOR; pone($('colores'),Object.entries(COLOR).map(([k,[n,c]])=>boton(`data-c="${k}" style="--c:${c}"${otro&&k?' disabled':''}`,k===(sel>=0?corte(t[sel])[1]:color),`<i></i>${n}`)).join('')); }
function pintarBandeja(){ pone($('bandeja'),Object.entries(PIEZAS).map(([k,[n,,l,med]])=>`<button type="button" data-p="${k}"><img src="${fotoPieza(junta(k,color))}" alt="">${n[0].toUpperCase()+n.slice(1)}${/\d/.test(n)?'':`<small>${med||String(l).replace('.',',')+' cm'}</small>`}</button>`).join('')); }
const nombre=x=>{ const [b,c]=corte(x); return PIEZAS[b][0]+(c?' '+COLOR[c][0].toLowerCase():''); };
const varios=(x,n)=>{ const [b,c]=corte(x); return `${n.toLocaleString('es-AR')} ${PIEZAS[b][n===1?0:1]}${c?` (${COLOR[c][0].toLowerCase()})`:''}`; };
const leer=t=>{ const g=[]; t.forEach(x=>{ const u=g[g.length-1]; u&&u[0]===x?u[1]++:g.push([x,1]); }); return g.map(([x,n])=>varios(x,n)).join(', '); };
let av=0; function avisar(m){ $('aviso').textContent=m; clearTimeout(av); av=setTimeout(()=>$('aviso').textContent='',5000); }

$('formas').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||b.dataset.f===S.forma)return; cambiar(()=>{ const de=S.forma; S.forma=b.dataset.f; const R=RANGO[S.forma]; const largo=f=>f==='oval'||f==='rect';
  if(!(largo(de)&&largo(S.forma))) S.d={redonda:40,oval:100,rect:100,velador:15}[S.forma]; S.d=acotar(S.d,R[0],R[1]); },{golpe:3}); });
$('medidas').addEventListener('input',e=>{ const k=e.target.dataset.k; if(k) cambiar(()=>{ S[k]=+e.target.value; },{golpe:0,unir:k}); });
$('medidas').addEventListener('change',()=>{ const u=pasado[pasado.length-1]; if(u) u.unir=null; });
$('medidas').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; cambiar(()=>{ if(b.dataset.n) S.n=+b.dataset.n; else S.pie=b.dataset.pie; }); });
$('hierros').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) cambiar(()=>{ S.hierro=b.dataset.h; }); });
$('igual').addEventListener('change',e=>cambiar(()=>{ S.igual=e.target.checked; if(S.igual){ S.tiras=S.tiras.map(()=>S.tiras[piso].map(t=>[...t])); } else S.tiras=S.tiras.map(()=>S.tiras[0].map(t=>[...t])); }));
$('tPisos').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b){ piso=+b.dataset.i; tn=0; sel=-1; pintar(); } });
$('tTiras').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; if('mas' in b.dataset) cambiar(()=>{ const T=S.tiras[piso],n=[...T[tn]]; if(n.length<PMAX&&largoDe(n)<LMAX-2.5) n.unshift('o'); else n.shift(); T.push(n.length?n:['o']); tn=T.length-1; sel=-1; });
  else if('menos' in b.dataset) cambiar(()=>{ S.tiras[piso].splice(tn,1); tn=0; sel=-1; }); else { tn=+b.dataset.i; sel=-1; pintar(); } });
$('bandeja').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; const t=S.tiras[piso][tn], x=junta(b.dataset.p,color);
  if(t.length>=PMAX||largoDe([...t,x])>LMAX) return avisar(`La tira llega hasta ${LMAX} cm. Sacá un cairel para sumar otro.`);
  cambiar(()=>{ const i=sel>=0?sel+1:t.length; t.splice(i,0,x); if(sel>=0) sel=i; nueva=i; },{golpe:1.4}); });
$('colores').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; color=b.dataset.c; cambiar(()=>{ const t=S.tiras[piso][tn]; if(sel>=0) t[sel]=junta(corte(t[sel])[0],color); },{golpe:.5}); });
$('tira').addEventListener('click',e=>{ const b=e.target.closest('.z'); if(b){ const i=+b.dataset.i; sel=sel===i?-1:i; { const [b,c]=sel>=0?corte(S.tiras[piso][tn][sel]):[]; if(b===CON_COLOR) color=c; } pintar(); $('tira').focus({preventScroll:true}); } });
function accion(a){ const t=S.tiras[piso][tn]; if(a==='suelta'){ sel=-1; return pintar(); }
  cambiar(()=>{ if(a==='ultimo') t.pop(); if(a==='vacia') t.length=0; if(sel<0) return; if(a==='saca'){ t.splice(sel,1); } const j=a==='sube'?sel-1:a==='baja'?sel+1:-1; if(j>=0&&j<t.length){ [t[sel],t[j]]=[t[j],t[sel]]; sel=j; } }); }
$('acciones').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) accion(b.dataset.a); });
$('tira').addEventListener('keydown',e=>{ const n=S.tiras[piso][tn].length; if(!n)return; const k=e.key; if(k==='ArrowDown'||k==='ArrowUp'){ e.preventDefault(); if(e.altKey) return accion(k==='ArrowUp'?'sube':'baja'); sel=sel<0?(k==='ArrowDown'?0:n-1):acotar(sel+(k==='ArrowDown'?1:-1),0,n-1); pintar(); } if((k==='Delete'||k==='Backspace')&&sel>=0){ e.preventDefault(); accion('saca'); } if(k==='Escape') accion('suelta'); });
function deshacer(){ const u=pasado.pop(); if(!u)return; S=JSON.parse(u.s); sel=-1; piso=S.igual?0:Math.min(piso,S.n-1); tn=0; sucia=true; pintar(); }
$('deshacer').addEventListener('click',deshacer);
addEventListener('keydown',e=>{ if((e.metaKey||e.ctrlKey)&&!e.shiftKey&&e.key==='z'&&e.target.tagName!=='TEXTAREA'){ e.preventDefault(); deshacer(); } });

/* ── modelos de partida ── */
const INICIO=['lampara-condesa-40cm-de-diametro-2-pisos1','lampara-alegria-40cm-de-diametro-3-pisos','lampara-duquesa-40cm-de-diametro-2-pisos1','lampara-gala-de-50cm-de-diametro-4-pisos-u673k'];
const elegidos=(()=>{ const l=INICIO.filter(i=>M.m[i]); const suma=f=>{ const i=Object.keys(M.m).find(k=>!l.includes(k)&&f(M.m[k])); if(i) l.push(i); };
  suma(m=>/amorosa hojita/i.test(m.n)); suma(m=>m.f.forma==='rect'); suma(m=>m.f.forma==='oval'); suma(m=>m.f.forma==='velador'&&m.f.pie==='bola'); return l; })();
$('modelos').innerHTML=elegidos.map(i=>`<button type="button" data-m="${esc(i)}"><span><img class="d" src="img/${esc(i)}-dia.webp" alt=""><img class="n" src="img/${esc(i)}-luz.webp" alt=""></span>${esc(M.m[i].n)}</button>`).join('');
$('modelos').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) cambiar(()=>{ S=deFicha(M.m[b.dataset.m].f); piso=tn=0; sel=-1; },{golpe:3}); });

/* ── datos, parecida y pedido ── */
const descr=()=>{ const f=FORMAS[S.forma][0]; return S.forma==='velador'?`Velador de ${S.d} cm de diámetro y ${S.alto} cm de alto, base ${S.pie}`:S.forma==='redonda'?`Redonda de ${S.d} cm de diámetro, ${S.n===1?'1 piso':S.n+' pisos'}`:`${f} de ${S.d} × ${S.ancho} cm, ${S.n===1?'1 piso':S.n+' pisos'}`; };
const altoReal=()=>L&&L.g?(S.forma==='velador'?S.alto:Math.round(-L.g.userData.alto)):null;
const cuenta=()=>L&&L.g?Object.entries(L.g.userData.cuenta).sort((a,b)=>b[1]-a[1]):[];
const textoTiras=()=>usados(S).map((p,i)=>[(S.igual||S.n<2)?'':i===0?'Piso de arriba':i===S.n-1?'Piso de abajo':'Piso '+(i+1),p.filter(t=>t.length).map(leer).join(' / intercalada con: ')]);
const vacia=()=>usados(S).some(p=>p.some(t=>!t.length));
function parecida(){ let m=null,v=1e9; for(const i in M.m){ const q=M.m[i]; if(q.f.forma!==S.forma||!q.p)continue; const mis=new Set(S.tiras[0].flat().map(x=>corte(x)[0])), suyas=new Set(q.f.pisos[0].tiras.flatMap(traducir).map(x=>corte(x)[0])); const dif=[...mis].filter(x=>!suyas.has(x)).length+[...suyas].filter(x=>!mis.has(x)).length;
  const d=Math.abs(q.f.d-S.d)*1.2+Math.abs(q.f.pisos.length-S.n)*25+dif*5; if(d<v){ v=d; m=i; } } return m; }
function pintarDatos(){ const a=altoReal(), c=cuenta(), tot=c.reduce((s,x)=>s+x[1],0);
  $('datos').innerHTML=`<b>${S.d} cm</b> de ${S.forma==='oval'||S.forma==='rect'?'largo':'diámetro'}${a?`, <b>${a} cm</b> de alto${S.forma==='velador'?'':'<span class="corto"> sin la cadena</span>'}`:''}${tot?`, unos <b>${tot.toLocaleString('es-AR')}</b> caireles`:''}`;
  $('ficha').innerHTML=[['Forma',descr()],['Hierro',HIERROS[S.hierro][0]],...(a&&S.forma!=='velador'?[['Alto',`${a} cm sin la cadena`]]:[]),...textoTiras().map(([n,t])=>[n||'Tira',t||'Vacía']),...(c.length?[['Lleva',c.map(([x,n])=>varios(x,n)).join(', ')+' (aproximado)']]:[])].map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  const i=parecida(),m=i&&M.m[i]; $('parecida').innerHTML=m?`La más parecida del catálogo es la <a href="${TIENDA}#producto=${encodeURIComponent(i)}" target="_blank" rel="noopener">${esc(m.n)}, ${esc(m.s.replace(' · ',', '))}</a>: ${plata(m.p)} de lista al ${M.relevado.split('-').reverse().join('/')}. La tuya se presupuesta aparte.`:''; }
const link=()=>(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)?SITIO:location.origin+location.pathname)+'#'+aTexto(S);
function mensaje(){ const a=altoReal(),n=$('nota').value.trim(); return ['Hola 10Mil11! Armé esta lámpara en el creador y quiero un presupuesto.','',descr(),'Hierro: '+HIERROS[S.hierro][0].toLowerCase(),...(a&&S.forma!=='velador'?[`Alto sin cadena: ${a} cm`]:[]),...textoTiras().map(([p,t])=>(p||'Tira')+': '+t),...(vioCasa&&S.forma!=='velador'?[`Techo: ${metros(techo)}. Cadena: ${cm(cadenaReal())}`]:[]),...(n?['',n]:[]),'','Verla en 3D: '+link()].join('\n'); }
$('wa').addEventListener('click',e=>{ if(vacia()){ e.preventDefault(); $('pTira').scrollIntoView(); return avisar('Hay una tira vacía. Sumale caireles o sacala.'); } if(sucia) rehacer(); $('wa').href=`https://wa.me/${WA}?text=`+encodeURIComponent(mensaje()); });
let ct=0; $('copiar').addEventListener('click',async()=>{ if(vacia()){ $('pTira').scrollIntoView(); return avisar('Hay una tira vacía. Sumale caireles o sacala.'); } const b=$('copiar'); try{ await navigator.clipboard.writeText(link()); b.textContent='Link copiado'; }catch(_){ b.textContent='No se pudo copiar'; } clearTimeout(ct); ct=setTimeout(()=>b.textContent='Copiar el link',2200); });
$('foto').addEventListener('click',()=>{ if(!L)return; if(sucia) rehacer(); const o=document.createElement('canvas'),x=o.getContext('2d'); o.width=1080; o.height=1350; const g=getComputedStyle(raiz); x.fillStyle=g.getPropertyValue('--pared'); x.fillRect(0,0,1080,1350);
  if(on>.5){ const h=x.createRadialGradient(540,560,0,540,560,620); h.addColorStop(0,'rgba(255,190,96,.4)'); h.addColorStop(1,'rgba(255,190,96,0)'); x.fillStyle=h; x.fillRect(0,0,1080,1350); }
  L.tam(1080,1130); L.vista=[...L.meta]; L.camara(); L.luz(noche,on); L.dibujar(); x.drawImage(lz,0,0,1080,1130); medir();
  x.fillStyle=g.getPropertyValue('--tinta'); x.textAlign='center'; x.font='600 42px "Albert Sans", sans-serif'; x.fillText(descr(),540,1218,1000); x.font='30px "Albert Sans", sans-serif'; x.fillText(`Hierro ${HIERROS[S.hierro][0].toLowerCase()}. 10Mil11, Lámparas con Amor`,540,1274,1000);
  o.toBlob(b=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='mi-lampara-10mil11.jpg'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); },'image/jpeg',.92); });
let tg=0; function guardar(){ clearTimeout(tg); if(vacia()) return; tg=setTimeout(()=>{ const t=aTexto(S); try{localStorage.setItem('10mil11:creador',t)}catch(_){} history.replaceState(null,'','#'+t); },250); }

/* ── en tu casa, a escala ── */
const TAPA=()=>S.forma==='velador'?55:75;
const cadenaReal=()=>cadena===null?acotar(Math.round(techo-TAPA()-75-(altoReal()||40)),10,250):Math.min(cadena,250);
function casa(){ if(!L||!L.g)return; const vel=S.forma==='velador',ex=S.d,tapa=TAPA(),cad=cadenaReal(),al=altoReal();
  L.vista=[...L.meta]; const a0=L.ang; L.ang=0; L.U.uMecer.value=0; L.camara(); L.luz(noche,on); L.dibujar(); const url=lz.toDataURL(); L.ang=a0;
  const H=2*Math.tan(L.cam.fov*Math.PI/360)*L.meta[1], W=H*L.w/L.h, y0=L.meta[0]+H/2, an=vel?220:Math.max(320,ex+80,mesa+160), cx=an/2, aro=vel?techo-tapa-S.alto:cad, m=vel?50:mesa;
  const silla=(x,d)=>`<path d="M${x} ${techo}v-46h${40*d}v46M${x} ${techo-46}v-46"/>`;
  $('plano').setAttribute('viewBox',`0 -4 ${an} ${techo+8}`);
  $('plano').innerHTML=`<defs><clipPath id="k"><rect x="-2000" y="0" width="5000" height="${techo}"/></clipPath></defs><g fill="none" stroke="var(--tinta)" stroke-width="1.5" stroke-linecap="round"><path d="M0 0H${an}M0 ${techo}H${an}"/><g opacity=".7"><path d="M${cx-m/2} ${techo-tapa}h${m}v4h${-m}zM${cx-m/2+8} ${techo-tapa+4}V${techo}M${cx+m/2-8} ${techo-tapa+4}V${techo}"/>${vel?'':silla(cx-m/2-26,1)+silla(cx+m/2+26,-1)}</g>${vel?'':(S.forma==='redonda'?[cx]:[cx-ex/4,cx+ex/4]).map(x=>aro>26?`<path d="M${x} 0V${aro-25}"/>`:'').join('')}</g><g clip-path="url(#k)"><image href="${url}" x="${cx-W/2}" y="${aro-y0}" width="${W}" height="${H}"/></g>`;
  $('techo').value=techo; $('mesa').value=mesa; $('cadena').value=cad; $('techoV').textContent=metros(techo); $('mesaV').textContent=metros(mesa); $('cadenaV').textContent=cm(cad); $('lMesa').hidden=$('lCadena').hidden=vel;
  if(vel){ $('consejo').textContent='A escala, sobre una mesa de luz de 55 cm de alto.'; return; }
  const libre=Math.round(techo-tapa-al-cad), p=ex/mesa; let t=libre<0?'Así toca la mesa. Acortá la cadena o la tira.':`Quedan ${libre} cm entre la lámpara y la mesa.`; if(libre>=0&&libre<60) t+=' Es poco: lo cómodo es entre 65 y 85 cm.'; else if(libre>95) t+=' Queda alta: podés alargar la cadena.';
  if(p>.85) t+=' Es grande para esa mesa.'; else if(p<.25) t+=' Es chica para esa mesa.'; $('consejo').textContent=t; }
['techo','mesa','cadena'].forEach(k=>$(k).addEventListener('input',e=>{ const v=+e.target.value; if(k==='techo') techo=v; else if(k==='mesa') mesa=v; else cadena=v; casa(); }));
document.querySelector('.vistas').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||!L)return; vista=b.dataset.v; const c=vista==='casa'; vioCasa=vioCasa||c; document.querySelectorAll('.vistas button').forEach(q=>q.setAttribute('aria-pressed',String(q===b)));
  lz.classList.toggle('lejos',c); $('plano').toggleAttribute('hidden',!c); $('pCasa').hidden=!c; document.querySelector('.escena').classList.toggle('casa',c); if(sucia) rehacer(); else if(c) casa(); if(c) $('pCasa').scrollIntoView({block:innerWidth<900?'start':'nearest'}); });
new IntersectionObserver(([e])=>$('fijo').classList.toggle('no',e.isIntersecting)).observe($('wa'));

/* ── arranque: link recibido > modelo del catálogo > lo último que armó > el primero ── */
function deDonde(){ let h=''; try{h=decodeURIComponent(location.hash.slice(1))}catch(_){} if(h.startsWith('modelo=')){ const i=h.slice(7); if(Object.hasOwn(M.m,i)) return deFicha(M.m[i].f); } return deTexto(h); }
S=deDonde(); if(!S){ try{S=deTexto(localStorage.getItem('10mil11:creador')||'')}catch(_){} } if(!S) S=deFicha(M.m[elegidos[0]].f);
addEventListener('hashchange',()=>{ const n=deDonde(); if(n) cambiar(()=>{ S=n; sel=-1; piso=tn=0; }); });
$('fijo').addEventListener('click',e=>{ e.preventDefault(); $('pedir').scrollIntoView(); });
raiz.style.setProperty('--on',on); $('luz').setAttribute('aria-checked',String(!esDia())); pintar();
import('./3d/lampara3d.js').then(({Lampara})=>{ L=new Lampara(lz,{dpr:Math.min(devicePixelRatio||1,innerWidth<760?1.6:2),cadena:26}); L.suave=true; L.vel=quieto?0:2.4;
  LP=new Lampara(document.createElement('canvas'),{dpr:1}); LP.w=LP.h=150; LP.r.setSize(150,150,false); LP.cam.aspect=1;
  rehacer(); medir(); new ResizeObserver(medir).observe(lz); $('bandeja')._h=''; pintarTira(); pintarBandeja(); })
  .catch(e=>{ console.warn(e); L=LP=null; lz.hidden=true; $('falla').hidden=false; $('foto').hidden=true; document.querySelector('.vistas').hidden=true; rehacer(); })
  .finally(()=>{ raf=requestAnimationFrame(cuadro); });
