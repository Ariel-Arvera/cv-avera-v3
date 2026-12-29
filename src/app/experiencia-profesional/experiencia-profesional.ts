import { HudMarca } from '../hud-marca/hud-marca';
import { AfterViewInit, Component, ElementRef, OnDestroy, inject, viewChild } from '@angular/core';
import { ScrollState } from '../scroll-state';
import { CopiarDatos } from '../copiar-datos/copiar-datos';

interface Puesto {
  cargo: string;
  empresa: string;
  /** Pagina de la empresa (LinkedIn). */
  url: string;
  sector: string;
  pais: string;
  periodo: string;
  tareas: string[];
  logros?: string[];
}

@Component({
  imports: [HudMarca, CopiarDatos],
  selector: 'app-experiencia-profesional',
  templateUrl: './experiencia-profesional.html',
  styleUrl: './experiencia-profesional.css',
})
export class ExperienciaProfesional implements AfterViewInit, OnDestroy {
  protected readonly scroll = inject(ScrollState);
  private readonly vista = viewChild.required<ElementRef<HTMLElement>>('vista');
  private readonly contenido = viewChild.required<ElementRef<HTMLElement>>('contenido');
  private observer?: ResizeObserver;
  private sobra = 0;
  private frame = 0;

  private readonly onScroll = (): void => {
    if (!this.frame) {
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.mover();
      });
    }
  };

  ngAfterViewInit(): void {
    this.observer = new ResizeObserver(() => this.medir());
    this.observer.observe(this.vista().nativeElement);
    this.observer.observe(this.contenido().nativeElement);
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.medir();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    window.removeEventListener('scroll', this.onScroll);
    cancelAnimationFrame(this.frame);
  }

  /** Cuanto contenido sobra por encima del alto visible: es lo que hay que recorrer con el scroll. */
  private medir(): void {
    // En telefono la ventana tiene su propio scroll: la pagina no desplaza el contenido.
    this.sobra = window.matchMedia('(max-width: 768px)').matches
      ? 0
      : Math.max(0, this.contenido().nativeElement.offsetHeight - this.vista().nativeElement.clientHeight);
    this.scroll.setExtra(this.sobra);
    this.mover();
  }

  /** El contenido sube segun el avance del scroll (solo transform). */
  private mover(): void {
    const y = -this.sobra * this.scroll.longStageProgress();
    this.contenido().nativeElement.style.transform = `translate3d(0, ${y}px, 0)`;
  }

  protected readonly puestos: Puesto[] = [
    {
      cargo: 'DESARROLLADOR DE SOFTWARE',
      empresa: 'INDRA',
      url: 'https://www.linkedin.com/company/indragroupglobal/posts/?feedView=all',
      sector: 'Transporte Metropolitano de Barcelona',
      pais: 'España',
      periodo: '04/2026 – Actualmente',
      tareas: [
        'Desarrollo y mantenimiento de software C++ para maquinas expendedoras de Tarjetas de Metro (TVM).',
        'Desarrollo e integración de servicios cliente-servidor con gRPC.',
        'Implementación y mantenimiento de drivers C++ para dispositivos dispensadores Asahi 2500.',
        'Desarrollo y mantenimiento de backend Java/Quarkus con servicios gRPC.',
        'Trabajo bajo metodologías Scrum/Kanban con Jira.',
      ],
      logros: [
        'Implementación de driver para Hardwares, incluyendo comunicación con dispositivo, operaciones de mantenimiento y pruebas automatizadas.',
      ],
    },
    {
      cargo: 'DESARROLLADOR WEB — FRONTEND / BACKEND',
      empresa: 'AZETA Mandatos y Servicios',
      url: 'https://www.linkedin.com/company/somosazeta/posts/?feedView=all',
      sector: 'Servicios Corporativos',
      pais: 'Paraguay',
      periodo: '02/2022 – 03/2026',
      tareas: [
        'Desarrollo de aplicaciones web con React, TypeScript y consumo de APIs REST.',
        'Desarrollo y mantenimiento de e-commerce con Angular.',
        'Desarrollo de catálogos, interfaces y paneles administrativos.',
        'Maquetación responsive utilizando HTML5, CSS3 y Tailwind CSS.',
        'Desarrollo backend con Java/Spring Boot y C#/.NET en Monolitos.',
        'Control de versiones mediante Git y gestión de proyectos con Azure DevOps y Bitbucket.',
        'Despliegue y mantenimiento de aplicaciones mediante Internet Information Services (IIS).',
        'Trabajo bajo metodologías Scrum/Kanban con Trello y ClickUp.',
        'Análisis funcional de Microsoft Dynamics 365 y Store Commerce.',
      ],
      logros: [
        'Automatización del despliegue de Store Commerce en aproximadamente 300 sucursales mediante herramientas desarrolladas en C# y PowerShell y distribución centralizada.',
        'Desarrollo y adaptación de interfaces UI/UX para software de cobro Store Commerce (Dynamics finance and operations) utilizando TypeScript y CSS.',
      ],
    },
    {
      cargo: 'NETWORKING / DESARROLLO',
      empresa: 'MAAHSA',
      url: 'https://www.linkedin.com/company/maahsa/posts/?feedView=all',
      sector: 'Industria Manufacturera',
      pais: 'Paraguay',
      periodo: '05/2019 – 02/2022',
      tareas: [
        'Desarrollo de herramientas internas en Java (legacy).',
        'Consultas y generación de reportes sobre SQL Server.',
        'Administración de infraestructura IT y networking con MikroTik, Fortinet y Ubiquiti.',
        'Administración y virtualización de servidores Windows y Linux mediante Hyper-V.',
      ],
      logros: [
        'Implementación de sistemas de control de pesaje automático con básculas industriales y control en Java.',
        'Modernización de infraestructura de red y coexistencia de entornos MikroTik y Linux/Endian entre sucursales.',
        'Implementación de sistemas centralizados de backup con NAS.',
      ],
    },
  ];

  /** Datos de este componente en Markdown, para el boton "copiar datos". */
  protected readonly markdown = this.construirMarkdown();

  private construirMarkdown(): string {
    const lineas: string[] = ['# Experiencia profesional'];
    for (const p of this.puestos) {
      lineas.push('', `## ${p.cargo}`, `**${p.empresa}** — ${p.sector} (${p.pais})`, `${p.periodo}`, '');
      lineas.push(...p.tareas.map((t) => `- ${t}`));
      if (p.logros) {
        lineas.push('', '### Logros destacados', ...p.logros.map((l) => `- ${l}`));
      }
    }
    return lineas.join('\n') + '\n';
  }
}
