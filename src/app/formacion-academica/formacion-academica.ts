import { HudMarca } from '../hud-marca/hud-marca';
import { Component, inject } from '@angular/core';
import { ScrollState } from '../scroll-state';
import { CopiarDatos } from '../copiar-datos/copiar-datos';

interface Certificacion {
  nombre: string;
  entidad: string;
  anio: number;
}

interface GrupoCertificaciones {
  categoria: string;
  items: Certificacion[];
}

interface Idioma {
  idioma: string;
  nivel: string;
}

@Component({
  imports: [HudMarca, CopiarDatos],
  selector: 'app-formacion-academica',
  templateUrl: './formacion-academica.html',
  styleUrl: './formacion-academica.css',
})
export class FormacionAcademica {
  protected readonly scroll = inject(ScrollState);

  protected readonly titulo = 'Licenciatura en Desarrollo de Software — Estudios no finalizados';
  protected readonly institucion = 'Universidad del Cono Sur de las Américas — Paraguay';

  protected readonly certificaciones: GrupoCertificaciones[] = [
    {
      categoria: 'Inteligencia Artificial & Desarrollo',
      items: [
        { nombre: 'Desarrollo con IA', entidad: 'BIG School', anio: 2026 },
        { nombre: 'Building with Claude Code', entidad: 'Anthropic', anio: 2026 },
        { nombre: 'Agent Skills', entidad: 'Anthropic', anio: 2026 },
        { nombre: 'Claude Code', entidad: 'Anthropic', anio: 2026 },
      ],
    },
    {
      categoria: 'Desarrollo de Software',
      items: [
        { nombre: 'Fundamentos de Diseño de Interfaces UX/UI', entidad: 'Platzi', anio: 2025 },
        { nombre: 'Programación con C#', entidad: 'Platzi', anio: 2025 },
        { nombre: 'Programación Avanzada con React.js', entidad: 'Platzi', anio: 2025 },
        { nombre: 'Programación con React.js', entidad: 'Platzi', anio: 2024 },
        { nombre: 'JavaScript Essentials 1', entidad: 'Cisco Networking Academy', anio: 2023 },
        { nombre: 'IBM: SQL Databases', entidad: 'Coursera', anio: 2022 },
      ],
    },
    {
      categoria: 'Infraestructura & Networking',
      items: [
        { nombre: 'CCNA 1: Introduction to Networks', entidad: 'Cisco Networking Academy', anio: 2018 },
      ],
    },
  ];

  protected readonly idiomas: Idioma[] = [
    { idioma: 'Español', nivel: 'Nativo' },
    { idioma: 'Inglés', nivel: 'B1' },
  ];

  /** Datos de este componente en Markdown, para el boton "copiar datos". */
  protected readonly markdown = this.construirMarkdown();

  private construirMarkdown(): string {
    const lineas: string[] = ['# Formación académica', '', `**${this.titulo}**`, this.institucion, ''];
    lineas.push('## Certificaciones y formación complementaria');
    for (const g of this.certificaciones) {
      lineas.push('', `### ${g.categoria}`, ...g.items.map((i) => `- ${i.nombre} — ${i.entidad} — ${i.anio}`));
    }
    lineas.push('', '## Idiomas', ...this.idiomas.map((i) => `- ${i.idioma}: ${i.nivel}`));
    return lineas.join('\n') + '\n';
  }
}
