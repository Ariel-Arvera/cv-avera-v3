// Servidor local de pruebas para el build de produccion: entrega las cabeceras definidas en
// customHttp.yml. Solo Node.js nativo. No forma parte del despliegue.
// Uso: node scripts/servir-prod.mjs [puerto]
// Variable CSP_REPORT_ONLY=1 envia la CSP como Content-Security-Policy-Report-Only.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize, resolve, sep } from 'node:path';

const raiz = resolve(process.env.SERVE_DIR ?? 'dist/test-cv-v1/browser');
const puerto = Number(process.argv[2] ?? 4400);
const soloInforme = process.env.CSP_REPORT_ONLY === '1';

// Lector minimo del subconjunto de YAML usado en customHttp.yml (pares key/value).
function cabeceras() {
  const lineas = readFileSync('customHttp.yml', 'utf8').split(/\r?\n/);
  const res = [];
  let clave = null;
  const valorDe = (t) => t.trim().replace(/^(['"])([\s\S]*)\1$/, '$2');
  for (const l of lineas) {
    let m;
    if ((m = l.match(/^\s*-\s*key:\s*(.+)$/))) clave = valorDe(m[1]);
    else if ((m = l.match(/^\s*value:\s*(.+)$/)) && clave) {
      res.push([clave, valorDe(m[1])]);
      clave = null;
    }
  }
  return res;
}

const tipos = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
  '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
};
const hdrs = cabeceras().map(([k, v]) =>
  soloInforme && k === 'Content-Security-Policy' ? ['Content-Security-Policy-Report-Only', v] : [k, v],
);

createServer((req, res) => {
  const url = decodeURIComponent((req.url ?? '/').split('?')[0]);
  let ruta = normalize(join(raiz, url));
  if (!ruta.startsWith(raiz + sep) && ruta !== raiz) {
    res.writeHead(403).end();
    return;
  }
  if (!existsSync(ruta) || statSync(ruta).isDirectory()) ruta = join(raiz, 'index.html');
  const cuerpo = readFileSync(ruta);
  res.writeHead(200, { ...Object.fromEntries(hdrs), 'Content-Type': tipos[extname(ruta)] ?? 'application/octet-stream' });
  res.end(cuerpo);
}).listen(puerto, '127.0.0.1', () => {
  console.log(`Servidor de produccion local en http://127.0.0.1:${puerto}/ (CSP ${soloInforme ? 'Report-Only' : 'efectiva'})`);
});
