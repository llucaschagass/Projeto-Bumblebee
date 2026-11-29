import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { ContaService } from './conta.service';
import { AuthGuard, ClienteId } from './auth.guard';
import { EntrarDto, RegistrarDto } from './dto/auth.dto';

@ApiTags('Autenticação')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('registrar')
  @ApiOperation({ summary: 'Cria a conta do cliente (ou define senha para quem já reservou sem conta)' })
  registrar(@Body() dto: RegistrarDto) {
    return this.auth.registrar(dto);
  }

  @Post('entrar')
  @HttpCode(200)
  @ApiOperation({ summary: 'Login com e-mail e senha; retorna o token JWT' })
  entrar(@Body() dto: EntrarDto) {
    return this.auth.entrar(dto);
  }
}

@ApiTags('Minha Conta')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('conta')
export class ContaController {
  constructor(private conta: ContaService) {}

  @Get()
  @ApiOperation({ summary: 'Dados do cliente logado' })
  perfil(@ClienteId() clienteId: number) {
    return this.conta.perfil(clienteId);
  }

  @Get('reservas')
  @ApiOperation({ summary: 'Reservas do cliente logado' })
  reservas(@ClienteId() clienteId: number) {
    return this.conta.reservas(clienteId);
  }

  @Patch('reservas/:id/cancelar')
  @ApiOperation({ summary: 'Cancela uma reserva futura do cliente logado' })
  cancelar(@ClienteId() clienteId: number, @Param('id', ParseIntPipe) id: number) {
    return this.conta.cancelar(clienteId, id);
  }
}
