import { browser } from '$app/environment';
import { writable } from 'svelte/store';

export type CartItem = {
  material_id: number;
  name: string;
  unit: string;
  price: number;
  quantity: number;
};

const key = 'optstroy_cart';
const initial: CartItem[] = browser ? JSON.parse(localStorage.getItem(key) ?? '[]') : [];

export const cartStore = writable<CartItem[]>(initial);

if (browser) {
  cartStore.subscribe((items) => localStorage.setItem(key, JSON.stringify(items)));
}

export function addToCart(item: Omit<CartItem, 'quantity'>, quantity = 1) {
  cartStore.update((items) => {
    const current = items.find((entry) => entry.material_id === item.material_id);
    if (current) {
      current.quantity += quantity;
      return [...items];
    }

    return [...items, { ...item, quantity }];
  });
}

export function updateCartQuantity(materialId: number, quantity: number) {
  cartStore.update((items) =>
    items
      .map((item) => (item.material_id === materialId ? { ...item, quantity } : item))
      .filter((item) => item.quantity > 0)
  );
}

export function clearCart() {
  cartStore.set([]);
}
