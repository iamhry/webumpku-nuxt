<script setup lang="ts">
import { computed } from 'vue'
import type { HomepageSection } from '~/types/homepage'
import { NuxtLink } from '#components'

type WhyReason = { icon: string; title: string; description: string }
type WhyStat = { value: string; label: string }
type WhyCta = { label: string; to: string; external?: boolean }

const props = withDefaults(defineProps<{
  section?: HomepageSection
  eyebrow?: string
  title?: string
  lead?: string
  image?: { src: string; alt: string }
  primaryCta?: WhyCta
  secondaryCta?: WhyCta
  reasons?: WhyReason[]
  stats?: WhyStat[]
}>(), {
  stats: () => []
})

const { locale } = useLocale()
const localePath = useLocalePath()

const ABOUT_PAGE = '/page/sejarah-universitas'
const RECTOR_PAGE = '/page/sambutan-rektor'
const OWN_HOSTS = ['umpku.ac.id', 'www.umpku.ac.id', 'dev.umpku.ac.id']

const stripHtml = (html: string) =>
  String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const eyebrowText = computed(() => {
  if (props.eyebrow) return props.eyebrow
  if (props.section?.subtitle) return props.section.subtitle
  return locale.value === 'en' ? 'About UMPKU' : 'Tentang UMPKU'
})

const titleText = computed(() => {
  if (props.title) return props.title
  const raw = stripHtml(props.section?.title || '')
  if (raw && !/^universitas muhammadiyah/i.test(raw)) return raw
  return locale.value === 'en' ? 'Why Choose Us?' : 'Mengapa Memilih Kami?'
})

const defaultLead = computed(() =>
  locale.value === 'en'
    ? 'UMPKU Surakarta combines science, technology, and Islamic values to prepare graduates who are capable, principled, and ready for the world of work.'
    : 'UMPKU Surakarta memadukan ilmu pengetahuan, teknologi, dan nilai-nilai Islam untuk mencetak lulusan yang unggul, berkarakter, dan siap menghadapi dunia kerja.'
)

const leadText = computed(() => {
  if (props.lead) return props.lead
  const fromCms = stripHtml(props.section?.content || '')
  // Keep the section scannable: prefer short default when CMS text is long.
  if (fromCms && fromCms.split(/\s+/).length <= 40) return fromCms
  return defaultLead.value
})

const imageSrc = computed(() => {
  // Prefer explicit prop. Skip CMS cutout assets for this framed layout.
  if (props.image?.src) return props.image.src
  return '/assets/img/journey-admission.webp'
})

const imageAlt = computed(() =>
  props.image?.alt ||
  (locale.value === 'en'
    ? 'UMPKU students collaborating on campus'
    : 'Mahasiswa UMPKU berdiskusi di kampus')
)

const resolveCta = (rawUrl: string | null | undefined, fallbackPath: string): { href: string; external: boolean } => {
  let target = (rawUrl || '').trim()
  if (/^https?:\/\//i.test(target)) {
    try {
      const url = new URL(target)
      if (!OWN_HOSTS.includes(url.hostname)) return { href: target, external: true }
      target = `${url.pathname}${url.search}${url.hash}`
    } catch {
      return { href: localePath(fallbackPath), external: false }
    }
  }
  if (!target || target === '/' || target === '#') target = fallbackPath
  return { href: localePath(target), external: false }
}

const primary = computed(() => {
  if (props.primaryCta) {
    return {
      label: props.primaryCta.label,
      ...resolveCta(props.primaryCta.to, ABOUT_PAGE)
    }
  }
  const resolved = resolveCta(props.section?.button_url, ABOUT_PAGE)
  return {
    label: props.section?.button_text || (locale.value === 'en' ? 'Learn more' : 'Selengkapnya'),
    ...resolved
  }
})

