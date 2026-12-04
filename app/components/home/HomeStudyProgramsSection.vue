<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAsyncData, useLocalePath } from '#imports'
import { useLocale } from '~/composables/useLocale'
import { studyProgramService } from '~/services/study-programs'
import {
  degreeSortKey,
  resolveFacultyTheme,
  type FacultyTheme,
} from '~/data/faculty-theme'
import type { HomepageSection } from '~/types/homepage'
import type { StudyProgram } from '~/types/study-program'
import { footerConfig, toWhatsAppUrl } from '~/data/footer'

const props = defineProps<{
  section?: HomepageSection
}>()

const { locale } = useLocale()
const localePath = useLocalePath()

const { data: programsData, pending } = await useAsyncData(
  'homepage-study-programs',
  () => studyProgramService.getStudyPrograms({ locale: locale.value }),
  { watch: [locale] }
)

const programs = computed<StudyProgram[]>(() => {
  const value = programsData.value as unknown
  if (Array.isArray(value)) return value
  if (value && Array.isArray((value as { data?: StudyProgram[] }).data)) {
    return (value as { data: StudyProgram[] }).data
  }
  return []
})

const isEn = computed(() => locale.value === 'en')
const selectedFaculty = ref('ALL')

watch(locale, () => {
  selectedFaculty.value = 'ALL'
})

const facultyCode = (p: StudyProgram) =>
  (p.faculty?.short_name || resolveFacultyTheme(p.faculty).key).toUpperCase()

const facultyTabs = computed(() => {
  const tabs = new Map<
    string,
    { code: string; theme: FacultyTheme; count: number }
  >()
  for (const p of programs.value) {
    const theme = resolveFacultyTheme(p.faculty)
    const code = facultyCode(p)
    if (!code) continue
    const tab = tabs.get(code)
    if (tab) tab.count++
    else tabs.set(code, { code, theme, count: 1 })
  }
  return [...tabs.values()]
})

const programTitle = (p: StudyProgram) => {
  const name = (p.name || '').trim()
  const degree = (p.degree || '').trim()
  if (degree && name.toLowerCase().startsWith(`${degree.toLowerCase()} `)) {
    return name.slice(degree.length).trim()
  }
  return name
}

const accreditationLabel = (p: StudyProgram) =>
  (p.accreditation || '').replace(/^[A-C]\s*-\s*/i, '').trim()

const programLink = (p: StudyProgram) =>
  localePath({ name: 'program-studi-slug', params: { slug: p.slug } })

const sortedPrograms = computed(() => {
  return [...programs.value].sort((a, b) => {
    const fa = facultyCode(a)
    const fb = facultyCode(b)
    if (fa !== fb) return fa.localeCompare(fb)
    const da = degreeSortKey(a.degree)
    const db = degreeSortKey(b.degree)
    if (da !== db) return da - db
    return programTitle(a).localeCompare(programTitle(b), locale.value)
  })
})

const filteredPrograms = computed(() => {
  if (selectedFaculty.value === 'ALL') return sortedPrograms.value
  return sortedPrograms.value.filter(
    (p) => facultyCode(p) === selectedFaculty.value
  )
})

const titleMain = computed(() => {
  if (props.section?.title) {
    const raw = props.section.title.replace(/<[^>]*>/g, '').trim()
    if (raw) return raw
  }
  return isEn.value
    ? 'Find the right study program for you.'
    : 'Temukan program studi yang tepat untukmu.'
})

const titleMuted = computed(() => {
  const total = programs.value.length
  const faculties = facultyTabs.value.length
  if (!total) return ''
  return isEn.value
    ? `${total} options across ${faculties} faculties.`
    : `${total} pilihan dari ${faculties} fakultas.`
})

const allProgramsHref = computed(() => localePath('/program-studi'))

const consultHref = computed(() =>
  toWhatsAppUrl(
    footerConfig.cta.whatsapp.number,
    isEn.value
      ? 'Hello, I would like help choosing a study program at UMPKU.'
      : 'Halo Admin PMB UMPKU, saya ingin konsultasi memilih program studi.'
  )
)

const cardStyle = (p: StudyProgram) => {
  const theme = resolveFacultyTheme(p.faculty)
  return {
    '--f': theme.color,
    '--f-soft': theme.soft,
  }
}

const facultyLabel = (p: StudyProgram) => {
  const theme = resolveFacultyTheme(p.faculty)
  return isEn.value ? theme.labelEn : theme.label
}

const tabLabel = (theme: FacultyTheme) =>
  isEn.value ? theme.labelEn : theme.label
</script>

