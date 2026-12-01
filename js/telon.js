/* ═══════════════════════════════════════════════════════════════
   NUMA — El telón
   Una pantalla verde con el logotipo en oro que se abre como un ecualizador: barras de sonido que se encogen en ola,
   desde el centro, y dejan ver el video de la banda. Luego aparecen la frase y las ocasiones. Se dibuja en
   <canvas>. Sin JavaScript o con las animaciones calmadas se ve la foto con la frase.
═══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const caja = document.querySelector('[data-telon]');
  if (!caja) return;
  const marco = caja.querySelector('.telon__marco');
  const lienzo = caja.querySelector('canvas');
  const video = caja.querySelector('video');
  const nombres = [...caja.querySelectorAll('.telon__lista li')];
  const ctx = lienzo && lienzo.getContext('2d');
  const trazo = window.NUMA_TRAZO;

  const quieto = typeof window.NUMA_QUIETO === 'boolean' ? window.NUMA_QUIETO : window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vertical = matchMedia('(orientation: portrait)');
  const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const suave = (k) => k * k * (3 - 2 * k);

  // El logotipo como trazo, en sus propias unidades (1070 × 295)
  let figura = null;
  if (ctx && trazo && window.Path2D) {
    const m = trazo.m;
    figura = new Path2D();
    figura.addPath(new Path2D(trazo.d), { a: m[0], b: m[1], c: m[2], d: m[3], e: m[4], f: m[5] });
  }

  let W = 0;
  let H = 0;
  let D = 1;
  let barras = [];
  // el logotipo nunca ocupa más que el ancho ni más de un tercio largo de la altura (celular acostado)
  const anchoLogo = () => Math.min(W * (W < 760 ? 0.84 : 0.6), 840, (H * 0.44 * trazo.w) / trazo.h);
  const medir = () => {
    W = marco.clientWidth;
    H = marco.clientHeight;
    D = Math.min(window.devicePixelRatio || 1, 1.5);
    lienzo.width = Math.round(W * D);
    lienzo.height = Math.round(H * D);
    caja.style.setProperty('--logo-base', `${(H * 0.45 + (anchoLogo() * trazo.h) / trazo.w / 2).toFixed(0)}px`);
    // cada barra: dónde está (en píxeles) y cuándo empieza a encogerse (primero las del centro, con irregularidad)
    const n = W < 760 ? 13 : 27;
    barras = Array.from({ length: n }, (_, i) => {
      const x = Math.floor((i * lienzo.width) / n);
      const lejos = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2);
      return { x, w: Math.floor(((i + 1) * lienzo.width) / n) - x, espera: lejos * 0.36 + 0.13 * Math.pow(Math.sin(i * 2.37), 2), i };
    });
  };

  // k = cuánto se ha abierto (0–1), entra = aparición del logotipo, t = segundos
  const pintar = (k, entra, t) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    if (k >= 0.999) return;
    ctx.setTransform(D, 0, 0, D, 0, 0);
    // la portada: verde con resplandor
    const fondo = ctx.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, Math.max(W, H) * 0.75);
    fondo.addColorStop(0, '#1D3C2B');
    fondo.addColorStop(1, '#08110C');
    ctx.fillStyle = fondo;
    ctx.fillRect(0, 0, W, H);
    // el logotipo en oro, con un destello que lo recorre
    const s = (anchoLogo() / trazo.w) * (1 + k * 0.1);
    ctx.save();
    ctx.translate(W / 2 - (trazo.w * s) / 2, H * 0.45 - (trazo.h * s) / 2 + (1 - suave(entra)) * 34);
    ctx.scale(s, s);
    ctx.globalAlpha = suave(entra);
    const paso = (t * 0.34) % 1.8 - 0.4;
    const oro = ctx.createLinearGradient(0, 0, trazo.w, trazo.h * 0.7);
    oro.addColorStop(0, '#C9A65A');
    [[paso - 0.16, '#DDBD70'], [paso, '#FFF6D2'], [paso + 0.16, '#E5C77C']].forEach(([p, c]) => oro.addColorStop(limita(p), c));
    oro.addColorStop(1, '#C9A65A');
    ctx.fillStyle = oro;
    ctx.fill(figura);
    ctx.restore();

    if (k <= 0) return;
    // altura de cada barra: baja en ola y "respira" como el nivel de un ecualizador
    const alturas = barras.map((b) => {
      const local = limita((k - b.espera) / 0.5);
      const nivel = 0.09 * Math.sin(t * 8 + b.i * 1.7) * Math.sin(Math.PI * local);
      return limita(1 - suave(local) + nivel);
    });
    const centro = lienzo.height / 2;
    const media = lienzo.height / 2 + 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // si ya no queda ninguna barra se limpia todo (recortar con un trazo vacío no borraría nada)
    if (!alturas.some((v) => media * v > 0.5)) { ctx.clearRect(0, 0, lienzo.width, lienzo.height); return; }
    ctx.globalCompositeOperation = 'destination-in';
    ctx.beginPath();
    barras.forEach((b, i) => {
      const hueco = Math.min(b.w - 1, Math.round(b.w * 0.34 * suave(limita((1 - alturas[i]) * 2.4)))); // al encogerse se separan
      const alto = media * alturas[i];
      if (alto > 0.5) ctx.rect(b.x + hueco / 2, centro - alto, b.w - hueco + (hueco ? 0 : 1), alto * 2);
    });
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    // filos dorados en la punta de cada barra
    barras.forEach((b, i) => {
      const v = alturas[i];
      if (v <= 0.004 || v >= 0.995) return;
      const hueco = Math.min(b.w - 1, Math.round(b.w * 0.34 * suave(limita((1 - v) * 2.4))));
      const alto = media * v;
      ctx.fillStyle = `rgba(243,222,158,${limita((1 - v) * 3).toFixed(3)})`;
      ctx.fillRect(b.x + hueco / 2, centro - alto, b.w - hueco, 2.5 * D);
      ctx.fillRect(b.x + hueco / 2, centro + alto - 2.5 * D, b.w - hueco, 2.5 * D);
    });
  };

  /* ─── el tiempo y el desplazamiento ─── */
  let visible = false;
  let raf = 0;
  let p = 0;
  let inicio = 0;
  let antes = 0;
  let tocado = '';
  let antesTocado = '';
  const objetivo = () => {
    const r = caja.getBoundingClientRect();
    return limita(-r.top / Math.max(1, r.height - window.innerHeight));
  };
  // reparte el avance entre las partes de la escena
  const escena = () => {
    const k = limita((p - 0.02) / 0.46);
    const t = limita((p - 0.36) / 0.18);
    const f = suave(limita((p - 0.86) / 0.14));
    const hasta = p > 0.48 ? Math.floor((p - 0.48) / 0.035) + 1 : 0;
    const firma = [k.toFixed(3), t.toFixed(3), f.toFixed(3), hasta].join();
    if (firma !== tocado) {
      tocado = firma;
      caja.style.setProperty('--a', suave(k).toFixed(4));
      caja.style.setProperty('--t', t.toFixed(4));
      caja.style.setProperty('--f', f.toFixed(4));
      caja.style.setProperty('--c', limita(1 - k * 6).toFixed(3));
      caja.classList.toggle('abierta', k > 0.85);
      nombres.forEach((li, i) => li.classList.toggle('visible', i < hasta));
    }
    return k;
  };
  let intento = 0;
  const fuente = () => (vertical.matches ? video.dataset.srcV : video.dataset.srcH);
  const reproducir = (si) => {
    if (!video) return;
    video.dataset.quiere = si ? '1' : '';
    // al detenerse queda callado: el sonido solo regresa si se vuelve a tocar "Escuchar"
    if (!si) { video.muted = true; if (!video.paused) video.pause(); return; }
    if (!video.getAttribute('src')) video.src = fuente();
    if (video.paused && performance.now() - intento > 1500) {
      intento = performance.now();
      const pr = video.play();
      if (pr) pr.catch(() => {});
    }
  };
  if (video) {
    video.addEventListener('playing', () => video.classList.add('listo'));
    // al girar el dispositivo cambia a la versión vertical u horizontal
    if (vertical.addEventListener) vertical.addEventListener('change', () => {
      if (!video.getAttribute('src')) return;
      video.classList.remove('listo');
      video.src = fuente();
      intento = 0;
    });
  }
  /* ─── sonido: el video arranca callado (así lo permiten los navegadores) y se escucha con un toque ─── */
  const botonSonido = caja.querySelector('[data-sonido-telon]');
  if (video && botonSonido && !quieto) {
    const textoSonido = botonSonido.querySelector('[data-sonido-texto]');
    const reflejar = () => {
      botonSonido.dataset.sonando = video.muted ? '0' : '1';
      textoSonido.textContent = video.muted ? 'Escuchar' : 'Silenciar';
    };
    video.muted = true;
    reflejar();
    video.addEventListener('volumechange', reflejar);
    botonSonido.hidden = false;
    botonSonido.addEventListener('click', () => {
      if (!video.muted) { video.muted = true; return; }
      if (!video.getAttribute('src')) video.src = fuente();
      try { video.currentTime = 0; } catch (e) { /* aún sin datos */ }
      video.muted = false;
      video.dataset.quiere = '1';
      const pr = video.play();
      if (pr) pr.catch((e) => { if (e.name !== 'AbortError') video.muted = true; });
    });
    // al salir de la escena se calla
    new IntersectionObserver(([e]) => { if (e.intersectionRatio < 0.45 && !video.muted) video.muted = true; }, { threshold: [0, 0.45] }).observe(marco);
  }
  let pintado = 0;
  let abierto = false;
  const cuadro = (ahora) => {
    raf = 0;
    if (!visible || document.hidden || quieto) return;
    const dt = Math.min(0.06, (ahora - (antes || ahora)) / 1000);
    antes = ahora;
    if (!inicio) inicio = ahora;
    const meta = objetivo();
    p += (meta - p) * (1 - Math.exp(-dt * 24)); // sigue al dedo casi al instante
    if (Math.abs(meta - p) < 0.001) p = meta;
    const t = (ahora - inicio) / 1000;
    const k = escena();
    // en reposo basta con 30 cuadros por segundo; ya abierto, no hay nada que redibujar
    if (figura && !(abierto && k >= 0.999) && (p !== meta || tocado !== antesTocado || ahora - pintado > 31)) {
      pintar(k, Math.max(limita(t / 0.45), limita(p / 0.04)), t);
      pintado = ahora;
      abierto = k >= 0.999;
      antesTocado = tocado;
    }
    reproducir(true);
    raf = requestAnimationFrame(cuadro);
  };
  const arrancar = () => { if (!raf && visible && !document.hidden && !quieto) { antes = 0; abierto = false; raf = requestAnimationFrame(cuadro); } };

  if (quieto) {
    // escena abierta y quieta
    ['--a', '--t'].forEach((v) => caja.style.setProperty(v, '1'));
    caja.style.setProperty('--c', '0');
    nombres.forEach((li) => li.classList.add('visible'));
    return;
  }
  caja.classList.add('con-lienzo');
  let preparado = false;
  const preparar = () => {
    if (preparado) return;
    preparado = true;
    if (figura) {
      medir();
      p = objetivo();
      pintar(escena(), limita(p / 0.04), 0);
    }
    let espera = 0;
    window.addEventListener('resize', () => {
      clearTimeout(espera);
      espera = setTimeout(() => {
        if (!figura || (marco.clientWidth === W && Math.abs(marco.clientHeight - H) < 90)) return; // barra del navegador móvil
        medir();
        pintar(escena(), 1, 0);
        abierto = false;
      }, 160);
    });
    arrancar();
  };
  new IntersectionObserver(([e]) => { if (e.isIntersecting) preparar(); }, { rootMargin: '120% 0px' }).observe(caja);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { preparar(); arrancar(); } else { inicio = 0; reproducir(false); }
  }).observe(caja);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reproducir(false); else arrancar(); });
})();
