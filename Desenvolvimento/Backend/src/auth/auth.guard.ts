import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  createParamDecorator,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

export type RequestComCliente = Request & { clienteId?: number };

async function autenticar(jwt: JwtService, req: RequestComCliente, obrigatorio: boolean) {
  const [tipo, token] = req.headers.authorization?.split(' ') ?? [];

  if (tipo !== 'Bearer' || !token) {
    if (obrigatorio) throw new UnauthorizedException('Faça login para continuar.');
    return true;
  }

  try {
    const payload = await jwt.verifyAsync<{ sub: number }>(token);
    req.clienteId = payload.sub;
    return true;
  } catch {
    // Token enviado mas inválido/expirado: sempre 401, para o front deslogar
    throw new UnauthorizedException('Sessão expirada. Entre novamente.');
  }
}

/** Exige um token válido. Disponibiliza o id via @ClienteId(). */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwt: JwtService) {}
  canActivate(ctx: ExecutionContext) {
    return autenticar(this.jwt, ctx.switchToHttp().getRequest(), true);
  }
}

/** Aceita requisições anônimas, mas identifica o cliente se houver token. */
@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private jwt: JwtService) {}
  canActivate(ctx: ExecutionContext) {
    return autenticar(this.jwt, ctx.switchToHttp().getRequest(), false);
  }
}

/** Id do cliente autenticado (ou undefined com OptionalAuthGuard sem token). */
export const ClienteId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<RequestComCliente>().clienteId,
);
