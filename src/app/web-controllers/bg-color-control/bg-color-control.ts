import { Component, inject } from '@angular/core';
import { WebSettings } from '../web-settings';

@Component({
  selector: 'app-bg-color-control',
  templateUrl: './bg-color-control.html',
  styleUrl: './bg-color-control.css',
})
export class BgColorControl {
  protected readonly settings = inject(WebSettings);

  protected onInput(event: Event): void {
    this.settings.setBgColor((event.target as HTMLInputElement).value);
  }
}
