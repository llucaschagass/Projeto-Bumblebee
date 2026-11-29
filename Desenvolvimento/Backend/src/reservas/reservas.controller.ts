import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ReservasService } from './reservas.service';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { UpdateReservaDto } from './dto/update-reserva.dto';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ClienteId, OptionalAuthGuard } from '../auth/auth.guard';

@ApiTags('Reservas')
@Controller('reservas')
export class ReservasController {
  constructor(private readonly reservasService: ReservasService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({
    summary: 'Cria uma reserva e calcula o valor total automaticamente',
    description: 'Com token (cliente logado) a reserva vai para a conta dele e os dados de cliente do body são ignorados.',
  })
  create(@Body() createReservaDto: CreateReservaDto, @ClienteId() clienteLogado?: number) {
    if (clienteLogado) {
      createReservaDto = { ...createReservaDto, clienteId: clienteLogado, cliente: undefined };
    }
    return this.reservasService.create(createReservaDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista todas as reservas' })
  findAll() {
    return this.reservasService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca reserva por ID' })
  findOne(@Param('id') id: string) {
    return this.reservasService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza uma reserva (ex: cancelar, finalizar)' })
  update(@Param('id') id: string, @Body() updateReservaDto: UpdateReservaDto) {
    return this.reservasService.update(+id, updateReservaDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove uma reserva' })
  remove(@Param('id') id: string) {
    return this.reservasService.remove(+id);
  }
}