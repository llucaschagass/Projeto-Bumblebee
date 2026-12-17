import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { BeeIconComponent } from '../bee-icon/bee-icon.component';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, BeeIconComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  // O estado de login só existe no navegador; evita divergência com o HTML do SSR
  host: {
    ngSkipHydration: 'true',
    class: 'block sticky top-0 z-50',
  },
})
export class HeaderComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  menuAberto = false;
  contaAberta = false;

  links = [
    { label: 'Início', path: '/', exact: true },
    { label: 'Nossa Frota', path: '/nossa-frota', exact: false },
    { label: 'Sobre', path: '/sobre', exact: false },
  ];

  get iniciais(): string {
    const partes = (this.auth.cliente()?.nome ?? '').trim().split(/\s+/);
    return ((partes[0]?.[0] ?? '') + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
  }

  get primeiroNome(): string {
    return this.auth.cliente()?.nome.split(' ')[0] ?? '';
  }

  sair() {
    this.auth.sair();
    this.contaAberta = false;
    this.menuAberto = false;
    this.router.navigate(['/']);
  }

  @HostListener('document:click', ['$event'])
  fecharAoClicarFora(e: MouseEvent) {
    if (!(e.target as HTMLElement).closest('[data-menu-conta]')) this.contaAberta = false;
  }

  @HostListener('document:keydown.escape')
  fecharComEsc() {
    this.contaAberta = false;
  }
}
