import { Component, effect, inject, signal } from '@angular/core';
import { ProteccionDevtools } from '../proteccion-devtools';

/** Calavera pixelada de 10x10 ('X' = pixel relleno). */
const CALAVERA = [
  '..XXXXXX..',
  '.XXXXXXXX.',
  'XXXXXXXXXX',
  'XX..XX..XX',
  'XX..XX..XX',
  'XXXXXXXXXX',
  '.XXX..XXX.',
  '..XXXXXX..',
  '..X.XX.X..',
  '..X.XX.X..',
];

/** Calavera pirata: parche en el ojo izquierdo y huesos cruzados debajo (10x15). */
const CALAVERA_PIRATA = [
  '..XXXXXX..',
  '.XXXXXXXX.',
  'XXXXXXXXXX',
  'XXXXXX..XX',
  'XXXXXX..XX',
  'XXXXXXXXXX',
  '.XXX..XXX.',
  '..XXXXXX..',
  '..X.XX.X..',
  '..X.XX.X..',
  'XX......XX',
  '..XX..XX..',
  '....XX....',
  '..XX..XX..',
  'XX......XX',
];

/** Convierte la rejilla en un unico path de cuadrados 1x1 (un SVG ligero). */
function trazado(filas: string[]): string {
  let d = '';
  filas.forEach((fila, y) => {
    [...fila].forEach((c, x) => {
      if (c === 'X') {
        d += `M${x} ${y}h1v1h-1z`;
      }
    });
  });
  return d;
}

interface Calavera {
  id: number;
  d: string;
  alto: number;
  x: number;
  y: number;
  tam: number;
  giro: number;
  opacidad: number;
  retraso: number;
}

const CANTIDAD = 16;
const FORMAS = [
  { d: trazado(CALAVERA), alto: 10 },
  { d: trazado(CALAVERA_PIRATA), alto: 15 },
];

/** Aviso flotante, centrado en pantalla, cuando se intenta inspeccionar el codigo. */
@Component({
  selector: 'app-aviso-bloqueo',
  templateUrl: './aviso-bloqueo.html',
  styleUrl: './aviso-bloqueo.css',
})
export class AvisoBloqueo {
  protected readonly proteccion = inject(ProteccionDevtools);
  protected readonly mensaje = 'Acción no permitida, si quieres conocer más ¡contáctame!';
  protected readonly calaveras = signal<Calavera[]>([]);

  constructor() {
    // Cada vez que aparece el aviso, las calaveras se reparten en posiciones nuevas al azar.
    effect(() => {
      if (this.proteccion.aviso()) {
        this.calaveras.set(this.generar());
      }
    });
  }

  private generar(): Calavera[] {
    return Array.from({ length: CANTIDAD }, (_, id) => {
      const forma = FORMAS[Math.random() < 0.4 ? 1 : 0];
      return {
        id,
        d: forma.d,
        alto: forma.alto,
        x: Math.random() * 94,
        y: Math.random() * 90,
        tam: 28 + Math.random() * 40,
        giro: Math.round((Math.random() - 0.5) * 50),
        opacidad: 0.35 + Math.random() * 0.55,
        retraso: Math.random() * 0.6,
      };
    });
  }
}
