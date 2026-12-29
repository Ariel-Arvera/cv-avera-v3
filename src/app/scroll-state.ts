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
/** Paso de formacion academica: en telefono se muestra junto a experiencia, sin paso propio. */
const FORMACION_STAGE = 4;
/** Ancho maximo (px) considerado telefono. */
const MOVIL_QUERY = '(max-width: 768px)';
/** Scroll total (px) de la pagina con todos los pasos de largo STEP_PX. */
const BASE_TOTAL_PX = 1500;

@Injectable({ providedIn: 'root' })
export class ScrollState {
  /** 0 = inicio; cada paso de scroll agrega un componente nuevo. */
  readonly stage = signal(0);

  private readonly movil = window.matchMedia(MOVIL_QUERY);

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
    this.bloquearDeslizamiento();
    this.movil.addEventListener('change', () => {
      this.applyTotal();
      this.publish(window.scrollY);
    });
  }

  /**
   * Telefono: deslizar no cambia de pantalla (solo los botones). Dentro de un panel con contenido
   * que sobra se sigue pudiendo desplazar.
   */
  private bloquearDeslizamiento(): void {
    let inicioY = 0;
    window.addEventListener('touchstart', (e) => (inicioY = e.touches[0].clientY), { passive: true });
    window.addEventListener(
      'touchmove',
      (e) => {
        if (!this.movil.matches || e.touches.length > 1) {
          return;
        }
        const bajando = e.touches[0].clientY < inicioY;
        if (!this.hayScrollPropio(e.target, bajando)) {
          e.preventDefault();
        }
      },
      { passive: false },
    );
    window.addEventListener(
      'wheel',
      (e) => {
        if (this.movil.matches && !this.hayScrollPropio(e.target, e.deltaY > 0)) {
          e.preventDefault();
        }
      },
      { passive: false },
    );
  }

  /** true si algun contenedor del elemento (sin contar la pagina) puede desplazarse en ese sentido. */
  private hayScrollPropio(destino: EventTarget | null, bajando: boolean): boolean {
    let el = destino instanceof Element ? destino : null;
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      const sobra = el.scrollHeight - el.clientHeight;
      if (sobra > 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) {
        if (bajando ? el.scrollTop < sobra - 1 : el.scrollTop > 0) {
          return true;
        }
      }
    }
    return false;
  }

  /**
   * Desde inicio el primer componente es siempre "perfil profesional", aunque se haga mucho
   * scroll o se pulse FIN: mientras no se haya mostrado, el scroll se limita al final de ese paso.
   */
  private onScroll(): void {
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

    this.publish(y);
  }

  /** El paso largo informa cuanto contenido le sobra; ajusta los tramos y el alto de la pagina. */
  setExtra(px: number): void {
    this.extra = Math.max(0, Math.round(px));
    this.applyTotal();
    this.publish(window.scrollY);
  }

  /** Avance (0 a 1) del desplazamiento del contenido del paso largo, segun el scroll. */
  longStageProgress(y: number = window.scrollY): number {
    if (this.extra <= 0) {
      return 0;
    }
    const start = this.stageStart(LONG_STAGE) + HOLD_START_PX;
    return Math.min(1, Math.max(0, (y - start) / this.extra));
  }

  /** Avanza al siguiente componente (en telefono, formacion va incluida en experiencia). */
  next(): void {
    const siguiente = this.stage() + 1;
    this.goTo(this.movil.matches && siguiente === FORMACION_STAGE ? siguiente + 1 : siguiente);
  }

  /** Retrocede un componente (boton de flecha arriba en telefono). */
  previous(): void {
    const anterior = this.stage() - 1;
    this.goTo(this.movil.matches && anterior === FORMACION_STAGE ? anterior - 1 : anterior);
  }

  private publish(y: number): void {
    this.stage.set(this.stageFor(y));
  }

  /** Desplaza la pagina (con animacion) hasta el paso indicado. */
  goTo(stage: number): void {
    // Navegar a proposito (boton o punto del indice) no se limita al primer paso.
    this.unlocked = true;
    clearTimeout(this.unlockTimer);
    if (this.movil.matches && (stage === LONG_STAGE || stage === FORMACION_STAGE)) {
      this.mostrarEnCarrera(stage === FORMACION_STAGE);
      stage = LONG_STAGE;
    }
    const top = stage <= 0 ? 0 : this.stageStart(stage) + 10;
    window.scrollTo({ top, behavior: 'smooth' });
  }

  /** Telefono: coloca el panel unico en experiencia (arriba) o en formacion academica. */
  private mostrarEnCarrera(formacion: boolean): void {
    const panel = document.querySelector<HTMLElement>('.paso-carrera');
    const destino = panel?.querySelector<HTMLElement>('app-formacion-academica');
    panel?.scrollTo({ top: formacion && destino ? destino.offsetTop : 0 });
  }

  private stageLength(stage: number): number {
    if (stage === FORMACION_STAGE && this.movil.matches) {
      return 0;
    }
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
    const total =
      BASE_TOTAL_PX +
      (this.stageLength(LONG_STAGE) - STEP_PX) +
      (this.stageLength(FORMACION_STAGE) - STEP_PX);
    document.documentElement.style.setProperty('--scroll-total', `${total}px`);
  }
}
