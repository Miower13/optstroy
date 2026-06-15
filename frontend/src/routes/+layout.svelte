<script lang="ts">
  import '../app.css';
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  import { DarkMode } from 'flowbite-svelte';
  import { authStore, logout } from '$lib/stores/authStore';
  import { onMount } from 'svelte';

  let { data, children } = $props();
  let menuOpen = $state(false);

  onMount(() => {
    authStore.set({ user: data.user, loading: false });
  });

  async function signOut() {
    await logout();
    await goto('/login');
  }

  const links = [
    { href: '/', label: 'Главная' },
    { href: '/catalog', label: 'Каталог' },
    { href: '/cart', label: 'Корзина' }
  ];
</script>

<svelte:head>
  <title>ОптСтрой</title>
  <meta name="description" content="Оптовая продажа строительных материалов" />
</svelte:head>

<div class="min-h-screen">
  <header class="sticky top-0 z-30 border-b border-slate-200 text-primary-700/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
    <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
      <a href="/" class="text-xl font-bold text-primary-700 dark:text-primary-400">ОптСтрой</a>
      <button class="btn-secondary md:hidden" onclick={() => (menuOpen = !menuOpen)}>Меню</button>
      <nav class="hidden items-center gap-2 md:flex">
        {#each links as link}
          <a class="rounded-md px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800" class:bg-slate-100={$page.url.pathname === link.href} href={link.href}>{link.label}</a>
        {/each}
        {#if data.user?.role === 'admin' || data.user?.role === 'manager'}
          <a class="rounded-md px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800" href="/admin">Админ</a>
        {/if}
        {#if data.user}
          <a class="rounded-md px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800" href="/profile/orders">Мои заказы</a>
          <button class="btn-secondary" onclick={signOut}>Выйти</button>
        {:else}
          <a class="btn-primary" href="/login">Войти</a>
        {/if}
        <DarkMode />
      </nav>
    </div>
    {#if menuOpen}
      <nav class="space-y-1 border-t border-slate-200 px-4 py-3 dark:border-slate-800 md:hidden">
        {#each links as link}
          <a class="block rounded-md px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800" href={link.href}>{link.label}</a>
        {/each}
        {#if data.user?.role === 'admin' || data.user?.role === 'manager'}
          <a class="block rounded-md px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800" href="/admin">Админ</a>
        {/if}
        {#if data.user}
          <a class="block rounded-md px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800" href="/profile/orders">Мои заказы</a>
          <button class="btn-secondary w-full" onclick={signOut}>Выйти</button>
        {:else}
          <a class="btn-primary w-full" href="/login">Войти</a>
        {/if}
      </nav>
    {/if}
  </header>

  <main class="mx-auto max-w-7xl px-4 py-8">
    {@render children()}
  </main>
</div>
