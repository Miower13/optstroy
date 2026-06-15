<script lang="ts">
  let { data } = $props();
</script>

{#if data.order}
  <section class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-2xl font-bold">Заказ №{data.order.id}</h1>
      <span class="rounded-md bg-primary-100 px-3 py-1 text-sm font-medium text-primary-800 dark:bg-primary-950 dark:text-primary-200">{data.order.status}</span>
    </div>
    <div class="surface overflow-hidden rounded-lg">
      <table class="mobile-card-table w-full text-left">
        <thead>
          <tr class="border-b border-slate-200 dark:border-slate-800">
            <th class="p-3">Материал</th><th class="p-3">Количество</th><th class="p-3">Цена</th><th class="p-3">Сумма</th>
          </tr>
        </thead>
        <tbody>
          {#each data.order.items as item}
            <tr>
              <td data-label="Материал">{item.material.name}</td>
              <td data-label="Количество">{item.quantity}</td>
              <td data-label="Цена">{Number(item.priceAtMoment).toLocaleString('ru-RU')} ₽</td>
              <td data-label="Сумма">{Number(item.sumAtMoment).toLocaleString('ru-RU')} ₽</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <div class="text-right text-xl font-bold">Итого: {Number(data.order.totalAmount).toLocaleString('ru-RU')} ₽</div>
  </section>
{:else}
  <p>Заказ не найден.</p>
{/if}
