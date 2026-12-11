import { DestroyRef, Injectable, inject, signal } from '@angular/core';

/** Tiempo (ms) que permanece visible el aviso tras una accion bloqueada. */
const AVISO_MS = 2500;

/** Cada cuanto (ms) se comprueba el tamano de la ventana mientras la pestana esta visible. */
const SONDEO_MS = 2000;

/** Espera (ms) tras un cambio de tamano antes de confirmar la deteccion (descarta redimensionados puntuales). */
const CONFIRMACION_MS = 600;

/** Diferencia (px) entre ventana exterior e interior a partir de la cual se asume un panel acoplado. */
const UMBRAL_PX = 200;

/** Acciones normales del navegador que no se interceptan (cambiar a true para volver a bloquearlas). */
const BLOQUEAR_MENU_CONTEXTUAL = false;
const BLOQUEAR_GUARDAR = false;

/**
 * Barrera disuasoria frente a la apertura de las herramientas de desarrollo del navegador.
 *
 * - Bloquea los atajos de inspeccion (F12, Ctrl/Cmd + Shift + I / J / C, Ctrl/Cmd + U).
 * - Detecta un panel acoplado a la ventana por la diferencia entre el tamano exterior e interior,
 *   normalizada por el zoom del navegador, y exige que la condicion se mantenga tras una espera.
 * - Se recupera sola al cesar la causa y el visitante puede descartar el aviso (falso positivo):
 *   el descarte vale mientras dure esa misma condicion y no se guarda en ningun almacenamiento.
 *
 * No es una medida de seguridad: el navegador siempre puede abrir las herramientas desde su propio
 * menu o en una ventana aparte, y el codigo que se sirve al cliente nunca puede ocultarse del todo.
 * Puede dar falsos positivos o negativos (paneles laterales del navegador, Firefox, zoom previo a
 * la carga). No recopila datos ni realiza peticiones.
 */
@Injectable({ providedIn: 'root' })
export class ProteccionDevtools {
  /** true mientras se muestra el aviso por una accion bloqueada. */
  readonly aviso = signal(false);
  /** true mientras se detecta el panel de herramientas abierto (y no se ha descartado). */
  readonly abierto = signal(false);

  private activa = false;
  private detectado = false;
  private descartado = false;
  private dprBase = 1;
  private temporizadorAviso?: ReturnType<typeof setTimeout>;
  private temporizadorConfirmar?: ReturnType<typeof setTimeout>;
  private sondeo?: ReturnType<typeof setInterval>;

  constructor() {
    // Libera listeners y temporizadores si el injector raiz se destruye.
    inject(DestroyRef).onDestroy(() => this.desactivar());
  }

  private readonly alMenuContextual = (e: Event) => {
    e.preventDefault();
    this.mostrarAviso();
  };

  private readonly alTeclear = (e: KeyboardEvent) => {
    const tecla = e.key.toLowerCase();
    const mod = e.ctrlKey || e.metaKey;
    const bloqueada =
      e.key === 'F12' ||
      (mod && e.shiftKey && ['i', 'j', 'c'].includes(tecla)) ||
      (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].includes(tecla)) ||
      (mod && tecla === 'u') ||
      (BLOQUEAR_GUARDAR && mod && tecla === 's');
    if (bloqueada) {
      e.preventDefault();
      e.stopPropagation();
      this.mostrarAviso();
    }
  };

  private readonly alRedimensionar = () => this.programarConfirmacion();

  private readonly alCambiarVisibilidad = () => {
    if (document.visibilityState === 'visible') {
      this.iniciarSondeo();
      this.programarConfirmacion();
    } else {
      this.detenerSondeo();
    }
  };

  activar(): void {
    if (this.activa) {
      return;
    }
    this.activa = true;
    this.dprBase = window.devicePixelRatio || 1;
    if (BLOQUEAR_MENU_CONTEXTUAL) {
      document.addEventListener('contextmenu', this.alMenuContextual, true);
    }
    document.addEventListener('keydown', this.alTeclear, true);
    document.addEventListener('visibilitychange', this.alCambiarVisibilidad);
    window.addEventListener('resize', this.alRedimensionar);
    if (document.visibilityState === 'visible') {
      this.iniciarSondeo();
    }
  }

  /** Libera listeners, intervalo y temporizadores. */
  desactivar(): void {
    if (!this.activa) {
      return;
    }
    this.activa = false;
    document.removeEventListener('contextmenu', this.alMenuContextual, true);
    document.removeEventListener('keydown', this.alTeclear, true);
    document.removeEventListener('visibilitychange', this.alCambiarVisibilidad);
    window.removeEventListener('resize', this.alRedimensionar);
    this.detenerSondeo();
    clearTimeout(this.temporizadorAviso);
    clearTimeout(this.temporizadorConfirmar);
    this.temporizadorConfirmar = undefined;
    this.detectado = false;
    this.descartado = false;
    this.abierto.set(false);
    this.aviso.set(false);
  }

  /** El visitante cierra el aviso (por ejemplo, ante un falso positivo). */
  descartar(): void {
    clearTimeout(this.temporizadorAviso);
    this.aviso.set(false);
    if (this.detectado) {
      this.descartado = true;
      this.abierto.set(false);
    }
  }

  private iniciarSondeo(): void {
    if (this.sondeo === undefined && !this.esMovil()) {
      this.sondeo = setInterval(() => this.programarConfirmacion(), SONDEO_MS);
    }
  }

  private detenerSondeo(): void {
    clearInterval(this.sondeo);
    this.sondeo = undefined;
  }

  /** Dispositivos tactiles o de pantalla pequena: sin deteccion, para evitar falsos positivos. */
  private esMovil(): boolean {
    return (
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(max-width: 768px)').matches
    );
  }

  /** Mide si hay un panel acoplado, compensando el zoom respecto al que habia al activar. */
  private medir(): boolean {
    if (this.esMovil()) {
      return false;
    }
    const zoom = (window.devicePixelRatio || 1) / this.dprBase;
    return (
      window.outerWidth - window.innerWidth * zoom > UMBRAL_PX ||
      window.outerHeight - window.innerHeight * zoom > UMBRAL_PX
    );
  }

  /**
   * Si la medicion difiere del estado actual, se espera y se vuelve a medir: solo cambia si la
   * condicion se mantiene. No se encadenan temporizadores mientras haya uno pendiente.
   */
  private programarConfirmacion(): void {
    if (!this.activa || this.temporizadorConfirmar !== undefined || this.medir() === this.detectado) {
      return;
    }
    this.temporizadorConfirmar = setTimeout(() => {
      this.temporizadorConfirmar = undefined;
      if (!this.activa) {
        return;
      }
      const ahora = this.medir();
      if (ahora === this.detectado) {
        return;
      }
      this.detectado = ahora;
      if (!ahora) {
        this.descartado = false; // la causa cesa: se rearma la deteccion
      }
      this.abierto.set(ahora && !this.descartado);
    }, CONFIRMACION_MS);
  }

  private mostrarAviso(): void {
    this.aviso.set(true);
    clearTimeout(this.temporizadorAviso);
    this.temporizadorAviso = setTimeout(() => this.aviso.set(false), AVISO_MS);
  }
}
