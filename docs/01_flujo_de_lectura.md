# Flujo de lectura tecnica

CV de una sola pagina en Angular 22 (componentes standalone, signals, sin router en uso). Sin backend ni dependencias de interfaz.

## Orden de lectura recomendado

| # | Archivo | Proposito |
|---|---|---|
| 1 | `package.json`, `angular.json` | Scripts (`build` ejecuta `postbuild`), configuracion de produccion y desarrollo |
| 2 | `src/main.ts`, `src/app/app.config.ts` | Arranque de la aplicacion |
| 3 | `src/app/app.ts`, `src/app/app.html` | Composicion: paneles del `.stage` y elementos fijos |
| 4 | `src/app/scroll-state.ts` | Scroll por pasos (`stage()`): determina que panel se muestra |
| 5 | `src/app/tema.ts` | Temas de color (variables CSS `--c-*`, `--texto-naranja`, `--comp-rgb`) |
| 6 | `src/app/perfil-layout.ts` | Alturas compartidas para colocar titulo, citas y foto |
| 7 | `src/styles.css` | Variables globales, fondo, cuadricula, efectos de borde y reglas de telefono |
| 8 | `src/app/inicio`, `citas`, `foto-perfil`, `descargar-cv`, `indice`, `selector-tema`, `siguiente` | Elementos fijos que reaccionan al paso actual |
| 9 | `src/app/resumen-perfil`, `botonera`, `competencias-tecnicas`, `experiencia-profesional`, `formacion-academica`, `contactos`, `disponibilidad`, `mas-sobre-mi` | Paneles del CV (uno por paso) |
| 10 | `src/app/perfil-modal`, `hero-datos`, `hero-foto`, `hero-skills`, `perfil-modal-estado.ts` | Modal de perfil (clic en la foto) |
| 11 | `src/app/proteccion-devtools.ts`, `src/app/aviso-bloqueo` | Barrera disuasoria de DevTools y su aviso |

## Pasos del scroll

0 inicio, 1 perfil, 2 competencias, 3 experiencia, 4 formacion, 5 contactos.

## Compilacion y publicacion

- `npm run build`: compila (produccion por defecto) y ejecuta `scripts/postbuild.mjs`, que copia `3rdpartylicenses.txt` a la carpeta publicada y valida el resultado con `scripts/validar-build.mjs`. Una validacion con incumplimientos criticos hace fallar el build.
- Directorio publicado: `dist/test-cv-v1/browser`.
- `npm run serve:prod`: sirve ese directorio en local con las cabeceras de `customHttp.yml` (`CSP_REPORT_ONLY=1` envia la CSP en modo informe).
- `customHttp.yml`: cabeceras de seguridad para AWS Amplify Hosting.
- `scripts/limpiar-metadatos-pdf.mjs`: neutraliza los metadatos de un PDF sin cambiar su longitud.

## Convenciones

- Texto de la interfaz en espanol; codigo y comentarios sin acentos ni emojis.
- Colores solo mediante las variables CSS del tema, no hex literales.
- Animar solo `transform` y `opacity`; sin fuentes web ni librerias externas.
- `public/` se copia completo al resultado de compilacion: no colocar ahi nada que no deba ser publico.
- La documentacion interna y las auditorias van en `docs/interno/` (excluida de Git).
