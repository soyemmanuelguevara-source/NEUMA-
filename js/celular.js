/* ═══════════════════════════════════════════════════════════════
   NUMA — El teléfono de "El momento"
   Al desplazarse se endereza, toma color y le llegan los cuatro instrumentos. Ya listo, corre solo como un video,
   con toques de dedo: perfil → historias → video en vivo → pantalla de inicio → página web de NUMA (la recorre) →
   inicio → calendario (los pasos para apartar la fecha) → perfil. Hay botón de pausa; con movimiento reducido
   queda completo y quieto.
═══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const seccion = document.querySelector('[data-momento]');
  if (!seccion) return;
  const doc = document;
  const $ = (s, c = seccion) => c.querySelector(s);
  const $$ = (s, c = seccion) => [...c.querySelectorAll(s)];
  const estudio = $('[data-estudio]');
  const cel = $('[data-celular]');
  const pantalla = $('.celular__pantalla');
  const dedo = $('[data-dedo]');
  const video = $('.reel__video');
  const pagina = $('[data-pagina]');
  const escenaEl = $('.momento__escena');
  const botonPausa = $('[data-tour-pausa]');
  const botonSonido = $('[data-tour-sonido]');
  const caja = $('[data-reacciones]');
  const notaTxt = $('[data-noti-texto]');
  const pasos = $$('.paso');
  const rayas = $$('.momento__avance i');
  if (!cel || !pantalla) return;

  const quieto = typeof window.NUMA_QUIETO === 'boolean' ? window.NUMA_QUIETO : window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const suave = (k) => k * k * (3 - 2 * k);

  /* ─── la fecha de hoy y el calendario del mes ─── */
  const hoy = new Date();
  const fmt = (o) => new Intl.DateTimeFormat('es-MX', o).format(hoy);
  $$('[data-hoy-dia]').forEach((e) => { e.textContent = hoy.getDate(); });
  $$('[data-hoy-sem]').forEach((e) => { e.textContent = fmt({ weekday: 'short' }).replace('.', ''); });
  $$('[data-hoy-largo]').forEach((e) => { e.textContent = fmt({ weekday: 'long' }); });
  // si al mes en curso le quedan pocos días, el calendario muestra el siguiente
  const quedan = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate() - hoy.getDate();
  const este = quedan >= 12;
  const base = este ? hoy : new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1);
  const ano = $('[data-ano]');
  if (ano) ano.textContent = base.getFullYear();
  const mes = $('[data-mes]');
  if (mes) mes.textContent = new Intl.DateTimeFormat('es-MX', { month: 'long' }).format(base);
  const dias = $('[data-dias]');
  if (dias) {
    const primero = (new Date(base.getFullYear(), base.getMonth(), 1).getDay() + 6) % 7;
    const total = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    // cuatro marcas, una por paso (son de ejemplo)
    const desde = este ? hoy.getDate() : 3;
    const marcas = [0, 3, 6, 11].map((k) => desde + k);
    const colores = ['#25A35A', '#B98A1E', '#7A4FD6', '#C2273C'];
    for (let i = 0; i < primero; i++) dias.append(doc.createElement('i'));
    for (let d = 1; d <= total; d++) {
      const c = doc.createElement('i');
      c.textContent = d;
      if (este && d === hoy.getDate()) c.classList.add('es-hoy');
      const k = marcas.lastIndexOf(d);
      if (k >= 0) { c.classList.add('marcado'); c.style.setProperty('--c', colores[k]); c.style.setProperty('--k', k); if (k === 3) c.classList.add('es-fiesta'); }
      dias.append(c);
    }
  }

  /* ─── medidas: dónde toca el dedo y desde dónde se abre cada app ─── */
  const puntos = {};
  let largoWeb = 0;
  const lugar = (el) => {
    let x = 0;
    let y = 0;
    let n = el;
    while (n && n !== pantalla) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return [x + el.offsetWidth / 2, y + el.offsetHeight / 2];
  };
  const medir = () => {
    const W = pantalla.clientWidth;
    const H = pantalla.clientHeight;
    if (!W) return;
    $$('[data-toca]').forEach((el) => { puntos[el.dataset.toca] = lugar(el); });
    puntos.doble = [W * 0.5, H * 0.46];
    puntos.baja = [W * 0.5, H * 0.3];
    puntos.casa = [W * 0.5, H - W * 0.05];
    puntos.desliza = [W * 0.64, H * 0.74];
    const origen = (app, p) => { if (p) { const a = $(`.app--${app}`); a.style.transformOrigin = `${(p[0] / W * 100).toFixed(1)}% ${(p[1] / H * 100).toFixed(1)}%`; } };
    origen('historias', puntos.avatar);
    origen('reel', puntos.post);
    origen('web', puntos.web);
    origen('calendario', puntos.cal);
    if (pagina) largoWeb = Math.max(0, pagina.scrollHeight - pagina.parentElement.clientHeight);
  };

  /* ─── el recorrido ─── */
  const TRAMOS = [
    ['perfil', 1500, [[0.55, 'avatar']]],
    ['historias', 3600, [[0.88, 'baja']]],
    ['perfil', 1200, [[0.45, 'post']]],
    ['reel', 5600, [[0.12, 'doble'], [0.27, 'comentar'], [0.4, ''], [0.9, 'casa']]], // "me gusta" y comentarios
    ['inicio', 1200, [[0.4, 'web']]],
    ['web', 4300, [[0.08, 'desliza'], [0.84, ''], [0.9, 'casa']]],
    ['inicio', 1100, [[0.35, 'cal']]],
    ['calendario', 3800, [[0.88, 'casa']]],
  ];
  const ROTULO = { perfil: 'perfil', historias: 'vivo', reel: 'vivo', web: 'web', calendario: 'calendario' };
  const TOTAL = TRAMOS.reduce((s, t) => s + t[1], 0);
  let acum = 0;
  let ultimo = 0;
  let raf = 0;
  let paso = null;
  let visto = false;
  let detenido = false;
  let sonando = false;
  const estado = {};
  const fijar = (k, v) => { const s = String(v); if (estado[k] !== s) { estado[k] = s; cel.dataset[k] = s; } };
  const rotulo = (v) => { if (estudio && estado.rotulo !== v) { estado.rotulo = v; escenaEl.dataset.servicio = v; } };

  let intento = 0;
  const reproducir = (si) => {
    if (!video) return;
    video.dataset.quiere = si ? '1' : '';
    if (!si) { if (!video.paused) video.pause(); return; }
    if (!video.src) video.src = video.dataset.src;
    // si el navegador lo bloquea, no se insiste en cada cuadro (numa.js lo arranca con el primer toque)
    if (video.paused && performance.now() - intento > 1500) {
      intento = performance.now();
      const p = video.play();
      if (p) p.catch(() => {});
    }
  };

  const ir = (ms) => {
    let t = ms % TOTAL;
    let i = 0;
    while (t >= TRAMOS[i][1]) { t -= TRAMOS[i][1]; i++; }
    const [app, dur, gestos] = TRAMOS[i];
    const lp = t / dur;
    if (estado.pantalla !== app) {
      medir();
      if (app === 'reel' && video) { intento = 0; try { video.currentTime = 0; } catch (e) { /* aún sin datos */ } }
      if (app === 'web' && pagina) pagina.style.transform = '';
    }
    fijar('pantalla', app);
    if (app === 'inicio') rotulo(i < 5 ? 'web' : 'calendario'); else rotulo(ROTULO[app]);
    reproducir(app === 'reel' && visto && !detenido);
    if (app === 'historias') fijar('historia', Math.min(2, Math.floor(lp * 3)));
    fijar('gusta', app === 'reel' && lp > 0.19 ? 1 : 0);
    fijar('latido', app === 'reel' && lp > 0.19 && lp < 0.32 ? 1 : 0);
    fijar('hoja', app === 'reel' && lp > 0.37 && lp < 0.9 ? 1 : 0); // se abren los comentarios
    if (app === 'reel' && video && video.duration) cel.style.setProperty('--vp', (video.currentTime / video.duration).toFixed(3));
    const aviso = app === 'calendario' && lp > 0.55 && lp < 0.9 ? 'Tu evento, en vivo ✨' : app === 'inicio' && i >= 5 && lp < 0.55 ? '¿Ya tienes tu fecha?' : '';
    if (aviso && notaTxt.textContent !== aviso) notaTxt.textContent = aviso;
    fijar('noti', aviso ? 1 : 0);
    let gesto = '';
    gestos.forEach(([desde, g]) => { if (lp >= desde) gesto = g; });
    if (estado.gesto !== gesto) {
      const p = puntos[gesto];
      if (p) { dedo.style.left = `${p[0].toFixed(1)}px`; dedo.style.top = `${p[1].toFixed(1)}px`; }
      fijar('gesto', gesto);
    }
    if (app === 'web' && pagina) {
      // cuatro deslizadas: rápido al soltar y luego se frena, como en el teléfono
      const k = limita((lp - 0.14) / 0.68) * 4;
      const n = Math.min(3, Math.floor(k));
      const f = limita((k - n) / 0.66);
      const y = (n + 1 - Math.pow(1 - f, 3)) / 4;
      pagina.style.transform = `translate3d(0, ${-Math.round((k > 0 ? y : 0) * largoWeb)}px, 0)`;
    }
  };

  /* ─── comentarios y "me gusta" junto al teléfono ───
     Son ejemplos ilustrativos (ningún usuario es una persona real): cámbialos o quítalos si prefieres. */
  const feed = $('[data-feed]');
  const CORAZON = '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.4c0 5.4-7.5 10-7.5 10Z"/></svg>';
  const COLORES = { 'invitada.feliz': '#C2410C', 'novios.jardin': '#7A4FD6', 'fan.del.groove': '#0B7A6F', 'equipo.eventos': '#1864AB', 'cumple.30': '#C2255C', 'planner.gdl': '#2B7A32', 'amigo.bailador': '#8A5A00' };
  const GUSTA = { perfil: 'le gustó tu publicación', historias: 'reaccionó a tu historia', reel: 'le gustó tu reel', inicio: 'empezó a seguirte', web: 'visitó tu página', calendario: 'guardó tu publicación' };
  const COMENTA = {
    perfil: [['novios.jardin', '¿Tienen libre en mayo? 💍'], ['invitada.feliz', 'Se ven increíbles ✨'], ['planner.gdl', 'Guardados para mi próximo evento 🙌']],
    historias: [['invitada.feliz', '¡Qué voz! 🎤🔥'], ['fan.del.groove', 'Ese groove 🎶'], ['cumple.30', 'Quiero esto en mi fiesta 🥳']],
    reel: [['fan.del.groove', 'Ese bajo 🎸👏'], ['amigo.bailador', '¡A bailar! 🕺'], ['equipo.eventos', 'Info para evento de empresa 🙋'], ['invitada.feliz', '🔥🔥🔥']],
    web: [['planner.gdl', '¿Les escribo por WhatsApp? 📲'], ['novios.jardin', '¿Sirve para boda en jardín? 🌿']],
    inicio: [['cumple.30', '¿Cómo cotizo? 👀']],
    calendario: [['novios.jardin', 'Agendado en mi calendario 📅'], ['cumple.30', 'Contando los días 🎉']],
  };
  const turnos = {};
  let n = 0;
  const globo = () => {
    if (!feed) return;
    const app = (paso === 3 && cel.dataset.pantalla) || 'perfil';
    const g = doc.createElement('p');
    const usuarios = Object.keys(COLORES);
    n += 1;
    if (n % 3 === 0) {
      const u = usuarios[(n / 3) % usuarios.length];
      g.className = 'globo globo--like';
      g.innerHTML = `<i>${CORAZON}</i><span>A <b>${u}</b> ${GUSTA[app]}</span>`;
    } else {
      const lista = COMENTA[app] || COMENTA.perfil;
      turnos[app] = (turnos[app] || 0) + 1;
      const [u, texto] = lista[(turnos[app] - 1) % lista.length];
      g.className = 'globo';
      g.style.setProperty('--uc', COLORES[u]);
      g.innerHTML = `<i>${u[0].toUpperCase()}</i><span><b>${u}</b>${texto}</span>`;
    }
    feed.append(g);
    while (feed.children.length > 6) feed.firstElementChild.remove();
  };

  /* ─── corazones y notas alrededor ─── */
  const DIBUJOS = [
    '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.4c0 5.4-7.5 10-7.5 10Z"/>',
    '<path d="M10 18V5l9-2v12M10 18a3 2.4 0 1 1-3-2.4 3 2.4 0 0 1 3 2.4Zm9-3a3 2.4 0 1 1-3-2.4 3 2.4 0 0 1 3 2.4Z"/>',
    '<path d="M11 17.5V3.5c0 3.4 6 3.6 6 8.4M11 17.5a3.4 2.7 0 1 1-3.4-2.7 3.4 2.7 0 0 1 3.4 2.7Z"/>',
  ];
  let reloj = 0;
  let cuenta = 0;
  const reaccion = () => {
    if (!caja) return;
    const c = cel.getBoundingClientRect();
    const b = caja.getBoundingClientRect();
    const izq = cuenta % 2 === 0;
    const s = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('class', `reaccion${cuenta % 3 === 0 ? ' reaccion--llena' : ''}`);
    s.innerHTML = DIBUJOS[cuenta % DIBUJOS.length];
    cuenta += 1;
    s.style.left = `${(izq ? c.left - b.left - 30 : c.right - b.left + 8) + (Math.random() * 18 - 9)}px`;
    s.style.top = `${c.top - b.top + c.height * (0.45 + Math.random() * 0.4)}px`;
    s.style.setProperty('--dx', `${(izq ? -1 : 1) * Math.round(8 + Math.random() * 34)}px`);
    s.style.setProperty('--giro', `${Math.round(Math.random() * 40 - 20)}deg`);
    s.addEventListener('animationend', () => s.remove());
    caja.append(s);
  };

  const activo = () => paso === 3 && visto && !detenido && !sonando && !doc.hidden && !quieto;
  const conReacciones = () => paso >= 1 && visto && !detenido && !doc.hidden && !quieto;
  let charla = 0;
  const cuadro = (ahora) => {
    raf = 0;
    if (!activo()) return;
    acum += Math.min(80, ahora - (ultimo || ahora));
    ultimo = ahora;
    ir(acum);
    raf = requestAnimationFrame(cuadro);
  };
  const mover = () => {
    if (sonando && (!visto || paso !== 3 || doc.hidden)) callar();
    clearInterval(reloj);
    clearInterval(charla);
    if (activo()) {
      if (!raf) { ultimo = 0; raf = requestAnimationFrame(cuadro); }
      reloj = setInterval(reaccion, 340);
    } else if (!sonando) reproducir(false);
    if (conReacciones()) {
      if (feed && !feed.children.length) { globo(); globo(); globo(); }
      charla = setInterval(globo, 620);
    }
  };
  /* ─── sonido ─── */
  const pintarSonido = () => {
    if (!botonSonido) return;
    botonSonido.dataset.sonando = sonando ? '1' : '0';
    botonSonido.setAttribute('aria-label', sonando ? 'Silenciar el video del teléfono' : 'Escuchar el video del teléfono');
    escenaEl.classList.toggle('con-sonido', sonando);
  };
  function callar() {
    if (!sonando) return;
    sonando = false;
    if (video) video.muted = true;
    pintarSonido();
  }
  const enReel = TRAMOS.slice(0, TRAMOS.findIndex((t) => t[0] === 'reel')).reduce((s, t) => s + t[1], 0);
  const oir = () => {
    if (!video) return;
    sonando = true;
    detenido = false;
    escenaEl.classList.remove('pausado');
    acum = enReel + 60; // al callarlo, el recorrido sigue desde aquí
    if (!video.src) video.src = video.dataset.src;
    ir(acum);
    video.muted = false;
    video.dataset.quiere = '1';
    try { video.currentTime = 0; } catch (e) { /* aún sin datos */ }
    const p = video.play(); // dentro del toque, como pide el celular
    if (p) p.catch((e) => { if (e.name !== 'AbortError') { callar(); mover(); } });
    pintarSonido();
    mover();
  };
  if (video) {
    video.muted = true;
    video.addEventListener('timeupdate', () => { if (sonando && video.duration) cel.style.setProperty('--vp', (video.currentTime / video.duration).toFixed(3)); });
    video.addEventListener('volumechange', () => { if (sonando && video.muted) { callar(); mover(); } }); // otro video tomó el audio
  }
  if (botonSonido) {
    if (quieto) botonSonido.hidden = true;
    pintarSonido();
    botonSonido.addEventListener('click', () => { if (sonando) { callar(); mover(); } else oir(); });
  }

  const reiniciar = () => {
    acum = 0;
    ['pantalla', 'gesto', 'noti', 'latido', 'gusta', 'hoja'].forEach((k) => delete estado[k]);
    Object.assign(cel.dataset, { pantalla: 'perfil', gesto: '', noti: '0', latido: '0', gusta: '0', hoja: '0' });
    reproducir(false);
  };

  const ponerPaso = (n) => {
    if (n === paso) return;
    const antes = paso;
    paso = n;
    seccion.dataset.paso = n;
    pasos.forEach((li, i) => {
      li.classList.toggle('activo', i === n);
      li.classList.toggle('pasado', i < n);
      const p = li.querySelector('[data-anima]');
      if (p && i === n) p.classList.add('visible'); else if (p && !quieto) p.classList.remove('visible');
    });
    rayas.forEach((r, i) => r.classList.toggle('lleno', i <= n));
    if (n !== 3 && antes === 3) reiniciar();
    rotulo(n === 3 ? 'perfil' : 'final');
    mover();
  };

  /* ─── el desplazamiento endereza el teléfono ─── */
  let pendiente = false;
  const dibujar = () => {
    pendiente = false;
    const r = seccion.getBoundingClientRect();
    const alto = window.innerHeight;
    if (r.top > alto || r.bottom < 0) return;
    const p = limita(-r.top / Math.max(1, r.height - alto));
    // casi todo ocurre en el primer tramo del desplazamiento: se endereza, toma color y arranca
    const g = suave(limita((p + 0.09) / 0.2));
    estudio.style.setProperty('--g', g.toFixed(4));
    ponerPaso(p < 0.025 ? 0 : p < 0.065 ? 1 : p < 0.11 ? 2 : 3);
  };
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(dibujar); } };

  medir();
  window.addEventListener('resize', () => { medir(); pedir(); }, { passive: true });
  window.addEventListener('load', medir);
  if (quieto) {
    estudio.style.setProperty('--g', '1');
    seccion.dataset.paso = 3;
    paso = 3;
    globo(); globo(); globo(); globo();
    pasos.forEach((li) => { li.classList.add('activo'); const p = li.querySelector('[data-anima]'); if (p) p.classList.add('visible'); });
    escenaEl.dataset.servicio = 'final';
    if (botonPausa) botonPausa.hidden = true;
  } else {
    window.addEventListener('scroll', pedir, { passive: true });
    dibujar();
  }
  // En cuanto la página termina de cargar y hay un respiro, las fotos y el video del teléfono quedan listos:
  // así la sección aparece completa y sin esperas al llegar a ella. El recorrido solo corre mientras se ve.
  let listo = false;
  const precargar = () => {
    if (listo) return;
    listo = true;
    $$('img', pantalla).forEach((im) => { im.loading = 'eager'; if (im.decode) im.decode().catch(() => {}); });
    if (video) {
      if (!video.poster) video.poster = video.dataset.poster;
      if (!quieto && !video.src) { video.preload = 'auto'; video.src = video.dataset.src; }
    }
    setTimeout(medir, 300);
  };
  const enReposo = () => (window.requestIdleCallback ? requestIdleCallback(precargar, { timeout: 2500 }) : setTimeout(precargar, 1200));
  if (doc.readyState === 'complete') enReposo(); else window.addEventListener('load', () => setTimeout(enReposo, 600), { once: true });
  new IntersectionObserver(([e], obs) => { if (e.isIntersecting) { obs.disconnect(); precargar(); } }, { rootMargin: '150% 0px' }).observe(seccion);
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; escenaEl.classList.toggle('a-la-vista', visto); mover(); }, { threshold: 0.25 }).observe(escenaEl);
  doc.addEventListener('visibilitychange', mover);
  if (botonPausa) botonPausa.addEventListener('click', () => {
    if (sonando) { callar(); detenido = false; }
    detenido = !detenido;
    escenaEl.classList.toggle('pausado', detenido);
    botonPausa.setAttribute('aria-label', detenido ? 'Reanudar la demostración del teléfono' : 'Pausar la demostración del teléfono');
    mover();
  });
  seccion.dataset.listo = '1';
})();
