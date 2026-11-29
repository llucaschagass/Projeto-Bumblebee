import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { clientePublico } from '../clientes/cliente-publico';

const veiculoComModelo = { include: { modelo: { include: { grupo: true } } } } as const;

@Injectable()
export class ContaService {
  constructor(private prisma: PrismaService) {}

  async perfil(clienteId: number) {
    const cliente = await this.prisma.cliente.findUnique({ where: { id: clienteId }, select: clientePublico });
    // Token válido de um cliente que foi removido
    if (!cliente) throw new UnauthorizedException('Conta não encontrada. Entre novamente.');
    return cliente;
  }

  reservas(clienteId: number) {
    return this.prisma.reserva.findMany({
      where: { clienteId },
      orderBy: { dataInicio: 'desc' },
      include: { veiculo: veiculoComModelo },
    });
  }

  async cancelar(clienteId: number, reservaId: number) {
    const reserva = await this.prisma.reserva.findUnique({ where: { id: reservaId } });

    // Reserva de outro cliente responde como inexistente (não revela que existe)
    if (!reserva || reserva.clienteId !== clienteId) {
      throw new NotFoundException('Reserva não encontrada.');
    }
    if (reserva.status !== 'ATIVA') {
      throw new BadRequestException('Só é possível cancelar reservas ativas.');
    }
    if (reserva.dataInicio <= new Date()) {
      throw new BadRequestException('Esta reserva já começou e não pode mais ser cancelada pelo site.');
    }

    return this.prisma.reserva.update({
      where: { id: reservaId },
      data: { status: 'CANCELADA' },
      include: { veiculo: veiculoComModelo },
    });
  }
}
