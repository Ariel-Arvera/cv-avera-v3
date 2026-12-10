# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Comandos

- `npm start` (`ng serve`): servidor de desarrollo (puerto 4200 por defecto; en las pruebas se uso 4300).
- `npm run build` (`ng build`): build de produccion en `dist/test-cv-v1/browser`. Verificar siempre con un build tras cambios.
- `npm test` (`ng test`): tests unitarios. No hay tests escritos.
- Sin linter configurado; Prettier (`.prettierrc`) es el unico formateador.

## Que es

CV de una sola pagina en Angular 22 (standalone components, signals, sin router en uso, sin dependencias de UI). Estetica consola/matrix: cuadricula animada sobre degradado azul, paneles con borde, sombra solida y efectos glitch. Todo el texto de la interfaz esta en espanol; el codigo y los comentarios no usan acentos ni emojis.

## Arquitectura

**Scroll por pasos (no scroll real).** `src/app/scroll-state.ts` (`ScrollState`) convierte la rueda, teclado y toques en un indice `stage()`; `.scroll-space` solo da altura al documento. Cada paso muestra un panel distinto en la misma celda de grid de `.stage` (`app.css`: `.stage > * { grid-area: 1 / 1 }`) y los demas se ocultan con transiciones. Pasos: 0 inicio, 1 perfil (+ botonera), 2 competencias, 3 experiencia, 4 formacion, 5 contactos (+ disponibilidad + "mas sobre mi"). El paso 1 es obligatorio tras el inicio: `onScroll()` limita al final del paso 1 hasta que pasa `FIRST_STAGE_DWELL_MS` o se usa `goTo` (botonera/indice). Los componentes deciden su visibilidad leyendo `scroll.stage()`.

**Componentes sueltos de `app.ts`** (cada uno es un directorio en `src/app/` con ts/html/css): paneles del `.stage`, mas elementos fijos fuera del stage que reaccionan al paso actual: `inicio` (titulo que pasa a la esquina), `citas` (citas rotativas bajo el titulo), `foto-perfil` y `descargar-cv` (siguen a la foto hasta la esquina), `indice` (puntos laterales), `selector-tema`, `aviso-bloqueo`. `web-controllers` esta en el codigo pero no se renderiza.

**Servicios compartidos:** `PerfilLayout` (`perfil-layout.ts`) publica `inicioHeight`/`resumenHeight` para posicionar citas y foto; `Tema` (`tema.ts`) rota el color por mes y permite cambiarlo a mano; `ProteccionDevtools` (`proteccion-devtools.ts`) bloquea F12, atajos de inspeccion y clic derecho y activa el aviso con calaveras.

**Tema de color.** Los colores cian no estan en los componentes: todos los CSS usan las variables `--c-claro`, `--c-medio`, `--c-medio2`, `--c-claro-rgb`, `--c-medio-rgb` (definidas en `:root` de `src/styles.css`). `Tema` las sobrescribe en `document.documentElement.style`. Para colores nuevos usar esas variables, no hex literales. El naranja (`--texto-naranja`, empresas e iconos de contactos) es fijo y no depende del tema. Diciembre = cian (`DESFASE_MES` en `tema.ts`); la eleccion manual se guarda en `localStorage` hasta que cambie el mes.

**Efectos globales en `src/styles.css`**: cada panel tiene `::after` (pulso + esquinas) y `::before` (glitch de borde), mas una animacion `glitch-sombra` en el propio elemento coordinada con el glitch del borde (mismas duraciones y desfases por componente). Un componente nuevo con borde debe anadirse a esas listas de selectores. Fondo, cuadricula y variables `--grid-*` tambien viven ahi.

## Reglas de rendimiento y animacion

Animar solo `transform` y `opacity` (mas bursts cortos de `clip-path`/`box-shadow` en el glitch). No animar `width`/`height`/`top`/`left`: ya hubo problemas de fps; los efectos de ensanchado se hacen con capas escaladas. Easing compartido `cubic-bezier(0.22, 1, 0.36, 1)`; entradas con retraso (~0.25-0.65 s) y salidas rapidas (~0.2 s) para evitar solapes al volver de un paso. No se usan reglas `prefers-reduced-motion` a proposito (se eliminaron por peticion). Los iconos SVG de `public/icons/` se pintan con CSS mask y `background` para poder colorearlos.

## Assets y contenido

`public/`: `cv/Ariel_Vera_CV.pdf` (descarga real), `perfil.jpg` (extraida del PDF), `head.png` (tarjeta de disponibilidad y favicon), `icons/`. No se descargan fuentes web ni librerias externas; solo fuentes del sistema (Segoe UI para el nombre, Consolas en las citas). Pendientes conocidos: enlaces de GitHub e Instagram en contactos ("link pendiente").
