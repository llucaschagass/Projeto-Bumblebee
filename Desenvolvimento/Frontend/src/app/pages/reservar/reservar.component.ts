import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { GrupoService } from '../../services/grupo.service';
import { ReservaService } from '../../services/reserva.service';
import { AuthService } from '../../services/auth.service';
import { Grupo } from '../../models/grupo.model';
import { ClienteInput, Reserva } from '../../models/reserva.model';
import { calcularDiarias, mensagemDeErro, paraInputLocal, paraIso, periodoPadrao } from '../../utils/datas';
import { iconeDoGrupo } from '../../utils/grupo-icone';

@Component({
  selector: 'app-reservar',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './reservar.component.html',
  // Conteúdo muda conforme login (que só existe no navegador)
  host: { ngSkipHydration: 'true' },
})
export class ReservarComponent implements OnInit {
  grupos: Grupo[] = [];
  grupoId: number | null = null;

  inicio = '';
  fim = '';
  agora = paraInputLocal(new Date());

  cliente: ClienteInput = { nome: '', email: '', cpfCnpj: '', telefone: '' };

  carregando = true;
  verificando = false;
  enviando = false;
  erro = '';
  /** O e-mail/CPF informado já tem conta: precisa entrar para reservar. */
  precisaEntrar = false;
  reserva: Reserva | null = null;

  icone = iconeDoGrupo;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private grupoService: GrupoService,
    private reservaService: ReservaService,
    public auth: AuthService,
  ) {}

  /** URL atual (com período e grupo) para voltar depois do login. */
  get urlAtual(): string {
    return this.router.createUrlTree(['/reservar'], {
      queryParams: { grupoId: this.grupoId ?? undefined, inicio: this.inicio, fim: this.fim },
    }).toString();
  }

  sairDaConta() {
    this.auth.sair();
  }

  ngOnInit() {
    const q = this.route.snapshot.queryParamMap;
    const padrao = periodoPadrao();
    this.inicio = q.get('inicio') || padrao.inicio;
    this.fim = q.get('fim') || padrao.fim;
    const id = Number(q.get('grupoId'));
    this.grupoId = Number.isFinite(id) && id > 0 ? id : null;

    this.atualizarDisponibilidade();
  }

  get diarias(): number {
    return calcularDiarias(this.inicio, this.fim);
  }

  get grupoSelecionado(): Grupo | undefined {
    return this.grupos.find((g) => g.id === this.grupoId);
  }

  get total(): number {
    return (this.grupoSelecionado?.valorDiaria ?? 0) * this.diarias;
  }

  get podeConfirmar(): boolean {
    return !!this.grupoSelecionado && this.grupoSelecionado.disponiveis > 0 && this.diarias > 0 && !this.enviando;
  }

  /**
   * Recalcula quantos carros estão livres por grupo no período escolhido.
   * @param manterErro true quando chamado após uma falha ao reservar, para não apagar a mensagem.
   */
  atualizarDisponibilidade(manterErro = false) {
    if (!manterErro) {
      this.erro = '';
      this.precisaEntrar = false;
    }
    if (this.diarias === 0) {
      this.carregando = false;
      this.erro = 'A devolução precisa ser depois da retirada.';
      return;
    }

    this.verificando = true;
    this.grupoService.pesquisarDisponibilidade(this.inicio, this.fim).subscribe({
      next: (grupos) => {
        this.grupos = grupos;
        this.carregando = false;
        this.verificando = false;
        if (this.grupoId && !this.grupoSelecionado) this.grupoId = null;
      },
      error: (err) => {
        this.carregando = false;
        this.verificando = false;
        this.erro = mensagemDeErro(err);
      },
    });
  }

  selecionar(grupo: Grupo) {
    if (grupo.disponiveis > 0) this.grupoId = grupo.id;
  }

  confirmar(form: NgForm) {
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.erro = 'Preencha seus dados corretamente para continuar.';
      return;
    }
    if (!this.podeConfirmar || !this.grupoId) {
      this.erro = 'Escolha uma categoria com veículos disponíveis.';
      return;
    }

    this.enviando = true;
    this.erro = '';
    this.precisaEntrar = false;

    this.reservaService
      .criar({
        dataInicio: paraIso(this.inicio),
        dataFim: paraIso(this.fim),
        grupoId: this.grupoId,
        // Logado: a API usa a conta do token
        cliente: this.auth.logado()
          ? undefined
          : { ...this.cliente, telefone: this.cliente.telefone || undefined },
      })
      .subscribe({
        next: (reserva) => {
          this.reserva = reserva;
          this.enviando = false;
          window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        error: (err) => {
          this.enviando = false;
          this.erro = mensagemDeErro(err, 'Não foi possível concluir a reserva.');
          this.precisaEntrar = err instanceof HttpErrorResponse && err.status === 409;
          // A disponibilidade pode ter mudado enquanto o usuário preenchia
          this.atualizarDisponibilidade(true);
        },
      });
  }

  novaReserva() {
    this.reserva = null;
    this.router.navigate(['/reservar']).then(() => this.ngOnInit());
  }
}
