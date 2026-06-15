<script lang="ts">
  import { get } from 'svelte/store';
  import { cartStore, clearCart, updateCartQuantity } from '$lib/stores/cartStore';
  import { goto } from '$app/navigation';

  let error = $state('');
  let success = $state('');

  async function createOrder() {
    error = '';
    success = '';
    const items = get(cartStore).map((item) => ({ material_id: item.material_id, quantity: item.quantity }));
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ items })
    });
    const data = await response.json();
    if (!response.ok) {
      error = data.error;
      if (response.status === 401) await goto('/login');
      return;
    }
    clearCart();
    success = `Заказ №${data.id} создан`;
  }
</script>

<section class="space-y-5">
  <h1 class="text-2xl font-bold">Корзина</h1>
  {#if $cartStore.length === 0}
    <div class="surface rounded-lg p-5">Корзина пуста.</div>
  {:else}
    <div class="surface overflow-hidden rounded-lg">
      <table class="mobile-card-table w-full text-left">
        <thead>
          <tr class="border-b border-slate-200 dark:border-slate-800">
            <th class="p-3">Материал</th><th class="p-3">Цена</th><th class="p-3">Количество</th><th class="p-3">Сумма</th>
          </tr>
        </thead>
        <tbody>
          {#each $cartStore as item}
            <tr>
              <td data-label="Материал">{item.name}</td>
              <td data-label="Цена">{item.price.toLocaleString('ru-RU')} ₽</td>
              <td data-label="Количество"><input class="field max-w-24" type="number" min="0" value={item.quantity} oninput={(event) => updateCartQuantity(item.material_id, Number(event.currentTarget.value))} /></td>
              <td data-label="Сумма">{(item.price * item.quantity).toLocaleString('ru-RU')} ₽</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <div class="flex flex-wrap items-center justify-between gap-3">
      <b>Итого: {$cartStore.reduce((sum, item) => sum + item.price * item.quantity, 0).toLocaleString('ru-RU')} ₽</b>
      <button class="btn-primary" onclick={createOrder}>Оформить заказ</button>
    </div>
  {/if}
  {#if error}<p class="text-sm text-red-600">{error}</p>{/if}
  {#if success}<p class="text-sm text-green-700">{success}</p>{/if}
</section>
