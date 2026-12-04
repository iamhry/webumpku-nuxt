<script setup lang="ts">
import { computed } from 'vue'
import { NuxtLink } from '#components'
import type { HomepageSection } from '~/types/homepage'
import { useStatistics } from '~/composables/useStatistics'
import StatsItem, { type StatItem } from './StatsItem.vue'
import { isExternalUrl } from '~/utils/menu'

export type { StatItem }

const props = withDefaults(defineProps<{
  section?: HomepageSection
  eyebrow?: string
  title?: string
  lead?: string
  link?: { label: string; to: string }
  asOf?: string
  items?: StatItem[]
}>(), {
  eyebrow: undefined,
  title: undefined,
  lead: undefined,
  link: undefined,
  asOf: undefined,
  items: undefined
})

const { locale } = useLocale()
const localePath = useLocalePath()
const { statistics, fetchStatistics } = useStatistics()

await fetchStatistics()

const PROFILE_PATH = '/page/sejarah-universitas'
const OWN_HOSTS = ['umpku.ac.id', 'www.umpku.ac.id', 'dev.umpku.ac.id']

const stripHtml = (html: string) =>
  String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const eyebrowText = computed(() => {
  if (props.eyebrow) return props.eyebrow
  const fromCms = stripHtml(props.section?.subtitle || props.section?.name || '')
  if (fromCms) return fromCms
  return locale.value === 'en' ? 'UMPKU in Numbers' : 'UMPKU dalam Angka'
})

const titleText = computed(() => {
  if (props.title) return props.title
  const fromCms = stripHtml(props.section?.title || '')
  if (fromCms) return fromCms
  return locale.value === 'en'
    ? 'Growing with thousands of students and alumni'
    : 'Tumbuh bersama ribuan mahasiswa dan alumni'
})

const leadText = computed(() => {
  if (props.lead) return props.lead
  const fromCms = stripHtml(props.section?.content || '')
  if (fromCms) return fromCms
  return locale.value === 'en'
    ? 'Public trust keeps growing. Join an academic community that continues to develop in Surakarta.'
    : 'Kepercayaan masyarakat terus bertambah. Bergabunglah dengan komunitas akademik yang berkembang di Surakarta.'
})

const resolveCta = (rawUrl: string | null | undefined, fallbackPath: string): { href: string; external: boolean } => {
  let target = (rawUrl || '').trim()
  if (/^https?:\/\//i.test(target)) {
    try {
      const url = new URL(target)
      if (!OWN_HOSTS.includes(url.hostname) && isExternalUrl(target)) {
        return { href: target, external: true }
      }
      target = `${url.pathname}${url.search}${url.hash}`
    } catch {
      return { href: localePath(fallbackPath), external: false }
    }
  }
  if (!target || target === '/' || target === '#') target = fallbackPath
  return { href: localePath(target), external: false }
}

const cta = computed(() => {
  if (props.link) {
    return {
      label: props.link.label,
      ...resolveCta(props.link.to, PROFILE_PATH)
    }
  }
  const resolved = resolveCta(props.section?.button_url, PROFILE_PATH)
  return {
    label:
      props.section?.button_text ||
      (locale.value === 'en' ? 'University Profile' : 'Profil Universitas'),
    ...resolved
  }
})

const asOfText = computed(() => {
  if (props.asOf) return props.asOf
  const fromSettings = props.section?.settings?.as_of || props.section?.settings?.asOf
  return typeof fromSettings === 'string' ? fromSettings : ''
})

const defaultItems = computed<StatItem[]>(() => {
  if (locale.value === 'en') {
    return [
      { label: 'Active Students', value: 6500, suffix: '+', description: 'Studying across three faculties' },
      { label: 'Alumni', value: 12000, suffix: '+', description: 'Working in diverse fields' },
      { label: 'Faculties', value: 3, description: 'Health, Social Humanities, Science & Technology' },
      { label: 'Study Programs', value: 12, description: 'Study options that match your interests' }
    ]
  }
  return [
    { label: 'Mahasiswa Aktif', value: 6500, suffix: '+', description: 'Belajar di tiga fakultas' },
    { label: 'Alumni', value: 12000, suffix: '+', description: 'Berkarya di berbagai bidang' },
    { label: 'Fakultas', value: 3, description: 'Kesehatan, Sosial Humaniora, Sains Teknologi' },
    { label: 'Program Studi', value: 12, description: 'Pilihan studi sesuai minatmu' }
  ]
})

const apiItems = computed<StatItem[]>(() =>
  (statistics.value || [])
    .filter((item) => item.title && Number.isFinite(Number(item.value)))
    .map((item) => ({
      label: item.title,
      value: Number(item.value),
      suffix: item.suffix || undefined,
      description: item.description || undefined
    }))
)

const stats = computed(() => {
  if (props.items?.length) return props.items
  if (apiItems.value.length) return apiItems.value
  return defaultItems.value
})
</script>

