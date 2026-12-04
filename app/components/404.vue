<template>
  <section
    ref="wrapperRef"
    class="nf-wrapper"
    @mousemove="onMouseMove"
    @mouseleave="onMouseLeave"
  >
    <div aria-hidden="true" class="nf-glow nf-glow-left"></div>
    <div aria-hidden="true" class="nf-glow nf-glow-right"></div>

    <div class="nf-content">
      <div
        class="nf-art"
        title="Klik untuk menulis ulang jalur 404"
        @click="animKey++"
      >
        <svg
          :key="animKey"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 640 260"
          class="nf-svg"
        >
          <defs>
            <linearGradient id="nfRouteOrange" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ea580c" />
              <stop offset="55%" stop-color="#f97316" />
              <stop offset="100%" stop-color="#fbbf24" />
            </linearGradient>
            <path id="nfDigit4Left" d="M196 168 H44 L150 36 V228" />
            <path id="nfDigit0Mid" d="M364.7 210.6 A78 96 0 1 1 393.3 164.8" />
            <path id="nfDigit4Right" d="M596 168 H444 L550 36 V228" />
          </defs>

          <use href="#nfDigit4Left" class="nf-track" />
          <use href="#nfDigit4Left" class="nf-route nf-route-1" pathLength="1" />

          <use href="#nfDigit0Mid" class="nf-track" />
          <use href="#nfDigit0Mid" class="nf-route nf-route-2" pathLength="1" />

          <g class="nf-sparks">
            <line x1="404" y1="186" x2="418" y2="192" />
            <line x1="398" y1="198" x2="410" y2="210" />
            <line x1="386" y1="204" x2="391" y2="218" />
          </g>

          <circle class="nf-dot" r="9.5" cx="364.7" cy="210.6" />

          <use href="#nfDigit4Right" class="nf-track" />
          <use href="#nfDigit4Right" class="nf-route nf-route-3" pathLength="1" />
        </svg>
      </div>

      <div class="nf-body">
        <div class="nf-kicker">
          <span class="nf-kicker-code">HTTP {{ statusCode }}</span>
          <span class="nf-kicker-sep">/</span>
          <span class="nf-kicker-text">Halaman Tidak Ditemukan</span>
        </div>

        <h1 class="nf-title">
          {{ statusCode === 500 ? 'Terjadi Kesalahan Server' : 'Ups! Halaman Tidak Tersedia' }}
        </h1>

        <div class="nf-actions">
          <button type="button" class="btn nf-btn-outline" @click="goBack">
            <i class="bi bi-arrow-left me-1"></i> Kembali
          </button>

          <button
            v-if="statusCode !== 404"
            type="button"
            class="btn nf-btn-outline"
            @click="$emit('retry')"
          >
            <i class="bi bi-arrow-clockwise me-1"></i> Coba Lagi
          </button>

          <NuxtLink to="/" class="btn nf-btn-primary">
            <i class="bi bi-house-door me-1"></i> Ke Beranda
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

interface Props {
  statusCode?: number
}

withDefaults(defineProps<Props>(), {
  statusCode: 404,
})

defineEmits<{ retry: [] }>()

const router = useRouter()
const wrapperRef = ref<HTMLElement | null>(null)
const animKey = ref(0)

let rafId: number | null = null

const setParallaxVars = (x: number, y: number) => {
  const el = wrapperRef.value
  if (!el) return
  el.style.setProperty('--mx', x.toFixed(3))
  el.style.setProperty('--my', y.toFixed(3))
}

const onMouseMove = (e: MouseEvent) => {
  if (rafId !== null) return
  rafId = requestAnimationFrame(() => {
    const el = wrapperRef.value
    if (el) {
      const rect = el.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const y = ((e.clientY - rect.top) / rect.height) * 2 - 1
      setParallaxVars(x, y)
    }
    rafId = null
  })
}

const onMouseLeave = () => {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  setParallaxVars(0, 0)
}

onUnmounted(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
})

const goBack = () => {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}
</script>

<style scoped>
.nf-wrapper {
  --mx: 0;
  --my: 0;
  position: relative;
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem 1.25rem;
  overflow: hidden;
  text-align: center;
}

.nf-glow {
  position: absolute;
  width: 340px;
  height: 340px;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.14;
  pointer-events: none;
  will-change: transform;
  transition: transform 0.35s ease-out;
}
.nf-glow-left {
  background: #ea580c;
  top: 4%;
  left: 8%;
  transform: translate3d(calc(var(--mx) * -20px), calc(var(--my) * -20px), 0);
}
.nf-glow-right {
  background: #fbbf24;
  bottom: 4%;
  right: 8%;
  transform: translate3d(calc(var(--mx) * 20px), calc(var(--my) * 20px), 0);
}

