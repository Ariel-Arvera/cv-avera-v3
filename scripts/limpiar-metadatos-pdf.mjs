// Neutraliza los metadatos de un PDF sin cambiar la longitud de ningun objeto (el indice de
// referencias cruzadas sigue siendo valido): software generador, fechas y paquete XMP.
// Uso: node scripts/limpiar-metadatos-pdf.mjs ruta/al/archivo.pdf
import { readFileSync, writeFileSync } from 'node:fs';

const ruta = process.argv[2];
if (!ruta) {
  console.error('Uso: node scripts/limpiar-metadatos-pdf.mjs <archivo.pdf>');
  process.exit(2);
}

const texto = readFileSync(ruta).toString('latin1');
let cambios = 0;
const marcar = (original, nuevo) => {
  if (original !== nuevo) cambios++;
  return nuevo;
};

let salida = texto;

// Diccionario Info: cadenas hexadecimales UTF-16 (Creator, Producer) -> espacios
salida = salida.replace(/\/(Creator|Producer|Author|Title|Subject|Keywords)\s*<FEFF([0-9A-Fa-f]*)>/g, (m, k, h) => {
  const resto = h.length - (h.length % 4);
  return marcar(m, `/${k}<FEFF${'0020'.repeat(resto / 4)}${h.slice(resto)}>`);
});
// Cadenas literales
salida = salida.replace(/\/(Creator|Producer|Author|Title|Subject|Keywords)\s*\(([^)]*)\)/g, (m, k, v) =>
  marcar(m, `/${k}(${' '.repeat(v.length)})`),
);
// Fechas del diccionario Info
salida = salida.replace(/\/(CreationDate|ModDate)\s*\(D:[^)]*\)/g, (m, k) => {
  const f = "D:19700101000000+00'00'";
  const largo = m.length - `/${k}()`.length;
  return marcar(m, `/${k}(${f.padEnd(largo, ' ').slice(0, largo)})`);
});

// Paquete XMP: vaciar valores conservando la estructura y la longitud
salida = salida.replace(/<x:xmpmeta[\s\S]*?<\/x:xmpmeta>/g, (xmp) => {
  let x = xmp;
  x = x.replace(/<(pdf:Producer|xmp:CreatorTool|dc:creator|dc:title|dc:description|pdf:Author|pdf:Keywords)>([^<]*)</g, (m, t, v) =>
    marcar(m, `<${t}>${' '.repeat(v.length)}<`),
  );
  x = x.replace(/<(xmp:CreateDate|xmp:ModifyDate|xmp:MetadataDate)>([^<]*)</g, (m, t, v) =>
    marcar(m, `<${t}>${'1970-01-01T00:00:00+00:00'.padEnd(v.length, ' ').slice(0, v.length)}<`),
  );
  return x;
});

if (salida.length !== texto.length) {
  console.error('Error: la longitud cambio; no se escribe el archivo.');
  process.exit(1);
}
writeFileSync(ruta, Buffer.from(salida, 'latin1'));
console.log(`Metadatos neutralizados (${cambios} campos) en ${ruta}`);
