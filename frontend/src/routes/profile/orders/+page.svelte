<script lang="ts">
  let { data } = $props();
</script>

<section class="space-y-5">
  <h1 class="text-2xl font-bold">Мои заказы</h1>
  <div class="surface overflow-hidden rounded-lg">
    <table class="mobile-card-table w-full text-left">
      <thead>
        <tr class="border-b border-slate-200 dark:border-slate-800">
          <th class="p-3">Номер</th><th class="p-3">Статус</th><th class="p-3">Сумма</th><th class="p-3">Дата</th><th class="p-3"></th>
        </tr>
      </thead>
      <tbody>
        {#each data.orders.data ?? [] as order}
          <tr>
            <td data-label="Номер">№{order.id}</td>
            <td data-label="Статус">{order.status}</td>
            <td data-label="Сумма">{Number(order.totalAmount).toLocaleString('ru-RU')} ₽</td>
            <td data-label="Дата">{new Date(order.createdAt).toLocaleDateString('ru-RU')}</td>
            <td data-label=""><a class="text-primary-700 dark:text-primary-400" href={`/profile/orders/${order.id}`}>Открыть</a></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>
