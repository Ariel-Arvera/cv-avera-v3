// Validacion local del contenido publicado. Solo Node.js nativo, sin dependencias.
// Uso: node scripts/validar-build.mjs [directorio]   (por defecto dist/test-cv-v1/browser)
// Termina con codigo 1 si encuentra incumplimientos criticos.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname, basename, relative, resolve } from 'node:path';

const raiz = resolve(process.argv[2] ?? 'dist/test-cv-v1/browser');
if (!existsSync(raiz)) {
  console.error(`[validar-build] No existe el directorio: ${raiz}`);
  process.exit(1);
}

const EXT_PROHIBIDAS = new Set([
  '.map', '.ts', '.tsx', '.scss', '.sass', '.less', '.env', '.bak', '.orig', '.tmp', '.log',
  '.pem', '.key', '.p12', '.pfx', '.crt', '.cer', '.zip', '.gz', '.tar', '.7z', '.sql', '.sqlite',
  '.yml', '.yaml', '.sh', '.ps1', '.bat', '.cmd', '.psd', '.ai', '.xcf',
]);
const NOMBRES_PROHIBIDOS = [
  /^\.env/i, /^\.git/i, /^\.npmrc$/i, /^package(-lock)?\.json$/i, /^angular\.json$/i, /^tsconfig.*\.json$/i,
  /^claude\.md$/i, /^readme\.md$/i, /^auditoria_/i, /^analisis_/i, /\.spec\./i, /\.test\./i, /^thumbs\.db$/i,
  /^\.ds_store$/i, /^customhttp\.yml$/i, /^amplify\.yml$/i,
];
const EXT_TEXTO = new Set(['.js', '.mjs', '.css', '.html', '.json', '.txt', '.svg', '.xml', '.webmanifest', '.md']);
// Archivos de licencia que si se permiten.
const PERMITIDOS = [/^3rdpartylicenses\.txt$/i, /licen[cs]e.*\.(md|txt)$/i];

