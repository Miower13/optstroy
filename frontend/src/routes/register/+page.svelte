<script lang="ts">
  import { goto } from '$app/navigation';
  import { authStore } from '$lib/stores/authStore';

  let form = $state({
    email: '',
    password: '',
    contact_person_fio: '',
    company_name: '',
    phone: '',
    delivery_address: ''
  });
  let error = $state('');

  async function submit() {
    error = '';
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(form)
    });
    const data = await response.json();
    if (!response.ok) {
      error = data.error;
      return;
    }
    authStore.set({ user: data.user, loading: false });
    await goto('/catalog');
  }
</script>

<section class="mx-auto max-w-2xl space-y-5">
  <h1 class="text-2xl font-bold">Регистрация клиента</h1>
  <form class="surface grid gap-4 rounded-lg p-5 md:grid-cols-2" onsubmit={(event) => { event.preventDefault(); submit(); }}>
    <label class="block space-y-1">
      <span class="text-sm font-medium">Почта</span>
      <input class="field" type="email" bind:value={form.email} required />
    </label>
    <label class="block space-y-1">
      <span class="text-sm font-medium">Пароль</span>
      <input class="field" type="password" bind:value={form.password} required />
    </label>
    <label class="block space-y-1">
      <span class="text-sm font-medium">ФИО контактного лица</span>
      <input class="field" bind:value={form.contact_person_fio} required />
    </label>
    <label class="block space-y-1">
      <span class="text-sm font-medium">Компания</span>
      <input class="field" bind:value={form.company_name} />
    </label>
    <label class="block space-y-1">
      <span class="text-sm font-medium">Телефон</span>
      <input class="field" bind:value={form.phone} />
    </label>
    <label class="block space-y-1 md:col-span-2">
      <span class="text-sm font-medium">Адрес доставки</span>
      <textarea class="field" bind:value={form.delivery_address}></textarea>
    </label>
    {#if error}<p class="text-sm text-red-600 md:col-span-2">{error}</p>{/if}
    <button class="btn-primary md:col-span-2">Зарегистрироваться</button>
  </form>
</section>
