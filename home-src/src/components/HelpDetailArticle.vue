<template>
  <article class="bg-white rounded-2xl border border-line p-6 sm:p-8">
    <slot />
  </article>
</template>

<style scoped>
@reference "@/style.css";
/* Steps */
:deep(.steps) {
  counter-reset: step;
  list-style: none;
  padding: 0;
}
:deep(.steps li) {
  position: relative;
  padding: 0 0 18px 44px;
  font-size: 14px;
  line-height: 1.65;
  color: var(--color-ink-soft);
}
:deep(.steps li:last-child) { padding-bottom: 0; }
:deep(.steps li::before) {
  counter-increment: step;
  content: counter(step);
  position: absolute;
  left: 0; top: 0;
  width: 28px; height: 28px;
  border-radius: 50%;
  background: var(--color-ink);
  color: white;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
:deep(.steps li::after) {
  content: '';
  position: absolute;
  left: 13px; top: 32px;
  width: 2px; bottom: 4px;
  background: var(--color-line);
}
:deep(.steps li:last-child::after) { display: none; }
:deep(.steps li strong) { color: var(--color-ink); }

/* Info blocks */
:deep(.tip), :deep(.info), :deep(.warn) {
  border-radius: 10px;
  padding: 12px 16px;
  font-size: 14px;
  line-height: 1.6;
}
:deep(.tip) { background: color-mix(in srgb, var(--color-success) 8%, transparent); color: var(--color-success); }
:deep(.info) { background: color-mix(in srgb, var(--color-info) 6%, transparent); color: var(--color-info); }
:deep(.warn) { background: color-mix(in srgb, var(--color-destructive) 6%, transparent); color: var(--color-destructive); }

/* Details */
:deep(details summary) { list-style: none; }
:deep(details summary::-webkit-details-marker) { display: none; }
:deep(details[open] summary) { margin-bottom: 4px; }

:deep(code) {
  background: rgba(0,0,0,0.04);
  padding: 1px 5px;
  border-radius: 4px;
  font-size: 12px;
}

:deep(table) {
  @apply w-full text-sm border-collapse;
}
:deep(thead tr) {
  @apply bg-gray-50;
}
:deep(thead th) {
  @apply text-left p-2;
}
:deep(thead th:first-child) {
  @apply rounded-l-lg;
}
:deep(thead th:last-child) {
  @apply rounded-r-lg;
}
:deep(tbody tr) {
  @apply border-b border-gray-100;
}
:deep(tbody tr:last-child) {
  @apply border-b-0;
}
:deep(tbody td) {
  @apply p-2;
}
:deep(tbody td.font-medium) {
  font-weight: 500;
}

:deep(ul) {
  @apply list-disc pl-5 space-y-1;
}

:deep(h2) {
  font-family: var(--font-heading);
  font-weight: 700;
  font-size: 1.25rem;
  color: var(--color-ink);
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.25rem;
}
:deep(h3) {
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-ink);
}
:deep(p.text-sm) {
  font-size: 0.875rem;
  color: var(--color-ink-soft);
}
</style>
