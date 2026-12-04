<script setup lang="ts">
import { computed } from 'vue'
import type { HomepageSection } from '~/types/homepage'
import { NuxtLink } from '#components'

type WhyReason = { icon: string; title: string; description: string }
type WhyCta = { label: string; to: string; external?: boolean }

const props = withDefaults(
  defineProps<{
    section?: HomepageSection
    eyebrow?: string
    title?: string
    titleMuted?: string
    points?: string[]
    primaryCta?: WhyCta
    secondaryCta?: WhyCta
    reasons?: WhyReason[]
  }>(),
  {}
)

const { locale } = useLocale()
const localePath = useLocalePath()

const ABOUT_PAGE = '/page/sejarah-universitas'
const RECTOR_PAGE = '/page/sambutan-rektor'
const OWN_HOSTS = ['umpku.ac.id', 'www.umpku.ac.id', 'dev.umpku.ac.id']

const eyebrowText = computed(() => {
  if (props.eyebrow) return props.eyebrow
  return locale.value === 'en' ? 'Why Choose Us?' : 'Mengapa Memilih Kami?'
})

const titleMain = computed(() => {
  if (props.title) return props.title
  return locale.value === 'en'
    ? 'UMPKU combines science, technology, and Islamic values,'
    : 'Universitas Muhammadiyah PKU Surakarta memadukan ilmu pengetahuan, teknologi, dan nilai-nilai Islam,'
})

const titleMutedText = computed(() => {
  if (props.titleMuted) return props.titleMuted
  return locale.value === 'en'
    ? 'for graduates who excel and are ready for work.'
    : 'untuk lulusan yang unggul dan siap kerja.'
})

const defaultPoints = computed(() => {
  if (locale.value === 'en') {
    return [
      'Accredited by BAN-PT',
      'Relevant curriculum with competent lecturers',
      'Campus facilities that support learning',
      'Education grounded in Islamic values',
    ]
  }
  return [
    'Terakreditasi oleh BAN-PT',
    'Kurikulum relevan dengan dosen yang kompeten',
    'Fasilitas kampus yang mendukung pembelajaran',
    'Pendidikan berlandaskan nilai-nilai Islam',
  ]
})

const pointsList = computed(() => {
  if (props.points?.length) return props.points
  const fromSettings = props.section?.settings?.points
  if (Array.isArray(fromSettings) && fromSettings.length) {
    return fromSettings.map((p) => String(p)).filter(Boolean)
  }
  return defaultPoints.value
})

const resolveCta = (
  rawUrl: string | null | undefined,
  fallbackPath: string
): { href: string; external: boolean } => {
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
      ...resolveCta(props.primaryCta.to, ABOUT_PAGE),
    }
  }
  const resolved = resolveCta(props.section?.button_url, ABOUT_PAGE)
  return {
    label:
      props.section?.button_text ||
      (locale.value === 'en' ? 'Learn more' : 'Selengkapnya'),
    ...resolved,
  }
})

const secondary = computed(() => {
  if (props.secondaryCta) {
    return {
      label: props.secondaryCta.label,
      ...resolveCta(props.secondaryCta.to, RECTOR_PAGE),
    }
  }
  return {
    label: locale.value === 'en' ? "Rector's welcome" : 'Sambutan Rektor',
    href: localePath(RECTOR_PAGE),
    external: false,
  }
})

const defaultReasons = computed<WhyReason[]>(() => {
  if (locale.value === 'en') {
    return [
      {
        icon: 'la-graduation-cap',
        title: 'Quality Education',
        description: 'Relevant curriculum and competent lecturers in their fields.',
      },
      {
        icon: 'la-university',
        title: 'Comfortable Learning Environment',
        description: 'Campus facilities that support the learning process.',
      },
      {
        icon: 'la-book-open',
        title: 'Science, Technology & Islamic Values',
        description: 'Modern knowledge combined with Islamic character.',
      },
      {
        icon: 'la-briefcase',
        title: 'Career Ready',
        description: 'Learning oriented to industry needs.',
      },
    ]
  }
  return [
    {
      icon: 'la-graduation-cap',
      title: 'Pendidikan Berkualitas',
      description: 'Kurikulum relevan dan dosen yang kompeten di bidangnya.',
    },
    {
      icon: 'la-university',
      title: 'Lingkungan Belajar Nyaman',
      description: 'Fasilitas kampus yang mendukung proses belajar.',
    },
    {
      icon: 'la-book-open',
      title: 'Ilmu, Teknologi & Nilai Islam',
      description: 'Perpaduan pengetahuan modern dengan karakter Islami.',
    },
    {
      icon: 'la-briefcase',
      title: 'Siap Dunia Kerja',
      description: 'Pembelajaran berorientasi kebutuhan industri.',
    },
  ]
})

