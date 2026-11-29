import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { mensagemDeErro } from '../../utils/datas';
import { BeeIconComponent } from '../../components/bee-icon/bee-icon.component';

type Modo = 'entrar' | 'cadastro';

@Component({
  selector: 'app-entrar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, BeeIconComponent],
  templateUrl: './entrar.component.html',
  host: { ngSkipHydration: 'true' },
})
export class EntrarComponent implements OnInit {
  modo: Modo = 'entrar';
  voltar = '/minhas-reservas';
  aviso = '';

  login = { email: '', senha: '' };
  cadastro = { nome: '', email: '', cpfCnpj: '', telefone: '', senha: '' };
  mostrarSenha = false;

  enviando = false;
  erro = '';

  constructor(
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  ngOnInit() {
    const q = this.route.snapshot.queryParamMap;
    this.voltar = q.get('voltar') || this.voltar;
    if (q.get('modo') === 'cadastro') this.modo = 'cadastro';
    if (q.get('email')) this.cadastro.email = this.login.email = q.get('email')!;
    if (q.get('expirou')) this.aviso = 'Sua sessão expirou. Entre novamente.';

    if (this.auth.logado()) this.router.navigateByUrl(this.voltar);
  }

  trocar(modo: Modo) {
    this.modo = modo;
    this.erro = '';
  }

  enviar(form: NgForm) {
    this.erro = '';
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.erro = 'Confira os campos destacados.';
      return;
    }

    this.enviando = true;
    const req =
      this.modo === 'entrar'
        ? this.auth.entrar(this.login.email, this.login.senha)
        : this.auth.registrar({ ...this.cadastro, telefone: this.cadastro.telefone || undefined });

    req.subscribe({
      next: () => this.router.navigateByUrl(this.voltar),
      error: (err) => {
        this.enviando = false;
        this.erro = mensagemDeErro(err);
      },
    });
  }
}
