# Brandbook y sistema de diseño: Schratter Erdbau GmbH

Versión 2, diciembre de 2026. Sustituye por completo a la versión 1 (en el historial de git).

- Versión visual: `docs/brandbook/index.html`
- Portada de muestra: `docs/brandbook/startseite-entwurf.html`
- Tokens: `docs/brandbook/tokens.css`
- Qué falla en la web actual: `docs/ui-review.md`

## 1. La idea

**La web se ve como los camiones.**

Schratter ya tiene una identidad que la gente de la zona reconoce en la carretera: cabina blanca, nombre en rojo, plástico antracita y una barra roja con «Ihr Partner am Bau». La versión 1 la ignoró y puso encima un estilo genérico de software. La versión 2 no inventa una marca, traslada la que existe.

Cuando una decisión no esté escrita aquí, la pregunta es: **¿lo rotularían así en un camión?** Un camión lleva el nombre, lo que hace la empresa y el teléfono. No lleva degradados, sombras ni círculos con iconos.

### Para quién

| Quién | Qué busca | Qué debe encontrar |
|---|---|---|
| Constructoras y jefes de obra | ¿Tienen la máquina y la capacidad? | Toneladas y tipo de máquina, y el teléfono |
| Particulares que construyen o reforman | ¿Hacen esto y son de fiar? | Trabajos con foto, empresa familiar desde 1983 |
| Conductores que buscan trabajo | ¿Qué permisos piden? | Puestos y requisitos sin relleno |

La acción principal es siempre **llamar**. La segunda es escribir un correo.

## 2. Logotipo

| Pieza | Uso |
|---|---|
| Rombo + palabra SCHRATTER en rojo + «ERDBAU GmbH» | Logotipo principal: cabecera, documentos. El rombo va a la izquierda |
| Rombo con flecha (Transport), solo | Favicon y avatar |
| Círculo EB (Erdbau) | Solo junto al rombo, en el rótulo completo |
| Barra roja «Ihr Partner am Bau» | Cierre de página, firma de correo, rótulos |

Reglas:

- No escribir SCHRATTER con una tipografía de la web en lugar del logotipo. La cabecera actual lo hace con Montserrat.
- Sobre fondo oscuro, rojo o foto, el logotipo va **en una placa blanca**, como en el lateral del Tieflader. Nunca directamente encima.
- Espacio libre alrededor: como mínimo la altura de la S.
- Ancho mínimo de la palabra: 120 px en pantalla, 30 mm en impresión.
- Sin sombras, contornos añadidos ni cambios de color.

**Pendiente:** en el repositorio solo hay PNG de 349 × 57 px y 100 × 100 px. Hace falta el vector original (preguntar a quien rotula los camiones) o redibujarlo. Hasta entonces, no mostrar la palabra a más de 175 px de ancho ni el rombo a más de 62 px.

## 3. Color

| Nombre | HEX | De dónde sale | Uso |
|---|---|---|---|
| Schratter-Rot | `#B8161A` | Logotipo | Barra, botón principal, enlaces |
| Rot dunkel | `#8C0F13` | | Hover y pressed del rojo |
| Lack | `#FFFFFF` | Cabina | Fondo principal |
| Beton | `#E8E9E7` | Suelo de obra | Fondo alternativo |
| Asphalt | `#575C60` | Parrilla | Texto secundario |
| Anthrazit | `#2A2D30` | Parachoques | Texto, pie |
| Linie | `#C9CCCE` | | Líneas; texto secundario sobre antracita |

### Reglas

1. **El rojo es superficie o acción, no adorno.** Hay una barra roja al abrir la portada y otra fina al cerrar cada página. Entre ambas, solo botones y enlaces.
2. Nada de rosa (`#FCE8EA`) ni otros rojos aclarados.
3. Nunca texto rojo sobre antracita: el contraste es 2,1:1.
4. Una sola superficie oscura por página, el pie.
5. Sin degradados.

### Contraste medido (WCAG AA pide 4,5:1)

| Texto | Fondo | Ratio |
|---|---|---|
| Blanco | Rot | 6,6 |
| Rot | Beton | 5,4 |
| Asphalt | Blanco | 6,8 |
| Asphalt | Beton | 5,6 |
| Anthrazit | Blanco | 13,9 |
| Linie | Anthrazit | 8,6 |

