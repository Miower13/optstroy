<script lang="ts">
  import { invalidateAll } from '$app/navigation';

  let { data } = $props();

  let error = $state('');
  let showHidden = $state(data.showHidden ?? false);

  type Category = {
    id: number;
    name: string;
  };

  type Material = {
    id: number;
    name: string;
    description?: string | null;
    unit: string;
    price: number;
    imageUrl?: string | null;
    isActive: boolean;
    category: Category;
  };

  let form = $state({
    category_id: '',
    name: '',
    description: '',
    unit: 'шт',
    price: 0,
    image_file: null as File | null,
    preview: ''
  });

  /* =========================
     СОЗДАНИЕ ТОВАРА
  ========================= */

  async function createMaterial(): Promise<void> {
    error = '';

    const formData = new FormData();
    formData.append('category_id', form.category_id);
    formData.append('name', form.name);
    formData.append('description', form.description);
    formData.append('unit', form.unit);
    formData.append('price', String(form.price));

    if (form.image_file) {
      formData.append('image', form.image_file);
    }

    const response = await fetch('/api/materials', {
      method: 'POST',
      body: formData
    });

    const result = await response.json();

    if (!response.ok) {
      error = result.error;
      return;
    }

    form = {
      category_id: '',
      name: '',
      description: '',
      unit: 'шт',
      price: 0,
      image_file: null,
      preview: ''
    };

    await invalidateAll();
  }

  /* =========================
     ОБНОВЛЕНИЕ ТОВАРА
  ========================= */

  async function updateMaterial(material: Material): Promise<void> {
    await fetch(`/api/materials/${material.id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        category_id: material.category.id,
        name: material.name,
        description: material.description,
        unit: material.unit,
        price: Number(material.price)
      })
    });

    await invalidateAll();
  }

  /* =========================
     СМЕНА ИЗОБРАЖЕНИЯ
  ========================= */

  async function updateImage(material: Material, file: File): Promise<void> {
    const formData = new FormData();

    formData.append('category_id', String(material.category.id));
    formData.append('name', material.name);
    formData.append('description', material.description ?? '');
    formData.append('unit', material.unit);
    formData.append('price', String(material.price));
    formData.append('image', file);

    await fetch(`/api/materials/${material.id}`, {
      method: 'PUT',
      body: formData
    });

    await invalidateAll();
  }

  /* =========================
     УДАЛЕНИЕ
  ========================= */

  async function removeMaterial(id: number): Promise<void> {
    await fetch(`/api/materials/${id}`, { method: 'DELETE' });
    await invalidateAll();
  }

  async function restoreMaterial(id: number): Promise<void> {
    await fetch(`/api/materials/${id}`, { method: 'PATCH' });
    await invalidateAll();
  }

 async function hardDelete(id: number): Promise<void> {
  if (!confirm('Удалить товар полностью? Это действие необратимо.')) return;

  await fetch(`/api/materials/${id}?hard=true`, {
    method: 'DELETE'
  });

  await invalidateAll();
}

  /* =========================
     FILE INPUT
  ========================= */

  function handleFile(event: Event): void {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    form.image_file = file;
    form.preview = URL.createObjectURL(file);
  }
</script>

<section class="space-y-6">
  <h1 class="text-2xl font-bold">Товары</h1>

  <!-- ФОРМА СОЗДАНИЯ -->
  <form
    class="surface grid gap-3 rounded-lg p-4 md:grid-cols-3"
    onsubmit={(e: SubmitEvent) => {
      e.preventDefault();
      createMaterial();
    }}
  >
    <input class="field" placeholder="Название" bind:value={form.name} required />

    <select class="field" bind:value={form.category_id} required>
      <option value="">Категория</option>
      {#each data.categories as category}
        <option value={category.id}>{category.name}</option>
      {/each}
    </select>

    <input class="field" placeholder="Единица" bind:value={form.unit} required />

    <input
      class="field"
      type="number"
      min="0"
      step="0.01"
      placeholder="Цена"
      bind:value={form.price}
      required
    />

    <input
      type="file"
      class="field"
      accept="image/*"
      onchange={handleFile}
    />

    {#if form.preview}
      <img src={form.preview} class="h-20 rounded object-cover" />
    {/if}

    <input
      class="field md:col-span-3"
      placeholder="Описание"
      bind:value={form.description}
    />

    {#if error}
      <p class="text-sm text-red-600 md:col-span-3">{error}</p>
    {/if}

    <button class="btn-primary md:col-span-3">Добавить</button>
  </form>

  <!-- ПЕРЕКЛЮЧАТЕЛЬ -->
  <label class="flex items-center gap-2">
    <input
      type="checkbox"
      bind:checked={showHidden}
      onchange={(e: Event) => {
        const checked = (e.currentTarget as HTMLInputElement).checked;
        const url = new URL(window.location.href);
        url.searchParams.set('show_hidden', String(checked));
        window.location.href = url.toString();
      }}
    />
    Показать скрытые
  </label>

  <!-- ТАБЛИЦА -->
  <div class="surface overflow-hidden rounded-lg">
    <table class="mobile-card-table w-full text-left">
      <thead>
        <tr class="border-b border-slate-200 dark:border-slate-800">
          <th class="p-3">Изображение</th>
          <th class="p-3">Название</th>
          <th class="p-3">Категория</th>
          <th class="p-3">Цена</th>
          <th class="p-3"></th>
        </tr>
      </thead>

      <tbody>
        {#each data.materials.data ?? [] as material (material.id)}
          <tr class={!material.isActive ? 'opacity-50' : ''}>
            <td>
              {#if material.imageUrl}
                <img src={material.imageUrl} class="h-12 w-12 rounded object-cover" />
              {/if}

              <input
                type="file"
                accept="image/*"
                onchange={(e: Event) => {
                  const file = (e.currentTarget as HTMLInputElement).files?.[0];
                  if (file) updateImage(material, file);
                }}
              />
            </td>

            <td>
              <input
                class="field"
                bind:value={material.name}
                onblur={() => updateMaterial(material)}
              />
            </td>

            <td>
              <select
                class="field"
                bind:value={material.category.id}
                onchange={() => updateMaterial(material)}
              >
                {#each data.categories as category}
                  <option value={category.id}>{category.name}</option>
                {/each}
              </select>
            </td>

            <td>
              <input
                class="field w-28"
                type="number"
                step="0.01"
                bind:value={material.price}
                onblur={() => updateMaterial(material)}
              />
            </td>

            <td class="space-x-2">
              {#if material.isActive}
                <button class="btn-secondary" onclick={() => removeMaterial(material.id)}>
                  Скрыть
                </button>
              {:else}
                <button class="btn-primary" onclick={() => restoreMaterial(material.id)}>
                  Вернуть
                </button>
              {/if}

              <button class="btn-danger" onclick={() => hardDelete(material.id)}>
                Удалить
              </button>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>