import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const registerSchema = loginSchema.extend({
  contact_person_fio: z.string().min(2),
  company_name: z.string().optional(),
  phone: z.string().optional(),
  delivery_address: z.string().optional()
});

export const materialSchema = z.object({
  category_id: z.number().int().positive(),
  name: z.string().min(2),
  description: z.string().optional().nullable(),
  properties: z.record(z.string(), z.unknown()).optional().nullable(),
  unit: z.string().min(1).max(20),
  price: z.number().nonnegative(),
  image_url: z.string().url().optional().nullable()
});

export const orderCreateSchema = z.object({
  items: z.array(
    z.object({
      material_id: z.number().int().positive(),
      quantity: z.number().int().positive()
    })
  ).min(1)
});

export const statusSchema = z.object({
  status: z.enum(['создан', 'подтвержден', 'собирается', 'отгружен', 'завершен', 'отменен'])
});

export const arrivalSchema = z.object({
  document_info: z.string().optional(),
  supplier: z.string().optional(),
  items: z.array(
    z.object({
      material_id: z.number().int().positive(),
      quantity: z.number().int().positive()
    })
  ).min(1)
});

export const roleSchema = z.object({
  role: z.enum(['client', 'manager', 'admin'])
});

export const activeSchema = z.object({
  is_active: z.boolean()
});
