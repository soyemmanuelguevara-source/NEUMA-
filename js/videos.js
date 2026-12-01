/* ═══════════════════════════════════════════════════════════════
   NUMA — Videos de la banda
   Las canciones de la sesión (reproductor con lista) y los videos verticales en vivo. Todos suenan al
   tocarlos y se pausan al salir de la vista. Sin JavaScript queda el reproductor del navegador en cada uno.
═══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const enPantallaCompleta = (v) => document.fullscreenElement || document.webkitFullscreenElement || v.webkitDisplayingFullscreen
    || document.pictureInPictureElement === v || v.webkitPresentationMode === 'picture-in-picture';
  // ¿se ve al menos una parte, en este instante? (el aviso del navegador puede llegar tarde, tras un desplazamiento)
  const aLaVista = (el) => {
    const r = el.getBoundingClientRect();
    const x = Math.min(r.right, window.innerWidth) - Math.max(r.left, 0);
    const y = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
    return x > r.width * 0.15 && y > r.height * 0.15;
  };
  // pausa un video cuando deja de verse; "protegido" evita cortarlo mientras la página lo está acercando
  const vigilar = (zona, video, protegido) => {
    if (!('IntersectionObserver' in window)) return;
    let reloj = 0;
    // se espera un momento (el desplazamiento puede ir a medio camino) y se vuelve a mirar
    const revisar = () => {
      if (video.paused || aLaVista(zona) || enPantallaCompleta(video)) return;
      if (Date.now() <= protegido()) reloj = setTimeout(revisar, 350);
      else video.pause();
    };
    new IntersectionObserver(() => { clearTimeout(reloj); reloj = setTimeout(revisar, 350); }, { threshold: [0, 0.15, 0.3] }).observe(zona);
  };

  /* ─── videos en vivo ─── */
  const clips = [...document.querySelectorAll('[data-plaza] .clip')];
  clips.forEach((clip) => {
    const video = clip.querySelector('video');
    const boton = clip.querySelector('.clip__play');
    const zona = clip.querySelector('.clip__pantalla');
    let pedido = 0;
    const portada = () => { video.controls = false; clip.classList.remove('iniciado'); };
    const tocar = () => {
      pedido = Date.now() + 900;
      video.controls = true;
      video.muted = false;
      video.volume = 1;
      if (video.error) video.load();
      const p = video.play();
      if (p) p.catch((e) => { if (e.name !== 'AbortError') portada(); });
    };
    portada();
    boton.hidden = false;
    boton.addEventListener('click', () => { tocar(); video.focus({ preventScroll: true }); });
    video.addEventListener('click', () => { if (!video.controls) tocar(); });
    video.addEventListener('play', () => { clip.classList.add('iniciado'); (window.dataLayer = window.dataLayer || []).push({ event: 'video_play', video: video.getAttribute('src').split('/').pop().replace('.mp4', '') }); });
    video.addEventListener('ended', () => { portada(); video.load(); });
    vigilar(zona, video, () => pedido);
  });
  // las portadas de la plaza se piden cuando la sección se acerca
  const ponerPortadas = () => clips.forEach((c) => { const v = c.querySelector('video'); if (v.dataset.poster) { v.poster = v.dataset.poster; delete v.dataset.poster; } });
  if (clips.length) {
    if ('IntersectionObserver' in window) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); ponerPortadas(); } }, { rootMargin: '150% 0px' }).observe(clips[0].parentElement);
    else ponerPortadas();
  }

  /* ─── canciones de la sesión ─── */
  const caja = document.querySelector('[data-videos]');
  if (!caja) return;
  const $ = (s) => caja.querySelector(s);
  const video = $('video');
  const pantalla = $('.escenario__pantalla');
  const boton = $('[data-play]');
  const nombre = $('[data-nombre-actual]');
  const credito = $('[data-credito]');
  const aviso = $('[data-aviso]');
  const pistas = [...caja.querySelectorAll('.pista')];
  if (!video || !pistas.length) return;

  const red = navigator.connection;
  const lenta = Boolean(red && (red.saveData || /2g|3g/.test(red.effectiveType || '')));
  // 1080p en pantallas anchas con buena red; 720p en celular o con ahorro de datos
  const calidad = () => (!lenta && window.matchMedia('(min-width: 900px)').matches ? 1080 : 720);
  const ruta = (n) => `assets/video/${n}-${calidad()}.mp4`;
  const medir = (evento, datos) => (window.dataLayer = window.dataLayer || []).push({ event: evento, ...datos });

  let actual = 0;
  let protegido = 0; // mientras gira la pantalla no se pausa por "salir de la vista"
  const sonados = new Set();

  const cargar = (i) => {
    actual = i;
    const a = pistas[i];
    const n = a.dataset.video;
    pistas.forEach((p, j) => { if (j === i) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current'); });
    video.poster = `assets/video/${n}-portada-1280.webp`;
    video.src = ruta(n); // el atributo src manda sobre las fuentes escritas en el HTML
    video.setAttribute('aria-label', `Video de NUMA: ${a.dataset.nombre}`);
    boton.setAttribute('aria-label', `Reproducir ${a.dataset.nombre}`);
    nombre.textContent = a.dataset.nombre;
    credito.textContent = `Versión de NUMA · Original de ${a.dataset.autor}`;
    aviso.textContent = '';
    portada();
  };
  // antes de reproducir se ve la portada limpia con nuestro botón; los controles aparecen al sonar
  const portada = () => {
    video.controls = false;
    caja.classList.remove('iniciado', 'sonando');
  };
  const tocar = () => {
    aviso.textContent = '';
    protegido = Date.now() + 1200;
    video.controls = true;
    video.muted = false;
    video.volume = 1;
    if (video.error) video.load(); // reintento después de un fallo de red
    const p = video.play();
    if (p) p.catch((e) => { if (e.name !== 'AbortError') portada(); });
  };
  // lleva el reproductor a la vista si quedó fuera (por ejemplo, al elegir desde la lista en el celular)
  const asomar = () => {
    const r = pantalla.getBoundingClientRect();
    if (r.top >= 70 && r.bottom <= window.innerHeight) return;
    pantalla.scrollIntoView({ block: 'center', behavior: window.NUMA_QUIETO ? 'instant' : 'smooth' });
    // algunos navegadores (Safari) cancelan el desplazamiento suave al cambiar de canción: se completa
    window.setTimeout(() => {
      const c = pantalla.getBoundingClientRect();
      if (Math.abs((c.top + c.bottom) / 2 - window.innerHeight / 2) > window.innerHeight * 0.25) pantalla.scrollIntoView({ block: 'center', behavior: 'instant' });
    }, 700);
  };

  cargar(0);
  boton.hidden = false;
  boton.addEventListener('click', () => { tocar(); video.focus({ preventScroll: true }); });
  video.addEventListener('click', () => { if (!video.controls) tocar(); });
  pistas.forEach((a, i) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // abrir en otra pestaña
    e.preventDefault();
    if (i !== actual) cargar(i);
    asomar();
    tocar();
  }));

  video.addEventListener('play', () => {
    caja.classList.add('iniciado', 'sonando');
    const n = pistas[actual].dataset.video;
    if (!sonados.has(n)) { sonados.add(n); medir('video_play', { video: n }); }
  });
  video.addEventListener('playing', () => { aviso.textContent = ''; });
  video.addEventListener('pause', () => caja.classList.remove('sonando'));
  // al terminar una canción no arranca otra sola: queda su portada con el botón de reproducir
  video.addEventListener('ended', () => { portada(); video.load(); });
  video.addEventListener('error', () => {
    if (!video.error) return;
    portada();
    aviso.textContent = 'No se pudo cargar el video. Revisa tu conexión y vuelve a tocar reproducir.';
  });

  vigilar(pantalla, video, () => protegido);
  // al girar el teléfono mientras suena, el reproductor se queda a la vista
  const giro = window.matchMedia('(orientation: portrait)');
  const alGirar = () => {
    if (video.paused || enPantallaCompleta(video)) return;
    protegido = Date.now() + 1500;
    setTimeout(() => pantalla.scrollIntoView({ block: 'center', behavior: 'instant' }), 350);
  };
  if (giro.addEventListener) giro.addEventListener('change', alGirar);
})();
