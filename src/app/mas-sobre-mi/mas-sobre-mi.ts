import { Component, inject } from '@angular/core';
import { Disponibilidad } from '../disponibilidad/disponibilidad';
import { FlechasClic } from '../flechas-clic/flechas-clic';
import { ScrollState } from '../scroll-state';

interface Afición {
  /** Clase del icono (ver mas-sobre-mi.html). */
  icono: 'joystick' | 'cocina' | 'musica' | 'arte' | 'guitarra';
  texto: string;
}

/** Direccion de la otra web. Vacia: el retrato se muestra sin enlace. */
const URL_OTRA_WEB = '';

/** "Mas sobre mi": pie con la otra web, la disponibilidad laboral y las aficiones. */
@Component({
  imports: [Disponibilidad, FlechasClic],
  selector: 'app-mas-sobre-mi',
  templateUrl: './mas-sobre-mi.html',
  styleUrl: './mas-sobre-mi.css',
})
export class MasSobreMi {
  protected readonly scroll = inject(ScrollState);

  protected readonly urlOtraWeb: string = URL_OTRA_WEB;

  protected readonly aficiones: Afición[] = [
    { icono: 'arte', texto: 'Amo ilustrar' },
    { icono: 'guitarra', texto: 'Me apasiona componer' },
    { icono: 'cocina', texto: 'Me gusta crear' },
    { icono: 'joystick', texto: 'Adoro explorar' },
    { icono: 'musica', texto: 'Me encanta redescubrir' },
  ];
}
