import { ArgumentsHost, Catch, HttpStatus } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '@prisma/client';
import { Response } from 'express';

/**
 * Converte erros conhecidos do Prisma em respostas HTTP adequadas
 * (em vez de um 500 genérico).
 */
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter extends BaseExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();

    const map: Record<string, { status: number; message: string }> = {
      P2002: {
        status: HttpStatus.CONFLICT,
        message: `Já existe um registro com este valor único (${(exception.meta?.target as string[] | undefined)?.join(', ') ?? 'campo'}).`,
      },
      P2003: { status: HttpStatus.CONFLICT, message: 'Registro possui vínculos e não pode ser alterado/removido.' },
      P2025: { status: HttpStatus.NOT_FOUND, message: 'Registro não encontrado.' },
    };

    const mapped = map[exception.code];
    if (!mapped) return super.catch(exception, host);

    res.status(mapped.status).json({ statusCode: mapped.status, message: mapped.message });
  }
}
