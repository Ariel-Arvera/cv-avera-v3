import { Component, inject } from '@angular/core';
import { ScrollState } from '../scroll-state';

interface Entrada {
  /** Paso de scroll en el que aparece y se muestra completo. */
  paso: number;
  nombre: string;
}

@Component({
  selector: 'app-indice',
  templateUrl: './indice.html',
  styleUrl: './indice.css',
})
export class Indice {
  protected readonly scroll = inject(ScrollState);

  protected readonly entradas: Entrada[] = [
    { paso: 1, nombre: 'Perfil profesional' },
    { paso: 2, nombre: 'Competencias técnicas' },
    { paso: 3, nombre: 'Experiencia profesional' },
    { paso: 4, nombre: 'Formación académica' },
    { paso: 5, nombre: 'Contactos' },
  ];
}
