<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const isLoading = ref(false)
const errorMessage = ref('')
const validated = ref(false)

const handleLogin = async (event) => {
  const form = event.currentTarget
  if (!form.checkValidity()) {
    event.preventDefault()
    event.stopPropagation()
    validated.value = true
    return
  }

  try {
    isLoading.value = true
    errorMessage.value = ''
    await authStore.login({ email: email.value, password: password.value })
    router.push({ name: 'dashboard' })
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Login failed. Please check your credentials.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="container-fluid d-flex justify-content-center align-items-center bg-light" style="min-height: 100vh; background-image: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);">
    <div class="card glass shadow-lg p-4" style="width: 100%; max-width: 400px;">
      <div class="text-center mb-4">
        <i class="bi bi-headset fs-2 text-primary"></i>
        <h4 class="fw-bold mt-2">Support Pilot</h4>
        <p class="text-muted small">Sign in to your workspace</p>
      </div>

      <div v-if="errorMessage" class="alert alert-danger" role="alert">
        {{ errorMessage }}
      </div>

      <form @submit.prevent="handleLogin" :class="{ 'was-validated': validated }" novalidate>
        <div class="mb-3">
          <label for="email" class="form-label fw-medium small mb-1">Email address</label>
          <input type="email" class="form-control" id="email" v-model="email" required placeholder="agent@supportpilot.local">
          <div class="invalid-feedback">
            Please provide a valid email.
          </div>
        </div>
        <div class="mb-3">
          <label for="password" class="form-label fw-medium small mb-1">Password</label>
          <input type="password" class="form-control" id="password" v-model="password" required>
          <div class="invalid-feedback">
            Password is required.
          </div>
        </div>
        <button type="submit" class="btn btn-primary w-100 shadow-sm mt-1" :disabled="isLoading">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
          Sign In
        </button>
      </form>

      <div class="text-center mt-3">
        <p class="mb-0 text-muted small">Don't have an account? <router-link :to="{ name: 'register' }" class="text-decoration-none fw-semibold">Sign up</router-link></p>
      </div>
    </div>
  </div>
</template>
