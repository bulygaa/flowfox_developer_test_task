import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Lazy initialization - only create Prisma client when actually used
// This prevents connection errors when Prisma can't connect but Supabase SDK is used instead
let prismaInstance: PrismaClient | null = null;

function getPrisma(): PrismaClient {
  if (!prismaInstance) {
    // Only create Prisma client when actually accessed
    // This prevents connection attempts during module import
    try {
      prismaInstance = globalForPrisma.prisma ?? new PrismaClient({
        log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
      });
      
      if (process.env.NODE_ENV !== 'production') {
        globalForPrisma.prisma = prismaInstance;
      }
    } catch (error) {
      throw new Error('Prisma cannot connect to database. Use Supabase SDK instead. Make sure DATABASE_URL is correct if you need Prisma.');
    }
  }
  return prismaInstance;
}

// Export Prisma with lazy initialization
export const prisma = new Proxy({} as PrismaClient, {
  get(target, prop: string | symbol) {
    const instance = getPrisma();
    const value = instance[prop as keyof PrismaClient];
    if (typeof value === 'function') {
      return value.bind(instance);
    }
    return value;
  },
});

