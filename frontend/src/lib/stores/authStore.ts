import { writable } from 'svelte/store';

export type AuthUser = {
  id: number;
  email: string;
  role: 'client' | 'manager' | 'admin';
  fio: string | null;
};

export const authStore = writable<{ user: AuthUser | null; loading: boolean }>({
  user: null,
  loading: true
});

export async function initAuth() {
  const response = await fetch('/api/auth/me');
  if (response.ok) {
    const data = await response.json();
    authStore.set({ user: data.user, loading: false });
    return;
  }

  authStore.set({ user: null, loading: false });
}

export async function logout() {
  await fetch('/api/auth/logout', { method: 'POST' });
  authStore.set({ user: null, loading: false });
}
