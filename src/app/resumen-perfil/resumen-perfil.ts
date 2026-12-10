import { Component, ElementRef, OnDestroy, OnInit, inject } from '@angular/core';
import { PerfilLayout } from '../perfil-layout';
import { ScrollState } from '../scroll-state';

@Component({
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
    this.observer = new ResizeObserver(() => this.layout.resumenHeight.set(section.offsetHeight));
    this.observer.observe(section);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
