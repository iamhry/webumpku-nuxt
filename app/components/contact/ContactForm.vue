<script setup lang="ts">
import { computed, reactive, ref } from 'vue'

type Purpose = 'pendaftaran' | 'akademik' | 'kerja-sama' | 'lainnya' | ''

const form = reactive({
  name: '',
  email: '',
  phone: '',
  purpose: '' as Purpose,
  message: '',
  website: '' // honeypot
})

const touched = reactive<Record<string, boolean>>({
  name: false,
  email: false,
  phone: false,
  purpose: false,
  message: false
})

const isSubmitting = ref(false)
const submitted = ref(false)
const submitError = ref('')
const submittedEmail = ref('')

const purposeOptions = [
  { value: 'pendaftaran', label: 'Pendaftaran' },
  { value: 'akademik', label: 'Akademik' },
  { value: 'kerja-sama', label: 'Kerja sama' },
  { value: 'lainnya', label: 'Lainnya' }
]

function validateName(value: string) {
  if (!value.trim()) return 'Nama lengkap wajib diisi.'
  if (value.trim().length < 3) return 'Nama minimal 3 karakter.'
  return ''
}

function validateEmail(value: string) {
  if (!value.trim()) return 'Email wajib diisi.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Format email tidak valid.'
  return ''
}

function validatePhone(value: string) {
  if (!value.trim()) return ''
  if (!/^[0-9+\s()-]+$/.test(value.trim())) return 'Gunakan angka, +, atau spasi.'
  const digits = value.replace(/\D/g, '')
  if (digits.length < 8 || digits.length > 15) return 'Nomor harus 8–15 digit.'
  return ''
}

function validatePurpose(value: string) {
  if (!value) return 'Pilih keperluan.'
  return ''
}

function validateMessage(value: string) {
  if (!value.trim()) return 'Pesan wajib diisi.'
  if (value.trim().length < 10) return 'Pesan minimal 10 karakter.'
  if (value.length > 1000) return 'Pesan maksimal 1000 karakter.'
  return ''
}

const errors = computed(() => ({
  name: validateName(form.name),
  email: validateEmail(form.email),
  phone: validatePhone(form.phone),
  purpose: validatePurpose(form.purpose),
  message: validateMessage(form.message)
}))

const showError = (key: keyof typeof errors.value) =>
  touched[key] && !!errors.value[key]

const messageCount = computed(() => form.message.length)

const canSubmit = computed(() =>
  !errors.value.name &&
  !errors.value.email &&
  !errors.value.phone &&
  !errors.value.purpose &&
  !errors.value.message
)

function markAllTouched() {
  Object.keys(touched).forEach((k) => {
    touched[k] = true
  })
}

function resetForm() {
  form.name = ''
  form.email = ''
  form.phone = ''
  form.purpose = ''
  form.message = ''
  form.website = ''
  Object.keys(touched).forEach((k) => {
    touched[k] = false
  })
  submitError.value = ''
}

function startAnother() {
  submitted.value = false
  submittedEmail.value = ''
  resetForm()
}

