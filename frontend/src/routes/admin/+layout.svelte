<script lang="ts">
  let { children } = $props();
  const links = [
    { href: '/admin', label: 'Обзор' },
    { href: '/admin/orders', label: 'Заказы' },
    { href: '/admin/products', label: 'Товары' },
    { href: '/admin/arrivals', label: 'Приходы' },
    { href: '/admin/users', label: 'Пользователи' },
    { href: '/admin/reports', label: 'Отчеты' }
  ];
</script>

<div class="grid gap-6 lg:grid-cols-[220px_1fr]">
  <aside class="surface rounded-lg p-3">
    <nav class="grid gap-1">
      {#each links as link}
        <a class="rounded-md px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800" href={link.href}>{link.label}</a>
      {/each}
    </nav>
  </aside>
  <div>
    {@render children()}
  </div>
</div>
