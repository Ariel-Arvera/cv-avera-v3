import { Component, input } from '@angular/core';

/** Microtexto tecnico (codigo // etiqueta) y mira en el borde superior de un panel. */
@Component({
  selector: 'app-hud-marca',
  template: `
    <span class="marca">{{ codigo() }} // {{ etiqueta() }}</span>
    <svg class="mira" viewBox="0 0 14 14" aria-hidden="true">
      <circle cx="7" cy="7" r="3" />
      <path d="M7 0v4M7 10v4M0 7h4M10 7h4" />
    </svg>
  `,
  styleUrl: './hud-marca.css',
})
export class HudMarca {
  readonly codigo = input.required<string>();
  readonly etiqueta = input.required<string>();
}
