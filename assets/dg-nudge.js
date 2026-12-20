/* Aviso del diagnóstico: aparece al llegar al 45 % de la página, una vez por sesión. */
(function(){
  var p=location.pathname;
  if(/diagnostico-tecnologico|generador-utm/.test(p))return;
  var KEY='dg_nudge_off';
  try{if(localStorage.getItem(KEY)>Date.now()||sessionStorage.getItem('dg_nudge_seen'))return}catch(e){}
  var st=document.createElement('style');
  st.textContent='.dgn{position:fixed;left:20px;bottom:24px;z-index:9990;width:min(320px,calc(100vw - 110px));padding:16px 38px 16px 16px;border-radius:14px;background:#0b1226;color:#e2e8f0;border:1px solid rgba(63,154,240,.45);box-shadow:0 18px 50px rgba(0,0,0,.55);font:400 .84rem/1.45 Inter,system-ui,sans-serif;transform:translateY(20px);opacity:0;transition:transform .45s ease,opacity .45s ease}'
  +'.dgn.on{transform:none;opacity:1}'
  +'.dgn small{display:block;font:600 .58rem "Space Mono",monospace;letter-spacing:.16em;text-transform:uppercase;color:#3F9AF0;margin-bottom:6px}'
  +'.dgn strong{display:block;color:#fff;font-size:.95rem;margin-bottom:4px;line-height:1.3}'
  +'.dgn a.go{display:inline-block;margin-top:10px;padding:8px 14px;border-radius:8px;background:#055DB6;color:#fff;font-weight:700;font-size:.8rem;text-decoration:none}'
  +'.dgn a.go:hover{background:#0A6ED1}'
  +'.dgn button{position:absolute;top:8px;right:8px;width:26px;height:26px;border:0;border-radius:50%;background:transparent;color:#8b97b3;font-size:18px;line-height:1;cursor:pointer}'
  +'.dgn button:hover{color:#fff;background:rgba(255,255,255,.08)}'
  +'@media(max-width:640px){.dgn{left:12px;bottom:14px}.dgn-visto .wa-bubble{display:none}}'
  +'@media(prefers-reduced-motion:reduce){.dgn{transition:none}}';
  document.head.appendChild(st);
  var shown=false;
  function ev(n){try{if(window.gtag)gtag('event',n,{page_path:p})}catch(e){}}
  function show(){
    if(shown)return;shown=true;
    try{sessionStorage.setItem('dg_nudge_seen','1')}catch(e){}
    var d=document.createElement('div');d.className='dgn';d.setAttribute('role','complementary');d.setAttribute('aria-label','Diagnóstico tecnológico gratis');
    d.innerHTML='<small>Gratis · 2 minutos</small><strong>¿Cómo está la tecnología de tu negocio?</strong>6 preguntas cortas y recibes un resultado con por dónde empezar.<br><a class="go" href="/diagnostico-tecnologico-empresa.html">Hacer el diagnóstico →</a><button type="button" aria-label="Cerrar">×</button>';
    document.body.appendChild(d);
    /* En celular no caben los dos avisos: se oculta la burbuja de WhatsApp (el botón verde sigue). */
    document.documentElement.classList.add('dgn-visto');
    requestAnimationFrame(function(){requestAnimationFrame(function(){d.classList.add('on')})});
    ev('diagnostico_aviso_visto');
    d.querySelector('a.go').addEventListener('click',function(){ev('diagnostico_aviso_click')});
    d.querySelector('button').addEventListener('click',function(){
      d.classList.remove('on');setTimeout(function(){d.remove()},400);
      try{localStorage.setItem(KEY,String(Date.now()+7*864e5))}catch(e){}
      ev('diagnostico_aviso_cerrado');
    });
  }
  function check(){
    var h=document.documentElement.scrollHeight-innerHeight;
    if(h>200&&scrollY/h>=.45){show();removeEventListener('scroll',check)}
  }
  addEventListener('scroll',check,{passive:true});
})();
