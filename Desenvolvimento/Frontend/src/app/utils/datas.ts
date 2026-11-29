import { HttpErrorResponse } from '@angular/common/http';

/** Formata uma Date no formato aceito por <input type="datetime-local"> (horário local). */
export function paraInputLocal(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Converte o valor do datetime-local (horário local do usuário) para ISO/UTC para a API. */
export function paraIso(valorLocal: string): string {
  return new Date(valorLocal).toISOString();
}

/** Mesma regra do backend: fração de dia conta como diária cheia, mínimo 1. */
export function calcularDiarias(inicio: string, fim: string): number {
  const ms = new Date(fim).getTime() - new Date(inicio).getTime();
  if (!(ms > 0)) return 0;
  return Math.max(Math.ceil(ms / 86_400_000), 1);
}

/** Datas padrão de busca: amanhã 10h → 3 dias depois 10h. */
export function periodoPadrao(): { inicio: string; fim: string } {
  const inicio = new Date();
  inicio.setDate(inicio.getDate() + 1);
  inicio.setHours(10, 0, 0, 0);
  const fim = new Date(inicio);
  fim.setDate(fim.getDate() + 3);
  return { inicio: paraInputLocal(inicio), fim: paraInputLocal(fim) };
}

/** Extrai a mensagem de erro amigável vinda do NestJS. */
export function mensagemDeErro(err: unknown, padrao = 'Algo deu errado. Tente novamente.'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'Não foi possível conectar à API. Verifique se o backend está rodando em localhost:3000.';
    const msg = err.error?.message;
    if (Array.isArray(msg)) return msg.join(' ');
    if (typeof msg === 'string') return msg;
  }
  return padrao;
}
