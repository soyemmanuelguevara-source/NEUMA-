# NUMA · Personalización de la página

## Antes de publicar

1. **Dominio** `[COMPLETAR: dominio]`. Las URLs usan `https://SITE_URL.invalid`. Con el dominio listo, ejecuta una vez:
   `python3 seo/aplicar-site-url.py https://www.tu-dominio.com`
2. **Aviso de Privacidad** (`aviso-de-privacidad.html`). Faltan `[COMPLETAR: nombre completo o razón social del responsable]`, `[COMPLETAR: domicilio]` y `[COMPLETAR: fecha de publicación]`. Pide que lo revise una persona abogada. Las solicitudes ARCO quedaron por WhatsApp porque no hay correo.
3. **Comentarios y "me gusta" del teléfono: son ejemplos inventados** (usuarios como `invitada.feliz` o `novios.jardin`). No son clientes reales. Cámbialos por reales con permiso o quítalos. Están en `js/celular.js` (listas `COMENTA` y `GUSTA`) y en `index.html` (clases `p-gusta`, `r-vivo` y `r-hoja`).
4. **Calendario del teléfono**: los cuatro pasos y los días marcados son una demostración, no tu agenda.
5. **Confirma con la banda** las respuestas de Preguntas y del chat (estilo, eventos, equipo de sonido y condiciones para tocar fuera de Guadalajara).
6. **Permisos de imagen**: varias fotos y videos muestran público reconocible y rótulos de tiendas de La Gran Plaza. Del primer video en vivo se dejaron fuera las partes con una niña en primer plano. Aunque la página ya no menciona el lugar ni la fecha, los rótulos se ven en las imágenes.
7. **Derechos de las canciones.** Los tres videos son versiones de canciones de otros artistas. Antes de publicar, confirma que la banda puede mostrarlas en su sitio; si no, súbelas a YouTube y se cambia el reproductor.
8. **Hospedaje de los videos.** `assets/video/` pesa cerca de 321 MB (incluye las copias de `mp3/`) y el archivo mayor, 48 MB. Elige un hosting que acepte archivos de ese tamaño (algunos, como Cloudflare Pages, topan en 25 MB) y revisa su límite mensual de transferencia.
9. `[COMPLETAR: testimonios]`: agrégalos solo si son reales y autorizados.

## Datos de contacto

| Dato | Valor | Dónde se cambia |
|---|---|---|
| WhatsApp 1 | +52 33 1637 8504 | `js/numa-contacto.js` **y** `index.html` |
| WhatsApp 2 | +52 33 3502 1853 | `js/numa-contacto.js` **y** `index.html` |
| Instagram | instagram.com/_numamusic | `index.html` (incluye el botón junto a «Cotiza tu fecha» en la portada, `data-cta="hero_ig"`) |
| TikTok | tiktok.com/@numa_music1 | `index.html` |
| Facebook | facebook.com/share/19p6Dfw7f9/ | `index.html` |
| Correo | No se muestra (por ahora no hay) | — |
| Instagram de ONA (firma) | instagram.com/ona.studiosc | `index.html` y `aviso-de-privacidad.html` |

Los botones de redes usan los enlaces tal como se entregaron, con sus parámetros. El formulario no envía nada a un servidor: abre WhatsApp con el mensaje escrito.

## Paleta

| Nombre | Hex | Uso |
|---|---|---|
| Verde NUMA | `#182C20` | Color base |
| Verde hondo | `#0E1B13` | Fondos oscuros |
| Bosque | `#0A4A2A` | Títulos sobre claro |
| Tinta | `#062314` | Texto sobre claro |
| Marfil | `#F4F0E6` | Fondo claro y texto sobre oscuro |
| Blanco cálido | `#FBF9F4` | Globos del chat |
| Arena | `#EAE4D6` | Fondo de Preguntas |
| Oro champaña | `#E9CD7E` | Acento sobre oscuro |
| Oro bronce | `#7A5000` | Acento sobre claro |
| Verde WhatsApp | `#0F7A45` | Botones de WhatsApp |
| Crema ONA | `#FAF9F4` | Firma de ONA |

El logotipo original usa un oro `#F8C909`; en la página se suavizó a champaña.

## Tipografías (alojadas en `assets/fonts/`)

- **Instrument Serif** (normal y cursiva): títulos.
- **Jost** (300–700): texto, botones y etiquetas.

