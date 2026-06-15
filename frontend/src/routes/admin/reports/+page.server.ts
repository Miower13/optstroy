import { requirePageRoles } from '$lib/server/guards';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => {
  requirePageRoles(locals.user, ['admin']);
  return {};
};