<template>
  <section
    class="prodi section"
    aria-labelledby="prodi-title"
  >
    <AppContainer>
      <header class="prodi-header">
        <div class="prodi-header__copy">
          <p class="prodi-eyebrow">
            {{ isEn ? 'Study Programs' : 'Program Studi' }}
          </p>
          <h2
            id="prodi-title"
            class="prodi-title"
          >
            {{ titleMain }}
            <span v-if="titleMuted">{{ titleMuted }}</span>
          </h2>
        </div>
        <NuxtLink
          :to="allProgramsHref"
          class="prodi-all"
        >
          {{ isEn ? 'View all study programs' : 'Lihat semua program studi' }}
          <span aria-hidden="true">→</span>
        </NuxtLink>
      </header>

      <div
        class="prodi-tabs"
        role="tablist"
        :aria-label="isEn ? 'Filter by faculty' : 'Filter fakultas'"
      >
        <button
          type="button"
          role="tab"
          class="prodi-tab"
          :class="{ 'is-active': selectedFaculty === 'ALL' }"
          :aria-selected="selectedFaculty === 'ALL'"
          @click="selectedFaculty = 'ALL'"
        >
          {{ isEn ? 'All' : 'Semua' }}
          <span class="prodi-tab__count">{{ programs.length }}</span>
        </button>
        <button
          v-for="tab in facultyTabs"
          :key="tab.code"
          type="button"
          role="tab"
          class="prodi-tab"
          :class="{ 'is-active': selectedFaculty === tab.code }"
          :aria-selected="selectedFaculty === tab.code"
          @click="selectedFaculty = tab.code"
        >
          {{ tabLabel(tab.theme) }}
          <span class="prodi-tab__count">{{ tab.count }}</span>
        </button>
      </div>

      <div
        v-if="pending && !programs.length"
        class="prodi-grid"
        aria-hidden="true"
      >
        <div
          v-for="i in 8"
          :key="i"
          class="prodi-skeleton"
        />
      </div>

      <ul
        v-else-if="filteredPrograms.length"
        class="prodi-grid"
        role="list"
      >
        <li
          v-for="program in filteredPrograms"
          :key="program.id"
          class="prodi-card"
          :style="cardStyle(program)"
        >
          <div class="prodi-card__top">
            <span
              class="prodi-card__icon"
              aria-hidden="true"
            >
              <!-- heart-pulse -->
              <svg
                v-if="resolveFacultyTheme(program.faculty).icon === 'heart-pulse'"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M19.5 12.572 12 20l-7.5-7.428a4.5 4.5 0 1 1 7.5-5.143 4.5 4.5 0 1 1 7.5 5.143Z"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linejoin="round"
                />
                <path
                  d="M4 13h3.2l1.5-3 2.2 6 1.8-3.5H14"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <!-- cpu -->
              <svg
                v-else-if="resolveFacultyTheme(program.faculty).icon === 'cpu'"
                viewBox="0 0 24 24"
                fill="none"
              >
                <rect
                  x="7"
                  y="7"
                  width="10"
                  height="10"
                  rx="2"
                  stroke="currentColor"
                  stroke-width="1.7"
                />
                <rect
                  x="10"
                  y="10"
                  width="4"
                  height="4"
                  rx="0.8"
                  stroke="currentColor"
                  stroke-width="1.7"
                />
                <path
                  d="M9 4v3M15 4v3M9 17v3M15 17v3M4 9h3M4 15h3M17 9h3M17 15h3"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                />
              </svg>
              <!-- scale -->
              <svg
                v-else-if="resolveFacultyTheme(program.faculty).icon === 'scale'"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M12 3v18M7 21h10M6 8h12"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                />
                <path
                  d="M6 8 3.5 14a3.5 3.5 0 1 0 5 0L6 8ZM18 8l-2.5 6a3.5 3.5 0 1 0 5 0L18 8Z"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linejoin="round"
                />
              </svg>
              <svg
                v-else
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                />
                <path
                  d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linejoin="round"
                />
              </svg>
            </span>

            <span
              v-if="program.degree"
              class="prodi-card__degree"
            >
              {{ program.degree }}
            </span>
          </div>

          <h3 class="prodi-card__title">
            <span
              v-if="program.degree"
              class="prodi-card__degree-inline"
              aria-hidden="true"
            >{{ program.degree }}</span>
            <NuxtLink
              :to="programLink(program)"
              class="prodi-card__link"
              :aria-label="`${program.degree || ''} ${programTitle(program)}`.trim()"
            >
              {{ programTitle(program) }}
            </NuxtLink>
          </h3>

          <p class="prodi-card__faculty">{{ facultyLabel(program) }}</p>

          <div class="prodi-card__foot">
            <span
              class="prodi-card__acc"
              :class="{ 'is-empty': !accreditationLabel(program) }"
            >
              <svg
                v-if="accreditationLabel(program)"
                class="prodi-card__check"
                viewBox="0 0 16 16"
                aria-hidden="true"
              >
                <path
                  d="M3.5 8.5 6.5 11.5 12.5 4.5"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              {{
                accreditationLabel(program) ||
                (isEn ? 'Accreditation pending' : 'Akreditasi menyusul')
              }}
            </span>
            <span
              class="prodi-card__arrow"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fill-rule="evenodd"
                  d="M3 10a.75.75 0 0 1 .75-.75h10.638l-3.96-3.96a.75.75 0 1 1 1.06-1.06l5.25 5.25a.75.75 0 0 1 0 1.06l-5.25 5.25a.75.75 0 1 1-1.06-1.06l3.96-3.96H3.75A.75.75 0 0 1 3 10Z"
                  clip-rule="evenodd"
                />
              </svg>
            </span>
          </div>
        </li>
      </ul>

      <div
        v-else
        class="prodi-empty"
      >
        <p>
          {{
            isEn
              ? 'No study program matches this filter.'
              : 'Tidak ada program studi untuk filter ini.'
          }}
        </p>
        <button
          type="button"
          class="prodi-empty__reset"
          @click="selectedFaculty = 'ALL'"
        >
          {{ isEn ? 'Show all' : 'Tampilkan semua' }}
        </button>
      </div>

      <a
        class="prodi-consult"
        :href="consultHref"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span
          class="prodi-consult__icon"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M7 9h10M7 13h6"
              stroke="#fff"
              stroke-width="1.7"
              stroke-linecap="round"
            />
            <path
              d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"
              stroke="#fff"
              stroke-width="1.7"
              stroke-linejoin="round"
            />
          </svg>
        </span>
        <span class="prodi-consult__text">
          <strong>
            {{
              isEn
                ? 'Not sure which program fits you?'
                : 'Belum yakin memilih program studi?'
            }}
          </strong>
          <span>
            {{
              isEn
                ? 'Talk to our admissions team for free.'
                : 'Konsultasikan gratis dengan tim PMB kami.'
            }}
          </span>
        </span>
        <span class="prodi-consult__btn">
          {{ isEn ? 'Chat via WhatsApp' : 'Chat via WhatsApp' }}
          <span aria-hidden="true">→</span>
        </span>
        <span class="visually-hidden">(membuka tab baru)</span>
      </a>
    </AppContainer>
  </section>
