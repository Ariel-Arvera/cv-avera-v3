import { Component, inject } from '@angular/core';
import { PerfilModalEstado } from '../perfil-modal-estado';
import { ScrollState } from '../scroll-state';

/** Tarjeta de disponibilidad laboral, debajo del panel de contactos. */
@Component({
  selector: 'app-disponibilidad',
  templateUrl: './disponibilidad.html',
  styleUrl: './disponibilidad.css',
})
export class Disponibilidad {
  protected readonly scroll = inject(ScrollState);
  protected readonly modal = inject(PerfilModalEstado);
}
