import { Component, computed, inject } from '@angular/core';
import { ScrollState } from '../scroll-state';

const ULTIMO_PASO = 5;

/**
 * Solo telefono: flechas inferiores para subir y avanzar (unica forma de cambiar de pantalla) y, en
 * la ultima, solo el boton HOME que vuelve al inicio.
 */
@Component({
  selector: 'app-siguiente',
  template: `
    @if (scroll.stage() === 0) {
      <p class="aviso" aria-hidden="true">Pulsa la flecha</p>
    }
    @if (visible()) {
      @if (scroll.stage() > 0) {
        <button type="button" class="siguiente anterior" aria-label="Anterior" (click)="retroceder()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7" /></svg>
        </button>
      }
      <button type="button" class="siguiente" [class.grande]="scroll.stage() === 0" aria-label="Siguiente" (click)="avanzar()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" /></svg>
      </button>
    } @else {
      <button type="button" class="home" aria-label="Volver al inicio" (click)="inicio()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12l10-9 10 9M5 10v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9M10 21v-4a2 2 0 0 1 4 0v4M16 5.5V3h3v5" /></svg>
      </button>
    }
  `,
  styleUrl: './siguiente.css',
})
export class Siguiente {
  protected readonly scroll = inject(ScrollState);
  protected readonly visible = computed(() => this.scroll.stage() < ULTIMO_PASO);

  protected inicio(): void {
    this.scroll.goTo(0);
  }

  protected retroceder(): void {
    this.scroll.previous();
  }

  protected avanzar(): void {
    this.scroll.next();
  }
}
