<template>
  <section
    v-if="isValid"
    class="about-spotlight"
  >
    <div class="container about-spotlight-inner">
      <div class="row align-items-center g-4 g-lg-5">
        <!-- Kolom Teks -->
        <div class="col-lg-6 col-md-12">
          <div
            class="about-spotlight-copy"
            v-reveal
            data-reveal="fade-up"
          >
            <p
              v-if="kicker"
              class="about-spotlight-kicker"
            >
              {{ kicker }}
            </p>

            <h2
              class="about-spotlight-title"
              v-html="formattedTitle"
            />

            <div
              v-if="experienceYear"
              class="about-spotlight-stat"
            >
              <span class="stat-num">{{ experienceYear }}</span>
              <span class="stat-label">{{ locale === 'en' ? 'Years of excellence' : 'Tahun prestasi' }}</span>
            </div>

            <div
              class="about-spotlight-body about-content-wrapper"
              v-html="content"
            />

            <div class="about-spotlight-actions">
              <a
                v-if="cta.external"
                :href="cta.href"
                target="_blank"
                rel="noopener noreferrer"
                class="about-spotlight-btn"
              >
                <span>{{ ctaText }}</span>
                <i
                  class="las la-arrow-right"
                  aria-hidden="true"
                />
              </a>
              <NuxtLink
                v-else
                :to="cta.href"
                class="about-spotlight-btn"
              >
                <span>{{ ctaText }}</span>
                <i
                  class="las la-arrow-right"
                  aria-hidden="true"
                />
              </NuxtLink>

              <NuxtLink
                :to="localePath(RECTOR_PAGE)"
                class="about-spotlight-link"
              >
                {{ locale === 'en' ? "Rector's welcome" : 'Sambutan Rektor' }}
                <i
                  class="las la-arrow-right"
                  aria-hidden="true"
                />
              </NuxtLink>
            </div>
          </div>
        </div>

        <!-- Kolom Gambar -->
        <div class="col-lg-6 col-md-12">
          <div
            class="about-spotlight-media"
            v-reveal
            data-reveal="fade-up"
            data-reveal-delay="120"
          >
            <div class="about-spotlight-media-frame">
              <img
                :src="primaryImage"
                :alt="plainTitle"
                loading="lazy"
                decoding="async"
                width="700"
                height="600"
              >
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { HomepageSection } from '~/types/homepage'
import { useMedia } from '~/composables/useMedia'

const props = defineProps<{
  section?: HomepageSection
}>()

const { getImageUrl } = useMedia()
const { locale } = useLocale()
const localePath = useLocalePath()

const ABOUT_PAGE = '/page/sejarah-universitas'
const RECTOR_PAGE = '/page/sambutan-rektor'
const OWN_HOSTS = ['umpku.ac.id', 'www.umpku.ac.id', 'dev.umpku.ac.id']

const title = computed(() =>
  props.section?.title ||
  'Universitas Muhammadiyah\nPKU Surakarta'
)

const plainTitle = computed(() =>
  String(title.value || '').replace(/<[^>]*>/g, '').replace(/\n/g, ' ').trim()
)

