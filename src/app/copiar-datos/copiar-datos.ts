import { Component, OnDestroy, input, signal } from '@angular/core';

/** Quita las marcas de Markdown. De un enlace se conserva la URL solo si el texto no la muestra ya. */
export function aTextoPlano(md: string): string {
  return md
    .replace(/\[([^\]]*)\]\(([^)]*)\)/g, (_, valor: string, href: string) => {
      const destino = href.replace(/^(mailto:|tel:|https?:\/\/(www\.)?)/, '').replace(/\/$/, '');
      return valor.replace(/\s/g, '').includes(destino) ? valor : `${valor} (${href})`;
    })
    .replace(/^#+ /gm, '')
    .replace(/\*\*/g, '');
}

/** Boton "copiar datos": copia al portapapeles, en texto plano, los datos del componente que lo contiene. */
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
      await navigator.clipboard.writeText(aTextoPlano(this.texto()));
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
