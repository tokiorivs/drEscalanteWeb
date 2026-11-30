# Guía de tema · Dr. Alejandro Escalante, Urólogo (Arequipa)

Documento de referencia del sistema visual de `web-nueva/`. Fuente: `css/styles.css`, `js/main.js` y las páginas HTML.

## 1. Concepto

Sitio **médico-premium y editorial**: marinos profundos y cian eléctrico (tecnología, quirófano, láser) combinados con arena cálida (cercanía, confianza). Titulares condensados en mayúsculas gigantes, mucho movimiento al hacer scroll y secciones que alternan fondo claro y oscuro.

Temas de contenido: cirugía láser, laparoscopia, endourología, cirugía compleja, campañas quirúrgicas, trayectoria, académico, blog y contacto. Sedes: Arequipa, Lima, Cusco y Juliaca.

## 2. Paleta de color

### Tokens base (`:root`)

| Token | Hex | Uso |
|---|---|---|
| `--navy-975` | `#060f20` | Fondo base del `body`, preloader, menú, footer, hero de páginas internas |
| `--navy-950` | `#0a1b38` | Barra ticker, texto sobre botones cian, botón oscuro |
| `--navy-900` | `#14315f` | Texto principal sobre fondo claro, títulos de tarjetas |
| `--navy-800` | `#1f4682` | Títulos en secciones claras, cifras |
| `--navy-700` | `#2b5a9e` | Kickers en secciones claras |
| `--cyan-500` | `#2fd0f5` | **Acento principal**: botones, foco, kickers, detalles |
| `--cyan-400` | `#6fdff9` | Degradados del marco de las tarjetas |
| `--cyan-100` | `#e3f8fe` | Reservado, sin uso destacado |
| `--sand-50` | `#f7f2eb` | Secciones claras (Casos clínicos, Noticias del blog) |
| `--sand-100` | `#ece4d9` | **Fondo claro principal**, navbar móvil |
| `--sand-200` | `#dfd4c4` | Palabra gigante del hero, fondos de imagen |
| `--white` | `#ffffff` | Texto sobre oscuro, tarjetas polaroid |

### Tokens semánticos

| Token | Valor | Uso |
|---|---|---|
| `--c-ink` | `--navy-975` | Fondo de página |
| `--c-accent` | `--cyan-500` | Acento |
| `--c-text-on-light` | `--navy-900` | Texto sobre arena |
| `--c-text-on-dark` | `#eaf2fb` | Texto sobre marino |
| `--c-muted-on-dark` | `rgba(234,242,251,.84)` | Texto secundario sobre oscuro |
| `--c-muted-on-light` | `#243756` | Texto secundario sobre claro |
| `--c-wa` | `#1faa59` | Botón y flotante de WhatsApp |

### Colores sin token (candidatos a variable)

`#19a9cc` (cian oscuro para acentos sobre arena: `em`, `small`, cifras), `#0a1c3a` (fondo de Testimonios), `#d8e4f5` (cita de testimonio), `#2f6fc0` (inicio del degradado de los casos clínicos), `#f6efe0` (marco de las fotos de noticias), `#fff` y `#060f20` repetidos en varias reglas.

## 3. Tipografía

| Rol | Fuente | Detalle |
|---|---|---|
| Display | **Anton** (`--f-display`) | Siempre mayúsculas, `line-height: .94`, `letter-spacing: .005em` (clase `.display`) |
| Cuerpo | **Montserrat** (`--f-body`) | Pesos 300–800, `line-height: 1.6` |
| Fondo editorial | Georgia / Times | Solo para el texto de periódico en Noticias |

Escala habitual (todas fluidas con `clamp`):

- Título de sección `.sec__title`: `2.8rem → 8.6vw → 8.5rem`.
- Título del hero de página: `3.4rem → 12vw → 11rem`.
- Cifras `.stat b`: `3rem → 9vw → 9rem`.
- Etiqueta `.label` y kickers: `.72rem`, peso 600–700, `letter-spacing` de `.2em` a `.3em`, mayúsculas.
- Texto de apoyo: `.9rem`–`1rem`, peso 300–500.

Convención de énfasis: dentro de un título, `<em>` pierde la cursiva y toma el color de acento (cian sobre oscuro, `#19a9cc` sobre arena).

## 4. Tema claro / oscuro por sección

No hay modo oscuro global. Cada `<section>` declara su tema con `data-theme="light|dark"` y `data-label`. `main.js` lo lee para:

- cambiar el navbar entre `.on-dark` (texto blanco, logo píldora blanca) y el estado claro (texto marino, logo píldora azul);
- mostrar el rótulo central del navbar (`data-label`);
- alternar la textura de la sección Noticias.

Secuencia en la portada: hero (claro) → Experto en (oscuro) → Testimonios en video (claro) → Casos clínicos (claro) → Pacientes (oscuro) → Cifras (claro) → Blog (claro) → Noticias (claro).

En móvil (≤900 px) el navbar tiene fondo arena fijo y siempre usa el logo azul.

## 5. Espaciado, forma y movimiento

