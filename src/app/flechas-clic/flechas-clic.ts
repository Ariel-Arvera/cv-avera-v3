import { Component } from '@angular/core';

/** Tres flechas simples (>>>) animadas que senalan hacia la derecha: invitan a pulsar. */
@Component({
  selector: 'app-flechas-clic',
  template: '<span></span><span></span><span></span>',
  styleUrl: './flechas-clic.css',
  host: { 'aria-hidden': 'true' },
})
export class FlechasClic {}
