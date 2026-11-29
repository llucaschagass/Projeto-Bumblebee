import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Seed idempotente: só popula o banco se ele estiver vazio.
 * Assim pode rodar em todo `npm run start:dev` sem apagar reservas feitas.
 * Para recriar tudo do zero use `npm run db:reset`.
 */

type SeedVeiculo = { placa: string; cor: string; km: number; ano: string };
type SeedModelo = { descricao: string; marca: string; veiculos: SeedVeiculo[] };
type SeedGrupo = { descricao: string; valorDiaria: number; modelos: SeedModelo[] };

const grupos: SeedGrupo[] = [
  {
    descricao: 'Grupo A - Econômico',
    valorDiaria: 90,
    modelos: [
      {
        descricao: 'Fiat Mobi Like 1.0',
        marca: 'Fiat',
        veiculos: [
          { placa: 'ABC-1234', cor: 'Branco', km: 15000, ano: '2023/2024' },
          { placa: 'ABC-1235', cor: 'Prata', km: 8200, ano: '2024/2025' },
        ],
      },
      {
        descricao: 'Renault Kwid Zen 1.0',
        marca: 'Renault',
        veiculos: [{ placa: 'KWD-2024', cor: 'Vermelho', km: 12000, ano: '2023/2024' }],
      },
    ],
  },
  {
    descricao: 'Grupo B - Compacto',
    valorDiaria: 130,
    modelos: [
      {
        descricao: 'Hyundai HB20 1.0 Sense',
        marca: 'Hyundai',
        veiculos: [
          { placa: 'HBV-2020', cor: 'Branco', km: 21000, ano: '2023/2023' },
          { placa: 'HBV-2021', cor: 'Cinza', km: 4300, ano: '2024/2025' },
        ],
      },
      {
        descricao: 'Chevrolet Onix LT 1.0 Turbo',
        marca: 'Chevrolet',
        veiculos: [{ placa: 'ONX-1010', cor: 'Preto', km: 9800, ano: '2024/2024' }],
      },
    ],
  },
  {
    descricao: 'Grupo S - SUV Automático',
    valorDiaria: 250,
    modelos: [
      {
        descricao: 'Jeep Compass Longitude',
        marca: 'Jeep',
        veiculos: [
          { placa: 'XYZ-9876', cor: 'Preto', km: 5000, ano: '2024/2025' },
          { placa: 'XYZ-9877', cor: 'Branco', km: 11000, ano: '2023/2024' },
        ],
      },
      {
        descricao: 'Toyota Corolla Cross XRE',
        marca: 'Toyota',
        veiculos: [{ placa: 'CRS-4040', cor: 'Prata', km: 7600, ano: '2024/2025' }],
      },
    ],
  },
  {
    descricao: 'Grupo P - Premium Esportivo',
    valorDiaria: 690,
    modelos: [
      {
        descricao: 'Chevrolet Camaro SS 6.2 V8',
        marca: 'Chevrolet',
        veiculos: [{ placa: 'BEE-0001', cor: 'Amarelo', km: 3200, ano: '2023/2024' }],
      },
    ],
  },
];

async function main() {
  const existentes = await prisma.grupo.count();
  if (existentes > 0) {
    console.log(`Seed ignorado: banco já possui ${existentes} grupo(s).`);
    return;
  }

  console.log('Banco vazio. Semeando dados iniciais...');

  let seq = 0;
  for (const g of grupos) {
    const grupo = await prisma.grupo.create({
      data: { descricao: g.descricao, valorDiaria: g.valorDiaria },
    });

    for (const m of g.modelos) {
      const modelo = await prisma.veiculoModelo.create({
        data: { descricao: m.descricao, marca: m.marca, grupoId: grupo.id },
      });

      for (const v of m.veiculos) {
        seq++;
        await prisma.veiculo.create({
          data: {
            placa: v.placa,
            chassi: `9BWSEED${String(seq).padStart(10, '0')}`,
            renavam: String(10000000000 + seq),
            fabricacaoModelo: v.ano,
            cor: v.cor,
            km: v.km,
            modeloId: modelo.id,
          },
        });
      }
    }
  }

  await prisma.cliente.create({
    data: {
      nome: 'João da Silva',
      email: 'joao@email.com',
      cpfCnpj: '123.456.789-00',
      telefone: '(11) 99999-9999',
    },
  });

  console.log(`Banco semeado: ${grupos.length} grupos, ${seq} veículos e 1 cliente.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
