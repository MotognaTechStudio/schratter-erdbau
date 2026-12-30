# Revisión de UI: schratter-erdbau.at

> Describe la versión anterior de la web. El rediseño está en la rama `redesign-brandbook-v2`.

Diciembre de 2026. Revisadas las 7 páginas principales en local a 1440 y 390 px, más el código. Las páginas legales solo se han leído en el código. La solución a cada punto está en `master-doc.md`.

## Conclusión

El aspecto «vibe coded» tiene dos causas. Una es un fallo técnico: **la tipografía diseñada nunca llegó a aplicarse**. La otra es de dirección: la web usa un kit genérico de tarjetas e iconos y esconde lo que hace reconocible a Schratter, sus camiones y sus obras.

## Grave

**1. Los títulos miden 16 px, igual que el texto.**
Medido en el navegador, H1 y H2 salen a 16 px y peso 400 en todas las páginas, en vez de 52 px y 36 px. El proyecto usa Tailwind v4 y `globals.css` no enlaza `tailwind.config.ts`, así que clases como `text-h1` o `text-h2` no existen. No conviene enlazarlo sin más: ese archivo también redefine los espacios y encogería los márgenes a la cuarta parte.

**2. La foto de portada está casi negra.**
Un degradado del 100 al 60 % de negro tapa los camiones (`src/app/page.tsx`). Lo mismo en las tarjetas de servicios, con velos del 60 al 93 %.

**3. «Angebot anfordern» no permite pedir un presupuesto.**
El botón más repetido lleva a `/kontakt`, donde no hay formulario y media página está vacía. `ContactForm.tsx` existe pero ninguna página lo usa, y la descripción de la página sigue prometiendo un formulario.

**4. La portada se desborda en móvil.**
A 390 px la página mide 447 px de ancho: «Familienunternehmen» se corta y todo se puede arrastrar de lado.

**5. Google Maps se carga sin pedir permiso.**
Está en portada y en contacto, envía datos a Google al abrir la página, y la Datenschutzerklärung no lo menciona. Conviene resolverlo y consultarlo con quien lleve la parte legal.

**5b. Cuatro fotos no cargan en la compilación de producción** (probada en local; conviene mirarlo en la web publicada). Su nombre lleva coma o «ü» y el optimizador de imágenes responde con error 400: Radbagger 8,5 t, Minibagger 1,8 t, Klein Transporte y Rüttelplatte.

## Importante

**6. Tres rejillas de tarjetas seguidas en portada.** Servicios, flota y galería tienen la misma estructura, así que nada destaca.

**7. Círculos rosas con icono por todas partes.** Son la marca más clara de plantilla. El mismo check significa «desde 1983», «precisión» y «regional». En portada, el correo lleva una flecha.

**8. El logotipo no se usa.** La cabecera escribe SCHRATTER en Montserrat negro. El logotipo rojo está en el repositorio y no aparece en ninguna página.

**9. Datos que se contradicen o confunden.**
- Tieflader: «bis zu 14to» en Leistungen, 23 t en Fuhrpark.
- La página de flota anuncia «8 LKW», pero cuenta fichas: hay dos «Kipper mit Kran», dos «Tieflader» y un remolque ligero.

**10. Fotos que no muestran lo que dicen.** Kelleraushub es una miniexcavadora en un jardín; Außenanlagen, otra sobre un remolque. `kipper-transport.jpg` está girada unos 45 grados. La foto descrita como «Familie» es el aparcamiento de camiones.

**11. Dirección sin retrato.** En lugar de foto hay un icono gris de usuario, justo donde se debería generar confianza.

**12. Textos de relleno.** «Moderne Maschinen für jeden Einsatz», «mit frischem Elan und unternehmerischem Weitblick». En Jobs, el mismo párrafo de empresa sale tres veces y una cuarta casi igual al final.

## Menor

**13.** El menú no marca la página actual, pese a que el brandbook anterior lo pedía.
**14.** Las fotos de Fuhrpark se abren con un `div`: no funcionan con teclado. El botón del menú móvil no anuncia si está abierto (`aria-expanded`).
**15.** Las fotos de galería en portada se amplían al pasar el ratón, pero no se pueden pulsar.
**16.** Rojo sobre negro en los enlaces del pie (hover) y en las cifras de Fuhrpark: contraste 3,1:1, por debajo del 4,5:1 exigible a ese tamaño.
**17.** Tres alineaciones mezcladas. En «Unsere Werte» el título está centrado y el subtítulo no.
**18.** En la portada de escritorio, el texto principal no se alinea con el logotipo: empieza 232 px más a la derecha.
**19.** «14to» no es la abreviatura correcta; es «14 t».
**20.** El brandbook anterior pedía versión en inglés. No existe.

## Qué se conserva

Las URL, los contenidos separados en `src/content/`, la galería ampliable, el `tel:` en todos los teléfonos y las fotos, que son buenas y auténticas.

## Preguntas para el cliente

1. ¿Tieflader de 14 o de 23 t? Parecen dos vehículos distintos.
2. ¿Cuántos vehículos y máquinas hay en realidad?
3. ¿Quién tiene el logotipo en vector?
4. ¿Quieren formulario o prefieren solo llamadas y correo?
5. ¿Sigue activo el teléfono fijo rotulado en las puertas de los camiones?
