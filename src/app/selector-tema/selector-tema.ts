import { Component, inject } from '@angular/core';
import { TEMAS, Tema } from '../tema';

/** Flechas superiores para cambiar el color de la web manualmente. */
@Component({
  selector: 'app-selector-tema',
  templateUrl: './selector-tema.html',
  styleUrl: './selector-tema.css',
})
export class SelectorTema {
  protected readonly tema = inject(Tema);
  protected readonly temas = TEMAS;
}
