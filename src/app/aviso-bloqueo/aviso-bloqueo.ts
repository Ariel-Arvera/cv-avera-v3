import { Component, ElementRef, HostListener, computed, effect, inject, viewChild } from '@angular/core';
import { ProteccionDevtools } from '../proteccion-devtools';

/** Lineas del panel de estado, con el color de cada una (alerta o advertencia). */
interface LineaEstado {
  texto: string;
  tipo: 'alerta' | 'aviso';
}

/**
 * Modal de pantalla completa que sustituye al contenido cuando se intenta inspeccionar el codigo
 * o se detectan las herramientas de desarrollo abiertas. Se muestra mientras persista la causa y
 * se retira solo al cesar, sin recargar la pagina. El visitante puede cerrarlo con Esc o con el boton
 * (falso positivo); el foco pasa al aviso al abrirse y vuelve al elemento anterior al cerrarse.
 */
@Component({
  selector: 'app-aviso-bloqueo',
  templateUrl: './aviso-bloqueo.html',
  styleUrl: './aviso-bloqueo.css',
})
export class AvisoBloqueo {
  private readonly proteccion = inject(ProteccionDevtools);

  protected readonly visible = computed(() => this.proteccion.aviso() || this.proteccion.abierto());

  private readonly boton = viewChild<ElementRef<HTMLButtonElement>>('continuar');
  private foco: Element | null = null;

  constructor() {
    effect(() => {
      if (this.visible()) {
        this.foco ??= document.activeElement;
        // El contenedor pasa de inert a activo en esta misma pasada de deteccion de cambios.
        setTimeout(() => this.boton()?.nativeElement.focus());
      } else if (this.foco) {
        const anterior = this.foco;
        this.foco = null;
        if (anterior instanceof HTMLElement && document.contains(anterior)) {
          anterior.focus({ preventScroll: true });
        }
      }
    });
  }

  @HostListener('document:keydown.escape')
  protected alEscape(): void {
    if (this.visible()) {
      this.descartar();
    }
  }

  protected descartar(): void {
    this.proteccion.descartar();
  }

  protected readonly lineas: LineaEstado[] = [
    { texto: '[!] DEVELOPER TOOLS DETECTED', tipo: 'alerta' },
    { texto: '[!] INTERFACE LOCKED', tipo: 'alerta' },
    { texto: '[~] AWAITING SESSION RECOVERY', tipo: 'aviso' },
  ];
}
