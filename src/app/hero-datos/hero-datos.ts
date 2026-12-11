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

/** Fecha de nacimiento (3 de marzo de 1995); la edad se calcula al abrir el modal. */
const NACIMIENTO = { anio: 1995, mes: 3, dia: 3 };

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

  /** Edad cumplida a la fecha actual. */
  private edad(): number {
    const hoy = new Date();
    let edad = hoy.getFullYear() - NACIMIENTO.anio;
    const aunNoCumple =
      hoy.getMonth() + 1 < NACIMIENTO.mes ||
      (hoy.getMonth() + 1 === NACIMIENTO.mes && hoy.getDate() < NACIMIENTO.dia);
    if (aunNoCumple) {
      edad--;
    }
    return edad;
  }
}
