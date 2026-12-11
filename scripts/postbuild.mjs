// Pasos posteriores a "npm run build" (produccion): publica los avisos de licencia y valida el resultado.
import { copyFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const salida = 'dist/test-cv-v1';
const publicado = join(salida, 'browser');
const licencias = join(salida, '3rdpartylicenses.txt');

if (!existsSync(publicado)) {
  console.error(`[postbuild] No existe ${publicado}.`);
  process.exit(1);
}
if (existsSync(licencias)) {
  copyFileSync(licencias, join(publicado, '3rdpartylicenses.txt'));
  console.log('[postbuild] 3rdpartylicenses.txt copiado al directorio publicado.');
} else {
  console.error('[postbuild] No se genero 3rdpartylicenses.txt (extractLicenses desactivado?).');
  process.exit(1);
}

const r = spawnSync(process.execPath, ['scripts/validar-build.mjs', publicado], { stdio: 'inherit' });
process.exit(r.status ?? 1);
