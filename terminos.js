/* ==========================================================================
   Terminos y condiciones de Rebecca Detalles
   - Lista unica de terminos: la usan el aviso emergente y terminos.html.
   - Ningun pedido sale sin aceptarlos:
       * enlaces con data-pedido   -> abren el aviso y, al aceptar, abren el
                                      enlace (a WhatsApp se le suma la nota de
                                      aceptacion al mensaje)
       * Terminos.abrir({...})     -> para pedidos armados por codigo (carrito)
       * enlaces con data-ver-terminos="idCheckbox" -> muestran los terminos y,
                                      al aceptar, marcan esa casilla
   ========================================================================== */
(function () {
  'use strict';

  var GRUPOS = [
    {
      titulo: 'Pago y confirmación',
      items: [
        'Tu pedido queda agendado y confirmado solo cuando recibimos el pago total.',
        'Una vez pagado, el pedido no se puede cancelar.'
      ]
    },
    {
      titulo: 'Entregas',
      items: [
        'No entregamos a una hora exacta: repartimos por rutas. La ruta de la mañana va de 8:00 a. m. a 1:30 p. m. y la de la tarde, de 2:00 p. m. a 6:30 p. m.',
        'Si al llegar no hay quien reciba, te avisaremos y el pedido volverá a nuestro taller. Podemos reprogramar la entrega con un costo adicional, según nuestra disponibilidad.',
        'Revisa tu pedido al recibirlo: cualquier reclamo debe hacerse en ese momento. Después de la entrega no respondemos por daños causados por mal manejo o falta de cuidado.'
      ]
    },
    {
      titulo: 'Sobre las flores',
      items: [
        'Las fotos de las flores son de referencia. Como son naturales, el tono y el tamaño pueden variar un poco.',
        'Si alguna flor escasea, la cambiamos por otra de precio y apariencia similares.'
      ]
    }
  ];

  var SELLO = 'Leí y acepto los términos y condiciones de Rebecca Detalles.';

  function listaHtml() {
    var n = 0;
    return GRUPOS.map(function (g) {
      return '<section class="tc-group"><h3>' + g.titulo + '</h3><ol>' +
        g.items.map(function (t) { n++; return '<li value="' + n + '">' + t + '</li>'; }).join('') +
        '</ol></section>';
    }).join('');
  }

  function firmar(texto) {
    return (texto ? texto + '\n\n' : '') + SELLO;
  }

  // A un enlace de WhatsApp le suma la nota de aceptacion al mensaje
  function firmarEnlace(href) {
    try {
      var u = new URL(href, location.href);
      if (/(^|\.)wa\.me$|whatsapp\.com$/.test(u.hostname)) {
        // se arma a mano para que los espacios queden como %20 y no como +
        var texto = firmar(u.searchParams.get('text') || '');
        u.search = '';
        return u.toString() + '?text=' + encodeURIComponent(texto);
      }
    } catch (e) {}
    return href;
  }

  var CSS = '' +
    '.tc-overlay{position:fixed;inset:0;z-index:5000;display:flex;align-items:center;justify-content:center;padding:18px;' +
    'background:rgba(94,60,70,.45);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);opacity:0;transition:opacity .25s ease}' +
    '.tc-overlay.is-open{opacity:1}' +
    '.tc-card{position:relative;display:flex;flex-direction:column;width:min(560px,100%);max-height:min(88vh,760px);' +
    'background:var(--ivory,#fffdf9);border:1px solid var(--line,#f5dbe3);border-radius:26px;' +
    'box-shadow:0 24px 60px rgba(94,60,70,.28);transform:translateY(16px) scale(.98);transition:transform .35s cubic-bezier(.22,1,.36,1);' +
    'font-family:var(--sans,"Montserrat",sans-serif);color:var(--ink,#5e3c46);overflow:hidden}' +
    '.tc-overlay.is-open .tc-card{transform:none}' +
    '.tc-x{position:absolute;top:12px;right:12px;width:38px;height:38px;border:0;border-radius:50%;background:var(--pink-soft,#fce8ee);' +
    'color:var(--rose-deep,#b9677f);font-size:20px;line-height:1;cursor:pointer}' +
    '.tc-x:hover{background:var(--pink,#f8d5df)}' +
    '.tc-head{padding:24px 56px 10px 26px;border-bottom:1px solid var(--line,#f5dbe3);' +
    'background:repeating-linear-gradient(90deg,rgba(248,196,210,.22) 0 12px,transparent 12px 24px),#fff6f8}' +
    '.tc-kicker{font-size:10.5px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:var(--rose-deep,#b9677f)}' +
    '.tc-head h2{margin:2px 0 4px;font-family:var(--display,"Pinyon Script",cursive);font-weight:400;font-size:40px;line-height:1.2;color:var(--title,#a9506c)}' +
    '.tc-body{flex:1;overflow-y:auto;padding:6px 26px 10px;-webkit-overflow-scrolling:touch}' +
    '.tc-group h3{margin:16px 0 6px;font-family:var(--serif,"Cormorant Garamond",serif);font-size:21px;font-weight:700;color:var(--ink,#5e3c46)}' +
    '.tc-group ol{margin:0;padding-left:26px}' +
    '.tc-group li{margin:0 0 8px;padding-left:4px;font-size:14px;line-height:1.55;color:var(--ink-soft,#8a6873)}' +
    '.tc-group li::marker{font-weight:700;color:var(--rose,#d98199)}' +
    '.tc-foot{padding:14px 22px 18px;border-top:1px solid var(--line,#f5dbe3);background:#fff}' +
    '.tc-check{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border:1.5px dashed var(--pink-hot,#f3b3c4);border-radius:14px;' +
    'background:#fff8fa;font-size:14px;font-weight:600;line-height:1.4;color:var(--ink,#5e3c46);cursor:pointer}' +
    '.tc-check input{flex:0 0 auto;width:20px;height:20px;margin:0;accent-color:var(--rose,#d98199);cursor:pointer}' +
    '.tc-check.is-shake{animation:tc-shake .4s ease}' +
    '@keyframes tc-shake{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}' +
    '.tc-btns{display:flex;gap:10px;margin-top:12px}' +
    '.tc-btn{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 16px;border:2px solid var(--rose,#d98199);' +
    'border-radius:999px;background:var(--rose,#d98199);color:#fff;font:700 13px var(--sans,"Montserrat",sans-serif);letter-spacing:.5px;cursor:pointer;' +
    'transition:background .25s ease,opacity .25s ease}' +
    '.tc-btn:hover{background:var(--rose-deep,#b9677f);border-color:var(--rose-deep,#b9677f)}' +
    '.tc-btn[aria-disabled="true"]{opacity:.45}' +
    '.tc-btn--ghost{flex:0 0 auto;background:#fff;color:var(--rose-deep,#b9677f)}' +
    '.tc-btn--ghost:hover{background:var(--pink-soft,#fce8ee);color:var(--rose-deep,#b9677f)}' +
    '@media (max-width:600px){.tc-overlay{align-items:flex-end;padding:0}' +
    '.tc-card{width:100%;max-height:92vh;border-radius:24px 24px 0 0}' +
    '.tc-head{padding:20px 52px 8px 18px}.tc-head h2{font-size:34px}.tc-body{padding:4px 18px 8px}' +
    '.tc-foot{padding:12px 14px 16px}.tc-group li{font-size:13.5px}}' +
    '@media (prefers-reduced-motion:reduce){.tc-overlay,.tc-card{transition:none}.tc-check.is-shake{animation:none}}';

  function ponerEstilos() {
    if (document.getElementById('tc-style')) return;
    var s = document.createElement('style');
    s.id = 'tc-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  var abierto = null;

  // opciones: { onAccept: fn, boton: 'texto del boton', icono: 'fa-whatsapp' }
  function abrir(opciones) {
    opciones = opciones || {};
    if (abierto) cerrar();
    ponerEstilos();
    var previo = document.activeElement;
    var capa = document.createElement('div');
    capa.className = 'tc-overlay';
    capa.setAttribute('role', 'dialog');
    capa.setAttribute('aria-modal', 'true');
    capa.setAttribute('aria-labelledby', 'tcTitle');
    capa.innerHTML =
      '<div class="tc-card">' +
        '<button type="button" class="tc-x" aria-label="Cerrar">&times;</button>' +
        '<div class="tc-head"><span class="tc-kicker">Antes de tu pedido</span><h2 id="tcTitle">Términos y condiciones</h2></div>' +
        '<div class="tc-body">' + listaHtml() + '</div>' +
        '<div class="tc-foot">' +
          '<label class="tc-check"><input type="checkbox" id="tcOk"><span>He leído y acepto los términos y condiciones</span></label>' +
          '<div class="tc-btns">' +
            '<button type="button" class="tc-btn tc-btn--ghost" data-tc-cancel>Cancelar</button>' +
            '<button type="button" class="tc-btn" data-tc-accept aria-disabled="true">' +
              (opciones.icono === false ? '' : '<i class="fa ' + (opciones.icono || 'fa-whatsapp') + '"></i>') +
              (opciones.boton || 'Aceptar y continuar') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(capa);
    var check = capa.querySelector('#tcOk');
    var aceptar = capa.querySelector('[data-tc-accept]');
    var etiqueta = capa.querySelector('.tc-check');

    check.addEventListener('change', function () {
      aceptar.setAttribute('aria-disabled', check.checked ? 'false' : 'true');
    });
    aceptar.addEventListener('click', function () {
      if (!check.checked) {
        // sin aceptar no se continua: se resalta la casilla
        etiqueta.classList.remove('is-shake');
        void etiqueta.offsetWidth;
        etiqueta.classList.add('is-shake');
        check.focus();
        return;
      }
      cerrar();
      if (typeof opciones.onAccept === 'function') opciones.onAccept();
    });
    capa.querySelector('.tc-x').addEventListener('click', cerrar);
    capa.querySelector('[data-tc-cancel]').addEventListener('click', cerrar);
    capa.addEventListener('click', function (e) { if (e.target === capa) cerrar(); });

    abierto = { capa: capa, previo: previo, overflow: document.documentElement.style.overflow };
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { capa.classList.add('is-open'); });
    setTimeout(function () { check.focus({ preventScroll: true }); }, 60);
  }

  function cerrar() {
    if (!abierto) return;
    var a = abierto;
    abierto = null;
    document.documentElement.style.overflow = a.overflow;
    a.capa.remove();
    if (a.previo && a.previo.focus) a.previo.focus({ preventScroll: true });
  }

  document.addEventListener('keydown', function (e) {
    if (abierto && e.key === 'Escape') cerrar();
  });

  // Enlaces de pedido: primero los terminos, luego el pedido
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-pedido], [data-ver-terminos]') : null;
    if (!el) return;
    e.preventDefault();
    if (el.hasAttribute('data-ver-terminos')) {
      var casilla = document.getElementById(el.getAttribute('data-ver-terminos'));
      abrir({
        boton: 'Aceptar', icono: 'fa-check',
        onAccept: function () {
          if (casilla && !casilla.checked) {
            casilla.checked = true;
            casilla.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
      });
      return;
    }
    var href = el.getAttribute('href');
    abrir({
      boton: el.getAttribute('data-pedido') || 'Aceptar y pedir',
      onAccept: function () { window.open(firmarEnlace(href), '_blank', 'noopener'); }
    });
  }, true);

  window.Terminos = {
    grupos: GRUPOS,
    sello: SELLO,
    listaHtml: listaHtml,
    firmar: firmar,
    firmarEnlace: firmarEnlace,
    abrir: abrir,
    cerrar: cerrar
  };
})();
