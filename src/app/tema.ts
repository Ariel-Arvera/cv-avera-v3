import { Injectable, signal } from '@angular/core';

export interface TemaColor {
  nombre: string;
  claro: string;
  medio: string;
  medio2: string;
  claroRgb: string;
  medioRgb: string;
  /** Color base del fondo; si falta, el azul por defecto. */
  fondo?: string;
}

export const TEMAS: TemaColor[] = [
  { nombre: 'Verde', claro: '#00ff41', medio: '#008000', medio2: '#00b300', claroRgb: '0, 255, 65', medioRgb: '0, 128, 0' },
  { nombre: 'Cian', claro: '#4dd8ff', medio: '#1b9ac8', medio2: '#2bb8e6', claroRgb: '77, 216, 255', medioRgb: '27, 154, 200' },
  { nombre: 'Magenta', claro: '#ff4dd8', medio: '#c81b9a', medio2: '#e62bb8', claroRgb: '255, 77, 216', medioRgb: '200, 27, 154' },
  { nombre: 'Naranja', claro: '#ffb04d', medio: '#c87a1b', medio2: '#e6962b', claroRgb: '255, 176, 77', medioRgb: '200, 122, 27' },
  // Blanco: acentos blancos y bordes gris claro, sobre fondo oscuro (el unico tema que cambia el fondo).
  { nombre: 'Blanco', claro: '#ffffff', medio: '#d9d9d9', medio2: '#f0f0f0', claroRgb: '255, 255, 255', medioRgb: '217, 217, 217', fondo: '#0b0b12' },
  // Negro: bordes y sombras negros; el texto de acento queda en gris muy claro para poder leerse sobre el fondo oscuro.
  { nombre: 'Negro', claro: '#e6e6e6', medio: '#000000', medio2: '#1a1a1a', claroRgb: '230, 230, 230', medioRgb: '0, 0, 0' },
];

const CLAVE = 'tema-anterior';
/** Mismo valor que --bg-color en styles.css. */
const FONDO_POR_DEFECTO = '#000080';

/**
 * Tema de color de la web. En cada carga (F5) se elige al azar uno distinto del anterior; las
 * flechas superiores permiten cambiarlo a mano durante la visita.
 */
@Injectable({ providedIn: 'root' })
export class Tema {
  readonly indice = signal(this.elegirAlAzar());

  constructor() {
    this.recordar();
    this.aplicar();
  }

  siguiente(): void {
    this.fijar(this.indice() + 1);
  }

  anterior(): void {
    this.fijar(this.indice() - 1);
  }

  private fijar(i: number): void {
    this.indice.set((i + TEMAS.length) % TEMAS.length);
    this.recordar();
    this.aplicar();
  }

  /** Elige un tema al azar, distinto del de la carga anterior. */
  private elegirAlAzar(): number {
    let anterior = -1;
    try {
      anterior = Number(localStorage.getItem(CLAVE) ?? -1);
    } catch {
      /* almacenamiento no disponible: puede repetirse */
    }
    const candidatos = TEMAS.map((_, i) => i).filter((i) => i !== anterior);
    return candidatos[Math.floor(Math.random() * candidatos.length)];
  }

  private recordar(): void {
    try {
      localStorage.setItem(CLAVE, String(this.indice()));
    } catch {
      /* se ignora */
    }
  }

  private aplicar(): void {
    const t = TEMAS[this.indice()];
    const s = document.documentElement.style;
    s.setProperty('--c-claro', t.claro);
    s.setProperty('--c-medio', t.medio);
    s.setProperty('--c-medio2', t.medio2);
    s.setProperty('--c-claro-rgb', t.claroRgb);
    s.setProperty('--c-medio-rgb', t.medioRgb);
    s.setProperty('--bg-color', t.fondo ?? FONDO_POR_DEFECTO);
  }
}
