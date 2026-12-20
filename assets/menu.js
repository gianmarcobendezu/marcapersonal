/* Menú para celular y tablet: reutiliza los enlaces de la barra superior */
(function(){
  var nav=document.getElementById('nav'),links=nav&&nav.querySelector('.nav-links');
  if(!links)return;
  var css=document.createElement('style');
  css.textContent='.mm-btn,.mm-panel{display:none}'+
  '@media(max-width:960px){'+
  '.nav-links{gap:.6rem}'+
  '.mm-btn{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;margin-right:-8px;padding:0;background:none;border:0;border-radius:10px;color:#fff;cursor:pointer;flex-shrink:0}'+
  '.mm-btn svg{width:26px;height:26px;stroke:currentColor;stroke-width:2;stroke-linecap:round;fill:none}'+
  '.mm-btn .mm-x,.mm-btn[aria-expanded=true] .mm-b{display:none}.mm-btn[aria-expanded=true] .mm-x{display:inline}'+
  '.mm-btn:focus-visible,.mm-panel a:focus-visible,.mm-panel summary:focus-visible{outline:2px solid #60a5fa;outline-offset:-2px}'+
  'nav.mm-open{background:#05070f}'+
  '.mm-panel:not([hidden]){display:block;position:absolute;top:100%;left:0;right:0;max-height:calc(100vh - 100%);overflow-y:auto;overscroll-behavior:contain;padding:.5rem 5% 1.5rem;background:#05070f;border-top:1px solid rgba(255,255,255,.1);border-bottom:1px solid rgba(255,255,255,.14);box-shadow:0 24px 40px rgba(0,0,0,.6)}'+
  '.mm-panel a,.mm-panel summary{display:flex;align-items:center;justify-content:space-between;min-height:48px;padding:.4rem .25rem;color:#f1f5f9;font-size:1rem;font-weight:500;text-decoration:none;border-bottom:1px solid rgba(255,255,255,.08);cursor:pointer}'+
  '.mm-panel summary{list-style:none}.mm-panel summary::-webkit-details-marker{display:none}'+
  '.mm-panel summary::after{content:"+";font-size:1.4rem;line-height:1;color:#60a5fa}.mm-panel details[open] summary::after{content:"\\2212"}'+
  '.mm-panel details a{min-height:44px;padding-left:1rem;font-size:.92rem;font-weight:400;color:#cbd5e1}'+
  '}';
  document.head.appendChild(css);

  var panel=document.createElement('div');
  panel.className='mm-panel';panel.id='mm-panel';panel.hidden=true;
  function add(to,href,text){var a=document.createElement('a');a.href=href;a.textContent=text;to.appendChild(a);return a}
  function label(a){return a.textContent.replace('\u25BE','').trim()}
  Array.prototype.forEach.call(links.children,function(el){
    var menu=el.querySelector('.dd-menu');
    if(menu){
      var d=document.createElement('details'),s=document.createElement('summary');
      s.textContent=label(el.querySelector('.nav-link'));d.appendChild(s);
      Array.prototype.forEach.call(menu.querySelectorAll('a'),function(a){add(d,a.getAttribute('href'),label(a))});
      panel.appendChild(d);
    }else if(el.matches('a.nav-link'))add(panel,el.getAttribute('href'),label(el));
  });
  if(!panel.querySelector('a[href="/modulos.html"]'))panel.insertBefore(add(panel,'/modulos.html','M\u00f3dulos'),panel.children[1]||null);

  var btn=document.createElement('button');
  btn.type='button';btn.className='mm-btn';
  btn.setAttribute('aria-controls','mm-panel');
  btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="mm-b" d="M4 7h16M4 12h16M4 17h16"/><path class="mm-x" d="M6 6l12 12M18 6L6 18"/></svg>';
  function set(open){
    if(open)panel.style.maxHeight=(window.innerHeight-nav.offsetHeight)+'px';
    panel.hidden=!open;nav.classList.toggle('mm-open',open);
    btn.setAttribute('aria-expanded',String(open));
    btn.setAttribute('aria-label',open?'Cerrar men\u00fa':'Abrir men\u00fa');
  }
  set(false);links.appendChild(btn);nav.appendChild(panel);
  btn.addEventListener('click',function(){set(panel.hidden)});
  panel.addEventListener('click',function(e){if(e.target.closest('a'))set(false)});
  document.addEventListener('click',function(e){if(!panel.hidden&&!nav.contains(e.target))set(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden){set(false);btn.focus()}});
  window.addEventListener('resize',function(){if(!panel.hidden){if(window.innerWidth>960)set(false);else panel.style.maxHeight=(window.innerHeight-nav.offsetHeight)+'px'}});
})();
