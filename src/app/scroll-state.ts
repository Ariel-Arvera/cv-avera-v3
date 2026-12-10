import { Injectable, signal } from '@angular/core';

/** Scroll (px) que hay que pasar antes de que aparezca el primer paso. */
const START_PX = 40;
/** Largo (px) de cada paso de scroll. */
const STEP_PX = 300;
const LAST_STAGE = 5;
/** Paso cuyo contenido se desplaza con el scroll (experiencia profesional). */
const LONG_STAGE = 3;
/** Pausa (px) al inicio del paso largo: deja ver el primer puesto completo (INDRA) al llegar. */
const HOLD_START_PX = 260;
/** Pausa (px) al final del recorrido, con todo el contenido ya visible. */
const HOLD_END_PX = 100;
/** Tiempo (ms) que se retiene al usuario en el primer paso antes de dejarle avanzar mas. */
const FIRST_STAGE_DWELL_MS = 900;
/** Scroll total (px) de la pagina con todos los pasos de largo STEP_PX. */
const BASE_TOTAL_PX = 1500;
/** Ancho maximo (px) en el que la web usa scroll normal con secciones apiladas (movil). */
const MOVIL_QUERY = '(max-width: 768px)';
/** Seccion de cada paso, para navegar con scroll normal en movil. */
const SECCION_PASO: Record<number, string> = {
  1: '.resumen',
  2: '.competencias',
  3: '.experiencia',
  4: '.formacion',
  5: '.contactos',
};

@Injectable({ providedIn: 'root' })
export class ScrollState {
  /** 0 = inicio; cada paso de scroll agrega un componente nuevo. */
  readonly stage = signal(0);

  /** true en pantallas estrechas: scroll normal, sin pasos (el CSS apila todas las secciones). */
  readonly movil = signal(window.matchMedia(MOVIL_QUERY).matches);

  /** Scroll extra (px) que necesita el paso largo para recorrer todo su contenido. */
  private extra = 0;

  /** Hasta que el primer paso (perfil profesional) se haya mostrado, no se puede saltar a pasos posteriores. */
  private unlocked = false;
  private unlockTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    // Al recargar (F5) siempre se empieza en "inicio": el navegador no restaura el scroll.
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    this.applyTotal();
    if (this.movil()) {
      this.stage.set(0);
    }

    // Algunos navegadores restauran el scroll al terminar de cargar; se descarta
    // mientras el usuario no haya hecho scroll por su cuenta.
    let userScrolled = false;
    const markUserScroll = () => (userScrolled = true);
    window.addEventListener('wheel', markUserScroll, { passive: true, once: true });
    window.addEventListener('touchstart', markUserScroll, { passive: true, once: true });
    window.addEventListener('keydown', markUserScroll, { once: true });
    window.addEventListener('load', () => {
      if (!userScrolled) {
        window.scrollTo(0, 0);
      }
    });

    window.addEventListener('scroll', () => this.onScroll(), { passive: true });

    // Al cruzar el punto de corte (girar el movil, redimensionar) se cambia de modelo de scroll.
    window.matchMedia(MOVIL_QUERY).addEventListener('change', (e) => {
      this.movil.set(e.matches);
      this.applyTotal();
      this.stage.set(e.matches ? 0 : this.stageFor(window.scrollY));
    });
  }

  /**
   * Desde inicio el primer componente es siempre "perfil profesional", aunque se haga mucho
   * scroll o se pulse FIN: mientras no se haya mostrado, el scroll se limita al final de ese paso.
   */
  private onScroll(): void {
    if (this.movil()) {
      return;
    }
    let y = window.scrollY;

    if (!this.unlocked) {
      const limit = this.stageStart(2) - 1;
      if (y > limit) {
        window.scrollTo(0, limit);
        y = limit;
      }
      if (y > START_PX && this.unlockTimer === undefined) {
        this.unlockTimer = setTimeout(() => (this.unlocked = true), FIRST_STAGE_DWELL_MS);
      } else if (y <= START_PX && this.unlockTimer !== undefined) {
        clearTimeout(this.unlockTimer);
        this.unlockTimer = undefined;
      }
    }

    this.stage.set(this.stageFor(y));
  }

  /** El paso largo informa cuanto contenido le sobra; ajusta los tramos y el alto de la pagina. */
  setExtra(px: number): void {
    this.extra = Math.max(0, Math.round(px));
    this.applyTotal();
    this.stage.set(this.movil() ? 0 : this.stageFor(window.scrollY));
  }

  /** Avance (0 a 1) del desplazamiento del contenido del paso largo, segun el scroll. */
  longStageProgress(y: number = window.scrollY): number {
    if (this.movil() || this.extra <= 0) {
      return 0;
    }
    const start = this.stageStart(LONG_STAGE) + HOLD_START_PX;
    return Math.min(1, Math.max(0, (y - start) / this.extra));
  }

  /** Desplaza la pagina (con animacion) hasta el paso indicado. */
  goTo(stage: number): void {
    if (this.movil()) {
      const seccion = SECCION_PASO[stage] && document.querySelector(SECCION_PASO[stage]);
      if (seccion) {
        seccion.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    // Navegar a proposito (boton o punto del indice) no se limita al primer paso.
    this.unlocked = true;
    clearTimeout(this.unlockTimer);
    const top = stage <= 0 ? 0 : this.stageStart(stage) + 10;
    window.scrollTo({ top, behavior: 'smooth' });
  }

  private stageLength(stage: number): number {
    return stage === LONG_STAGE ? HOLD_START_PX + this.extra + HOLD_END_PX : STEP_PX;
  }

  /** Scroll (px) en el que empieza un paso. */
  private stageStart(stage: number): number {
    let start = START_PX;
    for (let k = 1; k < stage; k++) {
      start += this.stageLength(k);
    }
    return start;
  }

  private stageFor(y: number): number {
    if (y <= START_PX) {
      return 0;
    }
    for (let k = LAST_STAGE; k > 1; k--) {
      if (y >= this.stageStart(k)) {
        return k;
      }
    }
    return 1;
  }

  /** Alto del espacio de scroll: la suma de los tramos mas el margen del ultimo paso. */
  private applyTotal(): void {
    const total = this.movil() ? 0 : BASE_TOTAL_PX + (this.stageLength(LONG_STAGE) - STEP_PX);
    document.documentElement.style.setProperty('--scroll-total', `${total}px`);
  }
}
