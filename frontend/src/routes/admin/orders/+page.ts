import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch }) => {
  const response = await fetch('/api/orders?limit=50');
  return { orders: await response.json() };
};
