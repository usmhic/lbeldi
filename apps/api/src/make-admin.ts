/**
 * Makes an existing account an admin: how a new marketplace gets its first one.
 *
 *   pnpm --filter @lbeldi/api make-admin someone@example.com
 *   docker compose exec api node dist/make-admin.js someone@example.com
 *
 * After that, admins add others in the admin panel.
 */
import 'dotenv/config';
import { PrismaService } from './prisma/prisma.service.js';

const email = process.argv[2]?.trim().toLowerCase();
const prisma = new PrismaService();
const { count } = email
  ? await prisma.user.updateMany({ where: { email }, data: { role: 'ADMIN' } })
  : { count: 0 };
await prisma.$disconnect();
if (count === 0) {
  console.error(email ? `No account uses ${email}. Create it first.` : 'Which email address?');
  process.exit(1);
}
console.info(`${email} is an admin now.`);
