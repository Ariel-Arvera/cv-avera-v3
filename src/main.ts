import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Telefonos: la pagina se muestra al 80%. Los ordenadores ignoran esta etiqueta.
if (window.matchMedia('(max-width: 768px) and (pointer: coarse)').matches) {
  document.querySelector('meta[name="viewport"]')?.setAttribute('content', 'width=device-width, initial-scale=0.8');
}

bootstrapApplication(App, appConfig)
  // El atributo ng-version no aporta nada al visitante.
  .then(() => document.querySelector('app-root')?.removeAttribute('ng-version'))
  .catch((err) => console.error(err));
