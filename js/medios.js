/* ═══════════════════════════════════════════════════════════════
   NUMA — Audio de los videos en cualquier navegador
   Los videos traen audio AAC, el que reproducen iPhone, Android y los navegadores de computadora. Unos pocos
   programas (entre ellos la vista previa de VS Code) muestran la imagen pero no pueden sonar con AAC: en ese caso
   cada video usa su copia con audio MP3, guardada en assets/video/mp3/.
═══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  // solo los motores tipo Chrome pueden venir sin AAC; Safari y Firefox no se tocan
  const Contexto = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!Contexto || !/Chrom(e|ium)|Electron/.test(navigator.userAgent)) return;
  // 0.06 s de silencio en AAC, para preguntarle al navegador si de verdad lo puede decodificar
  const MUESTRA = 'AAAAHGZ0eXBNNEEgAAACAE00QSBpc29taXNvMgAAAwNtb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAAPoAAAAPAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAACLXRyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAPAAAAAAAAAAAAAAAAQEAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAACRlZHRzAAAAHGVsc3QAAAAAAAAAAQAAADwAAAQAAAEAAAAAAaVtZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAAB9AAAAF4FXEAAAAAAAtaGRscgAAAAAAAAAAc291bgAAAAAAAAAAAAAAAFNvdW5kSGFuZGxlcgAAAAFQbWluZgAAABBzbWhkAAAAAAAAAAAAAAAkZGluZgAAABxkcmVmAAAAAAAAAAEAAAAMdXJsIAAAAAEAAAEUc3RibAAAAGpzdHNkAAAAAAAAAAEAAABabXA0YQAAAAAAAAABAAAAAAAAAAAAAQAQAAAAAB9AAAAAAAA2ZXNkcwAAAAADgICAJQABAASAgIAXQBUAAAAAAB9AAAAEJwWAgIAFFYhW5QAGgICAAQIAAAAgc3R0cwAAAAAAAAACAAAAAQAABAAAAAABAAAB4AAAABxzdHNjAAAAAAAAAAEAAAABAAAAAgAAAAEAAAAcc3RzegAAAAAAAAAAAAAAAgAAABUAAAAEAAAAFHN0Y28AAAAAAAAAAQAAAy8AAAAac2dwZAEAAAByb2xsAAAAAgAAAAH//wAAABxzYmdwAAAAAHJvbGwAAAABAAAAAgAAAAEAAABidWR0YQAAAFptZXRhAAAAAAAAACFoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAAC1pbHN0AAAAJal0b28AAAAdZGF0YQAAAAEAAAAATGF2ZjYyLjEyLjEwMgAAAAhmcmVlAAAAIW1kYXTeAgBMYXZjNjIuMjguMTAyAAIwQA4BGCAH';
  // assets/video/x-1080.mp4 → assets/video/mp3/x-720.mp4
  const conMp3 = (ruta) => ruta.replace(/assets\/video\/(?!mp3\/)([\w-]+?)(-1080)?\.mp4/, (_, nombre, hd) => `assets/video/mp3/${nombre}${hd ? '-720' : ''}.mp4`);
  const cambiar = (video) => {
    if (!(video instanceof HTMLVideoElement)) return;
    const actual = video.getAttribute('src');
    if (!actual || conMp3(actual) === actual) return;
    const sonaba = !video.paused;
    video.src = conMp3(actual);
    if (sonaba) { const p = video.play(); if (p) p.catch(() => {}); }
  };
  const usarMp3 = () => {
    document.documentElement.dataset.audio = 'mp3';
    document.addEventListener('loadstart', (e) => cambiar(e.target), true);
    document.querySelectorAll('video').forEach(cambiar);
  };
  try {
    const bytes = Uint8Array.from(window.atob(MUESTRA), (c) => c.charCodeAt(0));
    const prueba = new Contexto(1, 1, 44100).decodeAudioData(bytes.buffer, () => {}, usarMp3);
    if (prueba && prueba.catch) prueba.catch(() => {});
  } catch (e) { /* sin forma de probarlo, se queda el audio AAC */ }
})();
