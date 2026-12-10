import { Component, inject } from '@angular/core';
import { PerfilLayout } from '../perfil-layout';
import { ScrollState } from '../scroll-state';

@Component({
  selector: 'app-foto-perfil',
  templateUrl: './foto-perfil.html',
  styleUrl: './foto-perfil.css',
})
export class FotoPerfil {
  protected readonly scroll = inject(ScrollState);
  protected readonly layout = inject(PerfilLayout);
}
