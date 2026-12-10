import { Component, inject } from '@angular/core';
import { WebSettings } from '../web-settings';

@Component({
  selector: 'app-gradient-opacity-control',
  templateUrl: './gradient-opacity-control.html',
  styleUrl: './gradient-opacity-control.css',
})
export class GradientOpacityControl {
  protected readonly settings = inject(WebSettings);

  protected onInput(event: Event): void {
    this.settings.setGradientOpacity(Number((event.target as HTMLInputElement).value));
  }
}
