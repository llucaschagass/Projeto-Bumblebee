import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupSwagger } from './swagger';
import { json, urlencoded } from 'express';
import { PrismaExceptionFilter } from './prisma-exception.filter';

async function bootstrap() {
  // Carrega o .env (JWT_SECRET etc.) — o Prisma lê o DATABASE_URL por conta própria
  try {
    process.loadEnvFile();
  } catch {
    console.warn('Arquivo .env não encontrado; usando variáveis do ambiente.');
  }

  const app = await NestFactory.create(AppModule);

  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ extended: true, limit: '50mb' }));
  app.useGlobalFilters(new PrismaExceptionFilter(app.get(HttpAdapterHost).httpAdapter));
  setupSwagger(app);
  app.enableCors();

  const port = Number(process.env.PORT) || 3000;
  await app.listen(port);
  console.log(`Bumblebee API rodando em http://localhost:${port} (Swagger em /api)`);
}
bootstrap();
