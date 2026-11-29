// Garante que os testes e2e usem um banco isolado (prisma/test.db)
process.env.DATABASE_URL = 'file:./test.db';
