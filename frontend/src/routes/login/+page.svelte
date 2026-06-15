<script lang="ts">
  import { goto } from '$app/navigation';
  import { authStore } from '$lib/stores/authStore';

  let email = $state('');
  let password = $state('');
  let error = $state('');

  async function submit() {
    error = '';
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password })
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

<section class="mx-auto max-w-md space-y-5">
  <h1 class="text-2xl font-bold">Вход</h1>
  <form class="surface space-y-4 rounded-lg p-5" onsubmit={(event) => { event.preventDefault(); submit(); }}>
    <label class="block space-y-1">
      <span class="text-sm font-medium">Почта</span>
      <input class="field" type="email" bind:value={email} required />
    </label>
    <label class="block space-y-1">
      <span class="text-sm font-medium">Пароль</span>
      <input class="field" type="password" bind:value={password} required />
    </label>
    {#if error}<p class="text-sm text-red-600">{error}</p>{/if}
    <button class="btn-primary w-full">Войти</button>
    <a class="block text-center text-sm text-primary-700 dark:text-primary-400" href="/register">Создать аккаунт</a>
  </form>
</section>
