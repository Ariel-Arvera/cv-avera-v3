import { Component, inject } from '@angular/core';
import { WebSettings } from '../web-settings';

@Component({
  selector: 'app-grid-size-control',
  templateUrl: './grid-size-control.html',
  styleUrl: './grid-size-control.css',
})
export class GridSizeControl {
  protected readonly settings = inject(WebSettings);

  protected onInput(event: Event): void {
    this.settings.setSize(Number((event.target as HTMLInputElement).value));
  }
}
