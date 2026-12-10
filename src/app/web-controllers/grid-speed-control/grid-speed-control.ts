import { Component, inject } from '@angular/core';
import { WebSettings } from '../web-settings';

@Component({
  selector: 'app-grid-speed-control',
  templateUrl: './grid-speed-control.html',
  styleUrl: './grid-speed-control.css',
})
export class GridSpeedControl {
  protected readonly settings = inject(WebSettings);

  protected onInput(event: Event): void {
    this.settings.setSpeed(Number((event.target as HTMLInputElement).value));
  }
}
