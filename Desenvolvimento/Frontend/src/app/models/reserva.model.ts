export interface ClienteInput {
  nome: string;
  email: string;
  cpfCnpj: string;
  telefone?: string;
}

export interface NovaReserva {
  dataInicio: string;
  dataFim: string;
  grupoId: number;
  cliente?: ClienteInput;
}

export interface Reserva {
  id: number;
  dataInicio: string;
  dataFim: string;
  status: 'ATIVA' | 'CONCLUIDA' | 'CANCELADA';
  valorTotal: number;
  cliente: ClienteInput & { id: number };
  veiculo: {
    id: number;
    placa: string;
    cor: string;
    fabricacaoModelo: string;
    modelo: {
      descricao: string;
      marca: string;
      grupo: { id: number; descricao: string; valorDiaria: number };
    };
  };
}
