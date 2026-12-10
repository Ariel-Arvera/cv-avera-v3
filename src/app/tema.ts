import { Injectable, signal } from '@angular/core';

export interface TemaColor {
  nombre: string;
  claro: string;
  medio: string;
  medio2: string;
  claroRgb: string;
  medioRgb: string;
}

export const TEMAS: TemaColor[] = [
  { nombre: 'Verde', claro: '#00ff41', medio: '#008000', medio2: '#00b300', claroRgb: '0, 255, 65', medioRgb: '0, 128, 0' },
  { nombre: 'Cian', claro: '#4dd8ff', medio: '#1b9ac8', medio2: '#2bb8e6', claroRgb: '77, 216, 255', medioRgb: '27, 154, 200' },
  { nombre: 'Magenta', claro: '#ff4dd8', medio: '#c81b9a', medio2: '#e62bb8', claroRgb: '255, 77, 216', medioRgb: '200, 27, 154' },
  { nombre: 'Naranja', claro: '#ffb04d', medio: '#c87a1b', medio2: '#e6962b', claroRgb: '255, 176, 77', medioRgb: '200, 122, 27' },
];

const CLAVE = 'tema-color';
/** Desfase para que diciembre (mes 11) caiga en Cian (indice 1): (11 + 2) % 4 = 1. */
const DESFASE_MES = 2;

/**
 * Tema de color de la web. Cada mes rota entre verde, cian, magenta y naranja; si la persona
 * elige uno a mano con las flechas, se recuerda hasta que cambie el mes.
 */
@Injectable({ providedIn: 'root' })
export class Tema {
  readonly indice = signal(this.inicial());

  constructor() {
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
    try {
      localStorage.setItem(CLAVE, JSON.stringify({ mes: this.claveMes(), indice: this.indice() }));
    } catch {
      /* almacenamiento no disponible: el cambio vale solo para esta visita */
    }
    this.aplicar();
  }

  private inicial(): number {
    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? 'null');
      if (guardado?.mes === this.claveMes() && guardado.indice >= 0 && guardado.indice < TEMAS.length) {
        return guardado.indice;
      }
    } catch {
      /* se ignora y se usa el tema del mes */
    }
    return (new Date().getMonth() + DESFASE_MES) % TEMAS.length;
  }

  private claveMes(): string {
    const hoy = new Date();
    return `${hoy.getFullYear()}-${hoy.getMonth()}`;
  }

  private aplicar(): void {
    const t = TEMAS[this.indice()];
    const s = document.documentElement.style;
    s.setProperty('--c-claro', t.claro);
    s.setProperty('--c-medio', t.medio);
    s.setProperty('--c-medio2', t.medio2);
    s.setProperty('--c-claro-rgb', t.claroRgb);
    s.setProperty('--c-medio-rgb', t.medioRgb);
  }
}