const secondary = computed(() => {
  if (props.secondaryCta) {
    return {
      label: props.secondaryCta.label,
      ...resolveCta(props.secondaryCta.to, RECTOR_PAGE)
    }
  }
  return {
    label: locale.value === 'en' ? "Rector's welcome" : 'Sambutan Rektor',
    href: localePath(RECTOR_PAGE),
    external: false
  }
})

const defaultReasons = computed<WhyReason[]>(() => {
  if (locale.value === 'en') {
    return [
      { icon: 'la-graduation-cap', title: 'Quality Education', description: 'Relevant curriculum and competent lecturers in their fields.' },
      { icon: 'la-university', title: 'Comfortable Learning Environment', description: 'Campus facilities that support the learning process.' },
      { icon: 'la-book-open', title: 'Science, Technology & Islamic Values', description: 'Modern knowledge combined with Islamic character.' },
      { icon: 'la-briefcase', title: 'Career Ready', description: 'Learning oriented to industry needs.' }
    ]
  }
  return [
    { icon: 'la-graduation-cap', title: 'Pendidikan Berkualitas', description: 'Kurikulum relevan dan dosen yang kompeten di bidangnya.' },
    { icon: 'la-university', title: 'Lingkungan Belajar Nyaman', description: 'Fasilitas kampus yang mendukung proses belajar.' },
    { icon: 'la-book-open', title: 'Ilmu, Teknologi & Nilai Islam', description: 'Perpaduan pengetahuan modern dengan karakter Islami.' },
    { icon: 'la-briefcase', title: 'Siap Dunia Kerja', description: 'Pembelajaran berorientasi kebutuhan industri.' }
  ]
})

const reasonsList = computed(() => props.reasons?.length ? props.reasons : defaultReasons.value)
const statsList = computed(() => props.stats || [])

const isValid = computed(() => {
  if (!props.section) return true
  if (!props.section.title && !props.section.content && !props.section.image) return false
  return true
})
</script>

