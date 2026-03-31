<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const form = ref({
  company_name: '',
  name: '',
  email: '',
  password: '',
  password_confirmation: ''
})

const isLoading = ref(false)
const errorMessage = ref('')
const validated = ref(false)

const handleRegister = async (event) => {
  const htmlForm = event.currentTarget
  if (!htmlForm.checkValidity()) {
    event.preventDefault()
    event.stopPropagation()
    validated.value = true
    return
  }

  if (form.value.password !== form.value.password_confirmation) {
    errorMessage.value = 'Passwords do not match.'
    return
  }

  try {
    isLoading.value = true
    errorMessage.value = ''
    await authStore.register(form.value)
    router.push({ name: 'dashboard' })
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Registration failed.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="container-fluid d-flex justify-content-center align-items-center bg-light py-3" style="min-height: 100vh; background-image: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);">
    <div class="card glass shadow-lg p-4" style="width: 100%; max-width: 500px;">
      <div class="text-center mb-3">
        <i class="bi bi-rocket-takeoff fs-2 text-primary"></i>
        <h4 class="fw-bold mt-2">Get Started</h4>
        <p class="text-muted small">Create your Support Pilot workspace</p>
      </div>

      <div v-if="errorMessage" class="alert alert-danger" role="alert">
        {{ errorMessage }}
      </div>

      <form @submit.prevent="handleRegister" :class="{ 'was-validated': validated }" novalidate>
        <div class="row g-2 mb-2">
          <div class="col-sm-6">
            <label for="company_name" class="form-label fw-medium small mb-1">Company Name</label>
            <input type="text" class="form-control" id="company_name" v-model="form.company_name" required placeholder="Acme Corp">
            <div class="invalid-feedback">Required.</div>
          </div>
          
          <div class="col-sm-6">
            <label for="name" class="form-label fw-medium small mb-1">Admin Name</label>
            <input type="text" class="form-control" id="name" v-model="form.name" required placeholder="Jane Doe">
            <div class="invalid-feedback">Required.</div>
          </div>
        </div>

        <div class="mb-2">
          <label for="email" class="form-label fw-medium small mb-1">Work Email</label>
          <input type="email" class="form-control" id="email" v-model="form.email" required placeholder="jane@acme.com">
          <div class="invalid-feedback">Valid email required.</div>
        </div>

        <div class="row g-2 mb-3">
          <div class="col-sm-6">
            <label for="password" class="form-label fw-medium small mb-1">Password</label>
            <input type="password" class="form-control" id="password" v-model="form.password" required minlength="8">
            <div class="invalid-feedback">Minimum 8 chars.</div>
          </div>
          <div class="col-sm-6">
            <label for="password_confirmation" class="form-label fw-medium small mb-1">Confirm Password</label>
            <input type="password" class="form-control" id="password_confirmation" v-model="form.password_confirmation" required>
            <div class="invalid-feedback">Required.</div>
          </div>
        </div>

        <button type="submit" class="btn btn-primary w-100 shadow-sm" :disabled="isLoading">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
          Create Workspace
        </button>
      </form>

      <div class="text-center mt-3">
        <p class="mb-0 text-muted small">Already have an account? <router-link :to="{ name: 'login' }" class="text-decoration-none fw-semibold">Sign in</router-link></p>
      </div>
    </div>
  </div>
</template>
