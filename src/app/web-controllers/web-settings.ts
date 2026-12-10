import { Injectable, signal } from '@angular/core';

export type Direction =
  | 'up-left'
  | 'up'
  | 'up-right'
  | 'left'
  | 'right'
  | 'down-left'
  | 'down'
  | 'down-right';

const DIRECTIONS: Record<Direction, [number, number]> = {
  'up-left': [-1, -1],
  up: [0, -1],
  'up-right': [1, -1],
  left: [-1, 0],
  right: [1, 0],
  'down-left': [-1, 1],
  down: [0, 1],
  'down-right': [1, 1],
};

const BASE_DURATION_S = 3;

@Injectable({ providedIn: 'root' })
export class WebSettings {
  readonly size = signal(32);
  readonly speed = signal(1);
  readonly direction = signal<Direction>('up-right');
  readonly gridColor = signal('#1b9ac8');
  readonly bgColor = signal('#000080');
  readonly gradientOpacity = signal(100);

  setSize(value: number): void {
    this.size.set(value);
    this.setVar('--grid-size', `${value}px`);
  }

  setSpeed(value: number): void {
    this.speed.set(value);
    if (value === 0) {
      this.setVar('--grid-play', 'paused');
    } else {
      this.setVar('--grid-play', 'running');
      this.setVar('--grid-duration', `${BASE_DURATION_S / value}s`);
    }
  }

  setDirection(value: Direction): void {
    this.direction.set(value);
    const [dx, dy] = DIRECTIONS[value];
    this.setVar('--grid-dx', String(dx));
    this.setVar('--grid-dy', String(dy));
  }

  setGridColor(value: string): void {
    this.gridColor.set(value);
    this.setVar('--grid-color', value);
  }

  setGradientOpacity(value: number): void {
    this.gradientOpacity.set(value);
    this.setVar('--gradient-opacity', `${value}%`);
  }

  setBgColor(value: string): void {
    this.bgColor.set(value);
    this.setVar('--bg-color', value);
  }

  private setVar(name: string, value: string): void {
    document.documentElement.style.setProperty(name, value);
  }
}