/** Two-line title when CMS uses a line break; otherwise keep as-is. */
const formattedTitle = computed(() => {
  const raw = String(title.value || '')
  if (raw.includes('<')) return raw
  const parts = raw.split(/\n/).map(s => s.trim()).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]} <span>${parts.slice(1).join(' ')}</span>`
  }
  return raw
})

/** Short institutional kicker — not a long welcome sentence. */
const kicker = computed(() => {
  if (props.section?.subtitle) return props.section.subtitle
  return locale.value === 'en' ? 'About UMPKU' : 'Tentang UMPKU'
})

const content = computed(() => {
  if (props.section?.content) return props.section.content

  if (locale.value === 'en') {
    return `
      <p>Universitas Muhammadiyah PKU Surakarta delivers higher education that is excellent, adaptive, and grounded in Islamic values—preparing graduates who contribute to society through education, research, and service.</p>
      <p class="about-signoff"><strong>Weni Hastuti, M.Kes., Ph.D.</strong><br><span>Rector of Universitas Muhammadiyah PKU</span></p>
    `
  }

  return `
    <p>Universitas Muhammadiyah PKU Surakarta menghadirkan pendidikan tinggi yang unggul, adaptif, dan berlandaskan nilai-nilai Islam—menyiapkan lulusan yang berkontribusi bagi masyarakat melalui pendidikan, penelitian, dan pengabdian.</p>
    <p class="about-signoff"><strong>Weni Hastuti, M.Kes., Ph.D.</strong><br><span>Rektor Universitas Muhammadiyah PKU</span></p>
  `
})

const primaryImage = computed(() => {
  if (props.section?.image) return getImageUrl(props.section.image)
  return '/assets/img/about/about-page-1.jpg'
})

const experienceYear = computed(() => props.section?.settings?.experience_year)

const ctaText = computed(() =>
  props.section?.button_text || (locale.value === 'en' ? 'Get to know UMPKU' : 'Kenali UMPKU')
)

const cta = computed(() => {
  let target = (props.section?.button_url || '').trim()

  if (/^https?:\/\//i.test(target)) {
    const url = new URL(target)
    if (!OWN_HOSTS.includes(url.hostname)) return { href: target, external: true }
    target = `${url.pathname}${url.search}${url.hash}`
  }

  if (!target || target === '/' || target === '#') target = ABOUT_PAGE
  return { href: localePath(target), external: false }
})

const isValid = computed(() => {
  if (!props.section) return true
  if (!props.section.title && !props.section.content && !props.section.image) return false
  return true
})
</script>

<style scoped>
.about-spotlight {
  position: relative;
  padding: 50px 56px 0 60px;
  color: #fff;
  overflow: hidden;
  isolation: isolate;
  background-image: url('/assets/img/gedung.webp');
  background-repeat: no-repeat;
  background-position: center center;
  background-size: cover;
}

/* Overlay gradient seimbang agar teks kontras dan background kanan tetap hidup */
.about-spotlight::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: linear-gradient(
    90deg,
    rgba(6, 23, 49, 0.96) 0%,
    rgba(6, 23, 49, 0.88) 45%,
    rgba(6, 23, 49, 0.55) 75%,
    rgba(6, 23, 49, 0.35) 100%
  );
}

.about-spotlight-inner {
  position: relative;
  z-index: 2;
}

/* Kicker / Subtitle Atas */
.about-spotlight-kicker {
  margin: 0 0 10px;
  color: #ea5501;
  font-size: var(--fs-eyebrow, 0.8125rem);
  font-weight: var(--fw-semibold, 600);
  letter-spacing: var(--ls-caps, 0.08em);
  text-transform: uppercase;
}

/* Judul Utama */
.about-spotlight-title {
  margin: 0 0 1.5rem;
  color: #fff;
  font-size: var(--fs-h1, clamp(2.25rem, 1.6rem + 3.2vw, 3.5rem));
  font-weight: var(--fw-bold, 700);
  line-height: var(--lh-heading, 1.15);
  letter-spacing: var(--ls-tighter, -0.03em);
  text-transform: none;
}

.about-spotlight-title :deep(span),
.about-spotlight-title :deep(p) {
  display: block;
  margin: 0;
  color: #fff;
}

/* Badge Tahun Prestasi */
.about-spotlight-stat {
  display: inline-flex;
  flex-direction: column;
  margin: 0 0 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid rgba(255, 255, 255, 0.15);
}

.stat-num {
  font-size: var(--fs-h2, clamp(1.75rem, 1.45rem + 1.5vw, 2.375rem));
  font-weight: var(--fw-bold, 700);
  line-height: 1;
  letter-spacing: var(--ls-tight, -0.02em);
  font-variant-numeric: tabular-nums;
  color: var(--brand-accent, #ea5501);
}

.stat-label {
  margin-top: 0.4rem;
  font-size: var(--fs-meta, 0.8125rem);
  font-weight: var(--fw-semibold, 600);
  color: rgba(255, 255, 255, 0.75);
  text-transform: uppercase;
  letter-spacing: var(--ls-caps, 0.08em);
}

/* Paragraf / Konten Utama */
.about-spotlight-body {
  color: #f8fafc;
  font-size: var(--fs-lead, 1.125rem);
  line-height: var(--lh-lead, 1.7);
  max-width: 38rem;
  text-rendering: optimizeLegibility;
}

.about-spotlight-body :deep(p),
.about-spotlight-body :deep(div) {
  color: #f1f5f9;
  margin: 0 0 1rem;
}

.about-spotlight-body :deep(ul) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem 1.75rem;
  list-style: none;
  padding: 0;
  margin: 1.75rem 0 0;
}

.about-spotlight-body :deep(li) {
  position: relative;
  margin: 0;
  padding-left: 2rem;
  color: rgba(255, 255, 255, 0.72);
  font-size: var(--fs-small, 0.875rem);
  line-height: var(--lh-body, 1.6);
}

.about-spotlight-body :deep(li)::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.15em;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 50%;
  background: #ea5501 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='white'%3E%3Cpath fill-rule='evenodd' d='M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z' clip-rule='evenodd'/%3E%3C/svg%3E") center / 0.8rem no-repeat;
}

.about-spotlight-body :deep(li strong),
.about-spotlight-body :deep(li b) {
  display: block;
  margin-bottom: 0.15rem;
  color: #ffffff;
  font-size: var(--fs-body, 1rem);
  font-weight: var(--fw-semibold, 600);
}

.about-spotlight-body :deep(li p) {
  margin: 0;
  color: inherit;
}

.about-spotlight-body :deep(.about-signoff) {
  margin-top: 1.75rem;
  color: #fff;
  border-left: 3px solid #ea5501;
  padding-left: 1rem;
}

.about-spotlight-body :deep(.about-signoff strong) {
  font-weight: var(--fw-bold, 700);
  color: #fff;
  display: block;
}

.about-spotlight-body :deep(.about-signoff span) {
  color: rgba(255, 255, 255, 0.75);
  font-size: var(--fs-small, 0.875rem);
}

/* Button CTA */
.about-spotlight-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem 1.75rem;
  margin-top: 2rem;
}

.about-spotlight-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  color: #ffffff;
  font-size: var(--fs-button, 0.9375rem);
  font-weight: var(--fw-semibold, 600);
  text-decoration: underline;
  text-decoration-color: rgba(255, 255, 255, 0.35);
  text-underline-offset: 5px;
  text-transform: none;
  transition: text-decoration-color 0.2s ease;
}

.about-spotlight-link:hover {
  color: #ffffff;
  text-decoration-color: #ffffff;
}

.about-spotlight-link i {
  transition: transform 0.25s ease;
}

.about-spotlight-link:hover i {
  transform: translateX(4px);
}

.about-spotlight-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.75rem;
  background-color: var(--brand-accent, #ea5501);
  color: #fff;
  border-radius: 8px;
  font-weight: var(--fw-semibold, 600);
  font-size: var(--fs-button, 0.9375rem);
  text-decoration: none;
  text-transform: none;
  transition: all 0.25s ease;
}

.about-spotlight-btn:hover {
  background-color: #d04900;
  color: #fff;
  transform: translateY(-2px);
}

.about-spotlight-btn i {
  font-size: 1.1em;
  transition: transform 0.25s ease;
}

.about-spotlight-btn:hover i {
  transform: translateX(4px);
}

/* Media Kolom Gambar: Alami & Bottom Aligned */
.about-spotlight-media {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  height: 100%;
}

.about-spotlight-media-frame {
  position: relative;
  width: 100%;
  max-width: 540px;
  /* Hilangkan aspek rasio kaku & background kotak */
  background: transparent;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.about-spotlight-media-frame img {
  width: 100%;
  max-height: 520px;
  height: auto;
  object-fit: contain;
  object-position: bottom center;
  display: block;
  /* Drop shadow halus agar figur mahasiswa kontras dengan background gelap */
  filter: drop-shadow(0 12px 28px rgba(0, 0, 0, 0.45));
}

/* Responsive Breakpoints */
@media (max-width: 991px) {
  .about-spotlight {
    padding: 56px 0;
  }

  .about-spotlight::before {
    background: linear-gradient(
      180deg,
      rgba(6, 23, 49, 0.95) 0%,
      rgba(6, 23, 49, 0.88) 100%
    );
  }

  .about-spotlight-body {
    max-width: 100%;
  }

  .about-spotlight-media {
    margin-top: 1.5rem;
  }

  .about-spotlight-media-frame {
    max-width: 440px;
  }

  .about-spotlight-media-frame img {
    max-height: 400px;
  }
}

@media (max-width: 575px) {
  .about-spotlight-title {
    font-size: 1.85rem;
  }

  .about-spotlight-body {
    font-size: 0.95rem;
    line-height: 1.65;
  }

  .about-spotlight-media-frame img {
    max-height: 320px;
  }

  .about-spotlight-body :deep(ul) {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .about-spotlight-btn,
  .about-spotlight-btn i,
  .about-spotlight-link,
  .about-spotlight-link i {
    transition: none;
    transform: none !important;
  }
}
</style>