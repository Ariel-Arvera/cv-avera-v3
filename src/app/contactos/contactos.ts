import { Disponibilidad } from '../disponibilidad/disponibilidad';
import { HudMarca } from '../hud-marca/hud-marca';
import { Component, inject } from '@angular/core';
import { ScrollState } from '../scroll-state';
import { CopiarDatos } from '../copiar-datos/copiar-datos';

interface Contacto {
  etiqueta: string;
  valor: string;
  href?: string;
  externo?: boolean;
  /** Icono en public/icons (mascara CSS). */
  icono: string;
}

@Component({
  imports: [HudMarca, CopiarDatos, Disponibilidad],
  selector: 'app-contactos',
  templateUrl: './contactos.html',
  styleUrl: './contactos.css',
})
export class Contactos {
  protected readonly scroll = inject(ScrollState);

  protected readonly contactos: Contacto[] = [
    { etiqueta: 'Ubicación', valor: 'Madrid, España', icono: 'c-ubicacion' },
    { etiqueta: 'WhatsApp', valor: '695 298 272', href: 'https://wa.me/34695298272', externo: true, icono: 'c-whatsapp' },
    { etiqueta: 'Email', valor: 'ariel.arvera@gmail.com', href: 'mailto:ariel.arvera@gmail.com', icono: 'c-email' },
    {
      etiqueta: 'LinkedIn',
      valor: 'linkedin.com/in/ariel-vera-94ab26137',
      href: 'https://www.linkedin.com/in/ariel-vera-94ab26137/',
      externo: true,
      icono: 'c-linkedin',
    },
    {
      etiqueta: 'GitHub',
      valor: 'github.com/Ariel-Arvera',
      href: 'https://github.com/Ariel-Arvera',
      externo: true,
      icono: 'github',
    },
    {
      etiqueta: 'Instagram',
      valor: 'instagram.com/doom__ink',
      href: 'https://www.instagram.com/doom__ink',
      externo: true,
      icono: 'c-instagram',
    },
  ];

  /** Datos de este componente en Markdown, para el boton "copiar datos". */
  protected readonly markdown = this.construirMarkdown();

  private construirMarkdown(): string {
    const lineas = this.contactos.map((c) =>
      c.href ? `- **${c.etiqueta}:** [${c.valor}](${c.href})` : `- **${c.etiqueta}:** ${c.valor}`,
    );
    return ['# Contactos', '', ...lineas].join('\n') + '\n';
  }
}
