import { Component, inject } from '@angular/core';
import { FlechasClic } from '../flechas-clic/flechas-clic';
import { PerfilModalEstado } from '../perfil-modal-estado';
import { ScrollState } from '../scroll-state';

/** Disponibilidad laboral, en el centro del pie ("mas sobre mi"). */
@Component({
  imports: [FlechasClic],
  selector: 'app-disponibilidad',
  templateUrl: './disponibilidad.html',
  styleUrl: './disponibilidad.css',
})
export class Disponibilidad {
  protected readonly scroll = inject(ScrollState);
  protected readonly modal = inject(PerfilModalEstado);
}
