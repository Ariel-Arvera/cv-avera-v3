import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { PerfilLayout } from '../perfil-layout';
import { ScrollState } from '../scroll-state';

interface Cita {
  text: string;
  author: string;
}

/** Tiempo (ms) que se muestra cada cita y duracion del fundido entre una y otra. */
const INTERVALO_MS = 10000;
const GLITCH_MS = 600;
/** Indice de la cita con la que se empieza (Saitama); despues siguen en el orden escrito. */
const INICIO = 1;

@Component({
  selector: 'app-citas',
  templateUrl: './citas.html',
  styleUrl: './citas.css',
})
export class Citas implements OnInit, OnDestroy {
  protected readonly scroll = inject(ScrollState);
  protected readonly layout = inject(PerfilLayout);

  private readonly citas: Cita[] = [
    { text: 'El código es como el humor. Si tienes que explicarlo, es malo.', author: 'Cory House' },
    {
      text: 'Si tienes tiempo para sentir pena por ti mismo, entonces tienes tiempo para superarte.',
      author: 'Saitama | One Punch Man',
    },
    { text: 'El problema no es el problema… el problema es tu actitud hacia el problema.', author: 'Jack Sparrow' },
    {
      text: 'Se vuelve más fácil… pero tienes que hacerlo todos los días. Esa es la parte difícil.',
      author: 'BoJack Horseman',
    },
    { text: 'Voy a hacer esto tan divertido que nadie va a trabajar.', author: 'Michael Scott | The Office' },
    {
      text: 'Siempre programa como si la persona que va a mantener tu código fuera un psicópata violento que sabe dónde vives.',
      author: 'Martin Golding',
    },
    {
      text: 'Cuando la gente me pregunta si la hermenéutica telúrica incaica transtrueca la peripatética anotrética de la filosofía aristotélica, por la inicuidad fáctica de los diálogos socráticos no dogmáticos. Yo siempre les respondo que no…',
      author: 'Daniel Rabinovich',
    },
  ];

  protected readonly actual = signal<Cita>(this.citas[INICIO]);
  /** true mientras dura el glitch de transicion entre una cita y otra. */
  protected readonly glitch = signal(false);

  /** Indice de la cita mostrada: se recorren en el orden en que estan escritas. */
  private indice = INICIO;
  private intervalo?: ReturnType<typeof setInterval>;
  private cambio?: ReturnType<typeof setTimeout>;
  private fin?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.intervalo = setInterval(() => this.siguiente(), INTERVALO_MS);
  }

  /** Pasa a la siguiente cita, en orden; tras la ultima vuelve a la primera. */
  private siguiente(): void {
    // Solo rota mientras se ve la pantalla de inicio.
    if (this.scroll.stage() !== 0) {
      return;
    }
    // El texto cambia a mitad del glitch, para que el salto quede tapado por el efecto.
    this.glitch.set(true);
    this.cambio = setTimeout(() => {
      this.indice = (this.indice + 1) % this.citas.length;
      this.actual.set(this.citas[this.indice]);
    }, GLITCH_MS / 2);
    this.fin = setTimeout(() => this.glitch.set(false), GLITCH_MS);
  }

  ngOnDestroy(): void {
    clearInterval(this.intervalo);
    clearTimeout(this.cambio);
    clearTimeout(this.fin);
  }
}
