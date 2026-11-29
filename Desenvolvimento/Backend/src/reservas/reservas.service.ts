import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { UpdateReservaDto } from './dto/update-reserva.dto';
import { PrismaService } from '../prisma.service';
import { CreateClienteDto } from '../clientes/dto/create-cliente.dto';
import { clientePublico, normalizarEmail } from '../clientes/cliente-publico';

const veiculoComModelo = { include: { modelo: { include: { grupo: true } } } } as const;

@Injectable()
export class ReservasService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateReservaDto) {
    const inicio = new Date(dto.dataInicio);
    const fim = new Date(dto.dataFim);

    // 1. Validação de Datas
    if (isNaN(inicio.getTime()) || isNaN(fim.getTime())) {
      throw new BadRequestException('Datas de retirada e devolução inválidas.');
    }
    if (fim <= inicio) {
      throw new BadRequestException('A data final deve ser maior que a inicial.');
    }

    // 2. Resolve o cliente (ID existente ou dados enviados)
    const clienteId = await this.resolverCliente(dto);

    let carroDisponivelId: number;
    let valorDiaria: number;

    // Uma reserva só bloqueia o carro enquanto estiver ATIVA
    // (mesma regra usada em GET /grupos/disponibilidade)
    const conflitoNoPeriodo = {
      status: 'ATIVA',
      dataInicio: { lt: fim },
      dataFim: { gt: inicio },
    };

    // Cliente escolheu um grupo de veículos
    if (dto.grupoId) {
      // Busca o primeiro carro do grupo que NÃO tem conflito de agenda
      const veiculoVago = await this.prisma.veiculo.findFirst({
        where: {
          modelo: { grupoId: Number(dto.grupoId) },
          reservas: { none: conflitoNoPeriodo },
        },
        orderBy: { id: 'asc' },
        ...veiculoComModelo,
      });

      if (!veiculoVago) {
        throw new BadRequestException('Não há veículos disponíveis neste grupo para o período selecionado.');
      }

      carroDisponivelId = veiculoVago.id;
      valorDiaria = veiculoVago.modelo.grupo.valorDiaria;
    }

    // Cliente escolheu um veículo específico
    else if (dto.veiculoId) {
      const veiculo = await this.prisma.veiculo.findUnique({
        where: { id: Number(dto.veiculoId) },
        ...veiculoComModelo,
      });

      if (!veiculo) throw new NotFoundException('Veículo não encontrado.');

      const conflito = await this.prisma.reserva.findFirst({
        where: { veiculoId: veiculo.id, ...conflitoNoPeriodo },
      });

      if (conflito) {
        throw new BadRequestException('Este veículo específico já está reservado neste período.');
      }

      carroDisponivelId = veiculo.id;
      valorDiaria = veiculo.modelo.grupo.valorDiaria;
    } else {
      throw new BadRequestException('Você deve informar o Grupo (grupoId) ou o Veículo (veiculoId).');
    }

    // 3. Calcula Valor Total (fração de dia conta como diária cheia, mínimo 1)
    const diffDays = Math.ceil((fim.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24));
    const diasCobrados = Math.max(diffDays, 1);
    const total = diasCobrados * valorDiaria;

    // 4. Efetiva a Reserva
    return this.prisma.reserva.create({
      data: {
        dataInicio: inicio,
        dataFim: fim,
        clienteId,
        veiculoId: carroDisponivelId,
        valorTotal: total,
        status: 'ATIVA',
      },
      include: { cliente: { select: clientePublico }, veiculo: veiculoComModelo },
    });
  }

  findAll() {
    return this.prisma.reserva.findMany({
      orderBy: { id: 'desc' },
      include: { cliente: { select: clientePublico }, veiculo: veiculoComModelo },
    });
  }

  async findOne(id: number) {
    const reserva = await this.prisma.reserva.findUnique({
      where: { id },
      include: { cliente: { select: clientePublico }, veiculo: veiculoComModelo },
    });
    if (!reserva) throw new NotFoundException(`Reserva com ID ${id} não encontrada.`);
    return reserva;
  }

  update(id: number, dto: UpdateReservaDto) {
    // Apenas campos que existem na tabela podem ser atualizados diretamente
    const { status, dataInicio, dataFim } = dto;
    return this.prisma.reserva.update({
      where: { id },
      data: {
        status,
        dataInicio: dataInicio ? new Date(dataInicio) : undefined,
        dataFim: dataFim ? new Date(dataFim) : undefined,
      },
    });
  }

  remove(id: number) {
    return this.prisma.reserva.delete({ where: { id } });
  }

  private async resolverCliente(dto: CreateReservaDto): Promise<number> {
    if (dto.clienteId) {
      const existe = await this.prisma.cliente.findUnique({ where: { id: Number(dto.clienteId) } });
      if (!existe) throw new NotFoundException('Cliente não encontrado.');
      return existe.id;
    }

    const c = dto.cliente;
    if (!c) {
      throw new BadRequestException('Informe o cliente (clienteId) ou os dados do cliente (cliente).');
    }
    this.validarCliente(c);
    const email = normalizarEmail(c.email);

    const existente = await this.prisma.cliente.findFirst({
      where: { OR: [{ cpfCnpj: c.cpfCnpj }, { email }] },
    });

    if (existente?.senhaHash) {
      // Quem tem conta precisa estar logado: evita que terceiros reservem/alterem dados em nome dele
      throw new ConflictException('Este e-mail ou CPF/CNPJ já possui conta. Entre na sua conta para reservar.');
    }

    if (existente) {
      // Só atualiza dados de contato; não troca CPF/e-mail de um cadastro existente
      await this.prisma.cliente.update({
        where: { id: existente.id },
        data: { nome: c.nome, telefone: c.telefone ?? existente.telefone },
      });
      return existente.id;
    }

    const novo = await this.prisma.cliente.create({
      data: { nome: c.nome, email, cpfCnpj: c.cpfCnpj, telefone: c.telefone },
    });
    return novo.id;
  }

  private validarCliente(c: CreateClienteDto) {
    const faltando = (['nome', 'email', 'cpfCnpj'] as const).filter((k) => !c[k]?.toString().trim());
    if (faltando.length) {
      throw new BadRequestException(`Dados do cliente incompletos: ${faltando.join(', ')}.`);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) {
      throw new BadRequestException('E-mail do cliente inválido.');
    }
  }
}
