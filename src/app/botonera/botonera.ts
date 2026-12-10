import { Component, inject } from '@angular/core';
import { ScrollState } from '../scroll-state';

interface Acceso {
  nombre: string;
  /** Paso de scroll al que lleva. */
  paso: number;
  /** Clase del icono (ver botonera.html). */
  icono: string;
}

@Component({
  selector: 'app-botonera',
  templateUrl: './botonera.html',
  styleUrl: './botonera.css',
})
export class Botonera {
  protected readonly scroll = inject(ScrollState);

  /** Fila principal (naranja): lleva directo al componente contactos. */
  protected readonly contactos: Acceso = { nombre: 'Contactos', paso: 5, icono: 'contactos' };

  /** Segunda fila: un boton por cada componente. */
  protected readonly secciones: Acceso[] = [
    { nombre: 'Competencias técnicas', paso: 2, icono: 'competencias' },
    { nombre: 'Experiencia profesional', paso: 3, icono: 'experiencia' },
    { nombre: 'Formación académica', paso: 4, icono: 'formacion' },
  ];

}
