import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, url }) => {
  const showHidden = url.searchParams.get('show_hidden') === 'true';

  const materialsRes = await fetch(
    `/api/materials?show_hidden=${showHidden}`
  );

  const categoriesRes = await fetch('/api/categories');

  return {
    materials: await materialsRes.json(),
    categories: await categoriesRes.json(),
    showHidden
  };
};