<script lang="ts">
  import { invalidateAll } from '$app/navigation';

  let { data }: {
  data: {
    materials: { id: number; name: string }[];
    arrivals: {
      data: any[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
      };
    };
  };
} = $props();

  type Material = {
    id: number;
    name: string;
  };

  type ArrivalItem = {
    material: { name: string };
    quantity: number;
  };

  type Arrival = {
    id: number;
    createdAt: string;
    documentInfo?: string | null;
    supplier?: string | null;
    items: ArrivalItem[];
  };

  let form = $state({
    material_id: '',
    quantity: 1,
    document_info: '',
    supplier: ''
  });

  let error = $state('');
  let message = $state('');
  let page = $state(1);
  const limit = 10;

  async function submit(): Promise<void> {
    error = '';
    message = '';

    const response = await fetch('/api/stock/arrivals', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        document_info: form.document_info,
        supplier: form.supplier,
        items: [
          {
            material_id: Number(form.material_id),
            quantity: Number(form.quantity)
          }
        ]
      })
    });

    const result = await response.json();

    if (!response.ok) {
      error = result.error;
      return;
    }

    message = `Поступление №${result.id} успешно сохранёно`;

    form = {
      material_id: '',
      quantity: 1,
      document_info: '',
      supplier: ''
    };

    await invalidateAll();
  }

  async function changePage(newPage: number): Promise<void> {
    page = newPage;
    const response = await fetch(
      `/api/stock/arrivals?page=${page}&limit=${limit}`
    );
    data.arrivals = await response.json();
  }
</script>

<section class="space-y-8">
  <h1 class="text-2xl font-bold">Поступление материалов</h1>

  <!-- Форма создания -->
  <form
    class="surface grid gap-3 rounded-lg p-4 md:grid-cols-2"
    onsubmit={(e: SubmitEvent) => {
      e.preventDefault();
      submit();
    }}
  >
    <select class="field" bind:value={form.material_id} required>
      <option value="">Материал</option>
      {#each data.materials as material (material.id)}
        <option value={material.id}>{material.name}</option>
      {/each}
    </select>

    <input
      class="field"
      type="number"
      min="1"
      bind:value={form.quantity}
      required
    />

    <input
      class="field"
      placeholder="Документ"
      bind:value={form.document_info}
    />

    <input
      class="field"
      placeholder="Поставщик"
      bind:value={form.supplier}
    />

    <button class="btn-primary md:col-span-2">
      Оформить поступление
    </button>
  </form>

  {#if error}
    <p class="text-sm text-red-600">{error}</p>
  {/if}

  {#if message}
    <p class="text-sm text-green-600">{message}</p>
  {/if}

  <!-- История приходов -->
  <div class="surface rounded-lg p-4">
    <h2 class="mb-4 text-lg font-semibold">
      История поступлений
    </h2>

    {#if data.arrivals?.data?.length}

      <table class="mobile-card-table w-full text-left">
        <thead>
          <tr>
            <th class="p-3">№</th>
            <th class="p-3">Дата</th>
            <th class="p-3">Документ</th>
            <th class="p-3">Поставщик</th>
            <th class="p-3">Позиции</th>
          </tr>
        </thead>

        <tbody>
          {#each data.arrivals.data as arrival (arrival.id)}
            <tr>
              <td>{arrival.id}</td>

              <td>
                {new Date(arrival.createdAt).toLocaleDateString('ru-RU')}
              </td>

              <td>{arrival.documentInfo ?? '—'}</td>

              <td>{arrival.supplier ?? '—'}</td>

              <td>
                {#each arrival.items as item}
                  <div>
                    {item.material.name} — {item.quantity}
                  </div>
                {/each}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>

      <!-- Пагинация -->
{#if data.arrivals?.pagination}

  <div class="mt-6 flex justify-center gap-2">

    <button
      class="btn-secondary"
      disabled={data.arrivals?.pagination?.page === 1}
      onclick={() =>
        changePage(data.arrivals?.pagination?.page - 1)
      }
    >
      ← Назад
    </button>

    {#each Array(data.arrivals?.pagination?.total_pages ?? 0) as _, i}
      <button
        class={`btn-secondary ${
          data.arrivals?.pagination?.page === i + 1
            ? 'bg-blue-600 text-white'
            : ''
        }`}
        onclick={() => changePage(i + 1)}
      >
        {i + 1}
      </button>
    {/each}

    <button
      class="btn-secondary"
      disabled={
        data.arrivals?.pagination?.page ===
        data.arrivals?.pagination?.total_pages
      }
      onclick={() =>
        changePage(data.arrivals?.pagination?.page + 1)
      }
    >
      Вперёд →
    </button>

  </div>

{/if}

    {:else}
      <p class="text-center text-slate-500">
        Нет данных
      </p>
    {/if}
  </div>
</section>