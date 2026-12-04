<script setup lang="ts">
import { ref } from 'vue'
import type { CampusLocation } from '~/types/contact'
import { fullAddress, mapsDirectionsUrl, telHref, whatsappHref } from '~/utils/contact'

const props = defineProps<{
  location: CampusLocation
}>()

const { t } = useI18n()

const copiedKey = ref<string | null>(null)
let copyTimer: ReturnType<typeof setTimeout> | null = null

const addressText = computed(() => fullAddress(props.location))
const directions = computed(() => mapsDirectionsUrl(props.location))
const tel = computed(() => telHref(props.location.phone))
const wa = computed(() => whatsappHref(props.location.whatsapp))

async function copyText(key: string, value: string) {
  try {
    await navigator.clipboard.writeText(value)
    copiedKey.value = key
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copiedKey.value = null
    }, 2000)
  } catch {
    // Clipboard may be blocked; fail silently.
  }
}
</script>

<template>
  <div class="c-info">
    <header class="c-info-head">
      <p v-if="location.label || location.is_main" class="c-info-badge">
        {{ location.label || t('contact.main_campus') }}
      </p>
      <h2 class="c-info-name">{{ location.name }}</h2>
    </header>

    <ul class="c-info-list">
      <li v-if="addressText" class="c-info-row">
        <span class="c-info-icon" aria-hidden="true">
          <i class="las la-map-marker" />
        </span>
        <div class="c-info-body">
          <p class="c-info-label">{{ t('contact.address') }}</p>
          <p class="c-info-value">{{ addressText }}</p>
          <div class="c-info-actions">
            <button
              type="button"
              class="c-info-chip"
              @click="copyText('address', addressText)"
            >
              {{ copiedKey === 'address' ? t('contact.copied') : t('contact.copy') }}
            </button>
            <a
              v-if="directions"
              :href="directions"
              class="c-info-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ t('contact.directions') }}
            </a>
          </div>
        </div>
      </li>

      <li v-if="location.phone" class="c-info-row">
        <span class="c-info-icon" aria-hidden="true">
          <i class="las la-phone" />
        </span>
        <div class="c-info-body">
          <p class="c-info-label">{{ t('contact.phone') }}</p>
          <a :href="tel || undefined" class="c-info-value c-info-value--link">
            {{ location.phone }}
          </a>
        </div>
      </li>

      <li v-if="location.email" class="c-info-row">
        <span class="c-info-icon" aria-hidden="true">
          <i class="las la-envelope" />
        </span>
        <div class="c-info-body">
          <p class="c-info-label">{{ t('contact.email') }}</p>
          <a :href="`mailto:${location.email}`" class="c-info-value c-info-value--link">
            {{ location.email }}
          </a>
          <div class="c-info-actions">
            <button
              type="button"
              class="c-info-chip"
              @click="copyText('email', location.email!)"
            >
              {{ copiedKey === 'email' ? t('contact.copied') : t('contact.copy') }}
            </button>
          </div>
        </div>
      </li>

      <li v-if="location.whatsapp && wa" class="c-info-row">
        <span class="c-info-icon" aria-hidden="true">
          <i class="lab la-whatsapp" />
        </span>
        <div class="c-info-body">
          <p class="c-info-label">{{ t('contact.whatsapp') }}</p>
          <a
            :href="wa"
            class="c-info-value c-info-value--link"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ location.whatsapp }}
          </a>
        </div>
      </li>

      <li v-if="location.office_hours" class="c-info-row">
        <span class="c-info-icon" aria-hidden="true">
          <i class="las la-clock" />
        </span>
        <div class="c-info-body">
          <p class="c-info-label">{{ t('contact.office_hours') }}</p>
          <p class="c-info-value">{{ location.office_hours }}</p>
        </div>
      </li>
    </ul>

    <p class="c-info-live" aria-live="polite">
      <span v-if="copiedKey">Tersalin ke clipboard</span>
    </p>
  </div>
</template>

<style scoped>
.c-info {
  --c-accent: var(--brand-accent, #ea5501);
  --c-ink: #1b2134;
  --c-text: #6b7080;
  --c-muted: #8a8f9c;
  --c-line: #ececef;
}

.c-info-head {
  margin-bottom: 28px;
}

.c-info-badge {
  margin: 0 0 8px;
  font-size: var(--fs-eyebrow, 0.8125rem);
  font-weight: var(--fw-semibold, 600);
  letter-spacing: var(--ls-caps, 0.08em);
  text-transform: uppercase;
  color: var(--c-accent);
}

.c-info-name {
  margin: 0;
  font-size: var(--fs-h2, clamp(1.75rem, 1.45rem + 1.5vw, 2.375rem));
  font-weight: var(--fw-bold, 700);
  letter-spacing: var(--ls-tighter, -0.03em);
  line-height: var(--lh-heading, 1.15);
  text-transform: none;
  color: var(--c-ink);
}

.c-info-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.c-info-row {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}

.c-info-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--c-line);
  color: var(--c-accent);
  font-size: 18px;
  background: #fff;
}

.c-info-body {
  min-width: 0;
  flex: 1;
}

.c-info-label {
  margin: 0 0 4px;
  font-size: var(--fs-eyebrow, 0.8125rem);
  font-weight: var(--fw-semibold, 600);
  letter-spacing: var(--ls-caps, 0.08em);
  text-transform: uppercase;
  color: var(--c-muted);
}

.c-info-value {
  margin: 0;
  font-size: var(--fs-body, 1rem);
  line-height: var(--lh-body, 1.6);
  color: var(--c-ink);
  word-break: break-word;
}

.c-info-value--link {
  display: inline-block;
  text-decoration: none;
  color: var(--c-ink);
}

.c-info-value--link:hover,
.c-info-value--link:focus-visible {
  color: var(--c-accent);
}

.c-info-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  margin-top: 8px;
}

.c-info-chip {
  appearance: none;
  border: 1px solid var(--c-line);
  background: #fff;
  color: var(--c-ink);
  font-size: var(--fs-meta, 0.8125rem);
  font-weight: var(--fw-semibold, 600);
  padding: 6px 12px;
  cursor: pointer;
  border-radius: 0;
  text-transform: none;
}

.c-info-chip:hover,
.c-info-chip:focus-visible {
  border-color: var(--c-accent);
  color: var(--c-accent);
}

.c-info-link {
  font-size: var(--fs-button, 0.9375rem);
  font-weight: var(--fw-semibold, 600);
  color: var(--c-ink);
  text-decoration: none;
  text-transform: none;
}

.c-info-link:hover,
.c-info-link:focus-visible {
  color: var(--c-accent);
}

.c-info-chip:focus-visible,
.c-info-link:focus-visible,
.c-info-value--link:focus-visible {
  outline: 2px solid var(--c-accent);
  outline-offset: 2px;
}

.c-info-live {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}
</style>