- `--pad: clamp(20px, 4vw, 56px)`: margen lateral global.
- `--header-h: 84px`: alto del navbar.
- Secciones `.sec`: `padding` vertical `clamp(90px, 14vh, 160px)`; en móvil, 56 px.
- Radios: píldora (`999px`) en botones; círculo en burger, redes y flechas; `4–14px` en tarjetas y marcos.
- Sombras suaves y largas: `0 24px 50px rgba(10,27,56,.25)` en tarjetas; `0 30px 70px rgba(0,0,0,.6)` sobre oscuro.
- `--ease: cubic-bezier(.2,.7,.2,1)` para todas las transiciones; duraciones `.3s` (hover), `.6–.8s` (imágenes, tiles).
- Breakpoints: **1000 px** (CTA del navbar), **900 px** (móvil/tablet principal), **800 px**, **560 px**.

## 6. Componentes

| Componente | Clase | Descripción |
|---|---|---|
| Botón | `.btn` | Píldora de 50 px de alto, mayúsculas, `letter-spacing: .16em`. Variantes: base cian, `--dark`, `--line` (contorno; hover cian), `--wa`. Hover: sube 3 px |
| Navbar | `.header` | Fijo, rejilla de 3 columnas: logo · rótulo de sección · CTA + burger |
| Burger | `.burger` | Círculo de 52 px con 2 barras que se vuelven X |
| Menú | `.menu` | Pantalla completa, se abre con `clip-path` circular desde el burger; enlaces en Anton numerados `01, 02…` |
| Redes | `.socials` | Círculos de 46 px con borde; hover cian |
| Ticker | `.ticker` | Cinta marino con texto Anton y separador ✦ cian |
| Kicker | `.sec__kicker` | Etiqueta con línea de 36 px antes del texto |
| Tarjeta experto | `.xcard` | Marco con degradado cian→azul, relación 3:4 |
| Tarjeta video | `.vcard` / `.vframe` | 4:5, botón play cian de 74 px con halo |
| Casos clínicos | `.yt__tile` | Franjas que se expanden al activarse; inactivas en escala de grises con tinte azul |
| Testimonio | `.qitem` | Cita gigante en Anton, flechas y puntos de navegación |
| Cifra | `.stat` | Número Anton enorme, fila de 4 con separadores finos |
| Polaroid | `.pola` | Tarjeta blanca con foto, categoría cian y título |
| Noticias | `.nws__f` | Carrusel infinito de fotos con marco crema |
| Footer | `.footer` | Marino, 4 columnas, palabra gigante al 5 % de opacidad |
| WhatsApp | `.wa-fab` | Círculo verde flotante con pulso |
| Hero de página | `.page-hero` | Marino con halo cian radial, título gigante |

## 7. Efectos de marca

- **Grano de película** sobre toda la página (`body::after`, SVG de ruido, animado). Se desactiva con `prefers-reduced-motion`.
- **Preloader** marino con logo y barra de progreso cian.
- **Textura de periódico** en Noticias, en versión clara (papel) y oscura.
- **Título por palabras** que sube enmascarado (`.w` / `.wi`).
- **Lente del hero**: recorte con `clip-path` sobre las gafas del doctor que muestra un video; al pulsar abre el zoom a pantalla completa.
- **Regla de medidas** en Experto en (marcas de regla con cifras en Anton).
- **Scroll suave** con Lenis y animaciones con GSAP.

## 8. Imágenes y logo

- Logo en `img/`: `logo-azul.webp` (completo), `logo-pildora-azul.webp` (navbar sobre claro), `logo-pildora-blanca.webp` (navbar sobre oscuro), `logo-urosur.png` (sello en el footer, sobre fondo blanco).
- Formato **WebP** para fotos. Fotos de sedes: `sede-lima`, `sede-cusco`, `sede-juliaca`.
- Las fotos se tratan con `object-fit: cover`, esquinas poco redondeadas y, en muchos casos, escala de grises que recupera color al hover.

## 9. Accesibilidad

- Foco visible: `outline: 3px solid var(--c-accent)`.
- Enlace "saltar al contenido" (`.skip`) y clase `.sr-only`.
- Respeta `prefers-reduced-motion` (grano, ticker, pulso de WhatsApp, carrusel de noticias).
- Modo `.no-anim`: alternativa sin animaciones (experto y noticias pasan a flujo normal).
- Contraste: texto blanco/`#eaf2fb` sobre marino y marino sobre arena son seguros. Revisar `#19a9cc` sobre arena para texto pequeño.

## 10. Recomendaciones

1. Convertir en variables los colores sueltos de la sección 2 (`--cyan-600: #19a9cc`, `--navy-940: #0a1c3a`, etc.).
2. Definir tokens de espaciado y de sombra para no repetir los valores a mano.
3. Mover los estilos de la sección Noticias y las reglas móviles añadidas al final del CSS a sus bloques correspondientes.
4. Revisar `--cyan-100` y `--white`, que casi no se usan.
5. Si hay más de un autor, mantener este documento actualizado cuando cambie `:root`.
