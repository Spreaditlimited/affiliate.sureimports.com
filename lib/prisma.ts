import 'server-only';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const datasourceUrl = (() => {
  const value = process.env.DATABASE_URL;
  if (!value) return undefined;
  const url = new URL(value);
  const certificate = url.searchParams.get('sslcert');
  if (certificate && !certificate.startsWith('/')) {
    url.searchParams.set('sslcert', `${process.cwd()}/${certificate.replace(/^\.\//, '')}`);
  }
  return url.toString();
})();

export const prisma = globalForPrisma.prisma ??
  (datasourceUrl
    ? new PrismaClient({ datasources: { db: { url: datasourceUrl } } })
    : new PrismaClient());

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
