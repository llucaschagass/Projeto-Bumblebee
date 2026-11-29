import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';
import { PrismaService } from '../prisma.service';
import { clientePublico, normalizarEmail } from './cliente-publico';

@Injectable()
export class ClientesService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateClienteDto) {
    return this.prisma.cliente.create({
      data: this.camposPermitidos(dto) as CreateClienteDto,
      select: clientePublico,
    });
  }

  findAll() {
    return this.prisma.cliente.findMany({ select: clientePublico });
  }

  async findOne(id: number) {
    const cliente = await this.prisma.cliente.findUnique({ where: { id }, select: clientePublico });
    if (!cliente) throw new NotFoundException(`Cliente com ID ${id} não encontrado.`);
    return cliente;
  }

  update(id: number, dto: UpdateClienteDto) {
    return this.prisma.cliente.update({
      where: { id },
      data: this.camposPermitidos(dto),
      select: clientePublico,
    });
  }

  remove(id: number) {
    return this.prisma.cliente.delete({ where: { id }, select: clientePublico });
  }

  /** Impede que o body defina campos internos (ex.: senhaHash) por mass assignment. */
  private camposPermitidos(dto: UpdateClienteDto) {
    const { nome, email, cpfCnpj, telefone } = dto;
    return { nome, email: email ? normalizarEmail(email) : undefined, cpfCnpj, telefone };
  }
}
