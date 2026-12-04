<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '#imports'
import { useLocale } from '~/composables/useLocale'
import { useFaculties } from '~/composables/useFaculties'
import FacultyCard from './FacultyCard.vue'
import type { HomepageSection } from '~/types/homepage'

const props = defineProps<{
  section?: HomepageSection
}>()

const { t } = useI18n()
const { locale } = useLocale()
const { faculties, isLoading, hasError, fetchFaculties } = useFaculties()

await fetchFaculties()

const eyebrow = computed(() =>
  locale.value === 'en' ? 'Academic' : 'Akademik'
)

const title = computed(() => {
  if (props.section?.title) return props.section.title
  return locale.value === 'en' ? 'Faculties' : 'Fakultas'
})

const description = computed(() => {
  const content = props.section?.subtitle || props.section?.content
  if (content) {
    const plain = content.replace(/<[^>]*>/g, '').trim()
    if (plain) return plain
  }
  return locale.value === 'en'
    ? 'Three faculty choices with a national-standard curriculum to build competence and a professional future.'
    : 'Tiga pilihan fakultas dengan kurikulum berstandar nasional untuk membina kompetensi dan masa depan profesional.'
})
</script>

<template>
  <section class="fac-section" aria-labelledby="fac-title">
    <div class="fac-frame" v-reveal data-reveal="fade-up">
      <span class="fac-corner fac-corner--tl" aria-hidden="true" />
      <span class="fac-corner fac-corner--tr" aria-hidden="true" />
      <span class="fac-corner fac-corner--bl" aria-hidden="true" />
      <span class="fac-corner fac-corner--br" aria-hidden="true" />

      <header class="fac-header">
        <p class="fac-eyebrow">{{ eyebrow }}</p>
        <h2 id="fac-title" class="fac-title">{{ title }}</h2>
        <p class="fac-lead">{{ description }}</p>
      </header>

      <div v-if="hasError" class="fac-status fac-status--error">
        <p>{{ t('faculty_section.error') }}</p>
      </div>

      <ul v-else-if="isLoading" class="fac-grid" aria-hidden="true">
        <li v-for="i in 3" :key="i" class="fac-cell fac-cell--skeleton">
          <div class="fac-skel-media" />
          <div class="fac-skel-line short" />
          <div class="fac-skel-line" />
          <div class="fac-skel-line" />
        </li>
      </ul>

      <div v-else-if="faculties.length === 0" class="fac-status">
        <p>{{ t('faculty_section.empty') }}</p>
      </div>

      <ul v-else class="fac-grid">
        <li
          v-for="(faculty, index) in faculties"
          :key="faculty.id"
          class="fac-cell"
          v-reveal
          data-reveal="fade-up"
          :data-reveal-delay="index * 100"
        >
          <FacultyCard :faculty="faculty" />
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.fac-section {
  --fac-accent: var(--brand-accent, #ea5501);
  --fac-ink: #1b2134;
  --fac-text: #6b7080;
  --fac-line: #ececef;
  --fac-hover: #fcfcfd;
  --fac-glow: color-mix(in srgb, var(--fac-accent) 7%, transparent);

  position: relative;
  z-index: 10;
  background: #fff;
  padding: 0;
}

.fac-section::before,
.fac-section::after {
  content: '';
  display: block;
  width: 100%;
  height: 1px;
  background: var(--fac-line);
}

.fac-frame {
  position: relative;
  width: calc(100% - (var(--container-pad) * 2));
  max-width: var(--container-max);
  margin-inline: auto;
  box-sizing: border-box;
  border-left: 1px solid var(--fac-line);
  border-right: 1px solid var(--fac-line);
  background:
    radial-gradient(ellipse 420px 280px at 100% 0%, var(--fac-glow), transparent 70%),
    #fff;
}

.fac-corner {
  position: absolute;
  width: 7px;
  height: 7px;
  background: var(--fac-accent);
  z-index: 2;
  pointer-events: none;
}

.fac-corner--tl { top: -3.5px; left: -3.5px; }
.fac-corner--tr { top: -3.5px; right: -3.5px; }
.fac-corner--bl { bottom: -3.5px; left: -3.5px; }
.fac-corner--br { bottom: -3.5px; right: -3.5px; }

.fac-header {
  padding: 72px 32px 56px;
  max-width: calc(640px + 64px);
}

.fac-eyebrow {
  margin: 0 0 12px;
  font-size: var(--fs-eyebrow);
  font-weight: var(--fw-semibold);
  letter-spacing: var(--ls-caps);
  text-transform: uppercase;
  color: var(--fac-accent);
}

.fac-title {
  margin: 0 0 14px;
  font-size: var(--fs-h2);
  font-weight: var(--fw-bold);
  letter-spacing: var(--ls-tighter);
  line-height: var(--lh-heading);
  color: var(--fac-ink);
}

.fac-lead {
  margin: 0;
  font-size: var(--fs-lead);
  font-weight: var(--fw-regular);
  line-height: var(--lh-lead);
  color: var(--fac-text);
}

.fac-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1px solid var(--fac-line);
}

.fac-cell {
  position: relative;
  border-right: 1px solid var(--fac-line);
  min-width: 0;
}

.fac-cell:last-child {
  border-right: none;
}

.fac-cell--skeleton {
  padding: 40px 32px 44px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.fac-skel-media,
.fac-skel-line {
  background: #f1f5f9;
}

.fac-skel-media {
  aspect-ratio: 4 / 3;
  width: 100%;
}

.fac-skel-line {
  height: 12px;
  width: 100%;
}

.fac-skel-line.short {
  width: 40%;
  height: 16px;
}

.fac-status {
  text-align: center;
  padding: 64px 32px;
  color: var(--fac-text);
  font-size: 0.95rem;
  border-top: 1px solid var(--fac-line);
}

.fac-status--error {
  color: #dc2626;
}

@media (max-width: 1023.98px) {
  .fac-header {
    padding: 56px 32px 40px;
  }

  .fac-grid {
    grid-template-columns: 1fr;
  }

  .fac-cell {
    border-right: none;
  }

  .fac-cell + .fac-cell {
    border-top: 1px solid var(--fac-line);
  }
}

@media (max-width: 639.98px) {
  .fac-header {
    padding: 48px 20px 32px;
  }

  .fac-cell--skeleton {
    padding: 28px 20px;
  }
}
</style>
