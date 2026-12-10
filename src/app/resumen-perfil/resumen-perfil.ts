import { HudMarca } from '../hud-marca/hud-marca';
import { Component, ElementRef, OnDestroy, OnInit, inject } from '@angular/core';
import { PerfilLayout } from '../perfil-layout';
import { ScrollState } from '../scroll-state';

/** Separacion (px) entre el titular y el recuadro del perfil; debe coincidir con el CSS. */
const TITULAR_SEPARACION = 12;

@Component({
  imports: [HudMarca],
  selector: 'app-resumen-perfil',
  templateUrl: './resumen-perfil.html',
  styleUrl: './resumen-perfil.css',
})
export class ResumenPerfil implements OnInit, OnDestroy {
  protected readonly scroll = inject(ScrollState);
  private readonly layout = inject(PerfilLayout);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private observer?: ResizeObserver;

  ngOnInit(): void {
    const section = this.host.nativeElement.querySelector('section') as HTMLElement;
    const titular = this.host.nativeElement.querySelector('.titular') as HTMLElement;
    this.observer = new ResizeObserver(() => {
      // Pasado el perfil el recuadro se ensancha y se acorta: la medida de referencia (la foto y el
      // titulo de inicio la comparten) es la del paso del perfil, para que ambos midan lo mismo.
      if (this.scroll.stage() > 1) {
        return;
      }
      this.layout.resumenHeight.set(section.offsetHeight);
      this.layout.titularHeight.set(titular.offsetHeight + TITULAR_SEPARACION);
    });
    this.observer.observe(section);
    this.observer.observe(titular);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
