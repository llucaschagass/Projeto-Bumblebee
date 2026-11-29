import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma.service';
import { apenasDigitos, clientePublico, normalizarEmail } from '../clientes/cliente-publico';
import { EntrarDto, RegistrarDto } from './dto/auth.dto';

const SENHA_MINIMA = 6;

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async registrar(dto: RegistrarDto) {
    const nome = dto.nome?.trim();
    const email = dto.email ? normalizarEmail(dto.email) : '';
    const cpfCnpj = dto.cpfCnpj?.trim();

    if (!nome || !email || !cpfCnpj) {
      throw new BadRequestException('Informe nome, e-mail e CPF/CNPJ.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestException('E-mail inválido.');
    }
    if (!dto.senha || dto.senha.length < SENHA_MINIMA) {
      throw new BadRequestException(`A senha precisa ter pelo menos ${SENHA_MINIMA} caracteres.`);
    }

    const senhaHash = await bcrypt.hash(dto.senha, 10);
    const existente = await this.prisma.cliente.findFirst({
      where: { OR: [{ email }, { cpfCnpj }] },
    });

    let id: number;

    if (!existente) {
      const novo = await this.prisma.cliente.create({
        data: { nome, email, cpfCnpj, telefone: dto.telefone || null, senhaHash },
      });
      id = novo.id;
    } else if (existente.senhaHash) {
      throw new ConflictException('Já existe uma conta com este e-mail ou CPF/CNPJ. Faça login.');
    } else if (
      normalizarEmail(existente.email) !== email ||
      apenasDigitos(existente.cpfCnpj) !== apenasDigitos(cpfCnpj)
    ) {
      // Cliente que reservou sem conta: só pode "assumir" o cadastro quem sabe e-mail E CPF
      throw new ConflictException(
        'E-mail ou CPF/CNPJ já cadastrado com outros dados. Use o mesmo e-mail e CPF/CNPJ das suas reservas.',
      );
    } else {
      await this.prisma.cliente.update({
        where: { id: existente.id },
        data: { nome, telefone: dto.telefone || existente.telefone, senhaHash },
      });
      id = existente.id;
    }

    return this.sessao(id);
  }

  async entrar(dto: EntrarDto) {
    const email = dto.email ? normalizarEmail(dto.email) : '';
    const cliente = email ? await this.prisma.cliente.findUnique({ where: { email } }) : null;

    const ok = !!cliente?.senhaHash && !!dto.senha && (await bcrypt.compare(dto.senha, cliente.senhaHash));
    if (!ok) throw new UnauthorizedException('E-mail ou senha inválidos.');

    return this.sessao(cliente!.id);
  }

  private async sessao(id: number) {
    const cliente = await this.prisma.cliente.findUniqueOrThrow({ where: { id }, select: clientePublico });
    const token = await this.jwt.signAsync({ sub: id });
    return { token, cliente };
  }
}
