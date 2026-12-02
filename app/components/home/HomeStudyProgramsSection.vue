<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAsyncData, useLocalePath } from '#imports'
import { useLocale } from '~/composables/useLocale'
import { studyProgramService } from '~/services/study-programs'
import type { HomepageSection } from '~/types/homepage'
import type { StudyProgram } from '~/types/study-program'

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
const INITIAL_LIMIT = 6

const searchQuery = ref('')
const selectedFaculty = ref('ALL')
const isExpanded = ref(false)

watch([searchQuery, selectedFaculty], () => {
  isExpanded.value = false
})

const facultyCode = (p: StudyProgram) => (p.faculty?.short_name || '').toUpperCase()

const facultyTabs = computed(() => {
  const tabs = new Map<string, { code: string, name: string, count: number }>()
  for (const p of programs.value) {
    const code = facultyCode(p)
    if (!code) continue
    const tab = tabs.get(code)
    if (tab) tab.count++
    else tabs.set(code, { code, name: p.faculty?.name || code, count: 1 })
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

const accreditationLabel = (p: StudyProgram) => {
  return (p.accreditation || '').replace(/^[A-C]\s*-\s*/i, '').trim()
}

const accreditationTone = (label: string) => {
  const value = label.toLowerCase()
  if (value.includes('unggul')) return 'excellent'
  if (value.includes('sekali')) return 'very-good'
  return 'good'
}

const programLink = (p: StudyProgram) => localePath({ name: 'program-studi-slug', params: { slug: p.slug } })

const filteredPrograms = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  return programs.value.filter((p) => {
    const matchFaculty = selectedFaculty.value === 'ALL' || facultyCode(p) === selectedFaculty.value
    if (!matchFaculty) return false
    if (!query) return true
    return [p.name, p.degree, p.faculty?.name, p.faculty?.short_name]
      .some(value => value?.toLowerCase().includes(query))
  })
})

const canCollapse = computed(() =>
  selectedFaculty.value === 'ALL' && !searchQuery.value.trim() && filteredPrograms.value.length > INITIAL_LIMIT
)

const visiblePrograms = computed(() => {
  if (!canCollapse.value || isExpanded.value) return filteredPrograms.value
  return filteredPrograms.value.slice(0, INITIAL_LIMIT)
})

const resultAnnouncement = computed(() => {
  const count = filteredPrograms.value.length
  return isEn.value ? `${count} study programs found` : `${count} program studi ditemukan`
})

const title = computed(() => {
  if (props.section?.title) return props.section.title
  return isEn.value ? 'Find the Right Study Program for You' : 'Temukan Program Studi yang Tepat untukmu'
})

const subtitle = computed(() => {
  const plain = (props.section?.subtitle || props.section?.content || '').replace(/<[^>]*>/g, '').trim()
  if (plain) return plain
  const total = programs.value.length
  const faculties = facultyTabs.value.length
  return isEn.value
    ? `${total} study programs across ${faculties} faculties.`
    : `${total} program studi dari ${faculties} fakultas.`
})

const resetFilters = () => {
  searchQuery.value = ''
  selectedFaculty.value = 'ALL'
}
</script>

<template>
  <section class="prodi-section">
    <div class="prodi-container">
      <header class="prodi-header">
        <h2 class="prodi-title">{{ title }}</h2>
        <p class="prodi-subtitle">{{ subtitle }}</p>
      </header>

      <div class="prodi-toolbar">
        <div class="prodi-tabs" role="tablist" :aria-label="isEn ? 'Filter by faculty' : 'Filter fakultas'">
          <button
            type="button"
            role="tab"
            class="prodi-tab"
            :class="{ 'is-active': selectedFaculty === 'ALL' }"
            :aria-selected="selectedFaculty === 'ALL'"
            @click="selectedFaculty = 'ALL'"
          >
            {{ isEn ? 'All' : 'Semua' }}
            <span class="prodi-tab-count">{{ programs.length }}</span>
          </button>
          <button
            v-for="tab in facultyTabs"
            :key="tab.code"
            type="button"
            role="tab"
            class="prodi-tab"
            :class="{ 'is-active': selectedFaculty === tab.code }"
            :aria-selected="selectedFaculty === tab.code"
            :title="tab.name"
            @click="selectedFaculty = tab.code"
          >
            {{ tab.code }}
            <span class="prodi-tab-count">{{ tab.count }}</span>
          </button>
        </div>

        <label class="prodi-search">
          <svg class="prodi-search-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fill-rule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z" clip-rule="evenodd" />
          </svg>
          <span class="visually-hidden">{{ isEn ? 'Search study program' : 'Cari program studi' }}</span>
          <input
            v-model="searchQuery"
            type="search"
            class="prodi-search-input"
            :placeholder="isEn ? 'Search study program' : 'Cari program studi'"
          >
          <button
            v-if="searchQuery"
            type="button"
            class="prodi-search-clear"
            :aria-label="isEn ? 'Clear search' : 'Hapus pencarian'"
            @click="searchQuery = ''"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </label>
      </div>

      <p class="visually-hidden" aria-live="polite">{{ resultAnnouncement }}</p>

      <div v-if="pending && !programs.length" class="prodi-grid" aria-hidden="true">
        <div v-for="i in 6" :key="i" class="prodi-skeleton"></div>
      </div>

      <div v-else-if="filteredPrograms.length === 0" class="prodi-empty">
        <p>{{ isEn ? 'No study program matches your search.' : 'Tidak ada program studi yang cocok.' }}</p>
        <button type="button" class="prodi-empty-reset" @click="resetFilters">
          {{ isEn ? 'Reset filters' : 'Atur ulang filter' }}
        </button>
      </div>

      <div v-else class="prodi-grid">
        <NuxtLink
          v-for="program in visiblePrograms"
          :key="program.id"
          :to="programLink(program)"
          class="prodi-card"
        >
          <span class="prodi-card-eyebrow">
            <template v-if="program.degree">{{ program.degree }}</template>
            <template v-if="program.degree && program.faculty?.name"> · </template>
            <template v-if="program.faculty?.name">{{ program.faculty.name }}</template>
          </span>

          <h3 class="prodi-card-title">{{ programTitle(program) }}</h3>

          <span
            v-if="accreditationLabel(program)"
            class="prodi-card-accreditation"
            :class="`is-${accreditationTone(accreditationLabel(program))}`"
          >
            <span class="prodi-card-dot" aria-hidden="true"></span>
            {{ isEn ? 'Accreditation' : 'Akreditasi' }} {{ accreditationLabel(program) }}
          </span>

          <span class="prodi-card-action">
            {{ isEn ? 'View program' : 'Lihat program' }}
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fill-rule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638l-3.96-3.96a.75.75 0 1 1 1.06-1.06l5.25 5.25a.75.75 0 0 1 0 1.06l-5.25 5.25a.75.75 0 1 1-1.06-1.06l3.96-3.96H3.75A.75.75 0 0 1 3 10Z" clip-rule="evenodd" />
            </svg>
          </span>
        </NuxtLink>
      </div>

      <div v-if="canCollapse" class="prodi-more">
        <button type="button" class="prodi-more-btn" @click="isExpanded = !isExpanded">
          <template v-if="isExpanded">{{ isEn ? 'Show less' : 'Tampilkan lebih sedikit' }}</template>
          <template v-else>{{ isEn ? `Show all ${filteredPrograms.length} programs` : `Lihat semua ${filteredPrograms.length} program studi` }}</template>
        </button>
      </div>

      <a
        class="prodi-consult"
        href="https://wa.me/628112636175?text=Halo%20Admin%20PMB%20UMPKU"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span class="prodi-consult-text">
          <strong>{{ isEn ? 'Not sure which program fits you?' : 'Belum yakin memilih program studi?' }}</strong>
          <span>{{ isEn ? 'Talk to our admissions team for free.' : 'Konsultasikan gratis dengan tim PMB kami.' }}</span>
        </span>
        <span class="prodi-consult-action">
          {{ isEn ? 'Chat on WhatsApp' : 'Chat via WhatsApp' }}
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fill-rule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638l-3.96-3.96a.75.75 0 1 1 1.06-1.06l5.25 5.25a.75.75 0 0 1 0 1.06l-5.25 5.25a.75.75 0 1 1-1.06-1.06l3.96-3.96H3.75A.75.75 0 0 1 3 10Z" clip-rule="evenodd" />
          </svg>
        </span>
      </a>
    </div>
  </section>
</template>

<style scoped>
.prodi-section {
  width: 100%;
  padding: 96px 24px;
  background-color: #f8f9fb;
  box-sizing: border-box;
}

@media (min-width: 768px) {
  .prodi-section {
    padding-left: 48px;
    padding-right: 48px;
  }
}

.prodi-container {
  max-width: 1280px;
  margin: 0 auto;
}

.prodi-header {
  max-width: 640px;
  margin: 0 0 40px;
}

.prodi-title {
  margin: 0 0 12px;
  font-size: 2rem;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.025em;
  color: #111827;
}

@media (min-width: 768px) {
  .prodi-title {
    font-size: 2.5rem;
  }
}

.prodi-subtitle {
  margin: 0;
  font-size: 1.05rem;
  line-height: 1.6;
  color: #4b5563;
}

.prodi-toolbar {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 32px;
}

@media (min-width: 768px) {
  .prodi-toolbar {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.prodi-tabs {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow-x: auto;
  scrollbar-width: none;
  width: max-content;
  max-width: 100%;
}

.prodi-tabs::-webkit-scrollbar {
  display: none;
}

.prodi-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 16px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #4b5563;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.prodi-tab:hover {
  color: #111827;
  background: #f3f4f6;
}

.prodi-tab.is-active {
  background: #0b2e59;
  color: #ffffff;
}

.prodi-tab-count {
  min-width: 22px;
  padding: 1px 7px;
  border-radius: 999px;
  background: #f3f4f6;
  color: #6b7280;
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
  text-align: center;
}

.prodi-tab.is-active .prodi-tab-count {
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
}

@media (max-width: 640px) {
  .prodi-tabs {
    width: 100%;
  }

  .prodi-tab {
    flex: 1;
    justify-content: center;
    gap: 5px;
    padding: 0 6px;
    font-size: 13px;
  }

  .prodi-tab-count {
    min-width: 18px;
    padding: 0 5px;
    font-size: 11px;
  }
}

.prodi-search {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  height: 46px;
  margin: 0;
  padding: 0 12px 0 42px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-sizing: border-box;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

@media (min-width: 768px) {
  .prodi-search {
    max-width: 320px;
  }
}

.prodi-search:focus-within {
  border-color: #0b2e59;
  box-shadow: 0 0 0 3px rgba(11, 46, 89, 0.1);
}

.prodi-search-icon {
  position: absolute;
  left: 14px;
  width: 18px;
  height: 18px;
  color: #9ca3af;
}

/* components.css forces border/background/padding on every input with !important */
.prodi-search .prodi-search-input {
  flex: 1;
  width: auto;
  min-width: 0;
  height: 100%;
  margin: 0;
  padding: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  outline: none;
  box-shadow: none;
  background: transparent !important;
  color: #111827 !important;
  font-size: 14px;
  font-weight: 400;
  letter-spacing: normal;
}

.prodi-search-input::placeholder {
  color: #9ca3af;
}

.prodi-search-input::-webkit-search-cancel-button {
  display: none;
}

.prodi-search-clear {
  display: flex;
  padding: 4px;
  border: 0;
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
}

.prodi-search-clear:hover {
  color: #111827;
}

.prodi-search-clear svg {
  width: 16px;
  height: 16px;
}

.prodi-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 640px) {
  .prodi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
  }
}

@media (min-width: 1024px) {
  .prodi-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.prodi-card {
  display: flex;
  flex-direction: column;
  min-height: 196px;
  padding: 24px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  color: inherit;
  text-decoration: none;
  box-sizing: border-box;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.prodi-card:hover {
  color: inherit;
  border-color: #0b2e59;
  box-shadow: 0 1px 0 #0b2e59;
}

.prodi-card:focus-visible {
  outline: 2px solid #0b2e59;
  outline-offset: 3px;
}

.prodi-card-eyebrow {
  font-size: 13px;
  font-weight: 500;
  color: #6b7280;
}

.prodi-card-title {
  margin: 8px 0 12px;
  font-size: 1.3rem;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.015em;
  color: #111827;
}

.prodi-card-accreditation {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  color: #374151;
}

.prodi-card-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #9ca3af;
}

.prodi-card-accreditation.is-excellent .prodi-card-dot {
  background: #16a34a;
}

.prodi-card-accreditation.is-very-good .prodi-card-dot {
  background: #2563eb;
}

.prodi-card-action {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  padding-top: 20px;
  font-size: 14px;
  font-weight: 600;
  color: #0b2e59;
}

.prodi-card-action svg {
  width: 16px;
  height: 16px;
  transition: transform 0.2s ease;
}

.prodi-card:hover .prodi-card-action svg {
  transform: translateX(4px);
}

.prodi-skeleton {
  min-height: 196px;
  border-radius: 12px;
  background: #eef0f3;
}

.prodi-empty {
  padding: 56px 16px;
  text-align: center;
  color: #6b7280;
  background: #ffffff;
  border: 1px dashed #d1d5db;
  border-radius: 12px;
}

.prodi-empty p {
  margin: 0 0 12px;
}

.prodi-empty-reset {
  border: 0;
  background: transparent;
  color: #0b2e59;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.prodi-more {
  display: flex;
  justify-content: center;
  margin-top: 32px;
}

.prodi-more-btn {
  height: 44px;
  padding: 0 24px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  background: #ffffff;
  color: #111827;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.prodi-more-btn:hover {
  border-color: #0b2e59;
  background: #f3f4f6;
}

.prodi-consult {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 48px;
  padding: 24px 28px;
  background: #0b2e59;
  border-radius: 12px;
  color: #ffffff;
  text-decoration: none;
}

@media (min-width: 768px) {
  .prodi-consult {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.prodi-consult:hover {
  color: #ffffff;
}

.prodi-consult-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.prodi-consult-text strong {
  font-size: 1.1rem;
  font-weight: 600;
}

.prodi-consult-text span {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.75);
}

.prodi-consult-action {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: flex-start;
  padding: 12px 20px;
  border-radius: 10px;
  background: #ffffff;
  color: #0b2e59;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

@media (min-width: 768px) {
  .prodi-consult-action {
    align-self: center;
  }
}

.prodi-consult-action svg {
  width: 16px;
  height: 16px;
  transition: transform 0.2s ease;
}

.prodi-consult:hover .prodi-consult-action svg {
  transform: translateX(4px);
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

@media (prefers-reduced-motion: reduce) {
  .prodi-card,
  .prodi-card-action svg,
  .prodi-consult-action svg {
    transition: none;
  }
}
</style>
