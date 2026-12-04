<script setup lang="ts">
import type { CampusLocation } from '~/types/contact'
import { telHref, whatsappHref } from '~/utils/contact'

const props = defineProps<{
  location?: CampusLocation | null
}>()

const { t } = useI18n()
const localePath = useLocalePath()

const phone = computed(() => props.location?.phone || null)
const email = computed(() => props.location?.email || null)
const wa = computed(() => whatsappHref(props.location?.whatsapp))
const tel = computed(() => telHref(phone.value))
</script>

<template>
  <section class="c-hero section section--bg-muted" aria-labelledby="contact-hero-title">
    <AppContainer class="c-hero-inner">
      <nav class="c-hero-crumb" aria-label="Breadcrumb">
        <ol>
          <li>
            <NuxtLink :to="localePath('/')">{{ t('home') }}</NuxtLink>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{{ t('contact.breadcrumb') }}</li>
        </ol>
      </nav>

      <p class="c-hero-eyebrow">{{ t('contact.eyebrow') }}</p>
      <h1 id="contact-hero-title" class="c-hero-title">{{ t('contact.title') }}</h1>
      <p class="c-hero-lead">
        {{ t('contact.lead') }}
      </p>

      <div v-if="tel || wa || email" class="c-hero-actions">
        <a
          v-if="tel"
          :href="tel"
          class="c-hero-btn c-hero-btn--solid"
        >
          <i class="las la-phone" aria-hidden="true" />
          {{ t('contact.call') }}
        </a>
        <a
          v-if="wa"
          :href="wa"
          class="c-hero-btn c-hero-btn--outline"
          target="_blank"
          rel="noopener noreferrer"
        >
          <i class="lab la-whatsapp" aria-hidden="true" />
          {{ t('contact.whatsapp') }}
        </a>
        <a
          v-if="email"
          :href="`mailto:${email}`"
          class="c-hero-btn c-hero-btn--outline"
        >
          <i class="las la-envelope" aria-hidden="true" />
          {{ t('contact.email') }}
        </a>
      </div>
    </AppContainer>
  </section>
</template>

<style scoped>
.c-hero {
  --c-accent: var(--brand-accent, #ea5501);
  --c-ink: #1b2134;
  --c-text: #6b7080;
  --c-muted: #8a8f9c;
  --c-line: #ececef;
  --c-bg: #f8f8fb;

  border-bottom: 1px solid var(--c-line);
}

.c-hero-inner {
  min-height: 280px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.c-hero-crumb ol {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  list-style: none;
  margin: 0 0 20px;
  padding: 0;
  font-size: var(--fs-meta, 0.8125rem);
  color: var(--c-muted);
}

.c-hero-crumb a {
  color: var(--c-text);
  text-decoration: none;
}

.c-hero-crumb a:hover,
.c-hero-crumb a:focus-visible {
  color: var(--c-accent);
}

.c-hero-crumb a:focus-visible {
  outline: 2px solid var(--c-accent);
  outline-offset: 2px;
}

.c-hero-eyebrow {
  margin: 0 0 10px;
  font-size: var(--fs-eyebrow);
  font-weight: var(--fw-semibold);
  letter-spacing: var(--ls-caps);
  text-transform: uppercase;
  color: var(--c-accent);
}

.c-hero-title {
  margin: 0 0 12px;
  max-width: 640px;
  font-size: var(--fs-h1);
  font-weight: var(--fw-bold);
  letter-spacing: var(--ls-tighter);
  line-height: var(--lh-tight);
  color: var(--c-ink);
}

.c-hero-lead {
  margin: 0 0 28px;
  max-width: 520px;
  font-size: var(--fs-lead);
  line-height: var(--lh-lead);
  color: var(--c-text);
}

.c-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.c-hero-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  padding: 0 20px;
  font-size: var(--fs-button);
  font-weight: var(--fw-semibold);
  text-decoration: none;
  border-radius: 0;
  text-transform: none;
  transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease;
}

.c-hero-btn--solid {
  background: var(--c-accent);
  color: #fff;
  border: 1px solid var(--c-accent);
}

.c-hero-btn--solid:hover,
.c-hero-btn--solid:focus-visible {
  background: var(--brand-accent-hover, #d14a01);
  border-color: var(--brand-accent-hover, #d14a01);
  color: #fff;
}

.c-hero-btn--outline {
  background: transparent;
  color: var(--c-ink);
  border: 1px solid var(--c-line);
}

.c-hero-btn--outline:hover,
.c-hero-btn--outline:focus-visible {
  border-color: var(--c-accent);
  color: var(--c-accent);
}

.c-hero-btn:focus-visible {
  outline: 2px solid var(--c-accent);
  outline-offset: 3px;
}

@media (max-width: 639.98px) {
  .c-hero-inner {
    min-height: 240px;
  }

  .c-hero-actions {
    flex-direction: column;
  }

  .c-hero-btn {
    justify-content: center;
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .c-hero-btn {
    transition: none !important;
  }
}
</style>
