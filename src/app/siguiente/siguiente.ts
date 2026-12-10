import { Component, computed, inject } from '@angular/core';
import { ScrollState } from '../scroll-state';

const ULTIMO_PASO = 5;

/** Flecha inferior (solo telefono, ver styles.css) que avanza al siguiente componente. */
@Component({
  selector: 'app-siguiente',
  template: `
    @if (visible()) {
      <button type="button" class="siguiente" aria-label="Siguiente" (click)="avanzar()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" /></svg>
      </button>
    }
  `,
  styleUrl: './siguiente.css',
})
export class Siguiente {
  private readonly scroll = inject(ScrollState);
  protected readonly visible = computed(() => this.scroll.stage() < ULTIMO_PASO);

  protected avanzar(): void {
    this.scroll.goTo(this.scroll.stage() + 1);
  }
}
