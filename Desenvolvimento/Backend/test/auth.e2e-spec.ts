import { Test, TestingModule } from '@nestjs/testing';
import { HttpAdapterHost } from '@nestjs/core';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaExceptionFilter } from './../src/prisma-exception.filter';

/** Login do cliente e área "Minha Conta". */
describe('Autenticação e Minha Conta (e2e)', () => {
  let app: INestApplication<App>;
  const http = () => request(app.getHttpServer());

  const ana = { nome: 'Ana Conta', email: 'Ana@Conta.com', cpfCnpj: '321.654.987-00', telefone: '(11) 91111-2222', senha: 'segredo123' };
  let tokenAna: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication();
    app.useGlobalFilters(new PrismaExceptionFilter(app.get(HttpAdapterHost).httpAdapter));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('registra, normaliza o e-mail e nunca devolve a senha', async () => {
    const res = await http().post('/auth/registrar').send(ana).expect(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.cliente).toMatchObject({ nome: 'Ana Conta', email: 'ana@conta.com' });
    expect(JSON.stringify(res.body)).not.toMatch(/senha/i);
    tokenAna = res.body.token;

    // Nenhuma rota pública expõe o hash
    const clientes = await http().get('/clientes').expect(200);
    expect(JSON.stringify(clientes.body)).not.toMatch(/senhaHash/);
  });

  it('valida cadastro e impede conta duplicada', async () => {
    await http().post('/auth/registrar').send({ ...ana, email: 'x@y.com', cpfCnpj: '1', senha: '123' }).expect(400);
    await http().post('/auth/registrar').send({ ...ana, email: 'invalido', cpfCnpj: '2' }).expect(400);
    await http().post('/auth/registrar').send(ana).expect(409);
  });

  it('login: sucesso com qualquer caixa no e-mail, 401 com senha errada ou e-mail inexistente', async () => {
    const ok = await http().post('/auth/entrar').send({ email: 'ANA@conta.com', senha: ana.senha }).expect(200);
    expect(ok.body.cliente.email).toBe('ana@conta.com');

    const errada = await http().post('/auth/entrar').send({ email: ana.email, senha: 'errada' }).expect(401);
    const inexistente = await http().post('/auth/entrar').send({ email: 'nao@existe.com', senha: 'x' }).expect(401);
    // Mesma mensagem nos dois casos (não revela quais e-mails existem)
    expect(errada.body.message).toBe(inexistente.body.message);
  });

  it('/conta exige token válido', async () => {
    await http().get('/conta').expect(401);
    await http().get('/conta').set('Authorization', 'Bearer token-falso').expect(401);
    const me = await http().get('/conta').set('Authorization', `Bearer ${tokenAna}`).expect(200);
    expect(me.body.email).toBe('ana@conta.com');
  });

  it('reserva logado vai para a conta; cliente vê só as próprias reservas e cancela as futuras', async () => {
    const auth = { Authorization: `Bearer ${tokenAna}` };

    // Logado: dados de cliente no body são ignorados
    const reserva = await http()
      .post('/reservas')
      .set(auth)
      .send({
        dataInicio: '2031-03-01T10:00:00.000Z',
        dataFim: '2031-03-03T10:00:00.000Z',
        grupoId: 1,
        cliente: { nome: 'Outro', email: 'outro@x.com', cpfCnpj: '000' },
      })
      .expect(201);
    expect(reserva.body.cliente.email).toBe('ana@conta.com');

    // Reserva de outra pessoa (anônima)
    const alheia = await http()
      .post('/reservas')
      .send({
        dataInicio: '2031-03-01T10:00:00.000Z',
        dataFim: '2031-03-02T10:00:00.000Z',
        grupoId: 1,
        cliente: { nome: 'Bruno', email: 'bruno@x.com', cpfCnpj: '555.555.555-55' },
      })
      .expect(201);

    const minhas = await http().get('/conta/reservas').set(auth).expect(200);
    expect(minhas.body.map((r: any) => r.id)).toEqual([reserva.body.id]);
    expect(minhas.body[0].veiculo.modelo.grupo.descricao).toBeDefined();

    // Não pode cancelar a reserva de outro (404, sem revelar que existe)
    await http().patch(`/conta/reservas/${alheia.body.id}/cancelar`).set(auth).expect(404);

    const cancelada = await http().patch(`/conta/reservas/${reserva.body.id}/cancelar`).set(auth).expect(200);
    expect(cancelada.body.status).toBe('CANCELADA');
    await http().patch(`/conta/reservas/${reserva.body.id}/cancelar`).set(auth).expect(400);
  });

  it('não cancela reserva que já começou', async () => {
    const auth = { Authorization: `Bearer ${tokenAna}` };
    const inicio = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const fim = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
    const r = await http().post('/reservas').set(auth).send({ dataInicio: inicio, dataFim: fim, grupoId: 2 }).expect(201);
    const res = await http().patch(`/conta/reservas/${r.body.id}/cancelar`).set(auth).expect(400);
    expect(res.body.message).toMatch(/já começou/);
  });

  it('reserva anônima com e-mail de quem tem conta é recusada', async () => {
    const res = await http()
      .post('/reservas')
      .send({
        dataInicio: '2031-05-01T10:00:00.000Z',
        dataFim: '2031-05-02T10:00:00.000Z',
        grupoId: 1,
        cliente: { nome: 'Impostor', email: 'ana@conta.com', cpfCnpj: '999' },
      })
      .expect(409);
    expect(res.body.message).toMatch(/Entre na sua conta/);
  });

  it('quem reservou sem conta pode criar senha só informando e-mail E CPF do cadastro', async () => {
    // Bruno reservou sem conta no teste anterior (bruno@x.com / 555.555.555-55)
    await http()
      .post('/auth/registrar')
      .send({ nome: 'Bruno', email: 'bruno@x.com', cpfCnpj: '111.111.111-11', senha: 'senha123' })
      .expect(409);

    // CPF em outro formato é aceito (compara só os dígitos)
    const ok = await http()
      .post('/auth/registrar')
      .send({ nome: 'Bruno Silva', email: 'bruno@x.com', cpfCnpj: '55555555555', senha: 'senha123' })
      .expect(201);

    const minhas = await http().get('/conta/reservas').set('Authorization', `Bearer ${ok.body.token}`).expect(200);
    expect(minhas.body).toHaveLength(1);
  });
});
