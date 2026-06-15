<script lang="ts">
  import { invalidateAll } from '$app/navigation';

  let { data } = $props();
  let error = $state('');

  const roles = ['client', 'manager', 'admin'];

  // Типизация пользователя (исправляет ошибку TS7006)
  type User = {
    id: number;
    email: string;
    fio?: string | null;
    company_name?: string | null;
    phone?: string | null;
    delivery_address?: string | null;
    role: string;
    is_active: boolean;
  };

  async function updateRole(id: number, role: string) {
    const response = await fetch(`/api/users/${id}/role`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role })
    });

    if (!response.ok) error = (await response.json()).error;
    await invalidateAll();
  }

  async function updateStatus(id: number, is_active: boolean) {
    const response = await fetch(`/api/users/${id}/status`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ is_active })
    });

    if (!response.ok) error = (await response.json()).error;
    await invalidateAll();
  }

  // Исправленная функция с типом и новым синтаксисом Svelte 5
  async function updateClient(user: User) {
    const response = await fetch('/api/users', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        id: user.id,
        fio: user.fio,
        company_name: user.company_name,
        phone: user.phone,
        delivery_address: user.delivery_address
      })
    });

    if (!response.ok) {
      error = (await response.json()).error;
    }
  }
</script>

<section class="space-y-5">
  <h1 class="text-2xl font-bold">Пользователи</h1>

  {#if error}
    <p class="text-sm text-red-600">{error}</p>
  {/if}

  <div class="surface overflow-hidden rounded-lg">
    <table class="mobile-card-table w-full text-left">
      <thead>
        <tr class="border-b border-slate-200 dark:border-slate-800">
          <th class="p-3">Почта</th>
          <th class="p-3">ФИО</th>
          <th class="p-3">Компания</th>
          <th class="p-3">Телефон</th>
          <th class="p-3">Адрес</th>
          <th class="p-3">Роль</th>
          <th class="p-3">Активен</th>
        </tr>
      </thead>

      <tbody>
        {#each data.users.data ?? [] as user (user.id)}
          <tr>
            <td data-label="Почта">{user.email}</td>

            <!-- ФИО -->
            <td data-label="ФИО">
              {#if user.role === 'client'}
                <input
                  class="field"
                  bind:value={user.fio}
                  onblur={() => updateClient(user)}
                />
              {:else}
                {user.fio ?? 'Не указано'}
              {/if}
            </td>

            <!-- Компания -->
            <td data-label="Компания">
              {#if user.role === 'client'}
                <input
                  class="field"
                  bind:value={user.company_name}
                  onblur={() => updateClient(user)}
                />
              {:else}
                —
              {/if}
            </td>

            <!-- Телефон -->
            <td data-label="Телефон">
              {#if user.role === 'client'}
                <input
                  class="field"
                  bind:value={user.phone}
                  onblur={() => updateClient(user)}
                />
              {:else}
                —
              {/if}
            </td>

            <!-- Адрес -->
            <td data-label="Адрес">
              {#if user.role === 'client'}
                <input
                  class="field"
                  bind:value={user.delivery_address}
                  onblur={() => updateClient(user)}
                />
              {:else}
                —
              {/if}
            </td>

            <!-- Роль -->
            <td data-label="Роль">
              <select
                class="field max-w-40"
                value={user.role}
                onchange={(e) => updateRole(user.id, e.currentTarget.value)}
              >
                {#each roles as role}
                  <option value={role}>{role}</option>
                {/each}
              </select>
            </td>

            <!-- Активен -->
            <td data-label="Активен">
              <input
                type="checkbox"
                checked={user.is_active}
                onchange={(e) => updateStatus(user.id, e.currentTarget.checked)}
              />
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>