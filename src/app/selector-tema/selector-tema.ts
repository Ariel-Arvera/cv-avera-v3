import { Component, inject } from '@angular/core';
import { ScrollState } from '../scroll-state';
import { TEMAS, Tema } from '../tema';

/** Flechas superiores para cambiar el color de la web manualmente. */
@Component({
  selector: 'app-selector-tema',
  templateUrl: './selector-tema.html',
  styleUrl: './selector-tema.css',
})
export class SelectorTema {
  protected readonly tema = inject(Tema);
  protected readonly scroll = inject(ScrollState);
  protected readonly temas = TEMAS;
}
