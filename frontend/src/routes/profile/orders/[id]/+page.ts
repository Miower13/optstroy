import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, params }) => {
  const response = await fetch(`/api/orders/${params.id}`);
  return {
    order: response.ok ? await response.json() : null
  };
};
