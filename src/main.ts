import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  // El atributo ng-version no aporta nada al visitante.
  .then(() => document.querySelector('app-root')?.removeAttribute('ng-version'))
  .catch((err) => console.error(err));