Errores de formulario: texto en Rot con una frase que diga qué corregir. No depender solo del color.

## 4. Tipografía

**Una sola familia: Archivo** (Google Fonts, variable, licencia abierta). Es una grotesca robusta y cómoda para leer. Siempre en ancho normal, también en los titulares: la versión ensanchada queda reservada al logotipo. Sustituye a Montserrat + Inter.

| Estilo | Tamaño (móvil a escritorio) | Peso / ancho | Interlínea |
|---|---|---|---|
| Display (H1 de portada) | 30 a 46 px | 700 / 100 % | 1,1 |
| H1 interior y H2 | 24 a 34 px | 700 / 100 % | 1,1 |
| H3 | 20 a 24 px | 700 / 100 % | 1,25 |
| Entradilla | 18 a 20 px | 400 / 100 % | 1,45 |
| Texto | 17 px | 400 / 100 % | 1,55 |
| Pequeño | 15 px | 400 / 100 % | 1,5 |

Reglas:

- Todo alineado a la izquierda. Única excepción: el lema de la barra final, a la derecha.
- Máximo 65 caracteres por línea.
- Sin mayúsculas sostenidas en títulos ni etiquetas. Solo el logotipo va en mayúsculas.
- La cursiva se reserva para «Ihr Partner am Bau», como en el rótulo original.
- Cifras tabulares en datos técnicos. Unidad correcta: `8,5 t`, con espacio y coma decimal, no `8,5to`.

## 5. Espacio y retícula

- Contenido hasta 1312 px, 12 columnas, 24 px de separación.
- Margen lateral fluido de 20 a 64 px; aire entre secciones de 64 a 120 px.
- Múltiplos de 4 px dentro de los componentes.
- Radio único: **2 px** en botones, campos y fotos. Las barras no llevan radio.
- **Sin sombras.** La separación se hace con espacio, cambio de fondo o una línea.
- Dos secciones seguidas no repiten estructura. Tres rejillas de tarjetas seguidas es el fallo principal de la versión 1.

## 6. Fotografía

La foto real es lo mejor que tiene Schratter y se muestra **limpia: sin velos, degradados ni texto encima**. El texto va al lado o debajo.

Una foto sirve si:

- se reconoce la máquina o el trabajo a primera vista;
- a ser posible se ve SCHRATTER en el vehículo;
- hay contexto: monte, casa, obra;
- el horizonte está recto;
- mide al menos 1600 px de ancho para cabecera y 1000 px para el resto.

No sirve si tiene fecha impresa, cubos de basura en primer plano o está girada. Cada foto lleva un pie que dice qué se ve, y un `alt` que lo describe.

### Asignación

| Lugar | Foto | Motivo |
|---|---|---|
| Cabecera de portada | `Tieflader nutzlast 23to.jpeg` | Transporte y excavadora en una imagen, logotipo visible, montañas, 2048 px |
| Transport | `schotter-lieferung.jpg` | Tres cabinas rotuladas |
| Erdbau, Kelleraushub | `Baustelle17.jpeg` | Se ve una obra real con tres máquinas |
| Außenanlagen | `Baustelle8.jpeg`, recortada | Muro y escalones; cortar la fecha y los cubos |
| Betrieb | `Family.jpg` | Es el patio con la flota; no describirla como «familia» |

Retirar `kipper-transport.jpg` (está girada). Cambiar las fotos de Kelleraushub y Außenanlagen actuales: muestran una miniexcavadora en un jardín y otra sobre un remolque.

**Sesión que conviene encargar:** Petra y Manfred Zerner, el equipo, y una obra en marcha. Hoy no hay ningún retrato y es lo que más confianza daría.

## 7. Componentes

### Cabecera
Blanca, 80 px (68 en móvil). Logotipo a la izquierda, navegación, y a la derecha el teléfono en un botón rojo. La página actual lleva una línea roja de 3 px y `aria-current="page"`. «Home» va primero, aunque el logotipo también lleve a la portada. En móvil, un botón con la palabra «Menü».

### Barra roja
El elemento propio de la marca. Va de borde a borde, plana. En portada lleva el H1 y las acciones, justo debajo de la foto. Al final de cada página, fina, lleva el lema. En páginas interiores no se repite arriba: allí el H1 va en antracita sobre blanco.

