import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch }) => {
  const [sales, stock, arrivals, employees] = await Promise.all([
    fetch('/api/reports/sales?page=1&limit=10').then(r => r.json()),
    fetch('/api/reports/stock_levels?page=1&limit=10').then(r => r.json()),
    fetch('/api/reports/arrivals?page=1&limit=10').then(r => r.json()),
    fetch('/api/reports/employees?page=1&limit=10').then(r => r.json())
  ]);

  return {
    sales,
    stock,
    arrivals,
    employees
  };
};