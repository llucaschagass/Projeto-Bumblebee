import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { GrupoService } from '../../services/grupo.service';
import { Grupo } from '../../models/grupo.model';
import { calcularDiarias, mensagemDeErro, paraInputLocal, periodoPadrao } from '../../utils/datas';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './home.component.html'
})
export class HomeComponent {
  grupos: Grupo[] = [];

  dataRetirada: string;
  dataDevolucao: string;
  agora = paraInputLocal(new Date());

  loading = false;
  buscou = false;
  erro = '';

  passos = [
    { icone: '📅', titulo: 'Escolha as datas', texto: 'Informe quando quer retirar e devolver o carro.' },
    { icone: '🚗', titulo: 'Selecione a categoria', texto: 'Veja em tempo real quantos carros estão livres.' },
    { icone: '✅', titulo: 'Confirme e pronto', texto: 'Preencha seus dados e receba o código da reserva.' },
  ];

  constructor(
    private grupoService: GrupoService,
    private router: Router
  ) {
    const p = periodoPadrao();
    this.dataRetirada = p.inicio;
    this.dataDevolucao = p.fim;
  }

  get diarias(): number {
    return calcularDiarias(this.dataRetirada, this.dataDevolucao);
  }

  pesquisar() {
    this.erro = '';
    if (!this.dataRetirada || !this.dataDevolucao) {
      this.erro = 'Selecione as datas de retirada e devolução.';
      return;
    }
    if (this.diarias === 0) {
      this.erro = 'A devolução precisa ser depois da retirada.';
      return;
    }

    this.loading = true;

    this.grupoService.pesquisarDisponibilidade(this.dataRetirada, this.dataDevolucao).subscribe({
      next: (dados) => {
        this.grupos = dados;
        this.loading = false;
        this.buscou = true;

        setTimeout(() => {
          document.getElementById('resultados')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      },
      error: (err) => {
        this.loading = false;
        this.erro = mensagemDeErro(err, 'Erro ao buscar disponibilidade. Tente novamente.');
      }
    });
  }

  irParaReserva(grupoId: number) {
    this.router.navigate(['/reservar'], {
      queryParams: {
        grupoId,
        inicio: this.dataRetirada,
        fim: this.dataDevolucao
      }
    });
  }
}
