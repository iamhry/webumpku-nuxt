<script setup lang="ts">
import { computed } from 'vue'
import { useAsyncData, useLocalePath, useNuxtApp } from '#imports'
import { researchService } from '~/services/research'
import type { Research } from '~/types/research'
import { useMedia } from '~/composables/useMedia'

export interface Publication {
  slug: string
  type: 'Laporan' | 'Jurnal' | 'Buku' | 'Riset' | string
  title: string
  description: string
  year?: number
  cover: { src: string; alt: string }
  action: {
    label: string
    href: string
    external?: boolean
    fileSize?: string
  }
}

const props = withDefaults(
  defineProps<{
    titleBold?: string
    titleRest?: string
    link?: { label: string; to: string }
    items?: Publication[]
  }>(),
  {
    titleBold: undefined,
    titleRest: undefined,
    link: undefined,
    items: undefined,
  }
)

const { t, locale } = useI18n()
const localePath = useLocalePath()
const { getImageUrl } = useMedia()
const nuxtApp = useNuxtApp()

const INDEX_PATH = '/page/lppm'
const JOURNALS_URL = 'https://journals.umpku.ac.id/'

const titleBoldText = computed(
  () => props.titleBold || t('research_section.title_strong')
)
const titleRestText = computed(
  () => props.titleRest || t('research_section.title_rest')
)
const moreLabel = computed(
  () => props.link?.label || t('research_section.more')
)
const moreHref = computed(
  () => props.link?.to || JOURNALS_URL
)
const moreIsExternal = computed(() =>
  Boolean(
    props.link?.external || /^https?:\/\//i.test(moreHref.value)
  )
)

const stripHtml = (html?: string | null) =>
  String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const truncate = (text: string, len = 180) =>
  text.length <= len ? text : `${text.slice(0, len).trim()}…`

const actionLabelFor = (category?: string | null) => {
  const key = (category || '').toLowerCase()
  if (key.includes('jurnal') || key.includes('journal')) {
    return t('research_section.action_journal')
  }
  if (key.includes('unduh') || key.includes('pdf') || key.includes('download')) {
    return t('research_section.action_download')
  }
  if (key.includes('buku') || key.includes('book')) {
    return t('research_section.action_book')
  }
  return t('research_section.action_report')
}

const fallbackItems = computed<Publication[]>(() => [
  {
    slug: 'laporan-tahunan-umpku-2026',
    type: 'Laporan',
    title: t('research_section.fallback_research_title'),
    description: t('research_section.fallback_research_desc'),
    year: 2026,
    cover: {
      src: '/images/journal_infos.webp',
      alt: t('research_section.cover_alt', {
        title: t('research_section.fallback_research_title'),
      }),
    },
    action: {
      label: t('research_section.action_report'),
      href: INDEX_PATH,
    },
  },
  {
    slug: 'laporan-kontribusi-sdgs-umpku-2026',
    type: 'Laporan',
    title: t('research_section.fallback_service_title'),
    description: t('research_section.fallback_service_desc'),
    year: 2026,
    cover: {
      src: '/jurnal_psikologi.webp',
      alt: t('research_section.cover_alt', {
        title: t('research_section.fallback_service_title'),
      }),
    },
    action: {
      label: t('research_section.action_report'),
      href: INDEX_PATH,
    },
  },
])

const { data: apiItems } = await useAsyncData(
  `home-research-${locale.value}`,
  () =>
    nuxtApp.runWithContext(() =>
      researchService.getResearch({
        locale: locale.value,
        limit: 2,
      })
    ),
  { watch: [locale] }
)

const mapResearch = (item: Research): Publication => {
  const title = item.title || t('research_section.untitled')
  const desc =
    truncate(stripHtml(item.description)) ||
    t('research_section.fallback_research_desc')
  const year =
    typeof item.year === 'number'
      ? item.year
      : item.year
        ? Number(item.year) || undefined
        : undefined

  return {
    slug: item.slug || String(item.id),
    type: item.category || 'Riset',
    title,
    description: desc,
    year,
    cover: {
      src: item.image
        ? getImageUrl(item.image)
        : '/assets/img/project/project-1-1.jpg',
      alt: t('research_section.cover_alt', { title }),
    },
    action: {
      label: actionLabelFor(item.category),
      href: INDEX_PATH,
    },
  }
}

