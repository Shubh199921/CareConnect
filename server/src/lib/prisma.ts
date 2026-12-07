import { PrismaClient } from '@prisma/client';
import { ENV } from '../config/env';

declare global {
  var prisma: PrismaClient | undefined;
}

export const prisma =
  global.prisma ||
  new PrismaClient({
    log: ENV.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (ENV.NODE_ENV !== 'production') {
  global.prisma = prisma;
}

let cachedDbAvailable: boolean | null = null;
let lastDbCheckAt = 0;

export async function checkDatabaseConnection(): Promise<boolean> {
  if (ENV.NODE_ENV === 'test') return false;
  const now = Date.now();
  if (cachedDbAvailable !== null && now - lastDbCheckAt < 15000) {
    return cachedDbAvailable;
  }
  try {
    await prisma.$queryRaw`SELECT 1`;
    cachedDbAvailable = true;
  } catch {
    cachedDbAvailable = false;
  }
  lastDbCheckAt = now;
  return cachedDbAvailable;
}
