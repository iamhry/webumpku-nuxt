<script setup lang="ts">
import { ref, computed } from 'vue'
import { useLocalePath, useAsyncData, useNuxtApp } from '#imports'
import { eventService } from '~/services/events'
import type { EventItem, GetEventsParams } from '~/types/event'
import EventCard from '~/components/event/EventCard.vue'

// Import custom homepage event styling (UNSW Key dates style)
import '~/assets/css/event-home.css'

const MAX_EVENTS = 3

const { locale } = useLocale()
const localePath = useLocalePath()

// Filter category state
const activeCategory = ref<string>('')

// Define category filters
const filterItems = computed(() => [
  { value: '', label: locale.value === 'en' ? 'All' : 'Semua' },
  { value: 'seminar', label: locale.value === 'en' ? 'Seminar' : 'Seminar' },
  { value: 'workshop', label: locale.value === 'en' ? 'Workshop' : 'Workshop' },
  { value: 'webinar', label: locale.value === 'en' ? 'Webinar' : 'Webinar' },
  { value: 'competition', label: locale.value === 'en' ? 'Competitions' : 'Kompetisi' }
])

const nuxtApp = useNuxtApp()
// eventService uses composables, which lose the Nuxt context after the first await.
const getEvents = (params: GetEventsParams) => nuxtApp.runWithContext(() => eventService.getEvents(params))

const startTime = (event: EventItem) => new Date(event.event_start).getTime() || 0

// The API sorts past events oldest-first, so the most recent ones sit on the last page(s).
const fetchLatestPastEvents = async (count: number, category?: string): Promise<EventItem[]> => {
  const query = { past: true, per_page: count, category, locale: locale.value }
  const first = await getEvents({ ...query, page: 1 })
  if (!first?.data?.length) return []

  const lastPage = first.meta?.last_page || 1
  const pages = [lastPage, lastPage - 1].filter(page => page > 1)
  const rest = await Promise.all(pages.map(page => getEvents({ ...query, page })))

  const unique = new Map<number, EventItem>()
  for (const event of [...first.data, ...rest.flatMap(res => res?.data || [])]) {
    unique.set(event.id, event)
  }
  return [...unique.values()].sort((a, b) => startTime(b) - startTime(a)).slice(0, count)
}

// Used when the API rejects the upcoming/past filters: split an unfiltered list client-side.
const pickEventsClientSide = async (category?: string): Promise<EventItem[]> => {
  const res = await getEvents({ per_page: 100, category, locale: locale.value })
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  const endTime = (event: EventItem) => new Date(event.event_end || event.event_start).getTime() || 0

  const all = res?.data || []
  const upcoming = all
    .filter(event => endTime(event) >= startOfToday.getTime())
    .sort((a, b) => startTime(a) - startTime(b))
  const past = all
    .filter(event => endTime(event) < startOfToday.getTime())
    .sort((a, b) => startTime(b) - startTime(a))
  return [...upcoming, ...past].slice(0, MAX_EVENTS)
}

// Upcoming events first; while there are fewer than 3, keep showing the latest finished ones.
const { data: homepageEvents, pending: loading } = await useAsyncData(
  'homepage-events',
  async () => {
    const category = activeCategory.value || undefined
    const upcoming = await getEvents({
      upcoming: true,
      per_page: MAX_EVENTS,
      category,
      locale: locale.value
    })
    if (!upcoming) return pickEventsClientSide(category)

    const events = (upcoming.data || []).slice(0, MAX_EVENTS)
    if (events.length < MAX_EVENTS) {
      events.push(...await fetchLatestPastEvents(MAX_EVENTS - events.length, category))
    }
    return events
  },
  { default: () => [] as EventItem[], watch: [locale, activeCategory] }
)

const selectCategory = (val: string) => {
  activeCategory.value = val
}
</script>

<template>
  <div class="homepage-events-area section-padding bg-white">
    <div class="container event-schedule-container">
      
      <!-- Section Header -->
      <div class="row home-event-header">
        <div class="col-12" v-reveal data-reveal="fade-up">
          <span class="home-event-subtitle">
            {{ locale === 'en' ? 'Campus Agenda' : 'Agenda & Kegiatan Kampus' }}
          </span>
          <h2 class="home-event-title">
            {{ locale === 'en' ? 'Key dates' : 'Agenda Mendatang' }}
          </h2>
        </div>
      </div>

      <!-- Filter Buttons Bar -->
      <div class="home-event-filter-bar">
        <button 
          v-for="item in filterItems" 
          :key="item.value"
          class="home-event-filter-btn"
          :class="{ active: activeCategory === item.value }"
          @click="selectCategory(item.value)"
        >
          {{ item.label }}
        </button>
      </div>

      <!-- Loading State Skeleton Grid -->
      <div v-if="loading" class="home-event-cards-grid">
        <div v-for="i in 3" :key="i" class="home-event-skeleton-unsw-card">
          <div class="home-event-skeleton-unsw-date"></div>
          <div class="home-event-skeleton-unsw-content">
            <div class="home-event-skeleton-line tag"></div>
            <div class="home-event-skeleton-line title-l1"></div>
            <div class="home-event-skeleton-line title-l2"></div>
            <div class="home-event-skeleton-line cta"></div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="homepageEvents.length === 0" class="home-event-cards-grid">
        <div class="home-event-empty-state">
          <i class="las la-calendar-times home-event-empty-icon"></i>
          <p class="home-event-empty-text">
            {{ locale === 'en' ? 'No events found for this category.' : 'Belum ada agenda terdekat untuk kategori ini.' }}
          </p>
        </div>
      </div>

      <!-- Events Cards Grid -->
      <div v-else class="home-event-cards-grid">
        <EventCard 
          v-for="(event, index) in homepageEvents" 
          :key="event.id" 
          :event="event"
          v-reveal
          data-reveal="fade-up"
          :data-reveal-delay="index * 110"
        />
      </div>

      <!-- Bottom Show More Outlined Button -->
      <div class="row">
        <div class="col-12 home-event-footer-action">
          <NuxtLink :to="localePath('/agenda')" class="home-event-more-btn">
            {{ locale === 'en' ? 'Show more' : 'Lihat Semua Agenda' }}
            <i class="las la-arrow-right"></i>
          </NuxtLink>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
.homepage-events-area {
  position: relative;
  z-index: 10;
}
</style>
