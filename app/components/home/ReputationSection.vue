<script setup lang="ts">
import { computed } from 'vue'
import { useAsyncData } from '#imports'
import { NuxtLink } from '#components'
import { useReputations } from '~/composables/useReputations'
import type { Reputation } from '~/types/reputation'
import { isExternalUrl } from '~/utils/menu'

const props = withDefaults(defineProps<{
  eyebrow?: string
  title?: string
  lead?: string
  items?: Array<{ logo: string; title: string; description: string; url?: string; target?: string }>
}>(), {
  eyebrow: undefined,
  title: undefined,
  lead: undefined,
  items: undefined
})

const { locale } = useLocale()
const { reputations, isLoading, fetchReputations } = useReputations()

await useAsyncData('homepage-reputations-data', async () => {
  await fetchReputations()
  return true
})

const eyebrowText = computed(() => {
  if (props.eyebrow) return props.eyebrow
  return locale.value === 'en' ? 'Accreditation & Rankings' : 'Akreditasi & Reputasi'
})

const titleText = computed(() => {
  if (props.title) return props.title
  return locale.value === 'en'
    ? 'Always innovating to be better'
    : 'Selalu berinovasi menjadi lebih baik'
})

const leadText = computed(() => {
  if (props.lead) return props.lead
  return locale.value === 'en'
    ? 'We keep improving our education quality, step by step.'
    : 'Kami terus meningkatkan mutu pendidikan agar semakin baik dari waktu ke waktu.'
})

type RepCell = {
  id: string | number
  logo: string
  title: string
  description: string
  url?: string
  target?: string
  icon?: string
  type?: string
}

const cells = computed<RepCell[]>(() => {
  if (props.items?.length) {
    return props.items.map((item, i) => ({
      id: `prop-${i}`,
      logo: item.logo,
      title: item.title,
      description: item.description,
      url: item.url,
      target: item.target
    }))
  }

  return (reputations.value || []).map((item: Reputation) => ({
    id: item.id,
    logo: item.image || '',
    title: [item.value, item.title].filter(Boolean).join(' ').trim() || item.title,
    description: item.description || item.subtitle || '',
    url: item.url && item.url !== '#' ? item.url : undefined,
    target: item.target || '_self',
    icon: item.icon,
    type: item.type
  }))
})

const fallbackIcon = (item: RepCell) => {
  if (item.icon) return item.icon
  const mapping: Record<string, string> = {
    accreditation: 'award',
    ranking: 'chart-bar',
    achievement: 'trophy',
    publication: 'book',
    research: 'flask',
    innovation: 'lightbulb',
    partnership: 'handshake',
    alumni: 'users',
    sdgs: 'globe',
    international: 'globe'
  }
  return mapping[item.type || ''] || 'star'
}

const isInternal = (url?: string) => {
  if (!url) return false
  if (isExternalUrl(url)) return false
  return url.startsWith('/') || !url.includes('://')
}
</script>

<template>
  <section class="rep-section" aria-labelledby="rep-title">
    <div class="rep-frame" v-reveal data-reveal="fade-up">
      <span class="rep-corner rep-corner--tl" aria-hidden="true" />
      <span class="rep-corner rep-corner--tr" aria-hidden="true" />
      <span class="rep-corner rep-corner--bl" aria-hidden="true" />
      <span class="rep-corner rep-corner--br" aria-hidden="true" />

      <header class="rep-header">
        <p class="rep-eyebrow">{{ eyebrowText }}</p>
        <h2 id="rep-title" class="rep-title">{{ titleText }}</h2>
        <p class="rep-lead">{{ leadText }}</p>
      </header>

      <!-- Skeleton -->
      <ul v-if="isLoading" class="rep-grid" aria-hidden="true">
        <li v-for="i in 4" :key="i" class="rep-cell rep-cell--skeleton">
          <div class="rep-skel-logo" />
          <div class="rep-skel-title" />
          <div class="rep-skel-desc" />
          <div class="rep-skel-desc short" />
        </li>
      </ul>

      <ul v-else class="rep-grid">
        <li
          v-for="(item, index) in cells"
          :key="item.id"
          class="rep-cell"
          v-reveal
          data-reveal="fade-up"
          :data-reveal-delay="index * 120"
        >
          <component
            :is="item.url ? (isInternal(item.url) ? NuxtLink : 'a') : 'div'"
            class="rep-cell-inner"
            v-bind="item.url
              ? (isInternal(item.url)
                ? { to: item.url }
                : { href: item.url, target: item.target || '_blank', rel: 'noopener' })
              : {}"
          >
            <div class="rep-logo-wrap">
              <img
                v-if="item.logo"
                :src="item.logo"
                :alt="`Logo ${item.title}`"
                class="rep-logo"
              />
              <i v-else :class="['las', `la-${fallbackIcon(item)}`, 'rep-logo-icon']" aria-hidden="true" />
            </div>
            <h3 class="rep-cell-title">{{ item.title }}</h3>
            <p v-if="item.description" class="rep-cell-desc">{{ item.description }}</p>
          </component>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.rep-section {
  --rep-accent: var(--brand-accent, #ea5501);
  --rep-ink: #1b2134;
  --rep-text: #6b7080;
  --rep-line: #ececef;
  --rep-hover: #fcfcfd;
  --rep-glow: color-mix(in srgb, var(--rep-accent) 7%, transparent);

  position: relative;
  z-index: 10;
  background: #fff;
  padding: 0;
}

/* Full-bleed top/bottom rules */
.rep-section::before,
.rep-section::after {
  content: '';
  display: block;
  width: 100%;
  height: 1px;
  background: var(--rep-line);
}

.rep-frame {
  position: relative;
  width: calc(100% - (var(--container-pad) * 2));
  max-width: var(--container-max);
  margin-inline: auto;
  box-sizing: border-box;
  border-left: 1px solid var(--rep-line);
  border-right: 1px solid var(--rep-line);
  background:
    radial-gradient(ellipse 420px 280px at 100% 0%, var(--rep-glow), transparent 70%),
    #fff;
}

.rep-corner {
  position: absolute;
  width: 7px;
  height: 7px;
  background: var(--rep-accent);
  z-index: 2;
  pointer-events: none;
}

.rep-corner--tl { top: -3.5px; left: -3.5px; }
.rep-corner--tr { top: -3.5px; right: -3.5px; }
.rep-corner--bl { bottom: -3.5px; left: -3.5px; }
.rep-corner--br { bottom: -3.5px; right: -3.5px; }

.rep-header {
  padding: 72px 32px 56px;
  max-width: calc(640px + 64px);
}

.rep-eyebrow {
  margin: 0 0 12px;
  font-size: var(--fs-eyebrow);
  font-weight: var(--fw-semibold);
  letter-spacing: var(--ls-caps);
  text-transform: uppercase;
  color: var(--rep-accent);
}

.rep-title {
  margin: 0 0 14px;
  font-size: var(--fs-h2);
  font-weight: var(--fw-bold);
  letter-spacing: var(--ls-tighter);
  line-height: var(--lh-heading);
  color: var(--rep-ink);
}

.rep-lead {
  margin: 0;
  font-size: var(--fs-lead);
  font-weight: var(--fw-regular);
  line-height: var(--lh-lead);
  color: var(--rep-text);
}

.rep-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-top: 1px solid var(--rep-line);
}

