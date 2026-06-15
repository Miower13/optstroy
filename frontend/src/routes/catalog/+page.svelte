<script lang="ts">
  import { goto } from '$app/navigation';
  import { addToCart } from '$lib/stores/cartStore';

  let { data } = $props();
  let search = $state('');
  let categoryId = $state('');

  function applyFilters() {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (categoryId) params.set('category_id', categoryId);
    goto(`/catalog?${params.toString()}`);
  }
</script>

<section class="space-y-6">
  <div class="flex flex-col justify-between gap-4 md:flex-row md:items-end">
    <div>
      <h1 class="text-2xl font-bold">Каталог материалов</h1>
      <p class="text-slate-600 dark:text-slate-300">Поиск и заказ активных позиций склада.</p>
    </div>
    <div class="grid gap-2 sm:grid-cols-[1fr_180px_auto]">
      <input class="field" placeholder="Поиск по названию" bind:value={search} />
      <select class="field" bind:value={categoryId}>
        <option value="">Все категории</option>
        {#each data.categories as category}
          <option value={category.id}>{category.name}</option>
        {/each}
      </select>
      <button class="btn-primary" onclick={applyFilters}>Найти</button>
    </div>
  </div>

  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {#each data.materials.data as material}
      <article class="surface flex flex-col rounded-lg">
        <div class="aspect-[4/3] rounded-t-lg bg-slate-100 dark:bg-slate-800">
          {#if material.imageUrl}
            <img class="h-full w-full rounded-t-lg object-cover" src={material.imageUrl} alt={material.name} />
          {:else}
            <div class="flex h-full items-center justify-center text-slate-500">Нет изображения</div>
          {/if}
        </div>
        <div class="flex flex-1 flex-col gap-3 p-4">
          <div>
            <h2 class="font-semibold">{material.name}</h2>
            <p class="text-sm text-slate-500">{material.category.name}</p>
          </div>
          <p class="line-clamp-3 text-sm text-slate-600 dark:text-slate-300">{material.description ?? 'Описание отсутствует'}</p>
          <div class="mt-auto flex items-center justify-between gap-3">
            <div>
              <div class="font-bold">{Number(material.price).toLocaleString('ru-RU')} ₽</div>
              <div class="text-xs text-slate-500">за {material.unit}, остаток {material.stock?.quantity ?? 0}</div>
            </div>
            <button class="btn-primary" onclick={() => addToCart({ material_id: material.id, name: material.name, unit: material.unit, price: Number(material.price) })}>В корзину</button>
          </div>
          <a class="text-sm text-primary-700 dark:text-primary-400" href={`/catalog/${material.id}`}>Подробнее</a>
        </div>
      </article>
    {/each}
  </div>
</section>
