import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch }) => {
  const response = await fetch('/api/orders');
  return {
    orders: await response.json()
  };
};