### Botones
48 px de alto mínimo, peso 700, radio 2 px, sin iconos ni flechas.

| Tipo | Aspecto | Uso |
|---|---|---|
| Principal | Rojo, texto blanco | Uno por zona |
| Sobre rojo | Blanco, texto antracita | Acción principal en la barra |
| Línea | Contorno de 1,5 px | Acción secundaria |

El texto dice lo que ocurre: «Jetzt anrufen», «Anfrage per E-Mail». No usar «Angebot anfordern» si no lleva a un formulario.

### Lista de servicios
Dos columnas, **Transport** y **Erdbau**, que son las dos mitades del negocio y del logotipo. Cada una: una foto, un título y filas separadas por líneas. A la derecha de la fila, el dato técnico si existe. Sustituye a las tarjetas oscuras con icono.

### Recorrido de obra en 3D (`Story`)
El momento principal de la web. Va en la portada, después de la barra roja, y avanza con el scroll: llega el Tieflader y baja la excavadora, excava, carga el Kipper. Solo aparece una vez en toda la web. El texto va arriba, sobre fondo despejado; ninguna máquina lo tapa. Sin WebGL queda el texto.

### Selector de maquinaria en 3D (`MachinePicker`)
En `/fuhrpark` y en la portada. Siete máquinas en blanco, rojo y antracita, sin marcas de fabricante. Entran rodando, se giran arrastrando o con las flechas y hacen su trabajo al pulsar el botón. Sin figuras humanas ni textos de ayuda sobre la escena. Siempre lleva el botón «Echte Fotos»: el modelo ayuda a elegir, la foto demuestra lo que hay. Sin WebGL se ve la foto.

Los modelos están hechos en código (`src/three/machines.ts`), en metros. Las medidas son aproximadas. Una máquina nueva se añade allí y en `modelMachines` de `src/content/fleet.ts`.

### Servicios (`ServiceExplorer`)
Lista grande sobre antracita con una foto al lado. La foto cambia con el servicio señalado; en el móvil, con el que pasa por el centro.

### Cinta de fotos (`PhotoStrip`)
De borde a borde, se desliza con el dedo o con los botones. Solo en la portada; no avanza sola.

### Fuhrpark
Una fila por máquina distinta, sin duplicados: miniatura ampliable, nombre, para qué sirve y, a la derecha, peso o carga útil.

### Fotos de obra
Retícula de 7 + 5 columnas, alternada. Al pulsar se amplía; debe ser un `<button>` y funcionar con teclado. Sin zoom al pasar el ratón.

### Formulario (si se activa)
Hoy no existe; hace falta un servicio que envíe el mensaje de verdad.
Campos de 48 px, etiqueta siempre visible encima, borde Asphalt. Pedir nombre, teléfono o correo, lugar de la obra y mensaje. Si falla, decir qué hacer y mostrar el teléfono.

### Pie de página
Antracita y sobrio. Logotipo en placa blanca, y tres columnas a tamaño de texto normal: Kontakt, Adresse, Seiten. Debajo, enlaces legales y redes; al final, la barra fina con el lema. El teléfono no se agranda: ya está en la cabecera, en la barra roja y en la barra fija del móvil.

### Barra de llamada en móvil
Fija abajo: «Jetzt anrufen» (dos tercios) y «E-Mail» (un tercio).

### Iconos
Por defecto, ninguno. Solo para controles que lo necesitan (cerrar, anterior, siguiente), con `aria-label`.

### Foco y movimiento
Foco: contorno de 3 px, antracita sobre claro y blanco sobre oscuro. 

El movimiento imita a las máquinas: avanza, gira, levanta y descarga. No hay bloques que aparecen flotando.

1. **Una entrada por visita:** la barra roja llega desde la izquierda al abrir la portada, menos de 1,2 s.
2. **El scroll mueve la obra:** solo en el recorrido 3D. Hacia atrás, retrocede.
3. **Lo demás responde a una acción:** elegir, girar, señalar, deslizar. Botones y enlaces, 150 ms.
4. Nada se repite en bucle ni avanza solo.
5. Con `prefers-reduced-motion`, todo queda quieto y completo: escena fija y los tres pasos a la vista.

## 8. Voz

Alemán de Austria, trato de «Sie», frases cortas. Se dice qué se hace, con qué y dónde.

