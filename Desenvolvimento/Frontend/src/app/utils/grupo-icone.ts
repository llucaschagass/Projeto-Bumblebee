import { Grupo } from '../models/grupo.model';

/** Ícone ilustrativo por categoria (não há fotos dos modelos no banco). */
export function iconeDoGrupo(grupo: Pick<Grupo, 'descricao'>): string {
  const d = grupo.descricao.toLowerCase();
  if (d.includes('suv')) return '🚙';
  if (d.includes('premium') || d.includes('esport')) return '🏎️';
  if (d.includes('compacto')) return '🚘';
  return '🚗';
}
