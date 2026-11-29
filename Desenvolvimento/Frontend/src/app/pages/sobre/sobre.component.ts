import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-sobre',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sobre.component.html',
  styleUrl: './sobre.component.scss'
})
export class SobreComponent {
  valores = [
    { icone: '🚀', titulo: 'Agilidade', texto: 'Processos rápidos e sem burocracia. Valorizamos o seu tempo acima de tudo.' },
    { icone: '🛡️', titulo: 'Segurança', texto: 'Manutenção rigorosa e seguros completos para você viajar tranquilo.' },
    { icone: '💎', titulo: 'Excelência', texto: 'Atendimento premium e veículos impecáveis. O padrão Bumblebee de qualidade.' },
  ];
}