## Supuestos que tomé

- El nombre es **NUMA**; su logotipo se calcó de `assets/marca/logo-original.jpg`.
- Alineación (voz, guitarra, bajo y batería): se observa en las fotos.
- Cobertura en Guadalajara y todo México: la indicaste tú.
- Pop-funk: sale del rótulo que aparece en las fotos. Por indicación tuya, la página no menciona el lugar ni la fecha de la presentación.
- Títulos, artistas originales y duraciones de los videos: salen de las portadas y archivos que entregaste.
- La portada usa 12 s de «Vivir así» con los cuatro integrantes (`portada-1080/720.mp4` y `portada-cuadro.mp4` para pantallas verticales).
- El telón y el teléfono usan un fragmento de 21 s de «Mónaco» (`telon-sesion.mp4` horizontal y `reel-sesion.mp4` vertical). Todos con su sonido.
- El logotipo de ONA estudio creativo se vectorizó de la imagen entregada.

## Posicionamiento en buscadores

Lo que va dentro de la página ya está hecho. Para aparecer en Google faltan pasos fuera de ella (dominio, Search Console, Perfil de Empresa, redes): están en [`seo/POSICIONAMIENTO.md`](seo/POSICIONAMIENTO.md). La carpeta `seo/` no hace falta subirla al hosting.

## Archivos principales

- `index.html`: contenido.
- `css/numa.css`: diseño y animaciones.
- `js/numa.js` (navegación, textos, carrusel, chat, formulario), `js/celular.js` (teléfono), `js/telon.js` y `js/telon-logo.js` (telón), `js/videos.js` (reproductores), `js/portada.js` (video de la portada) y `js/medios.js` (audio compatible).

Al publicar un cambio en CSS o JS, sube el número `?v=` en `index.html` y en el aviso.

## Videos

| Canción (versión de NUMA) | Original de | Duración | Archivos en `assets/video/` |
|---|---|---|---|
| Mónaco | Danny Ocean y LAGOS | 1:23 | `numa-monaco-720.mp4` y `-1080.mp4` |
| Vivir así | Nathy Peluso | 1:55 | `numa-vivir-asi-720.mp4` y `-1080.mp4` |
| Ojos marrones | Lasso | 1:11 | `numa-ojos-marrones-720.mp4` y `-1080.mp4` |

Salen de la carpeta `Videos Presentacion NUMA 1`. En celular se usa 720p y en pantallas anchas 1080p; nada se descarga hasta tocar reproducir. El volumen de «Ojos marrones» se bajó 3.8 dB para emparejarlo. Para agregar otro video: sus dos versiones, sus portadas (`-portada-640.webp` y `-portada-1280.webp`) y un elemento más en la lista de `index.html` (sección `videos`).

### Videos en vivo (sección «Así se vive», sin textos)

| Qué se ve | Archivo original y tramo usado | Duración | En `assets/video/` |
|---|---|---|---|
| Frente al público | `dji_mimo_20261107_180932_…` (0:47–1:32) | 0:44 | `numa-plaza-1.mp4` |
| La banda en escena | `dji_mimo_20261107_183658_…` (0:44–1:24) | 0:40 | `numa-plaza-2.mp4` |
| Batería, bajo y voz | `dji_mimo_20261107_184748_…` (0:53–1:37) | 0:43 | `numa-plaza-3.mp4` |
| El bajo y la voz | `dji_mimo_20261107_190016_…` (0:30–0:58) | 0:28 | `numa-plaza-4.mp4` |
| La voz y la banda | `dji_mimo_20261107_191912_…` (1:03–1:31) | 0:28 | `numa-plaza-5.mp4` |

Edición: se tomó el mejor tramo continuo de cada grabación, se reencuadró a 4:5 siguiendo a quien toca (menos techo), se corrigió el color plano de la cámara y la exposición, se igualó el volumen al de las canciones, se agregaron fundidos y se quitaron los datos de la cámara. Salen de la carpeta `Videos La gran plaza 1`. Para cambiar un tramo, solo hay que pedirlo.

### Sonido

