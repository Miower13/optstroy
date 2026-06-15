<script lang="ts">
  import { invalidateAll } from '$app/navigation';

  let { data }: { data: ReportsData } = $props();

  type ReportResponse = {
  data: any[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
};

type ReportsData = {
  user: any;
  sales?: ReportResponse;
  stock?: ReportResponse;
  arrivals?: ReportResponse;
  employees?: ReportResponse;
};

  type Pagination = {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };

  let activeTab = $state<'sales' | 'arrivals' | 'stock' | 'employees'>('sales');

  let filters = $state({
    date_from: '',
    date_to: '',
    search: ''
  });

  let page = $state(1);
  const limit = 10;

  async function loadReport() {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', String(limit));

    if (filters.date_from) params.set('date_from', filters.date_from);
    if (filters.date_to) params.set('date_to', filters.date_to);
    if (filters.search) params.set('search', filters.search);

    const res = await fetch(`/api/reports/${activeTab}?${params}`);
    const json = await res.json();

    data[activeTab] = json;
  }

  async function exportPDF() {
    const params = new URLSearchParams();
    params.set('format', 'pdf');

    const response = await fetch(`/api/reports/${activeTab}?${params}`);

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTab}.pdf`;
    a.click();
  }

  async function changePage(newPage: number) {
    page = newPage;
    await loadReport();
  }
  const current = () =>
  data[activeTab as keyof ReportsData];
</script>

<section class="space-y-6">
  <h1 class="text-2xl font-bold">Отчёты</h1>

  <!-- Вкладки -->
  <div class="flex gap-4">
    <button class="btn-secondary" onclick={() => activeTab = 'sales'}>Продажи</button>
    <button class="btn-secondary" onclick={() => activeTab = 'arrivals'}>Поступления</button>
    <button class="btn-secondary" onclick={() => activeTab = 'stock'}>Остатки</button>
    <button class="btn-secondary" onclick={() => activeTab = 'employees'}>Сотрудники</button>
  </div>

  <!-- Фильтры -->
  <div class="surface grid gap-3 rounded-lg p-4 md:grid-cols-3">
    <input type="date" class="field" bind:value={filters.date_from} />
    <input type="date" class="field" bind:value={filters.date_to} />
    <input class="field" placeholder="Поиск" bind:value={filters.search} />
    <button class="btn-primary md:col-span-3" onclick={loadReport}>
      Применить фильтры
    </button>
  </div>

{#if current()?.data?.length}

  <!-- Таблица -->
  <div class="surface overflow-hidden rounded-lg p-4">
    <button class="btn-secondary mb-4" onclick={exportPDF}>
      Экспорт в PDF
    </button>

  {#if activeTab === 'sales'}
    {#if data.sales?.data?.length}
      <table class="mobile-card-table w-full text-left">
        <thead>
          <tr>
            <th>№</th>
            <th>Дата</th>
            <th>Клиент</th>
            <th>Статус</th>
            <th>Сумма</th>
          </tr>
        </thead>
        <tbody>
          {#each data.sales.data as order}
            <tr>
              <td>{order.id}</td>
              <td>{new Date(order.createdAt).toLocaleDateString('ru-RU')}</td>
              <td>{order.client.companyName ?? order.client.contactPersonFio}</td>
              <td>{order.status}</td>
              <td>{Number(order.totalAmount).toLocaleString('ru-RU')} ₽</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {:else}
      <p>Нет данных</p>
    {/if}
  {/if}

  {#if activeTab === 'arrivals'}
    {#if data.arrivals?.data?.length}
      <table class="mobile-card-table w-full text-left">
        <thead>
          <tr>
            <th>№</th>
            <th>Дата</th>
            <th>Сотрудник</th>
            <th>Документ</th>
            <th>Поставщик</th>
          </tr>
        </thead>
        <tbody>
          {#each data.arrivals.data as arrival}
            <tr>
              <td>{arrival.id}</td>
              <td>{new Date(arrival.createdAt).toLocaleDateString('ru-RU')}</td>
              <td>{arrival.employee.fio}</td>
              <td>{arrival.documentInfo ?? '—'}</td>
              <td>{arrival.supplier ?? '—'}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {:else}
      <p>Нет данных</p>
    {/if}
  {/if}

  {#if activeTab === 'stock'}
    {#if data.stock?.data?.length}
      <table class="mobile-card-table w-full text-left">
        <thead>
          <tr>
            <th>Материал</th>
            <th>Категория</th>
            <th>Остаток</th>
          </tr>
        </thead>
        <tbody>
          {#each data.stock.data as row}
            <tr>
              <td>{row.material.name}</td>
              <td>{row.material.category.name}</td>
              <td>{row.quantity}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {:else}
      <p>Нет данных</p>
    {/if}
  {/if}

  {#if activeTab === 'employees'}
    {#if data.employees?.data?.length}
      <table class="mobile-card-table w-full text-left">
        <thead>
          <tr>
            <th>ФИО</th>
            <th>Должность</th>
            <th>Заказов</th>
            <th>Поступлений</th>
          </tr>
        </thead>
        <tbody>
          {#each data.employees.data as emp}
            <tr>
              <td>{emp.fio}</td>
              <td>{emp.position ?? '—'}</td>
              <td>{emp.orders.length}</td>
              <td>{emp.arrivals.length}</td>
            </tr>
          {/each}
        </tbody>
      </table>

        <!-- Пагинация -->
  <div class="mt-6 flex items-center justify-center gap-2">

    <!-- Назад -->
    <button
      class="btn-secondary"
      disabled={current()?.pagination.page === 1}
      onclick={() => changePage(current().pagination.page - 1)}
    >
      ← Назад
    </button>

    <!-- Номера страниц -->
    {#each Array(current().pagination.total_pages) as _, i}
      <button
        class={`btn-secondary ${
          current().pagination.page === i + 1
            ? 'bg-blue-600 text-white'
            : ''
        }`}
        onclick={() => changePage(i + 1)}
      >
        {i + 1}
      </button>
    {/each}

    <!-- Вперёд -->
    <button
      class="btn-secondary"
      disabled={
        current().pagination.page ===
        current().pagination.total_pages
      }
      onclick={() => changePage(current().pagination.page + 1)}
    >
      Вперёд →
    </button>

  </div>

    {:else}
      <p class="text-center text-slate-500 mt-6">Нет данных</p>
    {/if}

  {/if}

</div>
{/if}
</section>