import { beforeAll, afterAll, beforeEach } from 'vitest';
import { prisma } from '../../src/infrastructure/database/db.js';

beforeAll(async () => {
  await prisma.$connect();
});

beforeEach(async () => {
  // Individual tests will prepare their own test data.
});

afterAll(async () => {
  await prisma.$disconnect();
});
