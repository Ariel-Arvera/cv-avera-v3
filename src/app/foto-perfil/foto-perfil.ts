import { Component, DestroyRef, ElementRef, afterNextRender, effect, inject, viewChild } from '@angular/core';
import { FlechasClic } from '../flechas-clic/flechas-clic';
import { PerfilLayout } from '../perfil-layout';
import { ScrollState } from '../scroll-state';
import { PerfilModalEstado } from '../perfil-modal-estado';
import { Tema } from '../tema';

/** Ancho (px) de la fotografia reducida: cada pixel se amplia ~4 veces (pixelacion ligera). */
const ANCHO_BAJA_RES = 50;
/** Ancho base del componente (debe coincidir con .foto en el CSS). */
const ANCHO_FOTO = 200;
/** Niveles tonales de la posterizacion. */
const NIVELES = 6;
const CONTRASTE = 1.4;
/** Amplitud del grano (fraccion de luminosidad). */
const RUIDO = 0.05;
/** Misma posicion de recorte que el <img> (object-position: center 15%). */
const POSICION_Y = 0.15;

@Component({
  imports: [FlechasClic],
  selector: 'app-foto-perfil',
  templateUrl: './foto-perfil.html',
  styleUrl: './foto-perfil.css',
})
export class FotoPerfil {
  protected readonly scroll = inject(ScrollState);
  protected readonly layout = inject(PerfilLayout);
  private readonly tema = inject(Tema);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly modal = inject(PerfilModalEstado);

  private readonly caja = viewChild.required<ElementRef<HTMLElement>>('caja');
  private readonly img = viewChild.required<ElementRef<HTMLImageElement>>('img');
  private readonly base = viewChild.required<ElementRef<HTMLCanvasElement>>('base');
  private readonly brillo = viewChild.required<ElementRef<HTMLCanvasElement>>('brillo');

  constructor() {
    // Se redibuja al cambiar el tema (color del fosforo) o el alto del perfil.
    effect(() => {
      this.tema.indice();
      this.layout.resumenHeight();
      queueMicrotask(() => this.dibujar());
    });

    // La caja real puede diferir del alto publicado (en telefono el CSS fija 276 px): se observa
    // su tamano para que el filtro conserve la proporcion de la fotografia.
    afterNextRender(() => {
      const ro = new ResizeObserver(() => this.dibujar());
      ro.observe(this.caja().nativeElement);
      this.destroyRef.onDestroy(() => ro.disconnect());
    });
  }

  protected alCargar(): void {
    this.dibujar();
  }

  /**
   * Genera una sola vez (sin bucle) la version CRT en dos canvas pequenos: gris, contraste,
   * posterizacion, tinte del color principal del tema, grano y pixelacion por escala. La imagen
   * original no se modifica.
   */
  private dibujar(): void {
    const altoCaja = this.caja().nativeElement.offsetHeight;
    const img = this.img().nativeElement;
    if (!img.complete || !img.naturalWidth || !altoCaja) {
      return;
    }
    const ancho = ANCHO_BAJA_RES;
    const alto = Math.max(1, Math.round((ancho * altoCaja) / ANCHO_FOTO));
    const base = this.base().nativeElement;
    const brillo = this.brillo().nativeElement;
    base.width = brillo.width = ancho;
    base.height = brillo.height = alto;
    const ctx = base.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      return;
    }

    // Recorte tipo object-fit: cover
    const escala = Math.max(ancho / img.naturalWidth, alto / img.naturalHeight);
    const sw = ancho / escala;
    const sh = alto / escala;
    const sx = (img.naturalWidth - sw) / 2;
    const sy = (img.naturalHeight - sh) * POSICION_Y;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, ancho, alto);

    const [r, g, b] = this.colorFosforo();
    const datos = ctx.getImageData(0, 0, ancho, alto);
    const px = datos.data;
    for (let i = 0; i < px.length; i += 4) {
      let l = (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255;
      l = (l - 0.5) * CONTRASTE + 0.5 + (Math.random() - 0.5) * 2 * RUIDO;
      l = Math.min(1, Math.max(0, l));
      l = Math.round(l * (NIVELES - 1)) / (NIVELES - 1);
      px[i] = r * l;
      px[i + 1] = g * l;
      px[i + 2] = b * l;
    }
    ctx.putImageData(datos, 0, 0);
    brillo.getContext('2d')?.drawImage(base, 0, 0);
  }

  /** Color principal del tema activo (variable --c-claro) como [r, g, b]. */
  private colorFosforo(): [number, number, number] {
    const c = document.createElement('canvas').getContext('2d');
    if (!c) {
      return [0, 255, 65];
    }
    c.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--c-claro').trim() || '#00ff41';
    c.fillRect(0, 0, 1, 1);
    const d = c.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  }
}
