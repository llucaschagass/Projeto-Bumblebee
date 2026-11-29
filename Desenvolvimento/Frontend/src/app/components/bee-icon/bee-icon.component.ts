import { Component, Input } from '@angular/core';

/**
 * Logo da Bumblebee: abelha monoline vista de cima.
 * Traço único em `currentColor` — a cor vem do elemento pai.
 */
@Component({
  selector: 'app-bee-icon',
  standalone: true,
  template: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" [attr.width]="size" [attr.height]="size"
      fill="none" stroke="currentColor" [attr.stroke-width]="stroke" stroke-linecap="round" stroke-linejoin="round"
      aria-hidden="true">
      <path d="M9.2 11.2C7.6 7.6 3.4 6.9 3.1 9.6c-.3 2.4 3 3.6 6.1 3.2" />
      <path d="M14.8 11.2c1.6-3.6 5.8-4.3 6.1-1.6.3 2.4-3 3.6-6.1 3.2" />
      <rect x="9.2" y="7.5" width="5.6" height="12" rx="2.8" />
      <path d="M9.2 12.6h5.6M9.2 15.6h5.6" />
      <path d="M11 7.6c-.2-1.4-.8-2.4-1.8-3M13 7.6c.2-1.4.8-2.4 1.8-3" />
    </svg>
  `,
})
export class BeeIconComponent {
  @Input() size = 24;
  @Input() stroke = 1.5;
}
