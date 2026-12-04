<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { contactService } from '~/services/contact'
import type { ContactPurpose } from '~/types/contact'

const { t, locale } = useI18n()

const form = reactive({
  name: '',
  email: '',
  phone: '',
  purpose: '' as ContactPurpose | '',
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

const purposeOptions = computed(() => [
  { value: 'pendaftaran' as const, label: t('contact.form.purpose_admission') },
  { value: 'akademik' as const, label: t('contact.form.purpose_academic') },
  { value: 'kerja-sama' as const, label: t('contact.form.purpose_partnership') },
  { value: 'lainnya' as const, label: t('contact.form.purpose_other') }
])

function validateName(value: string) {
  if (!value.trim()) return t('contact.form.error_name_required')
  if (value.trim().length < 3) return t('contact.form.error_name_min')
  return ''
}

function validateEmail(value: string) {
  if (!value.trim()) return t('contact.form.error_email_required')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return t('contact.form.error_email_invalid')
  return ''
}

function validatePhone(value: string) {
  if (!value.trim()) return ''
  if (!/^[0-9+\s()-]+$/.test(value.trim())) return t('contact.form.error_phone_format')
  const digits = value.replace(/\D/g, '')
  if (digits.length < 8 || digits.length > 15) return t('contact.form.error_phone_length')
  return ''
}

function validatePurpose(value: string) {
  if (!value) return t('contact.form.error_purpose_required')
  return ''
}

function validateMessage(value: string) {
  if (!value.trim()) return t('contact.form.error_message_required')
  if (value.trim().length < 10) return t('contact.form.error_message_min')
  if (value.length > 1000) return t('contact.form.error_message_max')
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

  if (!canSubmit.value || isSubmitting.value || !form.purpose) return

  isSubmitting.value = true
  try {
    await contactService.submitMessage({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      purpose: form.purpose,
      message: form.message.trim(),
      locale: locale.value,
      website: form.website
    })
    submittedEmail.value = form.email.trim()
    submitted.value = true
    resetForm()
  } catch {
    submitError.value = t('contact.form.error_submit')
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
      <h3 class="c-form-success-title">{{ t('contact.form.success_title') }}</h3>
      <p class="c-form-success-text">
        {{ t('contact.form.success_text', { email: submittedEmail }) }}
      </p>
      <button type="button" class="c-form-btn" @click="startAnother">
        {{ t('contact.form.send_another') }}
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
            {{ t('contact.form.name') }} <span aria-hidden="true">*</span>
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
            {{ t('contact.form.email') }} <span aria-hidden="true">*</span>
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
          {{ t('contact.form.phone') }}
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
          {{ t('contact.form.purpose') }} <span aria-hidden="true">*</span>
        </label>
        <select
          id="contact-purpose"
          v-model="form.purpose"
          class="c-form-input c-form-select"
          :aria-invalid="showError('purpose') ? 'true' : 'false'"
          :aria-describedby="showError('purpose') ? 'err-purpose' : undefined"
          @blur="touched.purpose = true"
        >
          <option disabled value="">{{ t('contact.form.purpose_placeholder') }}</option>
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
          {{ t('contact.form.message') }} <span aria-hidden="true">*</span>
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
        {{ isSubmitting ? t('contact.form.submitting') : t('contact.form.submit') }}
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

.c-form-fields {
  display: flex;
  flex-direction: column;
  gap: 20px;
  position: relative;
}

.c-form-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.c-form-group {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.c-form-label {
  margin-bottom: 8px;
  font-size: var(--fs-small);
  font-weight: var(--fw-semibold);
  color: var(--c-ink);
}

.c-form-input,
.c-form-textarea,
.c-form-select {
  width: 100%;
  min-height: 48px;
  padding: 12px 14px;
  border: 1px solid var(--c-line);
  border-radius: 0;
  background: #fff;
  color: var(--c-ink);
  font-size: var(--fs-body);
  line-height: 1.4;
  box-sizing: border-box;
}

.c-form-textarea {
  min-height: 140px;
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
  font-size: var(--fs-meta, 0.8125rem);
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
  font-size: var(--fs-meta, 0.8125rem);
  color: var(--c-muted);
  white-space: nowrap;
}

.c-form-banner {
  margin-bottom: 16px;
  padding: 12px 14px;
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: var(--c-danger);
  font-size: var(--fs-small, 0.875rem);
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
  font-size: var(--fs-button, 0.9375rem);
  font-weight: var(--fw-semibold, 600);
  text-transform: none;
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
  font-size: var(--fs-h3, 1.25rem);
  font-weight: var(--fw-bold, 700);
  letter-spacing: var(--ls-tight, -0.02em);
  line-height: var(--lh-snug, 1.3);
  text-transform: none;
  color: var(--c-ink);
}

.c-form-success-text {
  margin: 0 0 24px;
  font-size: var(--fs-body, 1rem);
  line-height: var(--lh-body, 1.6);
  color: var(--c-text);
}

@keyframes c-spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 639.98px) {
  .c-form-row {
    grid-template-columns: 1fr;
  }

  .c-form-btn--submit {
    width: 100%;
  }
}
</style>
