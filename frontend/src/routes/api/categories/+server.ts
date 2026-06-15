import { fail, ok } from '$lib/server/api';
import { prisma } from '$lib/server/prisma';
import type { RequestHandler } from './$types';

type CategoryNode = {
  id: number;
  name: string;
  parent_category_id: number | null;
  children: CategoryNode[];
};

export const GET: RequestHandler = async () => {
  try {
    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
    const map = new Map<number, CategoryNode>();
    const roots: CategoryNode[] = [];

    for (const category of categories) {
      map.set(category.id, {
        id: category.id,
        name: category.name,
        parent_category_id: category.parentCategoryId,
        children: []
      });
    }

    for (const node of map.values()) {
      if (node.parent_category_id && map.has(node.parent_category_id)) {
        map.get(node.parent_category_id)?.children.push(node);
      } else {
        roots.push(node);
      }
    }

    return ok(roots);
  } catch (error) {
    return fail(error);
  }
};