</template>

<style scoped>
.prodi {
  --brand: #ea580c;
  --brand-hover: #c2410c;
  --brand-soft: #fff1e7;
  --ink: #1b2134;
  --text: #5b6170;
  --muted: #8a8f9c;
  --section-bg: #f4f5f8;
  --radius-card: 16px;

  background: var(--section-bg);
  padding-block: var(--section-space, 96px);
}

.prodi-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 28px;
}

.prodi-eyebrow {
  margin: 0 0 10px;
  color: var(--brand);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.prodi-title {
  margin: 0;
  max-width: 620px;
  color: var(--ink);
  font-size: clamp(28px, 2.6vw, 40px);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.15;
}

.prodi-title span {
  display: inline;
  font-weight: 500;
  color: var(--muted);
}

.prodi-all {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  height: 44px;
  padding: 0 18px;
  border-radius: 999px;
  background: #fff;
  color: var(--ink);
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}

.prodi-all:hover,
.prodi-all:focus-visible {
  background: var(--ink);
  color: #fff;
}

.prodi-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 28px;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.prodi-tabs::-webkit-scrollbar {
  display: none;
}

.prodi-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  padding: 0 8px 0 18px;
  border: 0;
  border-radius: 999px;
  background: #fff;
  color: var(--text);
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}

.prodi-tab__count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--section-bg);
  color: var(--text);
  font-size: 13px;
  font-weight: 700;
}

.prodi-tab.is-active {
  background: var(--ink);
  color: #fff;
}

.prodi-tab.is-active .prodi-tab__count {
  background: var(--brand);
  color: #fff;
}

.prodi-tab:focus-visible,
.prodi-all:focus-visible,
.prodi-card__link:focus-visible,
.prodi-consult:focus-visible,
.prodi-empty__reset:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 3px;
}

.prodi-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 640px) {
  .prodi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .prodi-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1280px) {
  .prodi-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.prodi-card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 228px;
  padding: 24px;
  border-radius: var(--radius-card);
  background: #fff;
  box-sizing: border-box;
  transition:
    background 0.25s ease,
    transform 0.25s ease;
}

.prodi-card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.prodi-card__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--f-soft, #eef0f4);
  color: var(--f, #5b6170);
  transition:
    background 0.25s ease,
    color 0.25s ease;
}

.prodi-card__icon svg {
  width: 22px;
  height: 22px;
}

.prodi-card__degree {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 12px;
  border-radius: 999px;
  background: var(--section-bg);
  color: var(--ink);
  font-size: 13px;
  font-weight: 800;
  line-height: 1;
}