.nf-content {
  position: relative;
  z-index: 1;
  max-width: 520px;
  width: 100%;
}

.nf-art {
  max-width: 340px;
  margin: 0 auto 1.5rem;
  cursor: pointer;
  user-select: none;
  will-change: transform;
  transform: perspective(800px)
    rotateY(calc(var(--mx) * 7deg))
    rotateX(calc(var(--my) * -7deg))
    translate3d(calc(var(--mx) * 5px), calc(var(--my) * 5px), 0);
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}
.nf-art:active {
  transform: scale(0.97);
}
.nf-svg {
  width: 100%;
  height: auto;
  overflow: visible;
}

.nf-track,
.nf-route {
  fill: none;
  stroke-width: 24;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.nf-track {
  stroke: rgba(234, 88, 12, 0.11);
}
.nf-route {
  stroke: url(#nfRouteOrange);
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  transition: filter 0.25s ease;
}
.nf-art:hover .nf-route {
  filter: drop-shadow(0 6px 14px rgba(249, 115, 22, 0.3));
}

.nf-route-1 {
  animation: rewriteDigit1 5.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}
.nf-route-2 {
  animation: rewriteDigit2 5.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}
.nf-route-3 {
  animation: rewriteDigit3 5.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

.nf-sparks line {
  stroke: #f59e0b;
  stroke-width: 4;
  stroke-linecap: round;
  opacity: 0;
  animation: rewriteSparks 5.6s ease-out infinite;
}

.nf-dot {
  fill: #ea580c;
  stroke: #ffffff;
  stroke-width: 3;
  transform-origin: 364.7px 210.6px;
  animation: rewriteDot 5.6s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
}

.nf-kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  margin-bottom: 0.75rem;
}
.nf-kicker-code {
  color: #ea580c;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  background: rgba(234, 88, 12, 0.09);
  padding: 0.2rem 0.55rem;
  border-radius: 6px;
}
.nf-kicker-sep {
  color: #d6d3d1;
}
.nf-kicker-text {
  color: #57534e;
}

.nf-title {
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 800;
  color: #1c1917;
  margin-bottom: 1.75rem;
  letter-spacing: -0.02em;
}

.nf-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}
.nf-btn-primary,
.nf-btn-outline {
  border-radius: 999px;
  font-weight: 600;
  font-size: 0.9rem;
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s, filter 0.2s, border-color 0.2s, color 0.2s, background 0.2s;
}
.nf-btn-primary {
  background: linear-gradient(135deg, #ea580c, #f97316);
  color: #fff;
  border: none;
  padding: 0.65rem 1.6rem;
  box-shadow: 0 4px 14px rgba(234, 88, 12, 0.22);
}
.nf-btn-primary:hover {
  color: #fff;
  filter: brightness(1.05);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(234, 88, 12, 0.32);
}
.nf-btn-outline {
  background: #fff;
  color: #44403c;
  border: 1px solid #e7e5e4;
  padding: 0.65rem 1.4rem;
}
.nf-btn-outline:hover {
  background: #fff7ed;
  border-color: #fdba74;
  color: #c2410c;
  transform: translateY(-2px);
}
.nf-btn-primary:active,
.nf-btn-outline:active {
  transform: translateY(0) scale(0.98);
}

@keyframes rewriteDigit1 {
  0%, 3% { stroke-dashoffset: 1; }
  16%, 72% { stroke-dashoffset: 0; }
  85%, 100% { stroke-dashoffset: -1; }
}
@keyframes rewriteDigit2 {
  0%, 8% { stroke-dashoffset: 1; }
  22%, 75% { stroke-dashoffset: 0; }
  89%, 100% { stroke-dashoffset: -1; }
}
@keyframes rewriteDigit3 {
  0%, 14% { stroke-dashoffset: 1; }
  28%, 78% { stroke-dashoffset: 0; }
  93%, 100% { stroke-dashoffset: -1; }
}
@keyframes rewriteDot {
  0%, 19% { opacity: 0; transform: scale(0); }
  24%, 74% { opacity: 1; transform: scale(1); }
  80%, 100% { opacity: 0; transform: scale(0); }
}
@keyframes rewriteSparks {
  0%, 20% { opacity: 0; transform: scale(0.7); }
  25%, 34% { opacity: 1; transform: scale(1.08); }
  42%, 100% { opacity: 0; transform: scale(0.9); }
}

@media (prefers-reduced-motion: reduce) {
  .nf-route,
  .nf-sparks line,
  .nf-dot {
    animation: none;
    stroke-dashoffset: 0;
    opacity: 1;
    transform: none;
  }
  .nf-art,
  .nf-glow {
    transform: none !important;
    transition: none;
  }
}
</style>
