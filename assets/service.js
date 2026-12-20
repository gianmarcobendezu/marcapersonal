const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── NAV: fondo al hacer scroll ──
(function(){
  const nav = $('#nav');
  const on = () => nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', on, {passive:true}); on();
})();

// ── FONDO COSMOS (mismo del home) ──
(function(){
  const canvas=$('#cosmos'), ctx=canvas.getContext('2d');
  let W,H,cx,cy,px=0,py=0;
  function resize(){W=canvas.width=innerWidth;H=canvas.height=innerHeight;cx=W/2;cy=H/2}
  addEventListener('resize',resize);resize();
  addEventListener('mousemove',e=>{px=(e.clientX-W/2)*.05;py=(e.clientY-H/2)*.05});
  const dust=Array.from({length:matchMedia('(max-width:768px)').matches?90:200},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,size:Math.random()*1.5+.3,alpha:Math.random()*.7+.1,dir:Math.random()>.5?1:-1}));
  const comets=Array.from({length:4},()=>({x:(Math.random()-.5)*innerWidth*2,y:(Math.random()-.5)*innerHeight*2,z:Math.random()*innerWidth,speed:Math.random()*3+2}));
  function animate(){
    ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
    dust.forEach(s=>{
      s.alpha+=.008*s.dir;if(s.alpha>.8||s.alpha<.05)s.dir*=-1;
      ctx.beginPath();ctx.fillStyle=`rgba(255,255,255,${s.alpha})`;ctx.arc(s.x+px,s.y+py,s.size,0,Math.PI*2);ctx.fill();
    });
    comets.forEach(c=>{
      c.z-=c.speed;if(c.z<1)c.z=W;
      const sc=300/c.z,sx=cx+c.x*sc,sy=cy+c.y*sc,op=Math.min(1,1-c.z/W);
      const tz=c.z+80,tsc=300/tz,tx=cx+c.x*tsc,ty=cy+c.y*tsc;
      const g=ctx.createLinearGradient(tx,ty,sx,sy);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,`rgba(255,255,255,${op})`);
      ctx.beginPath();ctx.strokeStyle=g;ctx.lineWidth=2;ctx.moveTo(tx,ty);ctx.lineTo(sx,sy);ctx.stroke();
      ctx.beginPath();ctx.fillStyle=`rgba(255,255,255,${op})`;ctx.arc(sx,sy,2,0,Math.PI*2);ctx.fill();
    });
    if(!reduceMotion&&runC)requestAnimationFrame(animate);
  }
  let runC=true;
  animate();
  addEventListener('scroll',()=>{const v=scrollY<innerHeight*1.3;if(v&&!runC&&!reduceMotion){runC=true;animate()}else if(!v){runC=false}},{passive:true});
})();

// ── REVEAL ──
(function(){
  const els=$$('.reveal');
  const show=el=>el.classList.add('visible');
  if(!('IntersectionObserver' in window)){els.forEach(show);return}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){show(e.target);io.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -40px 0px'});
  els.forEach(el=>io.observe(el));
  setTimeout(()=>els.forEach(show),4000);
})();

// Los scripts de terceros pesan y bloquean el hilo principal: se cargan tras la carga o al primer gesto
function idleLoad(fn){let done=false;const go=()=>{if(done)return;done=true;fn()};
  ['pointerdown','keydown','scroll','touchstart'].forEach(ev=>addEventListener(ev,go,{once:true,passive:true}));
  addEventListener('load',()=>setTimeout(go,2500))}

// ── FONDOS CON FOTO: se cargan al acercarse a la sección ──
(function(){
  const els=$$('[data-bg]');
  const set=el=>el.style.setProperty('--img',el.dataset.bg.split('|').map(u=>`url('${u}')`).join(','));
  if(!('IntersectionObserver' in window)){els.forEach(set);return}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){set(e.target);io.unobserve(e.target)}}),{rootMargin:'700px 0px'});
  els.forEach(el=>io.observe(el));
})();

