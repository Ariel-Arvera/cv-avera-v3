import { Component } from '@angular/core';
import { CopiarDatos } from '../copiar-datos/copiar-datos';

interface Fila {
  etiqueta: string;
  valor: string;
  href?: string;
  externo?: boolean;
}

interface Grupo {
  titulo: string;
  filas: Fila[];
}

/**
 * Referencia para calcular la edad: solo ano y mes, sin el dia, para que no pueda reconstruirse la fecha
 * de nacimiento completa. La edad cambia al iniciarse el mes del cumpleanos.
 */
const NACIMIENTO = { anio: 1995, mes: 3 };

/** Columna izquierda del hero: datos personales en formato tarjeta. */
@Component({
  imports: [CopiarDatos],
  selector: 'app-hero-datos',
  templateUrl: './hero-datos.html',
  styleUrl: './hero-datos.css',
})
export class HeroDatos {
  protected readonly nombre = 'ARIEL VERA';
  protected readonly rol = 'FULL-STACK | SYSTEMS DEVELOPMENT';

  protected readonly grupos: Grupo[] = [
    {
      titulo: 'IDENTIDAD',
      filas: [
        { etiqueta: 'Nombres', valor: 'Arnaldo Ariel' },
        { etiqueta: 'Apellidos', valor: 'Vera Miranda' },
        { etiqueta: 'Edad', valor: `${this.edad()} años` },
        { etiqueta: 'Residencia', valor: 'Madrid, España - Alcobendas 28100' },
      ],
    },
    {
      titulo: 'ÁMBITO LABORAL',
      filas: [
        { etiqueta: 'Ámbito', valor: 'Desarrollador / Infraestructura' },
        { etiqueta: 'Experiencia', valor: '11 años' },
        {
          etiqueta: 'Stack',
          valor: 'Javascript, TypeScript, Angular, React, SQL, C++, Java, Infraestructura de TI y Redes.',
        },
      ],
    },
    {
      titulo: 'CONTACTO',
      filas: [
        { etiqueta: 'Email', valor: 'ariel.arvera@gmail.com', href: 'mailto:ariel.arvera@gmail.com' },
        { etiqueta: 'Teléfono', valor: '+34 695298272', href: 'tel:+34695298272' },
        {
          etiqueta: 'LinkedIn',
          valor: 'linkedin.com/in/ariel-vera-94ab26137',
          href: 'https://www.linkedin.com/in/ariel-vera-94ab26137/',
          externo: true,
        },
        {
          etiqueta: 'Web',
          valor: 'cv-avera-v3.amplify.app',
          href: 'https://cv-avera-v3.amplify.app/',
          externo: true,
        },
      ],
    },
  ];

  /** Datos de la tarjeta en Markdown (sin foto ni habilidades), para el boton "copiar datos". */
  protected readonly markdown = this.construirMarkdown();

  private construirMarkdown(): string {
    const lineas = ['# Datos personales', '', `**${this.nombre}** — ${this.rol}`];
    for (const g of this.grupos) {
      lineas.push('', `## ${g.titulo}`);
      for (const f of g.filas) {
        lineas.push(f.href ? `- **${f.etiqueta}:** [${f.valor}](${f.href})` : `- **${f.etiqueta}:** ${f.valor}`);
      }
    }
    return lineas.join('\n') + '\n';
  }

  /** Edad a la fecha actual, con precision de mes. */
  private edad(): number {
    const hoy = new Date();
    const meses = (hoy.getFullYear() - NACIMIENTO.anio) * 12 + (hoy.getMonth() + 1 - NACIMIENTO.mes);
    return Math.floor(meses / 12);
  }
}
