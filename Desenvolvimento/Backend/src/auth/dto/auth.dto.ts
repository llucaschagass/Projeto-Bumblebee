import { ApiProperty } from '@nestjs/swagger';
import { CreateClienteDto } from '../../clientes/dto/create-cliente.dto';

export class RegistrarDto extends CreateClienteDto {
  @ApiProperty({ example: 'minhaSenha123', description: 'Senha (mínimo 6 caracteres)' })
  senha: string;
}

export class EntrarDto {
  @ApiProperty({ example: 'joao@email.com' })
  email: string;

  @ApiProperty({ example: 'minhaSenha123' })
  senha: string;
}
