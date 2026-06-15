import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, url }) => {
  const query = url.searchParams.toString();
  const [materialsResponse, categoriesResponse] = await Promise.all([
    fetch(`/api/materials${query ? `?${query}` : ''}`),
    fetch('/api/categories')
  ]);

  return {
    materials: await materialsResponse.json(),
    categories: await categoriesResponse.json()
  };
};
