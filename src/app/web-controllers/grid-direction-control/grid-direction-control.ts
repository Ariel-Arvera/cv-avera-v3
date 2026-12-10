import { Component, inject } from '@angular/core';
import { Direction, WebSettings } from '../web-settings';

@Component({
  selector: 'app-grid-direction-control',
  templateUrl: './grid-direction-control.html',
  styleUrl: './grid-direction-control.css',
})
export class GridDirectionControl {
  protected readonly settings = inject(WebSettings);

  protected set(value: Direction): void {
    this.settings.setDirection(value);
  }
}
