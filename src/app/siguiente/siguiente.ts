import { Component, computed, inject } from '@angular/core';
import { ScrollState } from '../scroll-state';

const ULTIMO_PASO = 5;

/**
 * Solo telefono: flecha inferior que avanza al siguiente componente y, en el ultimo, boton HOME
 * (esquina inferior derecha) que vuelve al inicio.
 */
@Component({
  selector: 'app-siguiente',
  template: `
    @if (scroll.stage() === 0) {
      <p class="aviso" aria-hidden="true">Desliza suavemente</p>
    }
    @if (visible()) {
      <button type="button" class="siguiente" aria-label="Siguiente" (click)="avanzar()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" /></svg>
      </button>
    } @else {
      <button type="button" class="home" aria-label="Volver al inicio" (click)="inicio()">HOME</button>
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

  protected avanzar(): void {
    this.scroll.next();
  }
}
