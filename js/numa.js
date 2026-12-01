/* ═══════════════════════════════════════════════════════════════
   NUMA — Interacciones (sin librerías)
   01 Contacto · 02 Bienvenida · 03 Cabecera y menú · 04 Entradas al desplazarse · 05 Textos animados
   06 La experiencia y los capítulos de Eventos · 07 Por qué NUMA · 08 Carrusel "En vivo"
   09 Teléfono que conversa · 10 Formulario y WhatsApp · 11 Medición · 12 Movimiento y videos automáticos
   El teléfono de "El momento" está en js/celular.js, el telón en js/telon.js y los videos en js/videos.js.
   Los datos de contacto se editan en js/numa-contacto.js.
═══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const doc = document;
  const raiz = doc.documentElement;
  const $ = (s, c = doc) => c.querySelector(s);
  const $$ = (s, c = doc) => [...c.querySelectorAll(s)];
  const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const quieto = typeof window.NUMA_QUIETO === 'boolean' ? window.NUMA_QUIETO : window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  raiz.classList.add('js', quieto ? 'quieta' : 'mov'); // por si el respaldo de la cabecera las quitó (red muy lenta)

  window.dataLayer = window.dataLayer || [];
  const medir = (evento, datos = {}) => window.dataLayer.push({ event: evento, ...datos });
  // Avisa cuando un elemento entra o sale de la pantalla
  const alVer = (el, fn, opciones) => { if (el) new IntersectionObserver((es) => es.forEach((e) => fn(e.isIntersecting, e)), opciones).observe(el); };

  /* ─── 01. Contacto ─── */
  const datos = window.NUMA_CONTACTO || {};
  const numeros = [].concat(datos.whatsapp || []).map((n) => String(n).replace(/\D/g, '')).filter((n) => /^\d{10,15}$/.test(n));
  const waUrl = (n, texto) => `https://wa.me/${n}?text=${encodeURIComponent(texto)}`;
  const SALUDO = 'Hola, NUMA. Vi su página y quiero cotizar mi evento.';
  // +52 33 1234 5678 (lada de 2 dígitos: 33, 55, 56, 81) o +52 000 000 0000
  const bonito = (n) => {
    const m = n.match(/^52(33|55|56|81)(\d{4})(\d{4})$/) || n.match(/^52(\d{3})(\d{3})(\d{4})$/);
    return m ? `+52 ${m[1]} ${m[2]} ${m[3]}` : `+${n}`;
  };
  // Los enlaces ya vienen escritos en el HTML; aquí se actualizan si cambia la configuración.
  // El número que le toca a cada uno se lee del final de su data-cta (_1, _2).
  $$('a[data-cta]').forEach((a) => {
    const m = a.dataset.cta.match(/(?:whatsapp_\w+|llamar|menu_wa|pie_wa)_(\d)$/);
    const n = m && numeros[Number(m[1]) - 1];
    if (!n) return;
    if (a.dataset.cta.startsWith('llamar')) {
      a.href = `tel:+${n}`;
      a.setAttribute('aria-label', `Llamar al ${bonito(n)}`);
      return;
    }
    a.href = waUrl(n, SALUDO);
    const texto = [...a.querySelectorAll('span:not(.oculto-lector)'), a].map((c) => [...c.childNodes].filter((h) => h.nodeType === 3 && /\d{4}/.test(h.textContent))).flat()[0];
    if (texto) texto.textContent = bonito(n);
  });
  // Menú de WhatsApp: se cierra al elegir; en navegadores sin "popover" lleva a la sección de contacto
  const menuWa = $('#wa-menu');
  if (menuWa) {
    if (typeof menuWa.showPopover !== 'function') {
      menuWa.hidden = true;
      $('.flotante').addEventListener('click', () => { window.location.hash = 'contacto'; });
    } else $$('a', menuWa).forEach((a) => a.addEventListener('click', () => menuWa.hidePopover()));
  }

  /* ─── 02. Bienvenida ─── */
  const portada = $('.portada');
  const entrada = $('.entrada');
  const encender = () => {
    if (!portada) return;
    portada.classList.add('viva');
    $$('[data-anima], .ceja', portada).forEach((el) => el.classList.add('visible'));
  };
  if (entrada && raiz.classList.contains('con-entrada')) {
    let saliendo = false;
    const salir = () => {
      if (saliendo) return;
      saliendo = true;
      entrada.classList.add('sale');
      setTimeout(encender, 160);
      setTimeout(() => raiz.classList.remove('con-entrada'), 650);
    };
    const reloj = setTimeout(salir, 2400); // cuánto dura la bienvenida antes de abrirse (milisegundos)
    const saltar = () => { clearTimeout(reloj); salir(); };
    entrada.addEventListener('click', saltar, { once: true });
    doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Tab') saltar(); });
  } else {
    requestAnimationFrame(() => requestAnimationFrame(encender));
  }

  /* ─── 03. Cabecera y menú ─── */
  const cabecera = $('#cabecera');
  const menu = $('#menu');
  const boton = $('#menu-boton');
  if (menu && boton) {
    const texto = $('.cabecera__menu-txt', boton);
    const poner = (abierto) => {
      menu.hidden = !abierto;
      boton.setAttribute('aria-expanded', String(abierto));
      texto.textContent = abierto ? 'Cerrar' : 'Menú';
      cabecera.classList.toggle('solida', abierto || window.scrollY > 24);
      $$('main, .pie, .flotante').forEach((el) => { el.inert = abierto; });
      raiz.style.overflow = abierto ? 'hidden' : '';
      if (abierto) $('a', menu).focus({ preventScroll: true });
    };
    boton.addEventListener('click', () => poner(menu.hidden));
    $$('.menu__nav a', menu).forEach((a) => a.addEventListener('click', () => poner(false)));
    doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { poner(false); boton.focus(); } });
    window.matchMedia('(min-width: 1200px)').addEventListener('change', (m) => { if (m.matches && !menu.hidden) poner(false); });
  }
  // sección activa en la navegación
  const enlaces = $$('.cabecera__nav a');
  $$('main > section').forEach((s) => alVer(s, (si) => {
    if (si) enlaces.forEach((a) => a.setAttribute('aria-current', String(a.hash === `#${s.id}`)));
  }, { rootMargin: '-45% 0px -50% 0px' }));

  /* ─── 05. Textos animados: se parten en palabras o letras; cada estilo se define en el CSS ─── */
  const CON_LETRAS = ['portada', 'cae', 'enfoca', 'telon', 'ola', 'barrido', 'capitulo'];
  const trocear = (el, letras) => {
    let i = 0;
    const recorrer = (nodo) => [...nodo.childNodes].forEach((h) => {
      if (h.nodeType === 1) { recorrer(h); return; }
      if (h.nodeType !== 3) return;
      const trozos = doc.createDocumentFragment();
      h.textContent.split(/(\s+)/).forEach((t) => {
        if (!t) return;
        if (/^\s+$/.test(t)) { trozos.append(' '); return; }
        const palabra = doc.createElement('span');
        palabra.className = 'pl';
        if (letras) {
          palabra.setAttribute('aria-hidden', 'true');
          [...t].forEach((c) => {
            const l = doc.createElement('span');
            l.className = 'lt';
            l.textContent = c;
            l.style.setProperty('--i', i);
            i += 1;
            palabra.append(l);
          });
        } else {
          const s = doc.createElement('span');
          s.textContent = t;
          palabra.style.setProperty('--i', i);
          i += 1;
          palabra.append(s);
        }
        trozos.append(palabra);
      });
      h.replaceWith(trozos);
    });
    const completo = el.textContent.replace(/\s+/g, ' ').trim();
    recorrer(el);
    el.style.setProperty('--n', i);
    if (!letras) return;
    // las letras sueltas se ocultan a los lectores de pantalla: leen la frase completa
    if (/^H\d$/.test(el.tagName)) el.setAttribute('aria-label', completo);
    else {
      const copia = doc.createElement('span');
      copia.className = 'oculto-lector';
      copia.textContent = completo;
      el.prepend(copia);
    }
  };
  if (!quieto) $$('[data-anima]').forEach((el) => trocear(el, CON_LETRAS.includes(el.dataset.anima)));

  /* ─── 04. Entradas al desplazarse ─── */
  const piezas = $$('[data-revela], [data-anima]:not([data-manual]), .ceja').filter((el) => !el.closest('.portada'));
  if (quieto || !('IntersectionObserver' in window)) piezas.forEach((el) => el.classList.add('visible'));
  else {
    const ver = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
      ver.unobserve(e.target);
    }), { rootMargin: '0px 0px 6% 0px', threshold: 0.01 }); // empiezan un poco antes de asomar
    piezas.forEach((el) => ver.observe(el));
  }

  /* ─── 06. La experiencia y los capítulos de Eventos ─── */
  const experiencia = $('[data-experiencia]');
  const tiempos = experiencia ? [
    [$('.experiencia__cita', experiencia), 0.001], [$('.experiencia__raya', experiencia), 0.02], [$('.lado--izq', experiencia), 0.04],
    [$('.lado--der', experiencia), 0.06], [$('.experiencia__accion', experiencia), 0.08],
  ].filter(([el]) => el) : [];
  const paneles = $$('[data-panel]');
  const vars = (el, o) => Object.entries(o).forEach(([k, v]) => el.style.setProperty(k, v.toFixed(4)));
  const mostrarPanel = (el, si) => {
    el.classList.toggle('visible', si);
    $$('.panel__titulo, .panel__desc', el).forEach((t) => t.classList.toggle('visible', si));
  };
  // textos que acompañan al desplazamiento (--s: -1 arriba de la pantalla, 0 al centro, 1 abajo)
  const razones = $$('.razon');
  const derivan = [$('.eventos__cab'), ...razones].filter(Boolean);
  const completo = () => {
    paneles.forEach((el) => mostrarPanel(el, true));
    tiempos.forEach(([el]) => el.classList.add('visible'));
    razones.forEach((r) => { r.classList.add('vista'); $$('[data-anima]', r).forEach((t) => t.classList.add('visible')); });
  };

  let pendiente = false;
  const dibujar = () => {
    pendiente = false;
    const alto = window.innerHeight;
    if (cabecera && (!menu || menu.hidden)) cabecera.classList.toggle('solida', window.scrollY > 24);
    if (quieto) return;
    // primero se mide todo y después se escribe (así el navegador no recalcula a medio camino)
    const cajas = paneles.map((el) => el.getBoundingClientRect());
    const centros = derivan.map((el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; });
    if (experiencia) {
      const r = experiencia.getBoundingClientRect();
      if (r.top < alto && r.bottom > 0) {
        const p = limita((alto * 0.85 - r.top) / Math.max(1, r.height - alto * 0.15));
        vars(experiencia, { '--p': p, '--h': limita(p / 0.1) });
        tiempos.forEach(([el, desde]) => { if (p > desde) el.classList.add('visible'); else if (p <= 0) el.classList.remove('visible'); });
      }
    }
    paneles.forEach((el, i) => {
      const r = cajas[i];
      if (r.top > alto * 1.1 || r.bottom < -alto) return;
      const e = limita(1 - r.top / alto); // cuánto ha entrado
      const c = cajas[i + 1] ? limita(1 - cajas[i + 1].top / alto) : 0; // cuánto lo cubre el siguiente
      vars(el, { '--e': e, '--c': c });
      mostrarPanel(el, e > 0.14);
    });
    derivan.forEach((el, i) => {
      const s = limita((centros[i] - alto / 2) / (alto * 0.62), -1, 1);
      if (Math.abs(centros[i] - alto / 2) < alto * 1.5) el.style.setProperty('--s', (s * s * Math.sign(s)).toFixed(3));
    });
  };
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(dibujar); } };
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir, { passive: true });
  if (quieto) completo();
  dibujar();
  // al navegar con teclado, lo enfocado se muestra
  paneles.forEach((el) => el.addEventListener('focusin', () => mostrarPanel(el, true)));
  if (experiencia) experiencia.addEventListener('focusin', () => tiempos.forEach(([el]) => el.classList.add('visible')));

  /* ─── 07. Por qué NUMA: cada razón se anima cada vez que entra y la foto acompaña a la que se lee ─── */
  const marco = $$('[data-marco] picture');
  if (!quieto) razones.forEach((razon) => alVer(razon, (si) => {
    razon.classList.toggle('vista', si);
    $$('[data-anima]', razon).forEach((t) => t.classList.toggle('visible', si));
  }, { rootMargin: '-6% 0px -8% 0px' }));
  razones.forEach((razon) => alVer(razon, (si) => {
    if (!si) return;
    const n = Number(razon.dataset.razon);
    razones.forEach((r, i) => r.classList.toggle('activa', i === n));
    marco.forEach((f, i) => f.classList.toggle('activa', i === n));
  }, { rootMargin: '-48% 0px -48% 0px' }));

  // las cintas que giran (La experiencia y Eventos) se pueden pausar
  $$('[data-cinta-pausa]').forEach((b) => {
    const nombre = b.getAttribute('aria-label').replace(/^Pausar /, '');
    b.addEventListener('click', () => {
      const si = b.parentElement.classList.toggle('pausada');
      b.setAttribute('aria-label', `${si ? 'Reanudar' : 'Pausar'} ${nombre}`);
    });
  });

  /* ─── 08. Carrusel "En vivo": gira sin principio ni fin ─── */
  const carrusel = $('[data-carrusel]');
  if (carrusel) {
    const pista = $('.carrusel__pista', carrusel);
    const reales = $$('.lamina', pista);
    const total = reales.length;
    const K = 3; // copias a cada lado
    const copia = (l) => {
      const c = l.cloneNode(true);
      c.classList.add('lamina--copia');
      c.setAttribute('aria-hidden', 'true');
      $('button', c).tabIndex = -1;
      return c;
    };
    pista.prepend(...reales.slice(-K).map(copia));
    pista.append(...reales.slice(0, K).map(copia));
    const laminas = $$('.lamina', pista);
    const real = (j) => (j - K + total) % total;
    const minis = $$('.carrusel__minis button', carrusel);
    const tira = $('.carrusel__minis', carrusel);
    const cuenta = $('[data-actual]', carrusel);
    const pausa = $('[data-pausa]', carrusel);
    const visor = $('.visor');
    let pos = K; // lámina al centro, contando las copias
    let marcada = -1;
    let enPantalla = false;
    let encima = false;
    let detenido = quieto;
    let cuadro = false;
    let reposo = 0;
    let inicio = null;
    let movido = 0;
    const destino = (j) => laminas[j].offsetLeft - (pista.clientWidth - laminas[j].offsetWidth) / 2;
    const ir = (j, directo) => {
      pista.scrollTo({ left: destino(limita(j, 0, laminas.length - 1)), behavior: directo || quieto ? 'instant' : 'smooth' });
    };
    const acomodar = () => {
      cuadro = false;
      const centro = pista.scrollLeft + pista.clientWidth / 2;
      let menor = Infinity;
      laminas.forEach((l, j) => {
        const dist = l.offsetLeft + l.offsetWidth / 2 - centro;
        const d = limita(dist / (pista.clientWidth * 0.6), -1, 1);
        if (!quieto) { l.style.setProperty('--d', d.toFixed(3)); l.style.setProperty('--a', Math.abs(d).toFixed(3)); }
        if (Math.abs(dist) < menor) { menor = Math.abs(dist); pos = j; }
      });
      const n = real(pos);
      if (n === marcada) return;
      marcada = n;
      cuenta.textContent = String(n + 1).padStart(2, '0');
      carrusel.style.setProperty('--avance', ((n + 1) / total).toFixed(3));
      minis.forEach((m, i) => m.setAttribute('aria-current', String(i === n)));
      const m = minis[n];
      tira.scrollTo({ left: m.offsetLeft - tira.offsetLeft - (tira.clientWidth - m.offsetWidth) / 2, behavior: 'instant' });
    };
    // si quedó al centro una copia, salta (sin que se note) a la foto original
    const asentar = () => {
      if (inicio) return;
      acomodar();
      if (pos >= K && pos < K + total) return;
      const j = real(pos) + K;
      const resto = pista.scrollLeft - destino(pos);
      pista.style.scrollSnapType = 'none';
      pista.scrollLeft = destino(j) + resto;
      acomodar();
      pista.style.scrollSnapType = '';
    };
    const mover = (delta) => { asentar(); ir(pos + delta); };
    pista.addEventListener('scroll', () => {
      if (!cuadro) { cuadro = true; requestAnimationFrame(acomodar); }
      clearTimeout(reposo);
      reposo = setTimeout(asentar, 160);
    }, { passive: true });
    const recentrar = () => { ir(pos, true); acomodar(); };
    window.addEventListener('resize', recentrar);
    window.addEventListener('load', recentrar);
    recentrar();

    const detener = (si) => {
      detenido = si;
      carrusel.classList.toggle('pausado', si);
      pausa.setAttribute('aria-label', si ? 'Reproducir el carrusel' : 'Pausar el carrusel');
    };
    detener(detenido);
    pausa.addEventListener('click', () => detener(!detenido));
    $('[data-ant]', carrusel).addEventListener('click', () => { detener(true); mover(-1); });
    $('[data-sig]', carrusel).addEventListener('click', () => { detener(true); mover(1); });
    minis.forEach((m, i) => m.addEventListener('click', () => { detener(true); asentar(); ir(i + K); }));
    pista.addEventListener('keydown', (e) => {
      const delta = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!delta) return;
      e.preventDefault(); detener(true); mover(delta);
    });
    carrusel.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') encima = true; });
    carrusel.addEventListener('pointerleave', () => { encima = false; });
    alVer(carrusel, (si) => { enPantalla = si; }, { threshold: 0.35 });
    setInterval(() => {
      if (detenido || !enPantalla || encima || doc.hidden || carrusel.contains(doc.activeElement) || (visor && visor.open)) return;
      mover(1);
    }, 4200);

    // Arrastre con el mouse (en pantallas táctiles el desplazamiento es nativo)
    pista.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      asentar();
      inicio = { x: e.clientX, s: pista.scrollLeft, n: pos };
      movido = 0;
    });
    window.addEventListener('pointermove', (e) => {
      if (!inicio) return;
      const dx = e.clientX - inicio.x;
      movido = Math.max(movido, Math.abs(dx));
      if (movido > 4) { pista.classList.add('arrastrando'); pista.scrollLeft = inicio.s - dx; }
    });
    window.addEventListener('pointerup', () => {
      if (!inicio) return;
      const { s, n } = inicio;
      const dx = pista.scrollLeft - s;
      inicio = null;
      if (movido <= 4) return;
      detener(true);
      acomodar();
      pista.classList.remove('arrastrando');
      ir(pos === n && Math.abs(dx) > 60 ? n + Math.sign(dx) : pos);
    });

    // Un toque centra la foto; si ya está al centro, se abre en grande
    const imagen = visor && $('img', visor);
    let abierta = 0;
    const mostrar = (i) => {
      abierta = (i + total) % total;
      const b = $('.lamina__foto', reales[abierta]);
      imagen.src = b.dataset.grande;
      imagen.alt = $('img', b).alt;
      imagen.style.animation = 'none';
      void imagen.offsetWidth;
      imagen.style.animation = '';
    };
    pista.addEventListener('click', (e) => {
      const foto = e.target.closest('.lamina__foto');
      if (!foto || (movido > 4 && e.detail !== 0)) return; // fue un arrastre
      const j = laminas.indexOf(foto.parentElement);
      if (j !== pos) { detener(true); ir(j); return; }
      if (!visor || !visor.showModal) return;
      mostrar(real(j));
      visor.showModal();
      medir('galeria_abre', { foto: real(j) + 1 });
    });
    if (visor) {
      $('[data-cerrar]', visor).addEventListener('click', () => visor.close());
      $('[data-visor-ant]', visor).addEventListener('click', () => mostrar(abierta - 1));
      $('[data-visor-sig]', visor).addEventListener('click', () => mostrar(abierta + 1));
      visor.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') mostrar(abierta - 1);
        if (e.key === 'ArrowRight') mostrar(abierta + 1);
      });
      visor.addEventListener('click', (e) => { if (e.target === visor || e.target.tagName === 'FIGURE') visor.close(); });
      visor.addEventListener('close', () => ir(abierta + K, true));
    }
  }

  /* ─── 09. El teléfono que conversa solo ─── */
  const charla = $('[data-charla]');
  let preguntar = null;
  if (charla) {
    const hilo = $('[data-hilo]', charla);
    const guion = $$('[data-guion] li', charla).map((li) => ({ p: li.dataset.p, r: li.textContent.trim(), chip: li.dataset.chip }));
    const botonPausa = $('[data-charla-pausa]', charla);
    let esperas = [];
    let auto = 0;
    let siguiente = 0;
    let visible = false;
    let detenida = quieto;
    let respetar = 0;
    const burbuja = (quien, texto) => {
      const p = doc.createElement('p');
      p.className = `msj msj--${quien}`;
      if (quien === 'escribe') { p.classList.add('msj--numa'); p.innerHTML = '<i></i><i></i><i></i>'; p.setAttribute('aria-hidden', 'true'); } else p.textContent = texto;
      hilo.append(p);
      while (hilo.children.length > 5) hilo.firstElementChild.remove();
    };
    const conversar = (pregunta, respuesta, anunciar) => {
      esperas.forEach(clearTimeout);
      esperas = [];
      $$('.msj--escribe', hilo).forEach((b) => b.remove());
      hilo.setAttribute('aria-live', anunciar ? 'polite' : 'off');
      burbuja('tu', pregunta);
      if (quieto) { burbuja('numa', respuesta); return; }
      esperas.push(setTimeout(() => {
        burbuja('escribe');
        esperas.push(setTimeout(() => { $$('.msj--escribe', hilo).forEach((b) => b.remove()); burbuja('numa', respuesta); }, 1000));
      }, 420));
    };
    const ciclo = () => {
      clearTimeout(auto);
      if (detenida || !visible || doc.hidden || !guion.length) return;
      auto = setTimeout(() => {
        const g = guion[siguiente % guion.length];
        siguiente += 1;
        conversar(g.p, g.r, false);
        auto = setTimeout(ciclo, 1500 + Math.min(3800, 1600 + g.r.length * 16)); // tiempo para leer
      }, Math.max(900, respetar - Date.now()));
    };
    preguntar = (pregunta, respuesta) => { respetar = Date.now() + 8000; conversar(pregunta, respuesta, true); ciclo(); };
    const chips = $('[data-chips]', charla);
    guion.forEach((g) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.textContent = g.chip;
      b.addEventListener('click', () => { preguntar(g.p, g.r); medir('chat_pregunta', { pregunta: g.chip }); });
      chips.append(b);
    });
    const detener = (si) => {
      detenida = si;
      charla.classList.toggle('pausado', si);
      botonPausa.setAttribute('aria-label', si ? 'Reanudar la conversación' : 'Pausar la conversación');
      if (si) clearTimeout(auto); else ciclo();
    };
    detener(detenida);
    botonPausa.addEventListener('click', () => detener(!detenida));
    alVer(charla, (si) => { visible = si; if (si) ciclo(); else clearTimeout(auto); }, { threshold: 0.35 });
    doc.addEventListener('visibilitychange', ciclo);
  }
  // Al abrir una pregunta de la lista, el teléfono la contesta con su primera frase
  $$('.dudas details').forEach((d) => d.addEventListener('toggle', () => {
    if (!d.open || !preguntar) return;
    const r = $('p', d).textContent.trim();
    preguntar($('summary', d).textContent.trim(), (r.match(/^.*?[.!?](\s|$)/) || [r])[0].trim());
  }));

  /* ─── 10. Formulario: valida, deja listo el mensaje y se elige a qué número de WhatsApp enviarlo ─── */
  const forma = $('#formulario');
  const elige = $('#wa-elige');
  if (elige) {
    $('[data-cerrar]', elige).addEventListener('click', () => elige.close());
    elige.addEventListener('click', (e) => { if (e.target === elige) elige.close(); });
    $$('a', elige).forEach((a) => a.addEventListener('click', () => setTimeout(() => elige.close(), 80)));
  }
  if (forma) {
    // cada capítulo de Eventos deja marcado su tipo de celebración
    $$('[data-evento]').forEach((a) => a.addEventListener('click', () => {
      $$('input[name="servicio"]', forma).forEach((c) => { c.checked = c.value === a.dataset.evento; });
    }));
    const estado = $('#formulario-estado');
    const campos = { nombre: $('#f-nombre'), marca: $('#f-marca'), contacto: $('#f-contacto') };
    const marcar = (c, mal) => {
      if (mal) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid');
      const err = $(`#${c.getAttribute('aria-describedby')}`);
      if (err) err.hidden = !mal;
    };
    const decir = (texto, tipo) => {
      estado.textContent = texto;
      estado.dataset.tipo = tipo;
    };
    Object.values(campos).forEach((c) => c.addEventListener('input', () => marcar(c, false)));
    forma.addEventListener('submit', (e) => {
      e.preventDefault();
      if ($('#f-web').value) return; // campo trampa para bots
      let primero = null;
      Object.values(campos).forEach((c) => { const mal = !c.value.trim(); marcar(c, mal); if (mal && !primero) primero = c; });
      if (primero) {
        decir('Revisa los campos marcados para continuar.', 'error');
        primero.focus();
        medir('form_error', { motivo: 'validacion' });
        return;
      }
      const tipos = $$('input[name="servicio"]:checked', forma).map((c) => c.value).join(', ') || 'Por definir';
      const detalles = $('#f-mensaje').value.trim();
      const texto = [
        `Hola, NUMA. Soy ${campos.nombre.value.trim()} y quiero cotizar mi evento.`,
        `Fecha y lugar: ${campos.marca.value.trim()}`,
        `Tipo de evento: ${tipos}`,
        `Pueden contestarme en: ${campos.contacto.value.trim()}`,
        detalles ? `\n${detalles}` : '',
      ].join('\n').trim();
      if (!numeros.length) {
        decir('Tu mensaje está listo, pero falta configurar el [COMPLETAR: WhatsApp] de NUMA.', 'error');
        medir('form_error', { motivo: 'sin_configurar' });
        return;
      }
      $$('a', elige).forEach((a, i) => { if (numeros[i]) a.href = waUrl(numeros[i], texto); });
      if (elige.showModal) elige.showModal(); else window.location.href = waUrl(numeros[0], texto);
      decir('Tu mensaje está listo: elige el número y envíalo desde WhatsApp.', 'ok');
      medir('form_submit', { canal: 'whatsapp', tipo_evento: tipos });
    });
  }

  /* ─── 11. Medición: cada CTA lleva data-cta (conectar Google Tag Manager aquí) ─── */
  doc.addEventListener('click', (e) => {
    const el = e.target.closest('[data-cta]');
    if (el) medir('cta_click', { cta: el.dataset.cta });
  });

  /* ─── 12. Movimiento y videos automáticos ─── */
  // Lo que está lejos de la pantalla pausa sus animaciones
  if ('IntersectionObserver' in window) {
    const lejos = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('lejos', !e.isIntersecting)), { rootMargin: '25% 0px' });
    $$('main > section, .pie').forEach((el) => lejos.observe(el));
  }
  // Si el dispositivo no dejó arrancar un video sin sonido (ahorro de batería), arranca con el primer toque
  const despertar = () => $$('video[data-quiere="1"]').forEach((v) => {
    if (!v.paused) return;
    v.muted = true; // un toque en cualquier parte nunca enciende el sonido
    const p = v.play();
    if (p) p.catch(() => {});
  });
  ['touchend', 'click', 'keydown'].forEach((t) => doc.addEventListener(t, despertar, { passive: true, capture: true }));
  // Solo suena un video a la vez: los de fondo (telón y teléfono) se silencian; los demás se pausan
  const soloUno = (e) => {
    const v = e.target;
    if (!(v instanceof HTMLVideoElement) || v.muted || v.paused) return;
    $$('video').forEach((o) => {
      if (o === v || o.muted) return;
      if (o.hasAttribute('data-fondo')) o.muted = true;
      else if (!o.paused) o.pause();
    });
  };
  ['play', 'playing', 'volumechange'].forEach((t) => doc.addEventListener(t, soloUno, true));
  // Al cambiar de pestaña o de aplicación se detienen los videos; vuelven a sonar solo si se les da play
  doc.addEventListener('visibilitychange', () => {
    if (!doc.hidden) return;
    $$('video:not([data-fondo])').forEach((v) => { if (!v.paused && doc.pictureInPictureElement !== v) v.pause(); });
  });
  // Si un video con sonido ya tiene datos pero no avanza (el audio del dispositivo tardó en abrir), se le empuja
  const relojes = new WeakMap();
  const destrabar = (e) => {
    const v = e.target;
    if (!(v instanceof HTMLVideoElement) || v.muted || v.paused) return;
    clearTimeout(relojes.get(v));
    const desde = v.currentTime;
    relojes.set(v, setTimeout(() => {
      if (v.paused || v.muted || doc.hidden || v.readyState < 3 || Math.abs(v.currentTime - desde) > 0.05) return;
      v.currentTime = desde + 0.05;
    }, 1500));
  };
  ['playing', 'volumechange'].forEach((t) => doc.addEventListener(t, destrabar, true));
  // Quien tiene "reducir movimiento" decide si quiere ver las animaciones
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    try {
      localStorage.setItem('numa-prueba', '1');
      localStorage.removeItem('numa-prueba');
      const crear = (clase) => {
        const b = doc.createElement('button');
        b.type = 'button';
        b.className = `mov-boton ${clase}`;
        b.textContent = quieto ? 'Activar animaciones' : 'Calmar animaciones';
        b.addEventListener('click', () => {
          if (quieto) localStorage.setItem('numa-animar', '1'); else localStorage.removeItem('numa-animar');
          window.location.reload();
        });
        return b;
      };
      const pie = $('.pie .contenedor');
      if (pie) pie.append(crear('mov-boton--pie'));
      if (quieto) {
        const flota = crear('');
        doc.body.append(flota);
        window.addEventListener('scroll', () => { flota.hidden = window.scrollY > window.innerHeight * 0.6; }, { passive: true });
      }
    } catch (e) { /* sin almacenamiento no se ofrece */ }
  }

  raiz.classList.add('js-lista'); // todo quedó conectado
})();