.rep-cell {
  position: relative;
  border-right: 1px solid var(--rep-line);
  min-width: 0;
}

.rep-cell:nth-child(4n) {
  border-right: none;
}

.rep-cell-inner {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  height: 100%;
  padding: 40px 32px 44px;
  text-decoration: none;
  color: inherit;
  background: transparent;
  transition: background 0.3s ease;
}

.rep-cell-inner::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--rep-accent);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 0.3s ease;
  pointer-events: none;
}

.rep-cell:hover .rep-cell-inner,
.rep-cell:focus-within .rep-cell-inner {
  background: var(--rep-hover);
}

.rep-cell:hover .rep-cell-inner::before,
.rep-cell:focus-within .rep-cell-inner::before {
  transform: scaleX(1);
}

.rep-logo-wrap {
  display: flex;
  align-items: center;
  min-height: 48px;
  margin-bottom: 4px;
}

.rep-logo {
  display: block;
  height: 48px;
  width: auto;
  max-width: 140px;
  object-fit: contain;
  object-position: left center;
}

.rep-logo-icon {
  font-size: 36px;
  color: var(--rep-accent);
  line-height: 1;
}

.rep-cell-title {
  margin: 0;
  font-size: var(--fs-h3);
  font-weight: var(--fw-semibold);
  line-height: var(--lh-snug);
  letter-spacing: var(--ls-tight);
  color: var(--rep-ink);
}

.rep-cell-desc {
  margin: 0;
  font-size: var(--fs-small);
  font-weight: var(--fw-regular);
  line-height: 1.55;
  color: var(--rep-text);
}

/* Skeleton */
.rep-cell--skeleton {
  padding: 40px 32px 44px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

.rep-skel-logo,
.rep-skel-title,
.rep-skel-desc {
  background: #f1f5f9;
  border-radius: 4px;
}

.rep-skel-logo {
  width: 88px;
  height: 48px;
}

.rep-skel-title {
  width: 70%;
  height: 16px;
}

.rep-skel-desc {
  width: 90%;
  height: 12px;
}

.rep-skel-desc.short {
  width: 55%;
}

@media (max-width: 1023.98px) {
  .rep-header {
    padding: 56px 32px 40px;
  }

  .rep-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .rep-cell {
    border-right: 1px solid var(--rep-line);
  }

  .rep-cell:nth-child(2n) {
    border-right: none;
  }

  .rep-cell:nth-child(n + 3) {
    border-top: 1px solid var(--rep-line);
  }
}

@media (max-width: 639.98px) {
  .rep-header {
    padding: 48px 20px 32px;
  }

  .rep-cell-inner,
  .rep-cell--skeleton {
    padding: 28px 20px;
  }

  .rep-logo {
    height: 40px;
    max-width: 120px;
  }

  .rep-logo-wrap {
    min-height: 40px;
  }

  .rep-cell-title {
    font-size: 15px;
  }

  .rep-cell-desc {
    font-size: 13px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rep-cell-inner,
  .rep-cell-inner::before {
    transition: none !important;
  }
}
</style>
