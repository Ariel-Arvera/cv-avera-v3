import { Component, signal } from '@angular/core';
import { BgColorControl } from './bg-color-control/bg-color-control';
import { GradientOpacityControl } from './gradient-opacity-control/gradient-opacity-control';
import { GridColorControl } from './grid-color-control/grid-color-control';
import { GridDirectionControl } from './grid-direction-control/grid-direction-control';
import { GridSizeControl } from './grid-size-control/grid-size-control';
import { GridSpeedControl } from './grid-speed-control/grid-speed-control';

@Component({
  selector: 'app-web-controllers',
  imports: [GridSizeControl, GridSpeedControl, GridDirectionControl, GridColorControl, BgColorControl, GradientOpacityControl],
  templateUrl: './web-controllers.html',
  styleUrl: './web-controllers.css',
})
export class WebControllers {
  protected readonly open = signal(false);

  protected toggle(): void {
    this.open.update((v) => !v);
  }
}