<template>
  <section class="stat-section" aria-labelledby="stats-title">
    <div class="stat-frame" v-reveal data-reveal="fade-up">
      <span class="stat-corner stat-corner--tl" aria-hidden="true" />
      <span class="stat-corner stat-corner--tr" aria-hidden="true" />
      <span class="stat-corner stat-corner--bl" aria-hidden="true" />
      <span class="stat-corner stat-corner--br" aria-hidden="true" />

      <div class="stat-intro">
        <p class="stat-eyebrow">{{ eyebrowText }}</p>
        <h2 id="stats-title" class="stat-title">{{ titleText }}</h2>
        <p v-if="leadText" class="stat-lead">{{ leadText }}</p>
        <p v-if="asOfText" class="stat-asof">{{ asOfText }}</p>
        <a
          v-if="cta.external"
          :href="cta.href"
          class="stat-link"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ cta.label }}
          <i class="las la-arrow-right" aria-hidden="true" />
        </a>
        <NuxtLink
          v-else
          :to="cta.href"
          class="stat-link"
        >
          {{ cta.label }}
          <i class="las la-arrow-right" aria-hidden="true" />
        </NuxtLink>
      </div>

      <dl class="stat-grid">
        <StatsItem
          v-for="(item, index) in stats"
          :key="`${item.label}-${index}`"
          :item="item"
          v-reveal
          data-reveal="fade-up"
          :data-reveal-delay="index * 80"
        />
      </dl>
    </div>
  </section>
</template>

<style scoped>
.stat-section {
  --stat-accent: var(--brand-accent, #ea5501);
  --stat-ink: #1b2134;
  --stat-text: #6b7080;
  --stat-muted: #8a8f9c;
  --stat-line: #e6e6ec;
  --stat-bg: #f8f8fb;

  position: relative;
  z-index: 10;
  background: var(--stat-bg);
}

.stat-section::before,
.stat-section::after {
  content: '';
  display: block;
  width: 100vw;
  margin-left: calc(50% - 50vw);
  height: 1px;
  background: var(--stat-line);
}

.stat-frame {
  position: relative;
  width: calc(100% - (var(--container-pad) * 2));
  max-width: var(--container-max);
  margin-inline: auto;
  display: grid;
  grid-template-columns: 5fr 7fr;
  border-left: 1px solid var(--stat-line);
  border-right: 1px solid var(--stat-line);
  box-sizing: border-box;
}

.stat-corner {
  position: absolute;
  width: 7px;
  height: 7px;
  background: var(--stat-accent);
  z-index: 2;
  pointer-events: none;
}

.stat-corner--tl { top: -4px; left: -4px; }
.stat-corner--tr { top: -4px; right: -4px; }
.stat-corner--bl { bottom: -4px; left: -4px; }
.stat-corner--br { bottom: -4px; right: -4px; }

.stat-intro {
  min-width: 0;
  padding: 80px 32px;
  border-right: 1px solid var(--stat-line);
}

.stat-eyebrow {
  margin: 0 0 12px;
  font-size: var(--fs-eyebrow);
  font-weight: var(--fw-semibold);
  letter-spacing: var(--ls-caps);
  text-transform: uppercase;
  color: var(--stat-accent);
}

.stat-title {
  margin: 0 0 14px;
  max-width: 440px;
  font-size: var(--fs-h2);
  font-weight: var(--fw-bold);
  letter-spacing: var(--ls-tighter);
  line-height: var(--lh-heading);
  color: var(--stat-ink);
}

.stat-lead {
  margin: 0 0 20px;
  max-width: 420px;
  font-size: var(--fs-lead);
  font-weight: var(--fw-regular);
  line-height: var(--lh-lead);
  color: var(--stat-text);
}

.stat-asof {
  margin: 0 0 20px;
  font-size: var(--fs-meta);
  color: var(--stat-muted);
}

.stat-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: var(--fs-button);
  font-weight: var(--fw-semibold);
  color: var(--stat-ink);
  text-decoration: none;
}

.stat-link i {
  color: var(--stat-accent);
  transition: transform 0.25s ease;
}

.stat-link:hover i,
.stat-link:focus-visible i {
  transform: translateX(4px);
}

.stat-link:focus-visible {
  outline: 2px solid var(--stat-accent);
  outline-offset: 4px;
}

.stat-grid {
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  min-width: 0;
}

.stat-grid :deep(.stat-cell) {
  border-right: 1px solid var(--stat-line);
  border-bottom: 1px solid var(--stat-line);
}

.stat-grid :deep(.stat-cell:nth-child(2n)) {
  border-right: none;
}

.stat-grid :deep(.stat-cell:nth-child(n + 3)) {
  border-bottom: none;
}

@media (max-width: 1023.98px) {
  .stat-frame {
    grid-template-columns: 1fr;
  }

  .stat-intro {
    padding: 56px 32px;
    border-right: none;
    border-bottom: 1px solid var(--stat-line);
  }
}

@media (max-width: 639.98px) {
  .stat-intro {
    padding: 40px 20px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .stat-link i {
    transition: none !important;
  }
}
</style>
