<script setup lang="ts">
import { computed } from 'vue'
import { useAsyncData, useLocalePath } from '#imports'
import { newsService } from '~/services/news'
import { useMedia } from '~/composables/useMedia'
import { getSdgLocalByNumber } from '~/data/sdgs-goals'
import type { NewsArticle } from '~/types/news'
import type { ImpactFilter, ImpactStory } from '~/types/impact'
import type { SdgGoal } from '~/types/sdgs'

const props = withDefaults(
  defineProps<{
    titleBold?: string
    titleRest?: string
    link?: { label: string; to: string }
    filterTitle?: string
    filters?: ImpactFilter[]
    stories?: ImpactStory[]
  }>(),
  {
    titleBold: undefined,
    titleRest: undefined,
    link: undefined,
    filterTitle: undefined,
    filters: undefined,
    stories: undefined,
  }
)

const { t, locale } = useI18n()
const localePath = useLocalePath()
const { getImageUrl } = useMedia()

const PRESTASI_SLUG = 'prestasi'

const titleBoldText = computed(
  () => props.titleBold || t('impact_section.title_strong')
)
const titleRestText = computed(
  () => props.titleRest || t('impact_section.title_rest')
)
const linkLabel = computed(
  () => props.link?.label || t('impact_section.link_label')
)

const beritaWithQuery = (query: Record<string, string>) => {
  const base = localePath('/berita')
  const params = new URLSearchParams(query).toString()
  if (!params) return base
  const join = base.includes('?') ? '&' : '?'
  return `${base}${join}${params}`
}

const linkTo = computed(() =>
  props.link?.to
    ? localePath(props.link.to)
    : beritaWithQuery({ category: PRESTASI_SLUG, bidang: PRESTASI_SLUG })
)
const filterTitleText = computed(
  () => props.filterTitle || t('impact_section.filter_title')
)

const beritaWithBidang = (bidang: string) => beritaWithQuery({ bidang })

const defaultFilters = computed<ImpactFilter[]>(() => [
  {
    label: t('impact_section.filters.health'),
    to: beritaWithBidang('kesehatan'),
  },
  {
    label: t('impact_section.filters.economy'),
    to: beritaWithBidang('ekonomi'),
  },
  {
    label: t('impact_section.filters.science'),
    to: beritaWithBidang('sains'),
  },
  {
    label: t('impact_section.filters.community'),
    to: beritaWithBidang('pengabdian'),
  },
  {
    label: t('impact_section.filters.partnership'),
    to: beritaWithBidang('kerja-sama'),
  },
])

const displayFilters = computed(
  () => (props.filters?.length ? props.filters : defaultFilters.value)
)

const categoryLabel = (article: NewsArticle) => {
  const cat = article.category as string | { name?: string; slug?: string } | undefined
  if (!cat) return t('impact_section.category_fallback')
  if (typeof cat === 'string') return cat.trim()
  return (cat.name || cat.slug || t('impact_section.category_fallback')).trim()
}

const categorySlug = (article: NewsArticle) => {
  const cat = article.category as string | { name?: string; slug?: string } | undefined
  if (!cat) return ''
  if (typeof cat === 'string') return cat.toLowerCase()
  return String(cat.slug || cat.name || '').toLowerCase()
}

const isPrestasiArticle = (article: NewsArticle) => {
  const slug = categorySlug(article)
  const label = categoryLabel(article).toLowerCase()
  return slug === PRESTASI_SLUG || label.includes('prestasi')
}

const resolveSdgNumber = (goal: SdgGoal): number | undefined => {
  const raw = goal.goal_number ?? goal.number ?? goal.id
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 1 || n > 17) return undefined
  return n
}

const primarySdg = (article: NewsArticle) => {
  const goals = article.sdgs
  if (!goals?.length) return null
  for (const goal of goals) {
    const n = resolveSdgNumber(goal)
    if (n == null) continue
    const local = getSdgLocalByNumber(n)
    const color =
      (goal.color && String(goal.color).trim()) ||
      local?.color ||
      undefined
    const name =
      locale.value === 'en'
        ? local?.name_en || goal.name || goal.title || goal.short_name
        : local?.name_id || goal.name || goal.title || goal.short_name
    return { number: n, color, name: name || `SDG ${n}` }
  }
  return null
}

const mapArticle = (article: NewsArticle): ImpactStory => {
  const title = article.title || t('impact_section.untitled')
  const sdg = primarySdg(article)
  return {
    slug: article.slug,
    category: categoryLabel(article),
    sdg: sdg?.number,
    sdgLabel: sdg?.name,
    sdgColor: sdg?.color,
    title,
    image: {
      src: article.featured_image
        ? getImageUrl(article.featured_image)
        : '/assets/img/blog/blog-bg-1.jpg',
      alt: title,
    },
    to: localePath(`/berita/${article.slug}`),
  }
}

const pickStories = (rows: NewsArticle[]): ImpactStory[] =>
  rows.filter(isPrestasiArticle).slice(0, 4).map(mapArticle)

const prestasiIndexTo = computed(() =>
  beritaWithQuery({ category: PRESTASI_SLUG, bidang: PRESTASI_SLUG })
)

