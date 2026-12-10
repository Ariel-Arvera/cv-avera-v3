import { Injectable, signal } from '@angular/core';

/** Medidas compartidas entre componentes del bloque de perfil. */
@Injectable({ providedIn: 'root' })
export class PerfilLayout {
  /** Alto en px del recuadro "perfil profesional". */
  readonly resumenHeight = signal(0);

  /** Alto en px del titular (con su separacion) que va sobre el recuadro del perfil. */
  readonly titularHeight = signal(0);

  /** Alto en px del titulo de inicio (para colocar las citas debajo). */
  readonly inicioHeight = signal(0);
}
