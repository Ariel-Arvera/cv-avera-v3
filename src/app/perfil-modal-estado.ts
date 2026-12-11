import { Injectable, signal } from '@angular/core';

/** Estado compartido del modal de perfil (hero con foto y datos personales). */
@Injectable({ providedIn: 'root' })
export class PerfilModalEstado {
  readonly abierto = signal(false);
  private previo: HTMLElement | null = null;

  abrir(): void {
    if (this.abierto()) {
      return;
    }
    this.previo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.abierto.set(true);
  }

  cerrar(): void {
    if (!this.abierto()) {
      return;
    }
    this.abierto.set(false);
    this.previo?.focus({ preventScroll: true });
    this.previo = null;
  }
}