.prodi-card__degree-inline {
  display: none;
}

.prodi-card__title {
  margin: 22px 0 8px;
  color: var(--ink);
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.25;
}

.prodi-card__link {
  color: inherit;
  text-decoration: none;
}

.prodi-card__link::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
}

.prodi-card__faculty {
  margin: 0;
  color: var(--text);
  font-size: 14px;
  line-height: 1.4;
}

.prodi-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: auto;
  padding-top: 20px;
}

.prodi-card__acc {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--ink);
  font-size: 13px;
  font-weight: 600;
}

.prodi-card__acc.is-empty {
  color: var(--muted);
  font-weight: 500;
}

.prodi-card__check {
  width: 15px;
  height: 15px;
  color: var(--f, #5b6170);
  flex-shrink: 0;
}

.prodi-card__arrow {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 999px;
  background: var(--section-bg);
  color: var(--ink);
  transition:
    background 0.25s ease,
    color 0.25s ease,
    transform 0.25s ease;
}

.prodi-card__arrow svg {
  width: 16px;
  height: 16px;
}

.prodi-card:hover,
.prodi-card:focus-within {
  background: var(--f-soft, #eef0f4);
  transform: translateY(-3px);
}

.prodi-card:hover .prodi-card__icon,
.prodi-card:focus-within .prodi-card__icon {
  background: var(--f, #5b6170);
  color: #fff;
}

.prodi-card:hover .prodi-card__degree,
.prodi-card:focus-within .prodi-card__degree {
  background: #fff;
}

.prodi-card:hover .prodi-card__arrow,
.prodi-card:focus-within .prodi-card__arrow {
  background: var(--brand);
  color: #fff;
  transform: rotate(-45deg);
}

.prodi-skeleton {
  min-height: 228px;
  border-radius: var(--radius-card);
  background: #e8eaef;
}

.prodi-empty {
  padding: 48px 20px;
  text-align: center;
  color: var(--text);
  background: #fff;
  border-radius: var(--radius-card);
}

.prodi-empty p {
  margin: 0 0 12px;
}

.prodi-empty__reset {
  border: 0;
  background: transparent;
  color: var(--brand);
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.prodi-consult {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px;
  margin-top: 24px;
  padding: 28px 32px;
  border-radius: var(--radius-card);
  background: var(--brand-soft);
  color: var(--ink);
  text-decoration: none;
}

.prodi-consult__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: var(--brand);
  flex-shrink: 0;
}

.prodi-consult__icon svg {
  width: 24px;
  height: 24px;
}

.prodi-consult__text {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1 1 220px;
  min-width: 0;
}

.prodi-consult__text strong {
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.prodi-consult__text span {
  color: var(--text);
  font-size: 14px;
  line-height: 1.5;
}

.prodi-consult__btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 48px;
  padding: 0 22px;
  border-radius: 999px;
  background: var(--brand);
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  transition: background 0.2s ease;
}

.prodi-consult:hover .prodi-consult__btn,
.prodi-consult:focus-visible .prodi-consult__btn {
  background: var(--brand-hover);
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

@media (max-width: 767.98px) {
  .prodi {
    padding-block: 56px;
  }

  .prodi-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .prodi-card {
    min-height: 0;
    padding: 16px 16px 16px 18px;
    border-radius: 14px;
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) 38px;
    grid-template-areas:
      'icon title arrow'
      'icon acc arrow';
    column-gap: 12px;
    row-gap: 6px;
    align-items: center;
  }

  .prodi-card__top {
    grid-area: icon;
    display: block;
  }

  .prodi-card__degree {
    display: none;
  }

  .prodi-card__degree-inline {
    display: inline;
    margin-right: 6px;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--section-bg);
    color: var(--ink);
    font-size: 12px;
    font-weight: 800;
    line-height: 1.4;
  }

  .prodi-card__title {
    grid-area: title;
    margin: 0;
    font-size: 17px;
  }

  .prodi-card__faculty {
    display: none;
  }

  .prodi-card__foot {
    grid-area: acc;
    padding-top: 0;
    margin-top: 0;
  }

  .prodi-card__arrow {
    grid-area: arrow;
    justify-self: end;
  }

  .prodi-consult {
    padding: 22px 20px;
  }

  .prodi-consult__btn {
    width: 100%;
    justify-content: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .prodi-card,
  .prodi-card__icon,
  .prodi-card__arrow,
  .prodi-all,
  .prodi-tab,
  .prodi-consult__btn {
    transition: none !important;
  }

  .prodi-card:hover,
  .prodi-card:focus-within {
    transform: none;
  }

  .prodi-card:hover .prodi-card__arrow,
  .prodi-card:focus-within .prodi-card__arrow {
    transform: none;
  }
}
</style>
