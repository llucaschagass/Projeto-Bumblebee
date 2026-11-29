# Bumblebee API 🚗🤖

Backend do sistema de aluguel de carros e gestão de frotas **Bumblebee**.  
Esta API RESTful gerencia todo o fluxo de veículos, clientes, categorias e reservas.

---

## 🛠 Tecnologias Utilizadas

- NestJS — Framework Node.js progressivo para aplicações server-side.
- Prisma ORM — ORM moderno para Node.js e TypeScript.
- SQLite — Banco de dados leve baseado em arquivo.
- Swagger (OpenAPI) — Documentação automática e interativa.
- TypeScript — Tipagem estática para desenvolvimento seguro.

---

## ⚙️ Instalação e Configuração

```bash
cp .env.example .env   # DATABASE_URL="file:./dev.db"
npm install
npm run start:dev
```

O `start:dev` (e o `start`) roda antes o `npm run db:setup`, que:

1. aplica as migrations pendentes (`prisma migrate deploy`);
2. roda o seed (`prisma/seed.ts`), que **só popula se o banco estiver vazio**. Reiniciar a API não apaga reservas.

Comandos úteis:

| Comando | O que faz |
| --- | --- |
| `npm run db:seed` | Roda o seed (ignorado se já houver dados) |
| `npm run db:reset` | Apaga o `dev.db`, recria as tabelas e roda o seed |
| `npx prisma studio` | Abre o Prisma Studio para ver os dados |

Dados do seed: 4 grupos (Econômico, Compacto, SUV, Premium), 7 modelos, 10 veículos e 1 cliente.

A API fica em http://localhost:3000.

---

## 🔐 Conta do cliente (login)

Login com e-mail e senha (bcrypt) e token JWT válido por 7 dias. A chave fica em `JWT_SECRET` no `.env`; troque-a em produção.

| Rota | Auth | Descrição |
| --- | --- | --- |
| `POST /auth/registrar` | — | Cria a conta. Quem já reservou sem conta pode criar a senha informando o **mesmo e-mail e CPF/CNPJ**. |
| `POST /auth/entrar` | — | Login; retorna `{ token, cliente }` |
| `GET /conta` | Bearer | Dados do cliente logado |
| `GET /conta/reservas` | Bearer | Reservas do cliente logado |
| `PATCH /conta/reservas/:id/cancelar` | Bearer | Cancela uma reserva própria, ativa e que ainda não começou |
| `POST /reservas` | opcional | Com token, a reserva vai para a conta do cliente logado |

Regras de segurança:
- A senha (`senhaHash`) nunca é retornada por nenhuma rota.
- Reserva anônima com e-mail/CPF de quem já tem conta é recusada (409): é preciso entrar.
- Um cliente não vê nem cancela reservas de outro (responde 404).

> ⚠️ As rotas administrativas (`/clientes`, `/veiculos`, `/grupos`, `GET /reservas`...) continuam **sem autenticação**, como antes. Antes de publicar, proteja-as com um perfil de administrador.

---

## 📚 Documentação da API

Acesse o Swagger em:  
http://localhost:3000/api

---

## 🧪 Testes

Teste end-to-end (fluxo de reserva completo, em um banco isolado `prisma/test.db`):  
npm run test:e2e

Rodar testes unitários:  
npm run test

Cobertura de testes:  
npm run test:cov

---

## 📝 Licença

Este projeto está sob a licença MIT.