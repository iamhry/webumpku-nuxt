import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3

/**
 * Count-up once when `el` enters the viewport.
 * SSR / reduced-motion: show the final value immediately.
 */
export function useCountUp(
  target: number,
  options: {
    duration?: number
    threshold?: number
    enabled?: Ref<boolean> | boolean
  } = {}
) {
  const duration = options.duration ?? 1400
  const threshold = options.threshold ?? 0.4
  const display = ref(target)
  const el = ref<HTMLElement | null>(null)

  let raf = 0
  let observer: IntersectionObserver | null = null
  let started = false

  const prefersReduced = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const run = () => {
    if (started) return
    started = true

    // Keep final value until the first frame to avoid SSR/hydration flash.
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      display.value = Math.round(easeOutCubic(t) * target)
      if (t < 1) {
        raf = requestAnimationFrame(tick)
      } else {
        display.value = target
      }
    }

    display.value = 0
    raf = requestAnimationFrame(tick)
  }

  onMounted(() => {
    const enabled =
      typeof options.enabled === 'boolean'
        ? options.enabled
        : options.enabled?.value !== false

    if (!enabled || prefersReduced() || !el.value) {
      display.value = target
      started = true
      return
    }

    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          run()
          observer?.disconnect()
          observer = null
        }
      },
      { threshold }
    )

    observer.observe(el.value)
  })

  onBeforeUnmount(() => {
    if (raf) cancelAnimationFrame(raf)
    observer?.disconnect()
    observer = null
  })

  return { el, display }
}