<template>
  <section
    v-if="isValid"
    class="why-section"
    aria-labelledby="why-title"
  >
    <div class="why-frame" v-reveal data-reveal="fade-up">
      <span class="why-corner why-corner--tl" aria-hidden="true" />
      <span class="why-corner why-corner--tr" aria-hidden="true" />
      <span class="why-corner why-corner--bl" aria-hidden="true" />
      <span class="why-corner why-corner--br" aria-hidden="true" />

      <div class="why-top">
        <div class="why-copy">
          <p class="why-eyebrow">{{ eyebrowText }}</p>
          <h2 id="why-title" class="why-title">{{ titleText }}</h2>
          <p class="why-lead">{{ leadText }}</p>

          <div class="why-actions">
            <a
              v-if="primary.external"
              :href="primary.href"
              class="why-btn"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{{ primary.label }}</span>
              <i class="las la-arrow-right" aria-hidden="true" />
            </a>
            <NuxtLink
              v-else
              :to="primary.href"
              class="why-btn"
            >
              <span>{{ primary.label }}</span>
              <i class="las la-arrow-right" aria-hidden="true" />
            </NuxtLink>

            <a
              v-if="secondary.external"
              :href="secondary.href"
              class="why-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ secondary.label }}
              <i class="las la-arrow-right" aria-hidden="true" />
            </a>
            <NuxtLink
              v-else
              :to="secondary.href"
              class="why-link"
            >
              {{ secondary.label }}
              <i class="las la-arrow-right" aria-hidden="true" />
            </NuxtLink>
          </div>
        </div>

        <div class="why-media">
          <div class="why-media-glow" aria-hidden="true" />
          <figure class="why-photo">
            <img
              :src="imageSrc"
              :alt="imageAlt"
              class="why-photo-img"
              loading="lazy"
              decoding="async"
              width="700"
              height="525"
            />
          </figure>
        </div>
      </div>

      <ul class="why-reasons">
        <li
          v-for="(reason, index) in reasonsList"
          :key="reason.title"
          class="why-reason"
          v-reveal
          data-reveal="fade-up"
          :data-reveal-delay="index * 100"
        >
          <div class="why-reason-inner">
            <i
              class="las why-reason-icon"
              :class="reason.icon.startsWith('la-') || reason.icon.startsWith('las ') ? reason.icon : `la-${reason.icon}`"
              aria-hidden="true"
            />
            <h3 class="why-reason-title">{{ reason.title }}</h3>
            <p class="why-reason-desc">{{ reason.description }}</p>
          </div>
        </li>
      </ul>

      <ul
        v-if="statsList.length"
        class="why-stats"
      >
        <li
          v-for="stat in statsList"
          :key="stat.label"
          class="why-stat"
        >
          <p class="why-stat-value">{{ stat.value }}</p>
          <p class="why-stat-label">{{ stat.label }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.why-section {
  --why-bg: #0f2140;
  --why-bg-cell: rgba(255, 255, 255, 0.03);
  --why-accent: var(--brand-accent, #ea5501);
  --why-accent-hover: var(--brand-accent-hover, #d14a01);
  --why-heading: #ffffff;
  --why-text: rgba(255, 255, 255, 0.72);
  --why-muted: rgba(255, 255, 255, 0.56);
  --why-line: rgba(255, 255, 255, 0.08);
  --why-glow: color-mix(in srgb, var(--why-accent) 18%, transparent);

  position: relative;
  z-index: 10;
  background: var(--why-bg);
  color: var(--why-heading);
}

.why-section::before,
.why-section::after {
  content: '';
  display: block;
  width: 100%;
  height: 1px;
  background: var(--why-line);
}

.why-frame {
  position: relative;
  width: min(1200px, 100%);
  margin-inline: auto;
  border-left: 1px solid var(--why-line);
  border-right: 1px solid var(--why-line);
}

.why-corner {
  position: absolute;
  width: 7px;
  height: 7px;
  background: var(--why-accent);
  z-index: 2;
  pointer-events: none;
}

.why-corner--tl { top: -3.5px; left: -3.5px; }
.why-corner--tr { top: -3.5px; right: -3.5px; }
.why-corner--bl { bottom: -3.5px; left: -3.5px; }
.why-corner--br { bottom: -3.5px; right: -3.5px; }

.why-top {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-bottom: 1px solid var(--why-line);
}

.why-copy {
  padding: 80px 32px;
  max-width: calc(520px + 64px);
  border-right: 1px solid var(--why-line);
}

.why-eyebrow {
  margin: 0 0 12px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--why-accent);
}

.why-title {
  margin: 0 0 16px;
  font-size: clamp(32px, 3.4vw, 44px);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.1;
  color: var(--why-heading);
}

.why-lead {
  margin: 0 0 28px;
  font-size: 16.5px;
  font-weight: 400;
  line-height: 1.7;
  color: var(--why-text);
}

.why-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 18px 24px;
}

.why-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 28px;
  background: var(--why-accent);
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  border-radius: 0;
  transition: background 0.25s ease, color 0.25s ease;
}

.why-btn i {
  transition: transform 0.25s ease;
}

.why-btn:hover,
.why-btn:focus-visible {
  background: var(--why-accent-hover);
  color: #fff;
  outline: none;
}

.why-btn:hover i,
.why-btn:focus-visible i {
  transform: translateX(4px);
}

.why-btn:focus-visible,
.why-link:focus-visible {
  outline: 2px solid var(--why-accent);
  outline-offset: 3px;
}

.why-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #fff;
  font-size: 15px;
  font-weight: 500;
  text-decoration: none;
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
  padding-bottom: 2px;
  transition: border-color 0.25s ease, color 0.25s ease;
}

.why-link i {
  transition: transform 0.25s ease;
}

.why-link:hover,
.why-link:focus-visible {
  color: #fff;
  border-bottom-color: var(--why-accent);
  outline: none;
}