- **El sonido solo se enciende cuando la persona lo pide**: botón «Escuchar» en la portada y en el telón, la bocina en el teléfono y el botón de reproducir en cada video. Solo suena uno a la vez.
- Al salir de la pantalla o cambiar de pestaña se callan o se detienen, y **no vuelven a sonar solos**. Al terminar una canción no arranca la siguiente.
- La portada, el telón y el teléfono se mueven **sin sonido**; los videos con botón de reproducir no arrancan hasta tocarlo.
- **Vista previa de VS Code:** no reproduce audio AAC (así lo indica Microsoft). Para eso están las copias con audio MP3 en `assets/video/mp3/`, que la página usa sola en ese caso. iPhone, Android y los navegadores normales usan los archivos principales. Si pesa mucho al publicar, la carpeta `mp3/` se puede dejar fuera.
- En iPhone, si no se oye, revisa el volumen del teléfono.

La pantalla de bienvenida dura 2.4 s (se cambia en `js/numa.js`, busca `2400`).

## Animaciones y compatibilidad

- Las animaciones funcionan en vertical y en horizontal, en celular, tablet y computadora.
- Si el dispositivo tiene activado **«Reducir movimiento»**, la página abre en calma y muestra el botón **«Activar animaciones»** (recuerda la elección). Así se respeta a quien se marea con el movimiento.
- Si el celular está en ahorro de batería, los videos sin sonido arrancan con el primer toque.

## IMÁGENES

Los originales están fuera del proyecto, en la carpeta `ONA/NEUMA - LANDING PAGE` del escritorio. Cada foto se exporta en AVIF y WebP, con un JPG de respaldo en `assets/img/fotos/`.

| Nombre | Original | Dónde se usa | Tamaños (px) |
|---|---|---|---|
| `hero` | Primer cuadro del video de portada | Portada (mientras carga el video) | 960×540 / 1600×900 / 2400×1350 |
| `hero-movil` | Primer cuadro del video de portada | Portada vertical y teléfono | 480×343 / 840×600 / 1260×900 |
| `telon` | Fotograma de «Mónaco» | Fondo del telón | 1280×720 / 2000×1125 |
| `telon-movil` | Fotograma de «Mónaco» | Fondo del telón (vertical) | 600×1067 / 1000×1778 |
| `panel-bodas` / `-movil` | estudio/5.jpg | Eventos: Bodas | hasta 2400×1350 / 1000×1500 |
| `panel-marcas` | Gran plaza/DSC_0476.jpg | Eventos: Corporativos | hasta 2400×1350 |
| `panel-marcas-movil` | Gran plaza/DSC_0257.jpg | Eventos: Corporativos | hasta 1000×1500 |
| `panel-fiestas` | estudio/10.jpg | Eventos: Fiestas | hasta 2400×1350 |
| `panel-fiestas-movil` | estudio/10.jpg | Eventos: Fiestas | hasta 1000×1250 |
| `panel-noches` | Gran plaza/DSC_0101.jpg | Eventos: Hoteles | hasta 2400×1350 |
| `panel-noches-movil` | Gran plaza/DSC_0099.jpg | Eventos: Hoteles | hasta 1000×1500 |
| `porque-banda` | Gran plaza/DSC_0312.jpg | Por qué NUMA 01 | 700×875 / 1400×1750 |
| `porque-imagen` | estudio/4.jpg | Por qué NUMA 02 | 700×875 / 1400×1750 |
| `porque-groove` | Gran plaza/DSC_0338.jpg | Por qué NUMA 03 | 700×875 / 1400×1750 |
| `porque-publico` | Gran plaza/DSC_0309.jpg | Por qué NUMA 04 | 700×875 / 1400×1750 |
| `porque-cotiza` | Gran plaza/DSC_0175.jpg | Por qué NUMA 05 | 700×875 / 1400×1750 |
| `car-01` a `car-12` | Gran plaza/DSC_0304, 0043, 0136, 0347, 0394, 0296, 0364, 0341, 0013, 0172, 0306, 0109 | Carrusel "Así se vive" | 900×600 o 600×900, y su versión grande |
| `tel-1` a `tel-9` | Gran plaza/DSC_0043, 0157, 0304, estudio/19, DSC_0136, 0465, 0175, 0306, 0128 | Perfil del teléfono | 240×240 / 480×480 |
| `tel-historia` (1–3) | Gran plaza/DSC_0109, 0394, 0103 | Historias del teléfono | 360×720 / 720×1440 |
| `og-image.jpg` | estudio/10.jpg | Vista previa al compartir | 1200×630 |
