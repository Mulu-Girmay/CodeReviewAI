import argon2 from 'argon2';
import { createInterface } from 'node:readline/promises';
import { prisma } from '../infrastructure/database/db.js';
import { registerSchema } from '../modules/auth/auth.validation.js';

async function ask(question: string): Promise<string> {
  const readline = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    return await readline.question(question);
  } finally {
    readline.close();
  }
}

function askSecret(question: string): Promise<string> {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    return Promise.reject(new Error('Run this command in an interactive terminal.'));
  }

  return new Promise((resolve, reject) => {
    const input = process.stdin;
    let secret = '';

    const cleanup = () => {
      input.off('data', handleInput);
      input.setRawMode(false);
      input.pause();
      process.stdout.write('\n');
    };

    const handleInput = (buffer: Buffer) => {
      for (const character of buffer.toString('utf8')) {
        if (character === '\u0003' || character === '\u0004') {
          cleanup();
          reject(new Error('Password entry cancelled.'));
          return;
        }

        if (character === '\r' || character === '\n') {
          cleanup();
          resolve(secret);
          return;
        }

        if (character === '\u007f' || character === '\b') {
          secret = secret.slice(0, -1);
        } else if (character >= ' ') {
          secret += character;
        }
      }
    };

    process.stdout.write(question);
    input.setRawMode(true);
    input.resume();
    input.on('data', handleInput);
  });
}

async function createAdministrator() {
  try {
    const email = registerSchema.shape.email
      .parse(await ask('Administrator email: '))
      .toLowerCase();

    const existingUser = await prisma.user.findFirst({
      where: { email },
    });

    if (existingUser) {
      const confirmation = await ask(
        `Account exists. Type PROMOTE to grant administrator access to ${email}: `,
      );

      if (confirmation.trim() !== 'PROMOTE') {
        console.info('No changes made.');
        return;
      }

      const administrator = await prisma.user.update({
        where: { id: existingUser.id },
        data: { role: 'ADMINISTRATOR' },
      });

      console.info(
        `Administrator role granted to ${administrator.email}. Account status remains ${administrator.status}.`,
      );
      return;
    }

    const name = await ask('Administrator name: ');
    const password = await askSecret('Password: ');
    const passwordConfirmation = await askSecret('Confirm password: ');

    if (password !== passwordConfirmation) {
      throw new Error('Passwords do not match.');
    }

    const input = registerSchema.parse({ name, email, password });
    const passwordHash = await argon2.hash(input.password);

    const administrator = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email.toLowerCase(),
        passwordHash,
        role: 'ADMINISTRATOR',
        status: 'ACTIVE',
        emailVerifiedAt: new Date(),
      },
    });

    console.info(`Created active administrator account for ${administrator.email}.`);
  } finally {
    await prisma.$disconnect();
  }
}

createAdministrator().catch((error: unknown) => {
  console.error('Administrator setup failed:', error);
  process.exitCode = 1;
});