const reasonsList = computed(() =>
  props.reasons?.length ? props.reasons : defaultReasons.value
)

const isValid = computed(() => {
  if (!props.section) return true
  return Boolean(props.section.title || props.section.content || props.section.image)
})

const iconClass = (icon: string) =>
  icon.startsWith('la-') || icon.startsWith('las ') ? icon : `la-${icon}`
</script>

<template>
  <section
    v-if="isValid"
    class="why"
    aria-labelledby="why-title"
  >
    <div class="why__frame">
      <div class="why__top">
        <div
          class="why__bg"
          aria-hidden="true"
        >
          <div class="why__dots" />
          <div class="why__beams">
            <div class="why__beams-blur">
              <div class="why__beams-track">
                <span /><span />
              </div>
            </div>
          </div>
        </div>

        <div class="why__content">
          <p class="why__eyebrow">{{ eyebrowText }}</p>
          <h2
            id="why-title"
            class="why__title"
          >
            {{ titleMain }}
            <span>{{ titleMutedText }}</span>
          </h2>

          <ul
            class="why__points"
            role="list"
          >
            <li
              v-for="point in pointsList"
              :key="point"
            >
              <svg
                class="why__check"
                viewBox="0 0 20 20"
                width="20"
                height="20"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M4.5 10.5 8 14l7.5-8"
                />
              </svg>
              <span>{{ point }}</span>
            </li>
          </ul>

          <div class="why__actions">
            <a
              v-if="primary.external"
              :href="primary.href"
              class="why__btn why__btn--primary"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ primary.label }}
              <span aria-hidden="true">→</span>
            </a>
            <NuxtLink
              v-else
              :to="primary.href"
              class="why__btn why__btn--primary"
            >
              {{ primary.label }}
              <span aria-hidden="true">→</span>
            </NuxtLink>

            <a
              v-if="secondary.external"
              :href="secondary.href"
              class="why__btn why__btn--ghost"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ secondary.label }}
            </a>
            <NuxtLink
              v-else
              :to="secondary.href"
              class="why__btn why__btn--ghost"
            >
              {{ secondary.label }}
            </NuxtLink>
          </div>
        </div>
      </div>

      <ul
        class="why__cells"
        role="list"
      >
        <li
          v-for="(reason, index) in reasonsList"
          :key="reason.title"
          class="why__cell"
          v-reveal
          data-reveal="fade-up"
          :data-reveal-delay="index * 80"
        >
          <i
            class="las why__cell-icon"
            :class="iconClass(reason.icon)"
            aria-hidden="true"
          />
          <h3 class="why__cell-title">{{ reason.title }}</h3>
          <p class="why__cell-desc">{{ reason.description }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.why {
  --why-surface: #0a0b10;
  --why-grid: #212225;
  --why-heading: #e8e8ec;
  --why-muted: #a1afc5;
  --why-beam: #44aaff;
  --why-check: #fb923c;
  --why-btn-bg: rgba(221, 234, 248, 0.08);
  --why-btn-line: rgba(214, 235, 253, 0.19);
  --why-brand: var(--brand-accent, #ea5501);
  --why-brand-hover: var(--brand-accent-hover, #d14a01);

  position: relative;
  z-index: 10;
  background: var(--why-surface);
  color: var(--why-heading);
  border-block: 1px solid var(--why-grid);
}

.why__frame {
  position: relative;
  width: calc(100% - (var(--container-pad) * 2));
  max-width: var(--container-max, 1456px);
  margin-inline: auto;
  box-sizing: border-box;
  border-inline: 1px solid var(--why-grid);
}

.why__top {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: 128px 40px 144px 40px;
}

.why__bg {
  position: absolute;
  inset: 0 0 auto 0;
  height: min(100%, 600px);
  z-index: -1;
  pointer-events: none;
  -webkit-mask-image:
    linear-gradient(to left, #000 30%, transparent 80%),
    linear-gradient(to right, #000 90%, transparent 100%),
    linear-gradient(#000 30%, transparent 80%);
  mask-image:
    linear-gradient(to left, #000 30%, transparent 80%),
    linear-gradient(to right, #000 90%, transparent 100%),
    linear-gradient(#000 30%, transparent 80%);
  -webkit-mask-composite: source-in;
  mask-composite: intersect;
}

.why__dots {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(255, 255, 255, 0.1) 0.75px, transparent 0.9px);
  background-size: 9.5px 9.5px;
}

.why__beams {
  position: absolute;
  inset: 0;
  opacity: 0.2;
  filter: saturate(2);
  overflow: hidden;
}

.why__beams-blur {
  position: absolute;
  inset: 0;
  filter: blur(12px);
}

.why__beams-track {
  position: absolute;
  inset: 0;
  width: 200%;
  display: flex;
  animation: why-beam 12s linear infinite;
}

.why__beams-track > span {
  flex: 1 0 50%;
  background: repeating-linear-gradient(
    115deg,
    var(--why-beam) 0,
    var(--why-beam) 50px,
    transparent 110px,
    transparent 150px,
    color-mix(in oklab, var(--why-beam) 50%, transparent) 240px,
    transparent 280px,
    var(--why-beam) 320px
  );
}

@keyframes why-beam {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

.why__content {
  position: relative;
  z-index: 1;
  min-width: 0;
}

.why__eyebrow {
  margin: 0 0 16px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--why-check);
}

.why__title {
  margin: 0;
  max-width: 640px;
  font-size: clamp(26px, 2.3vw, 32px);
  font-weight: 500;
  line-height: 1.31;
  letter-spacing: -0.04em;
  color: var(--why-heading);
}

.why__title span {
  color: var(--why-muted);
}

.why__points {
  list-style: none;
  margin: 48px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.why__points li {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  color: var(--why-muted);
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
}

.why__check {
  flex: 0 0 auto;
  margin-top: 2px;
  color: var(--why-check);
}

.why__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: 36px;
}

.why__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  padding: 0 20px;
  border: 1px solid var(--why-btn-line);
  border-radius: 2px;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  line-height: 1;
  text-decoration: none;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;
}

.why__btn--primary {
  background: var(--why-brand);
  border-color: var(--why-brand);
}

.why__btn--primary:hover,
.why__btn--primary:focus-visible {
  background: var(--why-brand-hover);
  border-color: var(--why-brand-hover);
  color: #fff;
}

.why__btn--ghost {
  background: var(--why-btn-bg);
}

.why__btn--ghost:hover,
.why__btn--ghost:focus-visible {
  background: rgba(221, 234, 248, 0.14);
  color: #fff;
}

.why__btn:focus-visible {
  outline: 2px solid var(--why-brand);
  outline-offset: 3px;
}

.why__cells {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-top: 1px solid var(--why-grid);
}

.why__cell {
  position: relative;
  min-width: 0;
  min-height: 160px;
  padding: 36px 32px 40px;
  border-right: 1px solid var(--why-grid);
  transition: background 0.25s ease;
}

.why__cell:last-child {
  border-right: none;
}

.why__cell::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--why-brand), transparent);
  opacity: 0;
  transition: opacity 0.25s ease;
  pointer-events: none;
}

.why__cell:hover,
.why__cell:focus-within {
  background: rgba(255, 255, 255, 0.02);
}

.why__cell:hover::before,
.why__cell:focus-within::before {
  opacity: 1;
}

.why__cell-icon {
  display: block;
  margin-bottom: 14px;
  font-size: 22px;
  line-height: 1;
  color: var(--why-muted);
  transition: color 0.25s ease;
}

.why__cell:hover .why__cell-icon,
.why__cell:focus-within .why__cell-icon {
  color: var(--why-check);
}

.why__cell-title {
  margin: 0 0 8px;
  font-size: 17px;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.3;
  color: var(--why-heading);
}

.why__cell-desc {
  margin: 0;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.6;
  color: var(--why-muted);
}

@media (max-width: 1023.98px) {
  .why__top {
    padding: 96px 24px;
  }

  .why__cells {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .why__cell:nth-child(2n) {
    border-right: none;
  }

  .why__cell:nth-child(n + 3) {
    border-top: 1px solid var(--why-grid);
  }
}

@media (max-width: 639.98px) {
  .why__top {
    padding: 72px 20px;
  }

  .why__actions {
    flex-direction: column;
    align-items: stretch;
  }

  .why__btn {
    width: 100%;
  }

  .why__cells {
    grid-template-columns: 1fr;
  }

  .why__cell {
    border-right: none !important;
    border-top: 1px solid var(--why-grid);
    padding: 28px 20px;
    min-height: 0;
  }

  .why__cell:first-child {
    border-top: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .why__beams-track {
    animation: none;
  }

  .why__btn,
  .why__cell,
  .why__cell::before,
  .why__cell-icon {
    transition: none !important;
  }
}
</style>
