import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, params }) => {
  const response = await fetch(`/api/materials/${params.id}`);
  return {
    material: response.ok ? await response.json() : null
  };
};
