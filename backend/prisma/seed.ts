import 'dotenv/config';
import { argon2id } from 'hash-wasm';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, UserType } from '../generated/prisma/client.js';
import { PasswordService } from '../src/security/password/password.service.js';

async function main() {
  const url = process.env.DATABASE_URL;
  const email = process.env.SEED_MANAGER_EMAIL;
  const password = process.env.SEED_MANAGER_PASSWORD;
  const phone = process.env.SEED_MANAGER_PHONE;

  if (!url || !email || !password) {
    throw new Error(
      'Faltam DATABASE_URL, SEED_MANAGER_EMAIL ou SEED_MANAGER_PASSWORD no .env',
    );
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: url }),
  });
  const passwordService = new PasswordService();

  try {
    const passwordHash = await passwordService.hash(password);

    const user = await prisma.user.upsert({
      where: { email },
      update: { role: UserType.ADMIN },
      create: {
        email,
        name: 'Administrador',
        passwordHash,
        role: UserType.ADMIN,
        phone: phone ?? '',
      },
    });

    console.log(`Seed ok: ${user.email} (${user.userType})`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
