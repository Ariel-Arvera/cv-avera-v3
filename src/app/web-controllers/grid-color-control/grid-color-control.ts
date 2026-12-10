import { Component, inject } from '@angular/core';
import { WebSettings } from '../web-settings';

@Component({
  selector: 'app-grid-color-control',
  templateUrl: './grid-color-control.html',
  styleUrl: './grid-color-control.css',
})
export class GridColorControl {
  protected readonly settings = inject(WebSettings);

  protected onInput(event: Event): void {
    this.settings.setGridColor((event.target as HTMLInputElement).value);
  }
}
