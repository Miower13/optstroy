import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch }) => {
  const [materialsRes, arrivalsRes] = await Promise.all([
    fetch('/api/materials?limit=100'),
    fetch('/api/stock/arrivals?page=1&limit=10')
  ]);

  const materialsJson = await materialsRes.json();
  const arrivalsJson = await arrivalsRes.json();

  return {
    materials: materialsJson.data ?? [],
    arrivals: arrivalsJson
  };
};