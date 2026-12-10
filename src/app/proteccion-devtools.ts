import { Injectable, signal } from '@angular/core';

/** Tiempo (ms) que permanece visible el aviso tras una accion bloqueada. */
const AVISO_MS = 2500;

/** Cada cuanto (ms) se comprueba si las herramientas de desarrollo estan abiertas. */
const SONDEO_MS = 1000;

/** Diferencia (px) entre ventana exterior e interior a partir de la cual se asume un panel acoplado. */
const UMBRAL_PX = 200;

/** Comprobaciones consecutivas necesarias para cambiar de estado (evita parpadeos). */
const CONFIRMACIONES = 2;

/**
 * Bloquea los accesos habituales a las herramientas de desarrollo del navegador (F12,
 * Ctrl/Cmd + Shift + I / J / C, Ctrl/Cmd + U, Ctrl/Cmd + S y el clic derecho) y detecta si el
 * panel de herramientas esta abierto y acoplado a la ventana. En ambos casos se muestra el aviso.
 *
 * Es una barrera disuasoria, no una medida de seguridad: el navegador siempre puede abrir las
 * herramientas desde su propio menu o en una ventana aparte, y el codigo que se sirve al cliente
 * nunca puede ocultarse del todo. La deteccion por tamano de ventana puede dar falsos positivos
 * o negativos (zoom, paneles flotantes, Firefox).
 */
@Injectable({ providedIn: 'root' })
export class ProteccionDevtools {
  /** true mientras se muestra el aviso por una accion bloqueada. */
  readonly aviso = signal(false);
  /** true mientras se detecta el panel de herramientas abierto. */
  readonly abierto = signal(false);

  private activa = false;
  private timer?: ReturnType<typeof setTimeout>;
  private sondeo?: ReturnType<typeof setInterval>;
  private contador = 0;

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
      (mod && ['u', 's'].includes(tecla));
    if (bloqueada) {
      e.preventDefault();
      e.stopPropagation();
      this.mostrarAviso();
    }
  };

  private readonly alRedimensionar = () => this.comprobar();

  activar(): void {
    if (this.activa) {
      return;
    }
    this.activa = true;
    document.addEventListener('contextmenu', this.alMenuContextual, true);
    document.addEventListener('keydown', this.alTeclear, true);
    window.addEventListener('resize', this.alRedimensionar);
    if (!this.esMovil()) {
      this.sondeo = setInterval(() => this.comprobar(), SONDEO_MS);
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
    window.removeEventListener('resize', this.alRedimensionar);
    clearInterval(this.sondeo);
    clearTimeout(this.timer);
    this.abierto.set(false);
    this.aviso.set(false);
  }

  /** Dispositivos tactiles o de pantalla pequena: sin deteccion, para evitar falsos positivos. */
  private esMovil(): boolean {
    return (
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(max-width: 768px)').matches
    );
  }

  private comprobar(): void {
    if (this.esMovil()) {
      this.contador = 0;
      this.abierto.set(false);
      return;
    }
    const acoplado =
      window.outerWidth - window.innerWidth > UMBRAL_PX ||
      window.outerHeight - window.innerHeight > UMBRAL_PX;
    if (acoplado === this.abierto()) {
      this.contador = 0;
      return;
    }
    this.contador++;
    if (this.contador >= CONFIRMACIONES) {
      this.contador = 0;
      this.abierto.set(acoplado);
    }
  }

  private mostrarAviso(): void {
    this.aviso.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.aviso.set(false), AVISO_MS);
  }
}
