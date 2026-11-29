/**
 * Campos do cliente que podem sair da API.
 * Use sempre este select ao retornar um cliente — nunca exponha `senhaHash`.
 */
export const clientePublico = {
  id: true,
  nome: true,
  email: true,
  cpfCnpj: true,
  telefone: true,
  inseridoEm: true,
} as const;

/** Normaliza e-mail para comparação/armazenamento. */
export const normalizarEmail = (email: string) => email.trim().toLowerCase();

/** Apenas os dígitos de um CPF/CNPJ (para comparar formatos diferentes). */
export const apenasDigitos = (valor: string) => valor.replace(/\D/g, '');