const fallbackStories = computed<ImpactStory[]>(() => {
  const category = t('impact_section.fallback.category')
  const to = prestasiIndexTo.value
  return [1, 2, 3, 4].map((n) => {
    const title = t(`impact_section.fallback.title_${n}`)
    return {
      slug: `fallback-prestasi-${n}`,
      category,
      title,
      image: {
        src: `/assets/img/blog/blog-bg-${n}.jpg`,
        alt: title,
      },
      to,
    }
  })
})

const { data: apiRows } = await useAsyncData(
  `home-impact-prestasi-${locale.value}`,
  async () => {
    const res = await newsService.getNews(1, {
      category: PRESTASI_SLUG,
      per_page: 4,
      locale: locale.value,
    })
    return res?.data || []
  },
  { watch: [locale] }
)

const displayStories = computed<ImpactStory[]>(() => {
  if (props.stories?.length) return props.stories.slice(0, 4)
  const rows = apiRows.value || []
  if (!rows.length) return fallbackStories.value
  const mapped = pickStories(rows)
  return mapped.length ? mapped : fallbackStories.value
})

const featured = computed(() => displayStories.value[0] || null)
const secondary = computed(() => displayStories.value.slice(1, 4))

const storyStyle = (story: ImpactStory) => ({
  '--sdg-color': story.sdgColor || '#CBD5E1',
})

const sdgAria = (story: ImpactStory) => {
  if (!story.sdg) return ''
  const name = story.sdgLabel || `SDG ${story.sdg}`
  return `SDG ${story.sdg}: ${name}`
}
</script>

<template>
  <section
    v-if="displayStories.length"
    class="impact"
    aria-labelledby="impact-title"
  >
    <AppContainer>
      <div class="impact__layout">
        <aside class="impact__side">
          <h2 id="impact-title" class="impact__title">
            <strong>{{ titleBoldText }}</strong>
            <span>{{ titleRestText }}</span>
          </h2>

          <div class="impact__link-block">
            <NuxtLink :to="linkTo" class="impact__link">
              {{ linkLabel }}
            </NuxtLink>
          </div>

          <h3 class="impact__filter-title">{{ filterTitleText }}</h3>
          <ul class="impact__chips" role="list">
            <li v-for="chip in displayFilters" :key="chip.to + chip.label">
              <NuxtLink :to="chip.to" class="impact__chip">
                {{ chip.label }}
              </NuxtLink>
            </li>
          </ul>
        </aside>

        <div class="impact__stories">
          <article
            v-if="featured"
            class="impact-story impact-story--featured"
            :style="storyStyle(featured)"
          >
            <NuxtLink
              :to="featured.to"
              class="impact-story__media"
              tabindex="-1"
              aria-hidden="true"
            >
              <img
                :src="featured.image.src"
                :alt="featured.image.alt"
                loading="lazy"
                width="830"
                height="558"
              />
            </NuxtLink>
            <div class="impact-story__body">
              <p class="impact-story__meta">
                <span>{{ featured.category }}</span>
                <template v-if="featured.sdg">
                  <span aria-hidden="true"> · </span>
                  <span class="impact-story__sdg" :aria-label="sdgAria(featured)">
                    SDG {{ featured.sdg }}
                    <span class="visually-hidden">: {{ featured.sdgLabel }}</span>
                  </span>
                </template>
              </p>
              <h3 class="impact-story__title">
                <NuxtLink :to="featured.to" class="impact-story__stretched">
                  {{ featured.title }}
                </NuxtLink>
              </h3>
            </div>
          </article>

          <article
            v-for="story in secondary"
            :key="story.slug"
            class="impact-story impact-story--compact"
            :style="storyStyle(story)"
          >
            <div class="impact-story__body">
              <p class="impact-story__meta">
                <span>{{ story.category }}</span>
                <template v-if="story.sdg">
                  <span aria-hidden="true"> · </span>
                  <span class="impact-story__sdg" :aria-label="sdgAria(story)">
                    SDG {{ story.sdg }}
                    <span class="visually-hidden">: {{ story.sdgLabel }}</span>
                  </span>
                </template>
              </p>
              <h3 class="impact-story__title">
                <NuxtLink :to="story.to" class="impact-story__stretched">
                  {{ story.title }}
                </NuxtLink>
              </h3>
            </div>
            <NuxtLink
              :to="story.to"
              class="impact-story__media"
              tabindex="-1"
              aria-hidden="true"
            >
              <img
                :src="story.image.src"
                :alt="story.image.alt"
                loading="lazy"
                width="249"
                height="166"
              />
            </NuxtLink>
          </article>
        </div>
      </div>
    </AppContainer>
  </section>
</template>

<style scoped>
.impact {
  padding: var(--section-space, 96px) 0 64px;
  background: #fff;
}

.impact__layout {
  display: grid;
  grid-template-columns: minmax(0, 37fr) minmax(0, 57fr);
  justify-content: space-between;
  column-gap: 6%;
  align-items: start;
}

