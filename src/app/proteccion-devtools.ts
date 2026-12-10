import { Injectable, signal } from '@angular/core';

/** Tiempo (ms) que permanece visible el aviso tras una accion bloqueada. */
const AVISO_MS = 2500;

/**
 * Bloquea los accesos habituales a las herramientas de desarrollo del navegador: F12,
 * Ctrl/Cmd + Shift + I / J / C, Ctrl/Cmd + U (ver codigo fuente), Ctrl/Cmd + S (guardar pagina)
 * y el menu contextual (clic derecho). Cada intento muestra un aviso en pantalla.
 *
 * Es una barrera de cortesia: el navegador siempre puede abrir devtools desde su propio menu,
 * y el codigo que se sirve al cliente nunca puede ocultarse del todo.
 */
@Injectable({ providedIn: 'root' })
export class ProteccionDevtools {
  /** true mientras se muestra el aviso de "accion no permitida". */
  readonly aviso = signal(false);

  private activa = false;
  private timer?: ReturnType<typeof setTimeout>;

  activar(): void {
    if (this.activa) {
      return;
    }
    this.activa = true;
    document.addEventListener(
      'contextmenu',
      (e) => {
        e.preventDefault();
        this.mostrarAviso();
      },
      true,
    );
    document.addEventListener(
      'keydown',
      (e) => {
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
      },
      true,
    );
  }

  private mostrarAviso(): void {
    this.aviso.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.aviso.set(false), AVISO_MS);
  }
}
