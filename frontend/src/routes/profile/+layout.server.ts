import { requirePageRoles } from '$lib/server/guards';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals }) => {
  requirePageRoles(locals.user, ['client', 'manager', 'admin']);
  return {};
};
