import { Component, inject } from '@angular/core';
import { ScrollState } from '../scroll-state';
import { ARTE_ASCII } from './arte';

/** Arte ASCII decorativo detras del contenido, solo en la pantalla de inicio. */
@Component({
  selector: 'app-fondo-ascii',
  template: '<pre>{{ arte }}</pre>',
  styleUrl: './fondo-ascii.css',
  host: { 'aria-hidden': 'true', '[class.visible]': 'scroll.stage() === 0' },
})
export class FondoAscii {
  protected readonly scroll = inject(ScrollState);
  /** El primer salto de linea de un <pre> se conserva al interpolar: se descarta. */
  protected readonly arte = ARTE_ASCII.slice(1);
}
