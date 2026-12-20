/* Demostración del validador: compara dos listas ficticias en el navegador. No se conecta a SUNAT ni envía datos. */
(function(){
  var caja=document.getElementById('vs');if(!caja)return;
  var A='Proveedor Demo A',B='Proveedor Demo B',C='Proveedor Demo C',D='Proveedor Demo D',E='Proveedor Demo E',F='Proveedor Demo F';
  // [comprobante, proveedor, fecha, total en céntimos]
  var EXCEL=[['F001-1520',A,'03/11/2026',118000],['F001-1521',A,'04/11/2026',59000],['F002-0087',B,'05/11/2026',23600],['F001-1520',A,'03/11/2026',118000],
    ['E001-0045',C,'06/11/2026',35400],['F003-2210',D,'09/11/2026',236000],['F001-0312',E,'10/11/2026',11800],['F002-0088',B,'12/11/2026',47200],
    ['F003-2214',D,'16/11/2026',141600],['E001-0046',C,'18/11/2026',70800],['F001-0315',E,'23/11/2026',82600],['F004-0901',F,'26/11/2026',177000]];
  var SIRE=[['F001-1520',A,'03/11/2026',118000],['F001-1521',A,'04/11/2026',95000],['E001-0045',C,'06/11/2026',35400],['F003-2210',D,'09/11/2026',236000],
    ['F001-0312',E,'10/11/2026',11800],['F002-0088',B,'12/11/2026',47200],['F003-2214',D,'16/11/2026',146100],['E001-0046',C,'18/11/2026',70800],
    ['F003-2217',D,'20/11/2026',94400],['F001-0315',E,'23/11/2026',82600],['F004-0901',F,'26/11/2026',177000],['F004-0905',F,'27/11/2026',29500]];
  var TIPOS={ok:['Coincide','✓'],monto:['Monto distinto','≠'],no:['No encontrado','✕'],dup:['Duplicado','×2'],falta:['Falta en tu Excel','+']};
  function soles(c){return 'S/\u00a0'+(c/100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
  function clave(x){return x[1]+'|'+x[0]}
  function comparar(excel,sire){
    var reg={},vistos={},out=[];
    sire.forEach(function(s){reg[clave(s)]=s});
    excel.forEach(function(x){
      var k=clave(x),s=reg[k],t='ok',d='';
      if(vistos[k]){t='dup';d='Ya aparece antes en tu Excel'}
      else if(!s){t='no';d='No figura en los registros del SIRE'}
      else if(s[3]!==x[3]){t='monto';d='En el SIRE: '+soles(s[3])+' (diferencia de '+soles(Math.abs(s[3]-x[3]))+')'}
      vistos[k]=1;out.push({f:x,t:t,d:d});
    });
    sire.forEach(function(s){if(!vistos[clave(s)])out.push({f:s,t:'falta',d:'Está en el SIRE, pero no lo registraste'})});
    return out;
  }
  var q=function(s){return caja.querySelector(s)},cuerpo=q('tbody'),estado=q('.vs-estado'),btn=q('.vs-ir'),filtros=q('.vs-filtros'),fin=q('.vs-fin');
  var quieto=matchMedia('(prefers-reduced-motion: reduce)').matches,res=[],turno=0;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function pintar(td,r){
    td.className='vs-r vs-'+(r?r.t:'pend');td.textContent=r?TIPOS[r.t][1]+' '+TIPOS[r.t][0]:'Sin revisar';
    if(r&&r.d)td.appendChild(el('small','',r.d));
  }
  function fila(x,r){
    var tr=el('tr');tr.appendChild(el('td','',x[0]));tr.appendChild(el('td','',x[1]));tr.appendChild(el('td','',x[2]));tr.appendChild(el('td','vs-n',soles(x[3])));
    var td=el('td');pintar(td,r);tr.appendChild(td);if(r)tr.dataset.t=r.t;cuerpo.appendChild(tr);return tr;
  }
  function inicio(){
    turno++;cuerpo.textContent='';EXCEL.forEach(function(x){fila(x)});
    filtros.hidden=fin.hidden=true;btn.disabled=false;btn.textContent='Validar '+EXCEL.length+' comprobantes';
    estado.textContent='Este es un Excel de compras de ejemplo. Pulsa el botón para compararlo con los registros del SIRE.';
  }
  function filtrar(t){
    cuerpo.querySelectorAll('tr').forEach(function(tr){tr.hidden=t!=='todos'&&tr.dataset.t!==t});
    filtros.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.t===t))});
  }
  function terminar(){
    var n={};res.forEach(function(r){n[r.t]=(n[r.t]||0)+1});
    res.slice(EXCEL.length).forEach(function(r){fila(r.f,r)});
    filtros.textContent='';
    [['todos','Todos',res.length]].concat(Object.keys(TIPOS).map(function(t){return [t,TIPOS[t][0],n[t]||0]})).forEach(function(f){
      var b=el('button','',f[1]);b.type='button';b.dataset.t=f[0];b.appendChild(el('b','',f[2]));b.onclick=function(){filtrar(f[0])};filtros.appendChild(b);
    });
    filtrar('todos');filtros.hidden=fin.hidden=false;btn.disabled=false;btn.textContent='Empezar de nuevo';
    estado.textContent=(n.ok||0)+' comprobantes coinciden y '+(res.length-(n.ok||0))+' necesitan revisión.';
    try{if(window.gtag)gtag('event','demo_sunat',{page_path:location.pathname})}catch(e){}
  }
  function validar(){
    res=comparar(EXCEL,SIRE);btn.disabled=true;btn.textContent='Validando…';estado.textContent='Comparando tu Excel con los registros de ejemplo…';
    var filas=cuerpo.children,i=0,mio=++turno;
    (function paso(){
      if(mio!==turno)return;
      do{filas[i].dataset.t=res[i].t;pintar(filas[i].lastChild,res[i]);i++}while(quieto&&i<EXCEL.length);
      if(i<EXCEL.length)setTimeout(paso,90);else terminar();
    })();
  }
  function descargar(){
    var c=function(v){return '"'+String(v).replace(/"/g,'""')+'"'};
    var l=[['DATOS FICTICIOS - DEMOSTRACIÓN'],['Comprobante','Proveedor','Fecha','Total','Resultado','Detalle']].concat(res.map(function(r){return [r.f[0],r.f[1],r.f[2],(r.f[3]/100).toFixed(2),TIPOS[r.t][0],r.d]}));
    var u=URL.createObjectURL(new Blob(['\ufeff'+l.map(function(x){return x.map(c).join(';')}).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    var a=el('a');a.href=u;a.download='reporte-demo-validador.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},5000);
  }
  btn.addEventListener('click',function(){filtros.hidden?validar():inicio()});
  q('.vs-csv').addEventListener('click',descargar);
  inicio();caja.hidden=false;
})();