// ── SEGUIMIENTO: mismo GA4 / Clarity y atribución que el home ──
window.Sistek=(function(){
  const CFG={GA4_ID:'G-5DHXEDY1LT',META_PIXEL_ID:'',APPEND_ORIGIN:true};
  const PAGE=document.body.dataset.page||'servicio';
  let A={};
  try{A=JSON.parse(localStorage.getItem('sk_attr')||'{}')}catch(e){}
  const q=new URLSearchParams(location.search);
  const cur={utm_source:q.get('utm_source'),utm_medium:q.get('utm_medium'),utm_campaign:q.get('utm_campaign'),utm_content:q.get('utm_content'),utm_term:q.get('utm_term'),gclid:q.get('gclid'),fbclid:q.get('fbclid')};
  const fresh=Object.values(cur).some(Boolean);
  if(fresh||!A.ts){
    A=Object.assign({},fresh?cur:{},{ref:document.referrer||'',landing:location.pathname,ts:Date.now()});
    try{localStorage.setItem('sk_attr',JSON.stringify(A))}catch(e){}
  }
  function source(){
    if(A.utm_source)return A.utm_source+(A.utm_medium?'/'+A.utm_medium:'');
    if(A.gclid)return 'google-ads';
    if(A.fbclid)return 'meta-ads';
    if(A.ref){try{const hn=new URL(A.ref).hostname.replace(/^www\./,'');if(hn&&hn!==location.hostname.replace(/^www\./,''))return hn}catch(e){}}
    return 'directo';
  }
  window.dataLayer=window.dataLayer||[];
  if(CFG.GA4_ID){
    window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',CFG.GA4_ID);
    idleLoad(()=>{const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+CFG.GA4_ID;document.head.appendChild(s)});
  }
  function track(name,params){
    params=Object.assign({},params||{});
    try{dataLayer.push(Object.assign({event:name},params))}catch(e){}
    try{if(window.gtag)gtag('event',name,params)}catch(e){}
    try{if(window.clarity){clarity('event',name);if(params.origen)clarity('set','origen',params.origen)}}catch(e){}
  }
  function originOf(a){
    if(a.dataset.src)return a.dataset.src;
    if(a.classList.contains('wa-float'))return PAGE+'-boton-flotante';
    if(a.closest('nav'))return PAGE+'-menu';
    if(a.closest('header'))return PAGE+'-hero';
    const s=a.closest('section[id]');return PAGE+'-'+(s?s.id:'web');
  }
  const originLine=o=>CFG.APPEND_ORIGIN?'\n(Origen: '+o+' · '+source()+')':'';
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href*="wa.me/"]');if(!a)return;
    const o=originOf(a);
    track('whatsapp_click',{origen:o,fuente:source()});
    try{
      const u=new URL(a.dataset.orig||a.href);a.dataset.orig=u.href;
      const t=(u.searchParams.get('text')||'Hola Gianmarco, vengo de tu web y quiero información')+originLine(o);
      a.href=u.origin+u.pathname+'?text='+encodeURIComponent(t);
    }catch(err){}
  },true);
  // Burbuja de WhatsApp (una vez por sesión, a los 15 s)
  (function(){
    const b=document.getElementById('waBubble');if(!b)return;
    let seen=false;try{seen=sessionStorage.getItem('sk_bubble')}catch(e){}
    if(seen)return;
    setTimeout(()=>{b.hidden=false},15000);
    b.querySelector('.wa-bubble-x').addEventListener('click',()=>{b.hidden=true;try{sessionStorage.setItem('sk_bubble','1')}catch(e){}});
  })();
  return {track,source,CFG};
})();

// ── CURSOR PERSONALIZADO (solo mouse) ──
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  const cursor=$('#cursor'),dot=$('#cursorDot');
  let mx=0,my=0,cx=0,cy=0,started=false;
  addEventListener('mousemove',e=>{
    mx=e.clientX;my=e.clientY;dot.style.left=mx+'px';dot.style.top=my+'px';
    if(!started){started=true;document.documentElement.classList.add('has-cursor');cx=mx;cy=my}
  });
  (function loop(){cx+=(mx-cx)*.15;cy+=(my-cy)*.15;cursor.style.left=cx+'px';cursor.style.top=cy+'px';requestAnimationFrame(loop)})();
  document.addEventListener('mouseover',e=>{
    cursor.classList.toggle('hover',!!e.target.closest('a,button,summary,.ft-card,.st-card,.pb-card,.uc-card,.rel-card'));
  });
})();