.impact__side {
  position: sticky;
  top: calc(var(--header-sticky-h, 72px) + 32px);
  max-width: 493px;
}

.impact__title {
  margin: 0;
  color: #0f2140;
  font-size: clamp(28px, 2.4vw, 40px);
  font-weight: 400;
  line-height: 1.12;
  text-transform: uppercase;
  letter-spacing: -0.01em;
}

.impact__title strong {
  font-weight: 700;
  display: block;
}

.impact__title span {
  display: block;
  font-weight: 400;
}

.impact__link-block {
  padding: 28px 0 40px;
  border-bottom: 2px solid #e7edf3;
}

.impact__link {
  display: inline-block;
  color: #0f2140;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.3;
  text-decoration: none;
  padding-bottom: 8px;
  border-bottom: 2px solid rgba(234, 85, 1, 0.55);
  transition:
    color 0.2s ease,
    border-color 0.2s ease;
}

.impact__link:hover,
.impact__link:focus-visible {
  color: var(--brand-accent, #ea5501);
  border-bottom-color: var(--brand-accent, #ea5501);
}

.impact__link:focus-visible,
.impact__chip:focus-visible,
.impact-story__stretched:focus-visible {
  outline: 2px solid var(--brand-accent, #ea5501);
  outline-offset: 3px;
}

.impact__filter-title {
  margin: 32px 0 20px;
  color: #0f2140;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
}

.impact__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.impact__chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  padding: 0 22px;
  border: 2px solid #0f2140;
  border-radius: 32px;
  color: #0f2140;
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  text-decoration: none;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;
}

.impact__chip:hover,
.impact__chip:focus-visible {
  background: var(--brand-accent, #ea5501);
  border-color: var(--brand-accent, #ea5501);
  color: #fff;
}

.impact__stories {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.impact-story {
  position: relative;
}

.impact-story--featured {
  margin-bottom: 0;
}

.impact-story--featured .impact-story__media {
  display: block;
  margin-bottom: 28px;
  border-radius: 8px;
  overflow: hidden;
  aspect-ratio: 3 / 2;
  background: #f3f4f6;
}

.impact-story--featured .impact-story__media img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.impact-story__body {
  position: relative;
  padding-left: 22px;
}

.impact-story__body::before {
  content: '';
  position: absolute;
  left: 0;
  top: -14px;
  bottom: 0;
  width: 2px;
  background: var(--sdg-color, #cbd5e1);
}

.impact-story__meta {
  margin: 0 0 10px;
  color: rgba(15, 33, 64, 0.57);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1.3;
  text-transform: uppercase;
}

.impact-story__sdg {
  color: var(--sdg-color, #cbd5e1);
}

.impact-story__title {
  margin: 0;
  color: #0f2140;
  font-size: clamp(16px, 1.15vw, 20px);
  font-weight: 700;
  line-height: 1.25;
}

.impact-story--featured .impact-story__title {
  font-size: clamp(17px, 1.25vw, 22px);
}

.impact-story__stretched {
  color: inherit;
  text-decoration: none;
  transition: color 0.2s ease;
}

.impact-story__stretched::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
}

.impact-story:hover .impact-story__stretched,
.impact-story:focus-within .impact-story__stretched {
  color: var(--brand-accent, #ea5501);
}

.impact-story:hover .impact-story__media img,
.impact-story:focus-within .impact-story__media img {
  transform: scale(1.04);
}

.impact-story--compact {
  display: grid;
  grid-template-columns: 1fr 249px;
  column-gap: 40px;
  align-items: center;
  padding: 28px 0;
  border-top: 1px solid #e7edf3;
}

.impact-story--compact .impact-story__media {
  display: block;
  width: 249px;
  max-width: 100%;
  border-radius: 8px;
  overflow: hidden;
  aspect-ratio: 3 / 2;
  background: #f3f4f6;
  justify-self: end;
}

.impact-story--compact .impact-story__media img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 1023.98px) {
  .impact__layout {
    grid-template-columns: 1fr;
    row-gap: 40px;
  }

  .impact__side {
    position: static;
    top: auto;
    max-width: none;
  }

  .impact-story--compact {
    grid-template-columns: 1fr 200px;
    column-gap: 24px;
  }

  .impact-story--compact .impact-story__media {
    width: 200px;
  }
}

@media (max-width: 767.98px) {
  .impact {
    padding: 56px 0 40px;
  }

  .impact__chip {
    height: 40px;
    padding: 0 16px;
    font-size: 13px;
  }

  .impact-story--compact {
    grid-template-columns: 1fr 112px;
    column-gap: 16px;
    padding: 20px 0;
  }

  .impact-story--compact .impact-story__media {
    width: 112px;
  }

  .impact-story__title,
  .impact-story--featured .impact-story__title {
    font-size: 15px;
  }

  .impact-story--featured .impact-story__media {
    margin-bottom: 20px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .impact-story__media img,
  .impact__link,
  .impact__chip,
  .impact-story__stretched {
    transition: none;
  }

  .impact-story:hover .impact-story__media img,
  .impact-story:focus-within .impact-story__media img {
    transform: none;
  }
}
</style>
