import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../api.config';
import { Cliente, Sessao } from '../models/auth.model';

const CHAVE = 'bumblebee.sessao';

/**
 * Sessão do cliente. O token fica no localStorage (só no navegador;
 * no SSR o usuário é sempre tratado como deslogado).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private noNavegador = isPlatformBrowser(inject(PLATFORM_ID));

  private sessao = signal<Sessao | null>(this.lerSessao());

  readonly cliente = computed(() => this.sessao()?.cliente ?? null);
  readonly logado = computed(() => !!this.sessao());

  get token(): string | null {
    return this.sessao()?.token ?? null;
  }

  entrar(email: string, senha: string): Observable<Sessao> {
    return this.http.post<Sessao>(`${API_URL}/auth/entrar`, { email, senha }).pipe(tap((s) => this.salvar(s)));
  }

  registrar(dados: Omit<Cliente, 'id'> & { senha: string }): Observable<Sessao> {
    return this.http.post<Sessao>(`${API_URL}/auth/registrar`, dados).pipe(tap((s) => this.salvar(s)));
  }

  sair() {
    this.sessao.set(null);
    if (this.noNavegador) {
      try { localStorage.removeItem(CHAVE); } catch { /* storage indisponível */ }
    }
  }

  private salvar(s: Sessao) {
    this.sessao.set(s);
    if (this.noNavegador) {
      try { localStorage.setItem(CHAVE, JSON.stringify(s)); } catch { /* storage indisponível */ }
    }
  }

  private lerSessao(): Sessao | null {
    if (!this.noNavegador) return null;
    try {
      const bruto = localStorage.getItem(CHAVE);
      return bruto ? (JSON.parse(bruto) as Sessao) : null;
    } catch {
      return null;
    }
  }
}