.why-link:hover i,
.why-link:focus-visible i {
  transform: translateX(4px);
}

.why-media {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 32px;
  min-width: 0;
}

.why-media-glow {
  position: absolute;
  inset: 18% 12% 18% 18%;
  background: radial-gradient(ellipse at center, var(--why-glow), transparent 70%);
  pointer-events: none;
}

.why-photo {
  position: relative;
  z-index: 1;
  margin: 0;
  width: 100%;
  aspect-ratio: 4 / 3;
  border: 1px solid var(--why-line);
  box-shadow: -6px -6px 0 rgba(234, 85, 1, 0.25);
  overflow: hidden;
  background: rgba(255, 255, 255, 0.03);
}

.why-photo-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.why-reasons {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.why-reason {
  position: relative;
  border-right: 1px solid var(--why-line);
  min-width: 0;
}

.why-reason:last-child {
  border-right: none;
}

.why-reason-inner {
  height: 100%;
  padding: 40px 32px 44px;
  transition: background 0.3s ease;
}

.why-reason-inner::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--why-accent);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 0.3s ease;
  pointer-events: none;
}

.why-reason:hover .why-reason-inner,
.why-reason:focus-within .why-reason-inner {
  background: var(--why-bg-cell);
}

.why-reason:hover .why-reason-inner::before,
.why-reason:focus-within .why-reason-inner::before {
  transform: scaleX(1);
}

.why-reason-icon {
  display: block;
  margin-bottom: 16px;
  font-size: 24px;
  line-height: 1;
  color: var(--why-accent);
}

.why-reason-title {
  margin: 0 0 10px;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--why-heading);
}

.why-reason-desc {
  margin: 0;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.6;
  color: var(--why-muted);
}

.why-stats {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-top: 1px solid var(--why-line);
}

.why-stat {
  padding: 32px;
  border-right: 1px solid var(--why-line);
  min-width: 0;
}

.why-stat:last-child {
  border-right: none;
}

.why-stat-value {
  margin: 0 0 6px;
  font-size: 36px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--why-heading);
  font-variant-numeric: tabular-nums;
}

.why-stat-label {
  margin: 0;
  font-size: 14px;
  color: var(--why-muted);
}

@media (max-width: 1023.98px) {
  .why-top {
    grid-template-columns: 1fr;
  }

  .why-copy {
    max-width: none;
    padding: 56px 32px 40px;
    border-right: none;
    border-bottom: 1px solid var(--why-line);
  }

  .why-media {
    padding: 40px 32px;
  }

  .why-reasons {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .why-reason {
    border-right: 1px solid var(--why-line);
  }

  .why-reason:nth-child(2n) {
    border-right: none;
  }

  .why-reason:nth-child(n + 3) {
    border-top: 1px solid var(--why-line);
  }

  .why-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .why-stat {
    border-right: 1px solid var(--why-line);
  }

  .why-stat:nth-child(2n) {
    border-right: none;
  }

  .why-stat:nth-child(n + 3) {
    border-top: 1px solid var(--why-line);
  }
}

@media (max-width: 639.98px) {
  .why-copy {
    padding: 48px 20px 32px;
  }

  .why-media {
    padding: 28px 20px 36px;
  }

  .why-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .why-btn,
  .why-link {
    justify-content: center;
    width: 100%;
  }

  .why-link {
    padding: 12px 0;
  }

  .why-reasons {
    grid-template-columns: 1fr;
  }

  .why-reason {
    border-right: none !important;
    border-top: 1px solid var(--why-line);
  }

  .why-reason:first-child {
    border-top: none;
  }

  .why-reason-inner {
    padding: 28px 20px;
  }

  .why-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .why-stat {
    padding: 24px 20px;
  }

  .why-stat-value {
    font-size: 28px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .why-btn,
  .why-btn i,
  .why-link,
  .why-link i,
  .why-reason-inner,
  .why-reason-inner::before {
    transition: none !important;
  }
}
</style>
