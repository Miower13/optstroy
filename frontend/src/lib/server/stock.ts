import { Prisma, type PrismaClient } from '@prisma/client';
import { ApiError } from './api';

type Tx = Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>;

export async function decreaseStock(tx: Tx, items: { materialId: number; quantity: number }[]) {
  for (const item of items) {
    const stock = await tx.stock.findUnique({
      where: { materialId: item.materialId }
    });

    if (!stock || stock.quantity < item.quantity) {
      throw new ApiError('Недостаточно товара на складе', 400);
    }

    await tx.stock.update({
      where: { materialId: item.materialId },
      data: { quantity: { decrement: item.quantity } }
    });
  }
}

export async function increaseStock(tx: Tx, items: { materialId: number; quantity: number }[]) {
  for (const item of items) {
    await tx.stock.upsert({
      where: { materialId: item.materialId },
      create: {
        materialId: item.materialId,
        quantity: item.quantity
      },
      update: {
        quantity: { increment: item.quantity }
      }
    });
  }
}

export function toDecimal(value: number) {
  return new Prisma.Decimal(value);
}
