import { Component, OnDestroy, inject, signal } from '@angular/core';
import { PerfilLayout } from '../perfil-layout';
import { ScrollState } from '../scroll-state';

/** CV en PDF que se sirve desde public/cv/. */
const CV_URL = 'cv/Ariel_Vera_CV.pdf';
const CV_NOMBRE = 'Ariel_Vera_CV.pdf';

/** Boton "descargar cv completo": va debajo de la foto de perfil, junto al perfil profesional. */
@Component({
  selector: 'app-descargar-cv',
  templateUrl: './descargar-cv.html',
  styleUrl: './descargar-cv.css',
})
export class DescargarCv implements OnDestroy {
  protected readonly scroll = inject(ScrollState);
  protected readonly layout = inject(PerfilLayout);

  protected readonly estado = signal<'inicial' | 'no-disponible'>('inicial');
  protected texto(): string {
    return this.estado() === 'no-disponible' ? 'CV no disponible' : 'Descargar CV completo';
  }

  private timer?: ReturnType<typeof setTimeout>;

  /** Descarga el CV solo si el PDF existe de verdad (evita bajar una pagina HTML por error). */
  protected async descargar(): Promise<void> {
    try {
      const res = await fetch(CV_URL, { method: 'HEAD' });
      const tipo = res.headers.get('content-type') ?? '';
      if (!res.ok || !tipo.includes('pdf')) {
        throw new Error('CV no disponible');
      }
      const enlace = document.createElement('a');
      enlace.href = CV_URL;
      enlace.download = CV_NOMBRE;
      enlace.click();
    } catch {
      this.estado.set('no-disponible');
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.estado.set('inicial'), 2500);
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }
}
