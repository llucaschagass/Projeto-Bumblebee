import { Test, TestingModule } from '@nestjs/testing';
import { HttpAdapterHost } from '@nestjs/core';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaExceptionFilter } from './../src/prisma-exception.filter';

/**
 * Fluxo end-to-end da locadora, contra um banco SQLite isolado
 * (prisma/test.db, recriado com migrations + seed no globalSetup).
 */
describe('Bumblebee API (e2e)', () => {
  let app: INestApplication<App>;

  const inicio = '2030-01-10T10:00:00.000Z';
  const fim = '2030-01-13T10:00:00.000Z'; // 3 diárias

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalFilters(new PrismaExceptionFilter(app.get(HttpAdapterHost).httpAdapter));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const http = () => request(app.getHttpServer());

  it('GET /grupos lista os grupos do seed com seus modelos', async () => {
    const res = await http().get('/grupos').expect(200);
    expect(res.body.length).toBeGreaterThanOrEqual(4);
    expect(res.body[0]).toMatchObject({ descricao: 'Grupo A - Econômico', valorDiaria: 90 });
    expect(res.body[0].modelos.length).toBeGreaterThan(0);
  });

  it('GET /grupos/disponibilidade valida as datas', async () => {
    await http().get('/grupos/disponibilidade').expect(400);
    await http().get('/grupos/disponibilidade').query({ inicio: 'abc', fim: 'xyz' }).expect(400);
    await http().get('/grupos/disponibilidade').query({ inicio: fim, fim: inicio }).expect(400);
  });

  it('fluxo completo: busca disponibilidade → reserva → frota diminui → esgota → cancela libera', async () => {
    // 1. Disponibilidade inicial do Grupo P (1 Camaro)
    const antes = await http().get('/grupos/disponibilidade').query({ inicio, fim }).expect(200);
    const premium = antes.body.find((g: any) => g.descricao.startsWith('Grupo P'));
    expect(premium).toMatchObject({ totalFrota: 1, disponiveis: 1 });

    // 2. Reserva com dados de um cliente novo
    const reserva = await http()
      .post('/reservas')
      .send({
        dataInicio: inicio,
        dataFim: fim,
        grupoId: premium.id,
        cliente: { nome: 'Maria Teste', email: 'maria@teste.com', cpfCnpj: '999.888.777-66', telefone: '(11) 90000-0000' },
      })
      .expect(201);

    expect(reserva.body).toMatchObject({ status: 'ATIVA', valorTotal: 3 * 690 });
    expect(reserva.body.cliente.email).toBe('maria@teste.com');
    expect(reserva.body.veiculo.placa).toBe('BEE-0001');

    // 3. Grupo agora aparece esgotado no período
    const depois = await http().get('/grupos/disponibilidade').query({ inicio, fim }).expect(200);
    expect(depois.body.find((g: any) => g.id === premium.id).disponiveis).toBe(0);

    // 4. Nova reserva sobreposta no mesmo grupo é recusada; cliente é reaproveitado pelo CPF
    const conflito = await http()
      .post('/reservas')
      .send({
        dataInicio: '2030-01-12T10:00:00.000Z',
        dataFim: '2030-01-15T10:00:00.000Z',
        grupoId: premium.id,
        cliente: { nome: 'Maria Teste', email: 'maria@teste.com', cpfCnpj: '999.888.777-66' },
      })
      .expect(400);
    expect(conflito.body.message).toMatch(/Não há veículos disponíveis/);

    const clientes = await http().get('/clientes').expect(200);
    expect(clientes.body.filter((c: any) => c.cpfCnpj === '999.888.777-66')).toHaveLength(1);

    // 5. Cancelar libera o carro
    await http().patch(`/reservas/${reserva.body.id}`).send({ status: 'CANCELADA' }).expect(200);
    const liberado = await http().get('/grupos/disponibilidade').query({ inicio, fim }).expect(200);
    expect(liberado.body.find((g: any) => g.id === premium.id).disponiveis).toBe(1);
  });

  it('POST /reservas valida entrada', async () => {
    // sem cliente
    await http().post('/reservas').send({ dataInicio: inicio, dataFim: fim, grupoId: 1 }).expect(400);
    // datas invertidas
    await http()
      .post('/reservas')
      .send({ dataInicio: fim, dataFim: inicio, grupoId: 1, clienteId: 1 })
      .expect(400);
    // e-mail inválido
    await http()
      .post('/reservas')
      .send({ dataInicio: inicio, dataFim: fim, grupoId: 1, cliente: { nome: 'X', email: 'x', cpfCnpj: '1' } })
      .expect(400);
  });

  it('erros do Prisma viram 404/409 em vez de 500', async () => {
    await http().get('/grupos/99999').expect(404);
    await http().delete('/clientes/99999').expect(404);
    await http()
      .post('/clientes')
      .send({ nome: 'Dup', email: 'joao@email.com', cpfCnpj: '000' })
      .expect(409);
  });
});
