import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { PerfilLayout } from '../perfil-layout';
import { ScrollState } from '../scroll-state';

const NOMBRE = 'ARIEL VERA';
/** Caracteres que "llueven" al estilo Matrix mientras la letra no esta resuelta. */
const MATRIX = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ0123456789ABCDEFXYZ<>/#$%=+*';
/** Duracion de un cuadro de la animacion (ms), pausa inicial y retardo entre letras (en cuadros). */
const TICK_MS = 100;
/** Cada cuanto (ms) se repite el efecto mientras se esta en la pantalla de inicio. */
const REPETIR_MS = 20000;
/** Factor con el que se reduce la foto al ir a la esquina (ver foto-perfil.css). */
const FACTOR_FOTO_ESQUINA = 0.4;
const ESPERA_CUADROS = 1;
const ENTRE_LETRAS_CUADROS = 1;

interface Letra {
  c: string;
  ok: boolean;
}

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})
export class Inicio implements AfterViewInit, OnDestroy {
  protected readonly scroll = inject(ScrollState);
  private readonly layout = inject(PerfilLayout);
  private readonly titulo = viewChild.required<ElementRef<HTMLElement>>('titulo');
  private readonly nombre = viewChild.required<ElementRef<HTMLElement>>('nombre');
  private observer?: ResizeObserver;
  private timer?: ReturnType<typeof setInterval>;
  private repeticion?: ReturnType<typeof setInterval>;
  private listo = false;
  private anterior = 0;

  protected readonly rol = 'FULL-STACK | SYSTEMS DEVELOPMENT';
  protected readonly nombreCompleto = NOMBRE;
  /** Letras del nombre; al inicio ya son las finales (el diseño se mide con ellas). */
  protected readonly letras = signal<Letra[]>([...NOMBRE].map((c) => ({ c, ok: true })));
  /** Ancho fijo de cada letra para que el cambio de caracteres no mueva el diseño. */
  protected readonly anchos = signal<number[]>([]);
  /** true mientras cambian las letras: activa el glitch del nombre. */
  protected readonly animando = signal(false);

  constructor() {
    // Al volver a la pantalla de inicio se repite el efecto; al salir se resuelve de golpe.
    effect(() => {
      this.layout.resumenHeight();
      queueMicrotask(() => this.igualarAlturaFoto());
    });
    effect(() => {
      const etapa = this.scroll.stage();
      if (this.listo) {
        if (etapa === 0 && this.anterior !== 0) {
          this.animar();
        } else if (etapa !== 0) {
          this.resolver();
        }
      }
      this.anterior = etapa;
    });
  }

  async ngAfterViewInit(): Promise<void> {
    const el = this.titulo().nativeElement;
    this.observer = new ResizeObserver(() => {
      this.layout.inicioHeight.set(el.offsetHeight);
      this.igualarAlturaFoto();
    });
    this.observer.observe(el);
    window.addEventListener('resize', this.alRedimensionar);

    // Se miden las letras finales (con la fuente ya cargada) y se fijan sus anchos.
    await document.fonts?.ready;
    const spans = Array.from(this.nombre().nativeElement.querySelectorAll<HTMLElement>('.letra'));
    this.anchos.set(spans.map((s) => s.getBoundingClientRect().width / this.escala()));
    this.listo = true;
    this.repeticion = setInterval(() => {
      if (this.scroll.stage() === 0) {
        this.animar();
      }
    }, REPETIR_MS);
    if (this.scroll.stage() === 0) {
      this.animar();
    }
  }

  private readonly alRedimensionar = () => this.igualarAlturaFoto();

  /**
   * Al quedar arriba, el titulo debe tener la misma altura que la foto reducida: se calcula la
   * escala (--escala-compacta) a partir del alto de la foto y el factor con el que esta se reduce.
   */
  private igualarAlturaFoto(): void {
    const el = this.titulo().nativeElement;
    const foto = document.querySelector<HTMLElement>('app-foto-perfil .foto');
    if (!foto || !el.offsetHeight) {
      return;
    }
    const alto = foto.offsetHeight * FACTOR_FOTO_ESQUINA;
    el.style.setProperty('--escala-compacta', String(alto / el.offsetHeight));
  }

  /** Con el titulo ya en la esquina, pulsarlo lleva a la pantalla de inicio. */
  protected irAInicio(): void {
    if (this.scroll.stage() >= 1) {
      this.scroll.goTo(0);
    }
  }

  /** Escala aplicada al titulo (1 centrado, 0.5 en la esquina) para medir en px de diseño. */
  private escala(): number {
    const el = this.titulo().nativeElement;
    return el.getBoundingClientRect().width / el.offsetWidth || 1;
  }

  private resolver(): void {
    clearInterval(this.timer);
    this.animando.set(false);
    this.letras.set([...NOMBRE].map((c) => ({ c, ok: true })));
  }

  private animar(): void {
    clearInterval(this.timer);
    const finales = [...NOMBRE];
    const revela = finales.map((_, i) => ESPERA_CUADROS + i * ENTRE_LETRAS_CUADROS);
    const fin = revela[revela.length - 1];
    let cuadro = 0;
    this.animando.set(true);
    const pintar = () => {
      this.letras.set(
        finales.map((c, i) => {
          if (c === ' ' || cuadro >= revela[i]) {
            return { c, ok: true };
          }
          return { c: MATRIX[Math.floor(Math.random() * MATRIX.length)], ok: false };
        }),
      );
      if (cuadro >= fin) {
        clearInterval(this.timer);
        this.animando.set(false);
      }
      cuadro++;
    };
    pintar();
    this.timer = setInterval(pintar, TICK_MS);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    window.removeEventListener('resize', this.alRedimensionar);
    clearInterval(this.timer);
    clearInterval(this.repeticion);
  }
}
