import { defineStore } from 'pinia'
import type { HeroSlider } from '~/types/hero-slider'
import { heroSlidersService } from '~/services/hero-sliders'

export const useHeroSlidersStore = defineStore('heroSliders', {
  state: () => ({
    sliders: [] as HeroSlider[],
    loading: false
  }),
  getters: {
    activeSlides: (state) => state.sliders
  },
  actions: {
    async loadSliders(locale?: string) {
      this.loading = true
      try {
        // On a failed request keep the last good slides instead of emptying the hero.
        const response = await heroSlidersService.getHeroSliders(locale)
        if (response && Array.isArray(response.data)) {
          this.sliders = response.data
        }
      } catch (error) {
        console.error('Error loading hero sliders', error)
      } finally {
        this.loading = false
      }
    }
  }
})
