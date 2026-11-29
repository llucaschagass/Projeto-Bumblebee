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