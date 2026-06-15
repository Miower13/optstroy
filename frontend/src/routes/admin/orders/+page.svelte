<script lang="ts">
  import { invalidateAll } from '$app/navigation';

  let { data } = $props();
  let error = $state('');
  const statuses = ['создан', 'подтвержден', 'собирается', 'отгружен', 'завершен', 'отменен'];

  async function changeStatus(id: number, status: string) {
    error = '';
    const response = await fetch(`/api/orders/${id}/status`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const result = await response.json();
    if (!response.ok) {
      error = result.error;
      return;
    }
    await invalidateAll();
  }
</script>

<section class="space-y-5">
  <h1 class="text-2xl font-bold">Заказы</h1>
  {#if error}<p class="text-sm text-red-600">{error}</p>{/if}
  <div class="surface overflow-hidden rounded-lg">
    <table class="mobile-card-table w-full text-left">
      <thead><tr class="border-b border-slate-200 dark:border-slate-800"><th class="p-3">Номер</th><th class="p-3">Клиент</th><th class="p-3">Сумма</th><th class="p-3">Статус</th></tr></thead>
      <tbody>
        {#each data.orders.data ?? [] as order}
          <tr>
            <td data-label="Номер">№{order.id}</td>
            <td data-label="Клиент">{order.client.contactPersonFio}</td>
            <td data-label="Сумма">{Number(order.totalAmount).toLocaleString('ru-RU')} ₽</td>
            <td data-label="Статус">
              <select class="field max-w-48" value={order.status} onchange={(event) => changeStatus(order.id, event.currentTarget.value)}>
                {#each statuses as status}<option value={status}>{status}</option>{/each}
              </select>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>