const publications = computed<Publication[]>(() => {
  if (props.items?.length) return props.items.slice(0, 2)

  const rows = apiItems.value?.data || []
  if (!rows.length) return fallbackItems.value

  return rows.slice(0, 2).map(mapResearch)
})

const resolveInternal = (href: string) => {
  if (/^https?:\/\//i.test(href)) return href
  return localePath(href)
}

const isExternal = (href: string, flagged?: boolean) =>
  Boolean(flagged || /^https?:\/\//i.test(href))
</script>

<template>
  <section class="home-research section" aria-labelledby="research-title">
    <AppContainer>
      <header class="home-research-head">
        <h2 id="research-title" class="home-research-title">
          <strong>{{ titleBoldText }}</strong>
          <span>{{ titleRestText }}</span>
        </h2>

        <a
          v-if="moreIsExternal"
          :href="moreHref"
          class="home-research-more"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`${moreLabel} (membuka tab baru)`"
        >
          {{ moreLabel }}
        </a>
        <NuxtLink
          v-else
          :to="resolveInternal(moreHref)"
          class="home-research-more"
        >
          {{ moreLabel }}
        </NuxtLink>
      </header>

      <div class="home-research-grid">
        <article
          v-for="item in publications"
          :key="item.slug"
          class="home-research-item"
        >
          <NuxtLink
            v-if="!isExternal(item.action.href, item.action.external)"
            :to="resolveInternal(item.action.href)"
            class="home-research-cover-link"
            tabindex="-1"
            aria-hidden="true"
          >
            <div class="home-research-cover">
              <img
                :src="item.cover.src"
                :alt="item.cover.alt"
                loading="lazy"
                width="220"
                height="293"
              >
            </div>
          </NuxtLink>
          <a
            v-else
            :href="item.action.href"
            class="home-research-cover-link"
            tabindex="-1"
            aria-hidden="true"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div class="home-research-cover">
              <img
                :src="item.cover.src"
                :alt="item.cover.alt"
                loading="lazy"
                width="220"
                height="293"
              >
            </div>
          </a>

          <div class="home-research-body">
            <h3 class="home-research-item-title">
              <NuxtLink
                v-if="!isExternal(item.action.href, item.action.external)"
                :to="resolveInternal(item.action.href)"
              >
                {{ item.title }}
              </NuxtLink>
              <a
                v-else
                :href="item.action.href"
                target="_blank"
                rel="noopener noreferrer"
              >
                {{ item.title }}
              </a>
            </h3>

            <div class="home-research-copy">
              <p class="home-research-desc">{{ item.description }}</p>

              <NuxtLink
                v-if="!isExternal(item.action.href, item.action.external)"
                :to="resolveInternal(item.action.href)"
                class="home-research-link"
                :aria-label="
                  item.action.fileSize
                    ? `${item.action.label} ${item.title} (${item.action.fileSize})`
                    : undefined
                "
              >
                {{ item.action.label }}
                <span v-if="item.action.fileSize" class="home-research-filesize">
                  ({{ item.action.fileSize }})
                </span>
              </NuxtLink>
              <a
                v-else
                :href="item.action.href"
                class="home-research-link"
                target="_blank"
                rel="noopener noreferrer"
                :aria-label="
                  item.action.fileSize
                    ? `${item.action.label} ${item.title} (${item.action.fileSize})`
                    : `${item.action.label} ${item.title}`
                "
              >
                {{ item.action.label }}
                <span v-if="item.action.fileSize" class="home-research-filesize">
                  ({{ item.action.fileSize }})
                </span>
                <span class="home-research-ext" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </article>
      </div>
    </AppContainer>
  </section>
</template>

<style scoped>
.home-research {
  --brand: var(--brand-accent, #ea5501);
  --navy: #0f2140;
  --text: rgba(15, 33, 64, 0.72);
  --rule: rgba(15, 33, 64, 0.08);
  --link-line: rgba(234, 85, 1, 0.55);

  background: #fff;
}

.home-research-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem 2rem;
  margin-bottom: 56px;
}

.home-research-title {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.35em;
  color: var(--navy);
  font-family: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
  font-size: clamp(28px, 2.6vw, 40px);
  font-weight: 400;
  line-height: 1.2;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.home-research-title strong {
  font-weight: 700;
}

.home-research-title span {
  font-weight: 400;
}

.home-research-more {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 56px;
  padding: 15px 32px;
  border-radius: 32px;
  background: var(--navy);
  color: #fff;
  font-family: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  text-decoration: none;
  text-transform: none;
  white-space: nowrap;
  transition: background 0.2s ease, color 0.2s ease;
}

.home-research-more:hover,
.home-research-more:focus-visible {
  background: var(--brand);
  color: #fff;
}

.home-research-more:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 3px;
}

.home-research-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  /* WB: 96px at full rail; scale down on smaller viewports */
  gap: clamp(48px, 5vw, 96px);
}

.home-research-item {
  display: grid;
  /* WB: 299px cover + 48px gap + text — scale cover on smaller screens */
  grid-template-columns: minmax(160px, 299px) minmax(0, 1fr);
  gap: clamp(24px, 3vw, 48px);
  align-items: start;
  min-width: 0;
}

.home-research-cover-link {
  display: block;
  text-decoration: none;
  color: inherit;
}

.home-research-cover {
  width: 100%;
  aspect-ratio: 3 / 4;
  border-radius: 8px;
  overflow: hidden;
  background: #f3f4f6;
}

.home-research-cover img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.home-research-body {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.home-research-item-title {
  margin: 0;
  color: var(--navy);
  font-size: clamp(20px, 1.6vw, 24px);
  font-weight: 700;
  line-height: 1.5;
}

.home-research-item-title a {
  color: inherit;
  text-decoration: none;
  transition: color 0.3s ease;
}

.home-research-item-title a:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 2px;
}

.home-research-copy {
  margin-top: 40px;
  padding: 24px 0;
  border-top: 2px solid var(--rule);
  transition: border-color 0.3s ease;
}

.home-research-desc {
  margin: 0 0 1.25rem;
  color: var(--text);
  font-size: 16px;
  font-weight: 400;
  line-height: 1.6;
}

.home-research-link {
  display: inline-block;
  color: var(--navy);
  font-size: 16px;
  font-weight: 700;
  line-height: 30px;
  text-decoration: none;
  border-bottom: 2px solid var(--link-line);
  transition: color 0.3s ease, border-color 0.3s ease;
}

.home-research-link:hover,
.home-research-link:focus-visible {
  color: var(--brand);
  border-bottom-color: var(--brand);
}

.home-research-link:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 3px;
}

