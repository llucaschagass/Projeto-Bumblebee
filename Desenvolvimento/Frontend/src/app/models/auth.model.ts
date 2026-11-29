export interface Cliente {
  id: number;
  nome: string;
  email: string;
  cpfCnpj: string;
  telefone?: string | null;
}

export interface Sessao {
  token: string;
  cliente: Cliente;
}
