import { Component, OnDestroy, input, signal } from '@angular/core';

/** Boton "copiar datos": copia al portapapeles el texto (Markdown) del componente que lo contiene. */
@Component({
  selector: 'app-copiar-datos',
  templateUrl: './copiar-datos.html',
  styleUrl: './copiar-datos.css',
})
export class CopiarDatos implements OnDestroy {
  readonly texto = input.required<string>();

  protected readonly estado = signal<'inicial' | 'copiado' | 'error'>('inicial');
  private timer?: ReturnType<typeof setTimeout>;

  protected async copiar(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.texto());
      this.estado.set('copiado');
    } catch {
      this.estado.set('error');
    }
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.estado.set('inicial'), 2000);
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }
}