// ── CLARITY ──
idleLoad(()=>{(function(c,l,a,r,i,t,y){
  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window,document,"clarity","script","xvfdtslb0g")});

// ══════════ DEMOS Y MOVIMIENTO (nuevo) ══════════
(function(){
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  function whenVisible(el,fn){
    if(!el)return;
    if(!('IntersectionObserver' in window)){fn(()=>true);return}
    let alive=false;
    new IntersectionObserver(es=>es.forEach(e=>{
      if(e.isIntersecting&&!alive){alive=true;fn(()=>alive)}
      else if(!e.isIntersecting){alive=false}
    }),{threshold:.25}).observe(el);
  }

  // Chat de WhatsApp
  const chat=$('#heroChat');
  if(chat){
    const SCRIPT=[
      ['in','Hola, ¿hay cupo para Huacachina el sábado?'],
      ['out','¡Hola! Sí, quedan 4 cupos a las 4:00 pm. ¿Para cuántas personas?'],
      ['in','Somos 3'],
      ['out','Perfecto. Total S/ 180. Te envío el link de pago 👇'],
      ['in','Listo, ya pagué ✅'],
      ['out','¡Pago confirmado! Te envié tu voucher por aquí 🎫']
    ];
    const bubble=(t,x)=>{const d=document.createElement('div');d.className='msg '+t;d.textContent=x;chat.appendChild(d)};
    if(reduceMotion){SCRIPT.slice(0,4).forEach(([t,x])=>bubble(t,x))}
    else whenVisible(chat,async alive=>{
      while(alive()){
        chat.querySelectorAll('.msg,.typing').forEach(n=>n.remove());
        for(const [type,text] of SCRIPT){
          if(!alive())return;
          if(type==='out'){
            const t=document.createElement('div');t.className='typing';t.innerHTML='<span></span><span></span><span></span>';
            chat.appendChild(t);await sleep(1100);t.remove();
          }else await sleep(900);
          bubble(type,text);
        }
        await sleep(3500);
      }
    });
  }

  // Asistente IA (preguntas rotativas)
  const qEl=$('#heroQ'),aEl=$('#heroA'),sEl=$('#heroSrc');
  if(qEl&&aEl){
    const QA=[
      ['¿El tour a Paracas incluye almuerzo?','No. Incluye transporte, guía y entradas. El almuerzo se paga aparte.','catalogo-tours.pdf · p. 12'],
      ['¿Qué documentos necesito para mi primer día?','DNI, ficha de datos y contrato firmado. Se entregan en Recursos Humanos.','manual-onboarding.pdf · p. 3'],
      ['¿Cuál es la política de reprogramación?','Puedes reprogramar tu salida una vez, avisando con anticipación.','politicas-cliente.pdf · p. 5']
    ];
    if(reduceMotion){qEl.textContent=QA[0][0];aEl.textContent=QA[0][1];sEl.textContent=QA[0][2]}
    else whenVisible(aEl,async alive=>{
      let i=0;
      while(alive()){
        const [q,a,s]=QA[i%QA.length];i++;
        qEl.textContent=q;aEl.textContent='';sEl.textContent='—';await sleep(900);
        for(let k=1;k<=a.length;k++){if(!alive())return;aEl.textContent=a.slice(0,k);await sleep(26)}
        sEl.textContent=s;await sleep(3200);
      }
    });
  }

  // Pasos: la línea avanza y se encienden uno a uno
  const grid=$('.st-grid');
  if(grid){
    const cards=$$('.st-card',grid);
    if(reduceMotion||!('IntersectionObserver' in window)){grid.classList.add('go');cards.forEach(c=>c.classList.add('on'))}
    else{
      const io=new IntersectionObserver(es=>{
        if(!es[0].isIntersecting)return;io.disconnect();
        grid.classList.add('go');
        cards.forEach((c,i)=>setTimeout(()=>c.classList.add('on'),i*450));
      },{threshold:.3});
      io.observe(grid);
    }
  }

  // Tarjeta del hero: leve inclinación 3D con el mouse
  const hv=$('.hv');
  if(hv&&!reduceMotion&&matchMedia('(hover:hover) and (pointer:fine)').matches){
    const wrap=hv.parentElement;
    wrap.addEventListener('mousemove',e=>{
      const r=wrap.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      hv.style.transform=`rotateY(${x*8}deg) rotateX(${-y*8}deg)`;
    });
    wrap.addEventListener('mouseleave',()=>{hv.style.transform=''});
  }
})();