| No | Sí |
|---|---|
| Ihr verlässlicher Partner in der Obersteiermark | In der Obersteiermark, seit 1983 |
| Moderne Maschinen für jeden Einsatz | Bagger von 1,8 bis 23 t |
| Mit frischem Elan und unternehmerischem Weitblick | Seit 2010 führen Petra und Manfred Zerner den Betrieb |
| Zuverlässigkeit ist unser Markenzeichen | Was ausgemacht ist, das hält |
| Karriere bei Schratter Erdbau | Wir suchen Fahrer/innen |

- Palabras vetadas: professionell, modern, kompetent, renommiert, leistungsstark, höchste Qualität.
- Cada dato aparece una vez por página. Hoy los «40 años» salen cinco veces en Über uns.
- Ninguna cifra, plazo o garantía que el cliente no haya confirmado.
- Los textos se guardan en `src/content/`, preparados para la versión en inglés prevista.

## 9. Páginas

| Ruta | Estructura |
|---|---|
| `/` | Foto, barra roja, recorrido 3D, servicios, selector 3D, cinta de fotos, empresa, empleo |
| `/leistungen` | H1 e intro, bloque Transport y bloque Erdbau; cada servicio con foto propia, qué incluye y con qué máquina |
| `/fuhrpark` | H1, selector 3D, tablas por categoría |
| `/galerie` (menú: Baustellen) | Obras primero, máquinas después; filtros solo si aportan |
| `/ueber-uns` (menú: Betrieb) | Historia en texto con 1983 y 2010, foto del equipo. Sin cifras repetidas ni tarjetas de valores |
| `/jobs` | Puestos con requisitos y condiciones; la presentación de la empresa, una sola vez |
| `/kontakt` | Teléfono (tamaño H3), persona de contacto, correo, dirección y enlace a la ruta en Google Maps. Sin mapa incrustado: así no se envían datos a Google |
| `/impressum`, `/datenschutz` | Texto a una columna, máximo 65 caracteres |

Se conservan las URL para no perder posicionamiento; solo cambian los nombres del menú.

## 10. Implementación

El proyecto usa **Tailwind v4**, que no lee `tailwind.config.ts` si no se enlaza con `@config`. Por eso los tamaños de la versión 1 nunca se aplicaron.

- Definir los tokens en `@theme`, dentro de `src/app/globals.css`, y **borrar `tailwind.config.ts`**.
- **No arreglarlo añadiendo `@config`:** ese archivo redefine `4` como `4px`, y clases como `px-4` pasarían de 16 a 4 px en toda la web.
- Cargar Archivo con `next/font/google` y el eje `wdth`: `Archivo({ subsets: ["latin"], axes: ["wdth"] })`.

```css
@theme {
  --color-rot: #B8161A;
  --color-rot-dunkel: #8C0F13;
  --color-beton: #E8E9E7;
  --color-asphalt: #575C60;
  --color-anthrazit: #2A2D30;
  --color-linie: #C9CCCE;

  --text-display: clamp(2.125rem, 1.2rem + 3.6vw, 4rem);
  --text-h2: clamp(1.75rem, 1.35rem + 1.6vw, 2.625rem);
  --text-h3: clamp(1.25rem, 1.15rem + .4vw, 1.5rem);
  --text-lead: clamp(1.125rem, 1.08rem + .2vw, 1.25rem);

  --radius-schratter: 2px;
}
```

Los nombres de foto, en minúsculas y sin espacios, comas ni «ü»: Next.js no sirve algunas de ellas en producción.

## 11. Control antes de publicar

- [ ] El teléfono se ve sin desplazarse, en móvil y escritorio.
- [ ] Los H1 y H2 tienen el tamaño del apartado 4, medido en el navegador.
- [ ] No hay desplazamiento horizontal a 360 px.
- [ ] Ninguna foto lleva velo o texto encima.
- [ ] El recorrido y el selector 3D funcionan con ratón, dedo y teclado, y hay alternativa sin WebGL.
- [ ] Nada se mueve en bucle; con movimiento reducido no se pierde contenido.
- [ ] No hay sombras (salvo dentro de las escenas 3D), degradados, círculos con icono ni flechas en botones.
- [ ] Rojo solo en barras, botones y enlaces.
- [ ] Todo funciona con teclado y el foco se ve.
- [ ] Cada cifra coincide en todas las páginas y está confirmada.
