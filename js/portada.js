/* ═══════════════════════════════════════════════════════════════
   NUMA — El video de la portada
   La banda tocando en el estudio: arranca callado sobre su primer cuadro, se escucha con un toque y se detiene al
   salir de la pantalla. Con las animaciones calmadas o con ahorro de datos solo corre si se toca "Escuchar".
═══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const portada = document.querySelector('.portada');
  const video = portada && portada.querySelector('.portada__video');
  const boton = portada && portada.querySelector('[data-sonido-portada]');
  if (!video || !boton) return;
  const raiz = document.documentElement;
  const texto = boton.querySelector('[data-sonido-texto]');
  const quieto = typeof window.NUMA_QUIETO === 'boolean' ? window.NUMA_QUIETO : window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const red = navigator.connection;
  const lenta = Boolean(red && (red.saveData || /2g|3g/.test(red.effectiveType || '')));
  const solo = !quieto && !(red && red.saveData); // ¿arranca por sí solo?
  const vertical = window.matchMedia('(orientation: portrait)');
  // 7:5 en vertical (caben los cuatro); en horizontal, 1080p solo en pantallas grandes con buena red
  const fuente = () => {
    if (vertical.matches) return video.dataset.srcCuadro;
    return !lenta && window.innerWidth * Math.min(window.devicePixelRatio || 1, 2) > 1700 ? video.dataset.srcAncho : video.dataset.srcMedio;
  };
  let visible = true;
  let listo = false; // ya pasó la bienvenida

  const cargar = () => { if (!video.getAttribute('src')) video.src = fuente(); };
  const reproducir = () => {
    cargar();
    video.dataset.quiere = '1';
    if (!video.paused) return;
    const p = video.play();
    if (p) p.catch(() => {}); // si el celular no deja, arranca con el primer toque (numa.js)
  };
  // lo que se detiene queda callado: el sonido solo regresa si se vuelve a tocar "Escuchar"
  const detener = () => { video.muted = true; video.dataset.quiere = ''; if (!video.paused) video.pause(); };
  const seguir = () => { if (solo && listo && visible && !document.hidden) reproducir(); };

  const reflejar = () => {
    const suena = !video.muted && !video.paused;
    boton.dataset.sonando = suena ? '1' : '0';
    texto.textContent = suena ? 'Silenciar' : 'Escuchar';
  };
  video.muted = true;
  ['volumechange', 'play', 'playing', 'pause'].forEach((t) => video.addEventListener(t, reflejar));
  video.addEventListener('playing', () => portada.classList.add('con-video'));
  boton.hidden = false;
  boton.addEventListener('click', () => {
    if (!video.muted && !video.paused) {
      video.muted = true;
      if (!solo) detener();
      return;
    }
    cargar();
    try { video.currentTime = 0; } catch (e) { /* aún sin datos */ }
    video.muted = false;
    video.volume = 1;
    video.dataset.quiere = '1';
    const p = video.play(); // dentro del toque, como pide el celular
    if (p) p.catch((e) => { if (e.name !== 'AbortError') video.muted = true; });
  });

  // al salir de la portada se calla y se detiene
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      visible = e.intersectionRatio >= 0.35;
      if (visible) seguir();
      else { video.muted = true; detener(); }
    }, { threshold: [0, 0.35] }).observe(portada);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) detener(); else seguir(); });
  // al girar el dispositivo cambia a la versión que le corresponde
  if (vertical.addEventListener) vertical.addEventListener('change', () => {
    if (!video.getAttribute('src')) return;
    const sonaba = !video.muted && !video.paused;
    portada.classList.remove('con-video');
    video.src = fuente();
    if (sonaba || (solo && visible)) { const p = video.play(); if (p) p.catch(() => {}); }
  });
  // empieza cuando la bienvenida se abre y la página ya cargó (no compite con lo primero que se ve)
  const empezar = () => { listo = true; seguir(); };
  const alCargar = () => { if (document.readyState === 'complete') empezar(); else window.addEventListener('load', empezar, { once: true }); };
  window.setTimeout(alCargar, raiz.classList.contains('con-entrada') ? 2300 : 200);
})();
