import { Module } from '@nestjs/common';
import { GruposModule } from './grupos/grupos.module';
import { VeiculosModelosModule } from './veiculos-modelos/veiculos-modelos.module';
import { VeiculosModule } from './veiculos/veiculos.module';
import { ClientesModule } from './clientes/clientes.module';
import { ReservasModule } from './reservas/reservas.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    GruposModule,
    VeiculosModelosModule,
    VeiculosModule,
    ClientesModule,
    ReservasModule,
    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