const PATRONES_SECRETOS = [
  ['clave de acceso AWS', /\bAKIA[0-9A-Z]{16}\b/],
  ['clave privada', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['token de GitHub', /\bgh[pousr]_[A-Za-z0-9]{30,}\b/],
  ['token de Slack', /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/],
  ['asignacion de credencial', /\b(?:api[_-]?key|secret|passwd|password|access[_-]?token|auth[_-]?token)\b["']?\s*[:=]\s*["'][^"'\s]{8,}["']/i],
  ['cabecera Authorization', /Authorization["']?\s*[:=]\s*["'](?:Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{10,}/i],
];
const PATRONES_ENTORNO = [
  ['ruta local de Windows', /\b[A-Za-z]:\\(?:Users|Windows|Program Files|01_WorkSpaces)\\/],
  ['ruta local de usuario', /\/(?:Users|home)\/[A-Za-z0-9._-]+\//],
  ['IP privada', /\b(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b/],
];

const criticos = [];
const avisos = [];
let totalBytes = 0;
let analizados = 0;

function recorrer(dir) {
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    const st = statSync(ruta);
    if (st.isDirectory()) {
      recorrer(ruta);
    } else {
      analizar(ruta, st.size);
    }
  }
}

function analizar(ruta, tam) {
  const rel = relative(raiz, ruta).replaceAll('\\', '/');
  const nombre = basename(ruta);
  const ext = extname(nombre).toLowerCase();
  totalBytes += tam;
  analizados++;

  const permitido = PERMITIDOS.some((p) => p.test(nombre));
  if (!permitido) {
    if (EXT_PROHIBIDAS.has(ext)) criticos.push(`${rel}: extension prohibida (${ext})`);
    if (NOMBRES_PROHIBIDOS.some((p) => p.test(nombre))) criticos.push(`${rel}: nombre de archivo prohibido`);
  }

  if (EXT_TEXTO.has(ext)) {
    const texto = readFileSync(ruta, 'utf8');
    if (/sourceMappingURL\s*=|sourceURL\s*=/.test(texto)) criticos.push(`${rel}: referencia a source map`);
    for (const [etiqueta, re] of PATRONES_SECRETOS) {
      if (re.test(texto)) criticos.push(`${rel}: posible secreto (${etiqueta})`);
    }
    for (const [etiqueta, re] of PATRONES_ENTORNO) {
      // Los datos de ruta de los SVG contienen numeros que imitan una IP.
      if (ext === '.svg' && etiqueta === 'IP privada') continue;
      if (re.test(texto)) criticos.push(`${rel}: dato de entorno (${etiqueta})`);
    }
    if (ext === '.html') {
      if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(texto)) avisos.push(`${rel}: script en linea (incompatible con CSP sin hash)`);
      if (/\son[a-z]+\s*=\s*["']/i.test(texto)) avisos.push(`${rel}: manejador de eventos en linea`);
      if (/<style[\s>]/i.test(texto)) avisos.push(`${rel}: bloque <style> en linea`);
    }
    if (ext === '.js' && /\bdebugger\b/.test(texto)) avisos.push(`${rel}: sentencia debugger`);
  }

  const buf = ext === '.png' || ext === '.pdf' || ext === '.jpg' || ext === '.jpeg' ? readFileSync(ruta) : null;
  if (buf) revisarMetadatos(rel, ext, buf);
}

function revisarMetadatos(rel, ext, buf) {
  if (ext === '.png') {
    let i = 8;
    while (i + 12 <= buf.length) {
      const largo = buf.readUInt32BE(i);
      const tipo = buf.toString('latin1', i + 4, i + 8);
      if (['tEXt', 'iTXt', 'zTXt', 'eXIf', 'tIME'].includes(tipo)) avisos.push(`${rel}: metadatos PNG (${tipo})`);
      i += 12 + largo;
    }
  } else if (ext === '.jpg' || ext === '.jpeg') {
    const t = buf.toString('latin1', 0, Math.min(buf.length, 65536));
    if (/Exif\0\0|http:\/\/ns\.adobe\.com\/xap/.test(t)) avisos.push(`${rel}: metadatos EXIF/XMP en JPEG`);
  } else if (ext === '.pdf') {
    const t = buf.toString('latin1');
    const campos = [...t.matchAll(/\/(Creator|Producer|Author|Title)\s*<FEFF([0-9A-Fa-f]*)>/g)]
      .filter((m) => /[^0\s]/.test(m[2].replace(/0020/g, '')));
    if (campos.length) avisos.push(`${rel}: metadatos de documento en el diccionario Info (${campos.map((m) => m[1]).join(', ')})`);
    if (/<pdf:Producer>\s*[^<\s][^<]*</.test(t) || /<xmp:CreatorTool>\s*[^<\s][^<]*</.test(t)) avisos.push(`${rel}: metadatos XMP con software generador`);
    if (/\/CreationDate\s*\(D:(?!1970)/.test(t)) avisos.push(`${rel}: fecha de creacion en el diccionario Info`);
  }
}

recorrer(raiz);

// Archivos imprescindibles
const publicados = readdirSync(raiz);
if (!publicados.includes('index.html')) criticos.push('falta index.html');
if (!publicados.some((n) => /^main-.*\.js$/.test(n))) criticos.push('falta el bundle principal');
if (!publicados.includes('3rdpartylicenses.txt')) criticos.push('falta 3rdpartylicenses.txt dentro del directorio publicado');

const kb = (totalBytes / 1024).toFixed(1);
console.log(`[validar-build] Directorio: ${raiz}`);
console.log(`[validar-build] Archivos analizados: ${analizados} | Tamano total: ${kb} KB`);
for (const a of avisos) console.log(`  AVISO    ${a}`);
for (const c of criticos) console.log(`  CRITICO  ${c}`);
if (criticos.length) {
  console.error(`[validar-build] FALLO: ${criticos.length} incumplimiento(s) critico(s).`);
  process.exit(1);
}
console.log(`[validar-build] OK (${avisos.length} aviso(s), 0 criticos).`);
