import { Component, effect, inject } from '@angular/core';
import { AvisoBloqueo } from './aviso-bloqueo/aviso-bloqueo';
import { PerfilModal } from './perfil-modal/perfil-modal';
import { Arranque } from './arranque/arranque';
import { Siguiente } from './siguiente/siguiente';
import { SelectorTema } from './selector-tema/selector-tema';
import { Botonera } from './botonera/botonera';
import { CompetenciasTecnicas } from './competencias-tecnicas/competencias-tecnicas';
import { DescargarCv } from './descargar-cv/descargar-cv';
import { Citas } from './citas/citas';
import { Disponibilidad } from './disponibilidad/disponibilidad';
import { MasSobreMi } from './mas-sobre-mi/mas-sobre-mi';
import { Contactos } from './contactos/contactos';
import { ExperienciaProfesional } from './experiencia-profesional/experiencia-profesional';
import { FormacionAcademica } from './formacion-academica/formacion-academica';
import { Indice } from './indice/indice';
import { FondoAscii } from './fondo-ascii/fondo-ascii';
import { FotoPerfil } from './foto-perfil/foto-perfil';
import { Inicio } from './inicio/inicio';
import { ProteccionDevtools } from './proteccion-devtools';
import { ResumenPerfil } from './resumen-perfil/resumen-perfil';
import { ScrollState } from './scroll-state';

@Component({
  imports: [
    Inicio,
    FondoAscii,
    FotoPerfil,
    ResumenPerfil,
    Botonera,
    SelectorTema,
    Siguiente,
    Arranque,
    AvisoBloqueo,
    PerfilModal,
    Disponibilidad,
    MasSobreMi,
    Citas,
    DescargarCv,
    CompetenciasTecnicas,
    ExperienciaProfesional,
    FormacionAcademica,
    Contactos,
    Indice,
  ],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly scroll = inject(ScrollState);

  constructor() {
    inject(ProteccionDevtools).activar();
    effect(() => document.documentElement.classList.toggle('en-inicio', this.scroll.stage() === 0));
  }
}
