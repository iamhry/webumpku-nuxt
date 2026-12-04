<script setup lang="ts">
import { computed } from 'vue'
import { useAsyncData, useLocalePath, useSeoMeta } from '#imports'
import { useLocale } from '~/composables/useLocale'
import { studyProgramService } from '~/services/study-programs'
import {
  degreeSortKey,
  resolveFacultyTheme,
} from '~/data/faculty-theme'
import type { StudyProgram } from '~/types/study-program'

const { locale } = useLocale()
const localePath = useLocalePath()
const isEn = computed(() => locale.value === 'en')

const { data: programsData, pending } = await useAsyncData(
  'program-studi-index',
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

const programTitle = (p: StudyProgram) => {
  const name = (p.name || '').trim()
  const degree = (p.degree || '').trim()
  if (degree && name.toLowerCase().startsWith(`${degree.toLowerCase()} `)) {
    return name.slice(degree.length).trim()
  }
  return name
}

const facultyCode = (p: StudyProgram) =>
  (p.faculty?.short_name || resolveFacultyTheme(p.faculty).key).toUpperCase()

const sorted = computed(() =>
  [...programs.value].sort((a, b) => {
    const fa = facultyCode(a)
    const fb = facultyCode(b)
    if (fa !== fb) return fa.localeCompare(fb)
    const da = degreeSortKey(a.degree)
    const db = degreeSortKey(b.degree)
    if (da !== db) return da - db
    return programTitle(a).localeCompare(programTitle(b), locale.value)
  })
)

useSeoMeta({
  title: () =>
    isEn.value ? 'Study Programs | UMPKU' : 'Program Studi | UMPKU',
  description: () =>
    isEn.value
      ? 'Browse all study programs at Universitas Muhammadiyah PKU Surakarta.'
      : 'Jelajahi seluruh program studi di Universitas Muhammadiyah PKU Surakarta.',
})
</script>

<template>
  <section class="psi section section--bg-muted">
    <AppContainer>
      <header class="psi-header">
        <p class="psi-eyebrow">
          {{ isEn ? 'Study Programs' : 'Program Studi' }}
        </p>
        <h1 class="psi-title">
          {{
            isEn
              ? 'All study programs at UMPKU'
              : 'Semua program studi di UMPKU'
          }}
        </h1>
      </header>

      <p
        v-if="pending"
        class="psi-status"
      >
        {{ isEn ? 'Loading…' : 'Memuat…' }}
      </p>

      <ul
        v-else
        class="psi-list"
        role="list"
      >
        <li
          v-for="program in sorted"
          :key="program.id"
        >
          <NuxtLink
            :to="localePath({ name: 'program-studi-slug', params: { slug: program.slug } })"
            class="psi-item"
          >
            <span
              v-if="program.degree"
              class="psi-degree"
            >{{ program.degree }}</span>
            <span class="psi-name">{{ programTitle(program) }}</span>
            <span class="psi-fac">
              {{
                isEn
                  ? resolveFacultyTheme(program.faculty).labelEn
                  : resolveFacultyTheme(program.faculty).label
              }}
            </span>
          </NuxtLink>
        </li>
      </ul>
    </AppContainer>
  </section>
</template>

<style scoped>
.psi {
  padding-block: var(--section-space, 96px);
  background: #f4f5f8;
}

.psi-eyebrow {
  margin: 0 0 10px;
  color: #ea580c;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.psi-title {
  margin: 0 0 32px;
  color: #1b2134;
  font-size: clamp(28px, 2.6vw, 40px);
  font-weight: 700;
  letter-spacing: -0.03em;
}

.psi-status {
  color: #5b6170;
}

.psi-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
}

.psi-item {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 12px;
  align-items: center;
  padding: 16px 18px;
  border-radius: 14px;
  background: #fff;
  color: #1b2134;
  text-decoration: none;
}

.psi-item:hover {
  color: #1b2134;
  background: #fff1e7;
}

.psi-degree {
  display: inline-flex;
  height: 28px;
  align-items: center;
  padding: 0 10px;
  border-radius: 999px;
  background: #f4f5f8;
  font-size: 12px;
  font-weight: 800;
}

.psi-name {
  font-size: 16px;
  font-weight: 700;
}

.psi-fac {
  color: #8a8f9c;
  font-size: 13px;
}

@media (max-width: 639.98px) {
  .psi-item {
    grid-template-columns: auto 1fr;
  }

  .psi-fac {
    grid-column: 2;
  }
}
</style>