.home-research-filesize {
  font-weight: 600;
}

.home-research-ext {
  margin-left: 0.25em;
  font-weight: 700;
}

.home-research-item:hover .home-research-item-title a,
.home-research-item:focus-within .home-research-item-title a {
  color: var(--brand);
}

.home-research-item:hover .home-research-copy,
.home-research-item:focus-within .home-research-copy {
  border-top-color: var(--brand);
}

.home-research-item:hover .home-research-link,
.home-research-item:focus-within .home-research-link {
  border-bottom-color: var(--brand);
}

@media (max-width: 1199.98px) {
  .home-research-grid {
    grid-template-columns: 1fr;
    gap: 56px;
  }

  .home-research-item {
    grid-template-columns: 200px minmax(0, 1fr);
    gap: 28px;
  }
}

@media (max-width: 767.98px) {
  .home-research-head {
    flex-direction: column;
    align-items: flex-start;
    margin-bottom: 40px;
  }

  .home-research-more {
    width: 100%;
  }

  .home-research-item {
    grid-template-columns: 120px minmax(0, 1fr);
    gap: 16px;
  }

  .home-research-copy {
    margin-top: 20px;
    padding: 16px 0 0;
  }

  .home-research-desc {
    display: none;
  }

  .home-research-item-title {
    font-size: 18px;
    line-height: 1.4;
  }
}

@media (max-width: 479.98px) {
  .home-research-item {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: left;
  }

  .home-research-cover-link {
    width: min(240px, 100%);
  }

  .home-research-body {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .home-research-more,
  .home-research-item-title a,
  .home-research-copy,
  .home-research-link {
    transition: none;
  }
}
</style>
