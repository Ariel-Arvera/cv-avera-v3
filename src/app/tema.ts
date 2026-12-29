import { Injectable, signal } from '@angular/core';

export interface TemaColor {
  nombre: string;
  /** Color principal: titulos y acentos dentro de los paneles. */
  claro: string;
  /** Bordes, sombras y cuadricula. */
  medio: string;
  medio2: string;
  claroRgb: string;
  medioRgb: string;
  /** Color complementario: empresas, iconos de contacto, botones de accion e indice. */
  comp: string;
  compRgb: string;
  /** Texto sobre el color complementario (oscuro o blanco segun su luminosidad). */
  compTexto: string;
  /** Color base del fondo; si falta, el azul por defecto. */
  fondo?: string;
  /** Fondo de los paneles; si falta, azul marino semitransparente. */
  panel?: string;
  /** Texto y acento fuera de los paneles (citas, titular); si faltan, los claros por defecto. */
  textoExt?: string;
  acentoExt?: string;
  /** Degradado de la pantalla de inicio; si faltan, se derivan del color del tema. */
  inicioColor?: string;
  inicioOscuro?: string;
}

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function aTexto(c: [number, number, number]): string {
  return c.join(', ');
}

/** Oscurece un color hexadecimal multiplicando sus canales por el factor indicado. */
function oscurecer(hex: string, factor: number): string {
  return (
    '#' +
    rgb(hex)
      .map((v) => Math.round(v * factor).toString(16).padStart(2, '0'))
      .join('')
  );
}

function luminosidad(hex: string): number {
  const [r, g, b] = rgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/** Tema a partir de principal / complementario / fondo; los tonos de borde se derivan del principal. */
function crearTema(
  nombre: string,
  principal: string,
  comp: string,
  fondo: string,
  extra: Partial<TemaColor> = {},
): TemaColor {
  const medio = oscurecer(principal, 0.7);
  return {
    nombre,
    claro: principal,
    medio,
    medio2: oscurecer(principal, 0.85),
    claroRgb: aTexto(rgb(principal)),
    medioRgb: aTexto(rgb(medio)),
    comp,
    compRgb: aTexto(rgb(comp)),
    compTexto: luminosidad(comp) > 0.35 ? '#00001f' : '#ffffff',
    fondo,
    panel: `rgba(${aTexto(rgb(fondo))}, 0.78)`,
    ...extra,
  };
}

export const TEMAS: TemaColor[] = [
  {
    nombre: 'Verde neón',
    claro: '#00ff41',
    medio: '#008000',
    medio2: '#00b300',
    claroRgb: '0, 255, 65',
    medioRgb: '0, 128, 0',
    comp: '#ff9f1a',
    compRgb: '255, 159, 26',
    compTexto: '#00001f',
  },
  crearTema('Verde esmeralda', '#00ff66', '#ffd400', '#061510'),
  crearTema('Cian', '#00e5ff', '#ff00cc', '#06141e'),
  crearTema('Magenta', '#ff00cc', '#00ff33', '#190b20'),
  crearTema('Naranja', '#ff9e00', '#ffe600', '#191109'),
  crearTema('Blanco', '#ffffff', '#ff3b3b', '#0b0b12'),
  // Negro: bordes, sombras y texto exterior en #111111 sobre fondo claro. Los paneles se oscurecen, asi que
  // los acentos de dentro (claro) pasan a casi blanco para leerse.
  crearTema('Negro', '#111111', '#00d84a', '#f5f5f5', {
    claro: '#f5f5f5',
    claroRgb: '245, 245, 245',
    medio: '#111111',
    medioRgb: '17, 17, 17',
    medio2: '#2a2a2a',
    panel: 'rgba(17, 17, 17, 0.94)',
    textoExt: '#111111',
    acentoExt: '#111111',
    // Texto exterior oscuro: el inicio degrada de blanco a gris para que se lea.
    inicioColor: '#f5f5f5',
    inicioOscuro: '#8c8c8c',
  }),
];

const CLAVE = 'tema-anterior';
/** Mismo valor que --bg-color en styles.css. */
const FONDO_POR_DEFECTO = '#000080';
const PANEL_POR_DEFECTO = 'rgba(0, 0, 40, 0.55)';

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
    s.setProperty('--texto-naranja', t.comp);
    s.setProperty('--comp-rgb', t.compRgb);
    s.setProperty('--comp-texto', t.compTexto);
    s.setProperty('--bg-color', t.fondo ?? FONDO_POR_DEFECTO);
    s.setProperty('--panel-bg', t.panel ?? PANEL_POR_DEFECTO);
    s.setProperty('--texto-ext', t.textoExt ?? 'var(--texto-base)');
    s.setProperty('--acento-ext', t.acentoExt ?? 'var(--c-claro)');
    if (t.inicioColor && t.inicioOscuro) {
      s.setProperty('--inicio-color', t.inicioColor);
      s.setProperty('--inicio-oscuro', t.inicioOscuro);
    } else {
      // Vuelve a los valores de styles.css (derivados del color del tema).
      s.removeProperty('--inicio-color');
      s.removeProperty('--inicio-oscuro');
    }
  }
}
