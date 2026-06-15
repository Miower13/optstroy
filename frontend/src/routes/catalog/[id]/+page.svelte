<script lang="ts">
  import { addToCart } from '$lib/stores/cartStore';

  let { data } = $props();
</script>

{#if data.material}
  <section class="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
    <div class="surface aspect-[4/3] rounded-lg">
      {#if data.material.imageUrl}
        <img class="h-full w-full rounded-lg object-cover" src={data.material.imageUrl} alt={data.material.name} />
      {:else}
        <div class="flex h-full items-center justify-center text-slate-500">Нет изображения</div>
      {/if}
    </div>
    <div class="space-y-4">
      <div>
        <p class="text-sm text-primary-700 dark:text-primary-400">{data.material.category.name}</p>
        <h1 class="text-3xl font-bold">{data.material.name}</h1>
      </div>
      <p class="text-slate-600 dark:text-slate-300">{data.material.description ?? 'Описание отсутствует'}</p>
      <div class="surface grid gap-3 rounded-lg p-4 sm:grid-cols-3">
        <div><span class="block text-sm text-slate-500">Цена</span><b>{Number(data.material.price).toLocaleString('ru-RU')} ₽</b></div>
        <div><span class="block text-sm text-slate-500">Единица</span><b>{data.material.unit}</b></div>
        <div><span class="block text-sm text-slate-500">Остаток</span><b>{data.material.stock?.quantity ?? 0}</b></div>
      </div>
      <button class="btn-primary" onclick={() => addToCart({ material_id: data.material.id, name: data.material.name, unit: data.material.unit, price: Number(data.material.price) })}>Добавить в корзину</button>
    </div>
  </section>
{:else}
  <p>Материал не найден.</p>
{/if}
