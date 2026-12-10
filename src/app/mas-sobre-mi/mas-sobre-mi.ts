import { Component, inject } from '@angular/core';
import { ScrollState } from '../scroll-state';

interface Afición {
  /** Clase del icono (ver mas-sobre-mi.html). */
  icono: 'joystick' | 'cocina' | 'musica' | 'arte';
  texto: string;
}

/** "Mas sobre mi": aficiones, debajo de la tarjeta de disponibilidad. */
@Component({
  selector: 'app-mas-sobre-mi',
  templateUrl: './mas-sobre-mi.html',
  styleUrl: './mas-sobre-mi.css',
})
export class MasSobreMi {
  protected readonly scroll = inject(ScrollState);

  protected readonly aficiones: Afición[] = [
    { icono: 'joystick', texto: 'Me gusta jugar' },
    { icono: 'cocina', texto: 'Me gusta crear' },
    { icono: 'musica', texto: 'Me gusta descubrir' },
    { icono: 'arte', texto: 'Me apasiona ilustrar' },
  ];
}
