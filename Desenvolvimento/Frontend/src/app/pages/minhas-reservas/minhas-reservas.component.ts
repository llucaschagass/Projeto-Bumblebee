import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ContaService } from '../../services/conta.service';
import { Reserva } from '../../models/reserva.model';
import { calcularDiarias, mensagemDeErro } from '../../utils/datas';
import { iconeDoGrupo } from '../../utils/grupo-icone';

type Aba = 'proximas' | 'historico';

@Component({
  selector: 'app-minhas-reservas',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './minhas-reservas.component.html',
  host: { ngSkipHydration: 'true' },
})
export class MinhasReservasComponent implements OnInit {
  auth = inject(AuthService);
  private conta = inject(ContaService);
  private noNavegador = isPlatformBrowser(inject(PLATFORM_ID));

  reservas: Reserva[] = [];
  aba: Aba = 'proximas';
  carregando = true;
  erro = '';

  confirmandoId: number | null = null;
  cancelandoId: number | null = null;
  erroCancelamento: Record<number, string> = {};
  /** Feedback após cancelar (a reserva sai de "Próximas" e vai para o histórico). */
  aviso = '';

  diarias = calcularDiarias;
  icone = (r: Reserva) => iconeDoGrupo(r.veiculo.modelo.grupo);

  ngOnInit() {
    // No SSR não há token: só carrega no navegador
    if (this.noNavegador) this.carregar();
  }

  get primeiroNome(): string {
    return this.auth.cliente()?.nome.split(' ')[0] ?? '';
  }

  /** Próximas = ativas que ainda não terminaram. O resto vai para o histórico. */
  get proximas(): Reserva[] {
    const agora = Date.now();
    return this.reservas
      .filter((r) => r.status === 'ATIVA' && new Date(r.dataFim).getTime() >= agora)
      .sort((a, b) => +new Date(a.dataInicio) - +new Date(b.dataInicio));
  }

  get historico(): Reserva[] {
    const ids = new Set(this.proximas.map((r) => r.id));
    return this.reservas.filter((r) => !ids.has(r.id));
  }

  get lista(): Reserva[] {
    return this.aba === 'proximas' ? this.proximas : this.historico;
  }

  podeCancelar(r: Reserva): boolean {
    return r.status === 'ATIVA' && new Date(r.dataInicio).getTime() > Date.now();
  }

  emAndamento(r: Reserva): boolean {
    const agora = Date.now();
    return r.status === 'ATIVA' && new Date(r.dataInicio).getTime() <= agora && new Date(r.dataFim).getTime() >= agora;
  }

  rotuloStatus(r: Reserva): { texto: string; classe: string } {
    if (r.status === 'CANCELADA') return { texto: 'Cancelada', classe: 'bg-stone-100 text-stone-600' };
    if (r.status === 'CONCLUIDA' || new Date(r.dataFim).getTime() < Date.now())
      return { texto: 'Concluída', classe: 'bg-sky-100 text-sky-800' };
    if (this.emAndamento(r)) return { texto: 'Em andamento', classe: 'bg-brand-yellow text-brand-ink' };
    return { texto: 'Confirmada', classe: 'bg-green-100 text-green-800' };
  }

  carregar() {
    this.carregando = true;
    this.erro = '';
    this.conta.reservas().subscribe({
      next: (r) => {
        this.reservas = r;
        this.carregando = false;
        if (this.proximas.length === 0 && this.historico.length > 0) this.aba = 'historico';
      },
      error: (err) => {
        this.erro = mensagemDeErro(err);
        this.carregando = false;
      },
    });
  }

  cancelar(r: Reserva) {
    this.cancelandoId = r.id;
    delete this.erroCancelamento[r.id];
    this.conta.cancelar(r.id).subscribe({
      next: (atualizada) => {
        this.reservas = this.reservas.map((x) => (x.id === r.id ? { ...x, status: atualizada.status } : x));
        this.cancelandoId = null;
        this.confirmandoId = null;
        this.aviso = `Reserva #${r.id.toString().padStart(5, '0')} (${r.veiculo.modelo.descricao}) cancelada.`;
      },
      error: (err) => {
        this.erroCancelamento[r.id] = mensagemDeErro(err);
        this.cancelandoId = null;
        this.confirmandoId = null;
      },
    });
  }
}