async function submit() {
  markAllTouched()
  submitError.value = ''

  // Honeypot filled → fake success, drop silently
  if (form.website.trim()) {
    submitted.value = true
    submittedEmail.value = form.email
    return
  }

  if (!canSubmit.value || isSubmitting.value) return

  isSubmitting.value = true
  try {
    // TODO: hubungkan ke API kontak
    await new Promise((r) => setTimeout(r, 800))
    submittedEmail.value = form.email
    submitted.value = true
    resetForm()
  } catch {
    submitError.value = 'Pesan gagal dikirim. Periksa koneksi Anda lalu coba lagi.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="c-form">
    <div v-if="submitted" class="c-form-success" role="status">
      <span class="c-form-success-icon" aria-hidden="true">
        <i class="las la-check" />
      </span>
      <h3 class="c-form-success-title">Pesan terkirim</h3>
      <p class="c-form-success-text">
        Kami akan membalas ke <strong>{{ submittedEmail }}</strong>.
      </p>
      <button type="button" class="c-form-btn" @click="startAnother">
        Kirim pesan lain
      </button>
    </div>

    <form
      v-else
      class="c-form-fields"
      novalidate
      @submit.prevent="submit"
    >
      <!-- Honeypot -->
      <div class="c-form-hp" aria-hidden="true">
        <label for="contact-website">Website</label>
        <input
          id="contact-website"
          v-model="form.website"
          type="text"
          name="website"
          tabindex="-1"
          autocomplete="off"
        >
      </div>

      <div class="c-form-row">
        <div class="c-form-group">
          <label for="contact-name" class="c-form-label">
            Nama lengkap <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-name"
            v-model="form.name"
            type="text"
            class="c-form-input"
            autocomplete="name"
            :aria-invalid="showError('name') ? 'true' : 'false'"
            :aria-describedby="showError('name') ? 'err-name' : undefined"
            @blur="touched.name = true"
          >
          <p v-if="showError('name')" id="err-name" class="c-form-error">
            {{ errors.name }}
          </p>
        </div>

        <div class="c-form-group">
          <label for="contact-email" class="c-form-label">
            Email <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-email"
            v-model="form.email"
            type="email"
            class="c-form-input"
            autocomplete="email"
            :aria-invalid="showError('email') ? 'true' : 'false'"
            :aria-describedby="showError('email') ? 'err-email' : undefined"
            @blur="touched.email = true"
          >
          <p v-if="showError('email')" id="err-email" class="c-form-error">
            {{ errors.email }}
          </p>
        </div>
      </div>

      <div class="c-form-group">
        <label for="contact-phone" class="c-form-label">
          No. telepon / WhatsApp
        </label>
        <input
          id="contact-phone"
          v-model="form.phone"
          type="tel"
          class="c-form-input"
          autocomplete="tel"
          :aria-invalid="showError('phone') ? 'true' : 'false'"
          :aria-describedby="showError('phone') ? 'err-phone' : undefined"
          @blur="touched.phone = true"
        >
        <p v-if="showError('phone')" id="err-phone" class="c-form-error">
          {{ errors.phone }}
        </p>
      </div>

      <div class="c-form-group">
        <label for="contact-purpose" class="c-form-label">
          Keperluan <span aria-hidden="true">*</span>
        </label>
        <select
          id="contact-purpose"
          v-model="form.purpose"
          class="c-form-input c-form-select"
          :aria-invalid="showError('purpose') ? 'true' : 'false'"
          :aria-describedby="showError('purpose') ? 'err-purpose' : undefined"
          @blur="touched.purpose = true"
        >
          <option disabled value="">Pilih keperluan</option>
          <option
            v-for="opt in purposeOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>
        <p v-if="showError('purpose')" id="err-purpose" class="c-form-error">
          {{ errors.purpose }}
        </p>
      </div>

      <div class="c-form-group">
        <label for="contact-message" class="c-form-label">
          Pesan <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="contact-message"
          v-model="form.message"
          class="c-form-textarea"
          rows="5"
          maxlength="1000"
          :aria-invalid="showError('message') ? 'true' : 'false'"
          :aria-describedby="showError('message') ? 'err-message msg-count' : 'msg-count'"
          @blur="touched.message = true"
        />
        <div class="c-form-meta">
          <p v-if="showError('message')" id="err-message" class="c-form-error">
            {{ errors.message }}
          </p>
          <p id="msg-count" class="c-form-count">{{ messageCount }}/1000</p>
        </div>
      </div>

      <div
        v-if="submitError"
        class="c-form-banner"
        role="alert"
      >
        {{ submitError }}
      </div>

      <button
        type="submit"
        class="c-form-btn c-form-btn--submit"
        :disabled="isSubmitting"
      >
        <span v-if="isSubmitting" class="c-form-spinner" aria-hidden="true" />
        {{ isSubmitting ? 'Mengirim…' : 'Kirim pesan →' }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.c-form {
  --c-accent: var(--brand-accent, #ea5501);
  --c-ink: #1b2134;
  --c-text: #6b7080;
  --c-muted: #8a8f9c;
  --c-line: #ececef;
  --c-danger: #dc2626;
}

.c-form-hp {
  position: absolute;
  left: -10000px;
  top: auto;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.c-form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.c-form-group {
  margin-bottom: 20px;
}

.c-form-label {
  display: block;
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--c-ink);
}

.c-form-label span {
  color: var(--c-accent);
}

.c-form-input,
.c-form-textarea,
.c-form-select {
  width: 100%;
  height: 48px;
  padding: 0 14px;
  border: 1px solid var(--c-line);
  border-radius: 0;
  background: #fff;
  color: var(--c-ink);
  font-size: 15px;
  box-sizing: border-box;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.c-form-textarea {
  height: auto;
  min-height: 140px;
  padding: 12px 14px;
  resize: vertical;
}

.c-form-input:focus,
.c-form-textarea:focus,
.c-form-select:focus {
  outline: none;
  border-color: var(--c-accent);
  box-shadow: 0 0 0 3px rgba(234, 85, 1, 0.15);
}

.c-form-input[aria-invalid='true'],
.c-form-textarea[aria-invalid='true'],
.c-form-select[aria-invalid='true'] {
  border-color: var(--c-danger);
}

.c-form-error {
  margin: 6px 0 0;
  font-size: 13px;
  color: var(--c-danger);
}

.c-form-meta {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-top: 6px;
}

.c-form-count {
  margin: 0 0 0 auto;
  font-size: 12px;
  color: var(--c-muted);
  white-space: nowrap;
}

.c-form-banner {
  margin-bottom: 16px;
  padding: 12px 14px;
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: var(--c-danger);
  font-size: 14px;
}

.c-form-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 48px;
  padding: 0 24px;
  border: 0;
  border-radius: 0;
  background: var(--c-accent);
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.25s ease;
}

.c-form-btn:hover:not(:disabled),
.c-form-btn:focus-visible:not(:disabled) {
  background: var(--brand-accent-hover, #d14a01);
}

.c-form-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.c-form-btn:focus-visible {
  outline: 2px solid var(--c-accent);
  outline-offset: 3px;
}

.c-form-btn--submit {
  width: auto;
  min-width: 200px;
}

.c-form-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: c-spin 0.7s linear infinite;
}

.c-form-success {
  text-align: center;
  padding: 24px 8px;
}

.c-form-success-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  margin-bottom: 16px;
  background: var(--c-accent);
  color: #fff;
  font-size: 28px;
}

.c-form-success-title {
  margin: 0 0 8px;
  font-size: 22px;
  font-weight: 700;
  color: var(--c-ink);
}

.c-form-success-text {
  margin: 0 0 24px;
  font-size: 15px;
  line-height: 1.6;
  color: var(--c-text);
}

@keyframes c-spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 639.98px) {
  .c-form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .c-form-btn--submit {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .c-form-input,
  .c-form-textarea,
  .c-form-select,
  .c-form-btn,
  .c-form-spinner {
    transition: none !important;
    animation: none !important;
  }
}
</style>
