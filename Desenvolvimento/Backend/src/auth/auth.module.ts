import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import { AuthController, ContaController } from './auth.controller';
import { AuthService } from './auth.service';
import { ContaService } from './conta.service';

@Module({
  imports: [
    // Global para que os guards possam ser usados em outros módulos (ex.: Reservas).
    // registerAsync: lê o .env só na inicialização (depois do loadEnvFile do main.ts).
    JwtModule.registerAsync({
      global: true,
      useFactory: () => ({
        secret: process.env.JWT_SECRET || 'bumblebee-dev-secret',
        signOptions: { expiresIn: '7d' },
      }),
    }),
  ],
  controllers: [AuthController, ContaController],
  providers: [AuthService, ContaService, PrismaService],
})
export class AuthModule {}
