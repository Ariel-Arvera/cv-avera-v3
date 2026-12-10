import { Component, OnDestroy, OnInit, signal } from '@angular/core';

type Estado = 'ok' | 'error';

interface Modulo {
  texto: string;
  estado: Estado;
  icono: 'dll' | 'cafe' | 'maletin' | 'alerta';
}

const SEGMENTOS = 30;
/** Duracion (ms) del arranque y pausa final antes de desvanecerlo. */
const DURACION_MS = 300;
const PAUSA_FINAL_MS = 50;
const TICK_MS = 40;

/** Pantalla de arranque: se muestra en cada carga de la pagina (aprox. 0,5 s). */
@Component({
  selector: 'app-arranque',
  templateUrl: './arranque.html',
  styleUrl: './arranque.css',
})
export class Arranque implements OnInit, OnDestroy {
  protected readonly visible = signal(false);
  protected readonly saliendo = signal(false);
  protected readonly porcentaje = signal(0);
  protected readonly modulos = signal<Modulo[]>([]);
  protected readonly cpu = signal(30);
  protected readonly segmentos = Array.from({ length: SEGMENTOS }, (_, i) => i);

  private timer?: ReturnType<typeof setInterval>;
  private salida?: ReturnType<typeof setTimeout>;
  private fin?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.visible.set(true);
    const inicio = performance.now();
    this.timer = setInterval(() => {
      const p = Math.min(100, Math.round(((performance.now() - inicio) / DURACION_MS) * 100));
      this.porcentaje.set(p);
      this.cpu.set(25 + ((p * 7) % 35));
      this.actualizarModulos(p);
      if (p >= 100) {
        clearInterval(this.timer);
        this.salida = setTimeout(() => this.saltar(), PAUSA_FINAL_MS);
      }
    }, TICK_MS);
  }

  /** Los modulos aparecen al alcanzar cada porcentaje; el ultimo falla y se recupera al llegar a 100. */
  private actualizarModulos(p: number): void {
    const lista: Modulo[] = [];
    if (p >= 15) lista.push({ texto: 'Perfil.dll', estado: 'ok', icono: 'dll' });
    if (p >= 40) lista.push({ texto: 'Coffee Engine', estado: 'ok', icono: 'cafe' });
    if (p >= 65) lista.push({ texto: 'Angular Runtime', estado: 'ok', icono: 'maletin' });
    if (p >= 87 && p < 100) {
      lista.push({ texto: 'Motivation package not found', estado: 'error', icono: 'alerta' });
    } else if (p >= 100) {
      lista.push({ texto: 'Motivation package restored', estado: 'ok', icono: 'alerta' });
    }
    this.modulos.set(lista);
  }

  protected saltar(): void {
    if (this.saliendo()) {
      return;
    }
    clearInterval(this.timer);
    clearTimeout(this.salida);
    this.saliendo.set(true);
    this.fin = setTimeout(() => this.visible.set(false), 150);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
    clearTimeout(this.salida);
    clearTimeout(this.fin);
  }
}
