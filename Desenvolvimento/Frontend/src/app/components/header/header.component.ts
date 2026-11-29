import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BeeIconComponent } from '../bee-icon/bee-icon.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, BeeIconComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  menuAberto = false;

  links = [
    { label: 'Início', path: '/', exact: true },
    { label: 'Nossa Frota', path: '/nossa-frota', exact: false },
    { label: 'Sobre', path: '/sobre', exact: false },
  ];
}
