import { Component, computed, inject } from '@angular/core';
import { ProteccionDevtools } from '../proteccion-devtools';

/** Lineas del panel de estado, con el color de cada una (alerta o advertencia). */
interface LineaEstado {
  texto: string;
  tipo: 'alerta' | 'aviso';
}

/**
 * Modal de pantalla completa que sustituye al contenido cuando se intenta inspeccionar el codigo
 * o se detectan las herramientas de desarrollo abiertas. Se muestra mientras persista la causa y
 * se retira solo al cesar, sin recargar la pagina.
 */
@Component({
  selector: 'app-aviso-bloqueo',
  templateUrl: './aviso-bloqueo.html',
  styleUrl: './aviso-bloqueo.css',
})
export class AvisoBloqueo {
  private readonly proteccion = inject(ProteccionDevtools);

  protected readonly visible = computed(() => this.proteccion.aviso() || this.proteccion.abierto());

  protected readonly lineas: LineaEstado[] = [
    { texto: '[!] DEVELOPER TOOLS DETECTED', tipo: 'alerta' },
    { texto: '[!] INTERFACE LOCKED', tipo: 'alerta' },
    { texto: '[~] AWAITING SESSION RECOVERY', tipo: 'aviso' },
  ];
}
