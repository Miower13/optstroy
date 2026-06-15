export type RoleName = 'client' | 'manager' | 'admin';

export type SafeUser = {
  id: number;
  email: string;
  isActive: boolean;
  role: RoleName;
  clientId: number | null;
  employeeId: number | null;
  fio: string | null;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
};
