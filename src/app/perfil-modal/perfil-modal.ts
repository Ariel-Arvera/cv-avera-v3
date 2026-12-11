import { Component, ElementRef, HostListener, effect, inject, viewChild } from '@angular/core';
import { HeroDatos } from '../hero-datos/hero-datos';
import { HeroFoto } from '../hero-foto/hero-foto';
import { HeroSkills } from '../hero-skills/hero-skills';
import { PerfilModalEstado } from '../perfil-modal-estado';

/** Teclas que desplazarian la pagina de fondo mientras el modal esta abierto. */
const TECLAS_SCROLL = new Set([' ', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);

/**
 * Modal con el hero del perfil: datos personales a la izquierda y fotografia a la derecha (dos
 * componentes independientes). Solo se abre al pulsar la foto principal o la de la tarjeta de
 * contactos; se cierra con Esc, con el boton o pulsando fuera.
 */
@Component({
  imports: [HeroDatos, HeroFoto, HeroSkills],
  selector: 'app-perfil-modal',
  templateUrl: './perfil-modal.html',
  styleUrl: './perfil-modal.css',
})
export class PerfilModal {
  protected readonly estado = inject(PerfilModalEstado);
  private readonly cerrarBtn = viewChild.required<ElementRef<HTMLButtonElement>>('cerrarBtn');

  constructor() {
    effect(() => {
      if (this.estado.abierto()) {
        setTimeout(() => this.cerrarBtn().nativeElement.focus({ preventScroll: true }), 50);
      }
    });
  }

  @HostListener('window:keydown', ['$event'])
  protected alTeclear(e: KeyboardEvent): void {
    if (!this.estado.abierto()) {
      return;
    }
    if (e.key === 'Escape') {
      this.estado.cerrar();
    } else if (TECLAS_SCROLL.has(e.key) && !(e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement)) {
      e.preventDefault();
    }
  }

  protected alPulsarFondo(e: MouseEvent): void {
    if (e.target === e.currentTarget) {
      this.estado.cerrar();
    }
  }
}
