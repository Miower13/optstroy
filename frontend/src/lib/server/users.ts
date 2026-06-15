import type { User } from '@prisma/client';
import { prisma } from './prisma';
import type { RoleName, SafeUser } from './types';

type UserWithRelations = User & {
  role: { name: string };
  client: { id: number; contactPersonFio: string } | null;
  employee: { id: number; fio: string } | null;
};

export function toSafeUser(user: UserWithRelations): SafeUser {
  return {
    id: user.id,
    email: user.email,
    isActive: user.isActive,
    role: user.role.name as RoleName,
    clientId: user.client?.id ?? null,
    employeeId: user.employee?.id ?? null,
    fio: user.client?.contactPersonFio ?? user.employee?.fio ?? null
  };
}

export async function getSafeUserById(id: number) {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      role: true,
      client: true,
      employee: true
    }
  });

  if (!user || !user.isActive) {
    return null;
  }

  return toSafeUser(user);
}
