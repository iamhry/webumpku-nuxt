<script setup lang="ts">
import type { CampusLocation } from '~/types/contact'
import { fullAddress, mapsDirectionsUrl, telHref } from '~/utils/contact'

const props = defineProps<{
  locations: CampusLocation[]
}>()

const { t } = useI18n()
const items = computed(() => props.locations || [])
</script>

<template>
  <ul v-if="items.length" class="c-loc-grid">
    <li
      v-for="location in items"
      :key="location.id"
      class="c-loc-cell"
    >
      <p class="c-loc-badge">
        {{ location.label || (location.is_main ? t('contact.main_campus') : t('contact.campus')) }}
      </p>
      <h3 class="c-loc-name">{{ location.name }}</h3>
      <p v-if="fullAddress(location)" class="c-loc-address">
        {{ fullAddress(location) }}
      </p>
      <a
        v-if="location.phone"
        :href="telHref(location.phone) || undefined"
        class="c-loc-phone"
      >
        <i class="las la-phone" aria-hidden="true" />
        {{ location.phone }}
      </a>
      <a
        v-if="location.email"
        :href="`mailto:${location.email}`"
        class="c-loc-email"
      >
        {{ location.email }}
      </a>
      <a
        v-if="mapsDirectionsUrl(location)"
        :href="mapsDirectionsUrl(location)!"
        class="c-loc-dir"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ t('contact.directions') }}
      </a>
    </li>
  </ul>
</template>

<style scoped>
.c-loc-grid {
  --c-accent: var(--brand-accent, #ea5501);
  --c-ink: #1b2134;
  --c-text: #6b7080;
  --c-muted: #8a8f9c;
  --c-line: #ececef;
  --c-hover: #fcfcfd;

  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border: 1px solid var(--c-line);
  background: #fff;
}

.c-loc-cell {
  position: relative;
  padding: 32px;
  min-width: 0;
  border-right: 1px solid var(--c-line);
  background: transparent;
  transition: background 0.3s ease;
}

.c-loc-cell:last-child {
  border-right: none;
}

.c-loc-cell::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--c-accent);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 0.3s ease;
  pointer-events: none;
}

.c-loc-cell:hover,
.c-loc-cell:focus-within {
  background: var(--c-hover);
}

.c-loc-cell:hover::before,
.c-loc-cell:focus-within::before {
  transform: scaleX(1);
}

.c-loc-badge {
  margin: 0 0 10px;
  font-size: var(--fs-eyebrow, 0.8125rem);
  font-weight: var(--fw-semibold, 600);
  letter-spacing: var(--ls-caps, 0.08em);
  text-transform: uppercase;
  color: var(--c-accent);
}

.c-loc-name {
  margin: 0 0 10px;
  font-size: var(--fs-h4, 1.125rem);
  font-weight: var(--fw-semibold, 600);
  line-height: var(--lh-snug, 1.3);
  letter-spacing: var(--ls-tight, -0.02em);
  text-transform: none;
  color: var(--c-ink);
}

.c-loc-address {
  margin: 0 0 14px;
  font-size: var(--fs-small, 0.875rem);
  line-height: var(--lh-body, 1.6);
  color: var(--c-text);
}

.c-loc-phone,
.c-loc-email {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 8px;
  font-size: var(--fs-small, 0.875rem);
  font-weight: var(--fw-medium, 500);
  color: var(--c-ink);
  text-decoration: none;
}

.c-loc-phone:hover,
.c-loc-email:hover,
.c-loc-phone:focus-visible,
.c-loc-email:focus-visible,
.c-loc-dir:hover,
.c-loc-dir:focus-visible {
  color: var(--c-accent);
}

.c-loc-dir {
  display: inline-flex;
  margin-top: 8px;
  font-size: var(--fs-button, 0.9375rem);
  font-weight: var(--fw-semibold, 600);
  color: var(--c-ink);
  text-decoration: none;
  text-transform: none;
}

.c-loc-phone:focus-visible,
.c-loc-email:focus-visible,
.c-loc-dir:focus-visible {
  outline: 2px solid var(--c-accent);
  outline-offset: 2px;
}

@media (max-width: 1023.98px) {
  .c-loc-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .c-loc-cell {
    border-right: 1px solid var(--c-line);
  }

  .c-loc-cell:nth-child(2n) {
    border-right: none;
  }

  .c-loc-cell:nth-child(n + 3) {
    border-top: 1px solid var(--c-line);
  }
}

@media (max-width: 639.98px) {
  .c-loc-grid {
    grid-template-columns: 1fr;
  }

  .c-loc-cell {
    border-right: none !important;
    padding: 28px 20px;
  }

  .c-loc-cell + .c-loc-cell {
    border-top: 1px solid var(--c-line);
  }
}

@media (prefers-reduced-motion: reduce) {
  .c-loc-cell,
  .c-loc-cell::before {
    transition: none !important;
  }
}
</style>
