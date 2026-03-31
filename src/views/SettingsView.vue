<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'

// UI State
const isLoading = ref(true)
const isSaving = ref(false)
const showApiKey = ref(false)

// Notifications
const alertMessage = ref('')
const alertType = ref('success') // success or danger
const copyToastVisible = ref(false)

// Data source
const settings = ref({
  api_key: '',
  external_api_url: '',
  external_api_key: ''
})

const fetchSettings = async () => {
  isLoading.value = true
  try {
    const { data } = await api.get('/tenant/settings')
    settings.value = data
  } catch (error) {
    console.error('Failed to fetch settings from API.', error)
  } finally {
    isLoading.value = false
  }
}

const saveSettings = async () => {
  isSaving.value = true
  alertMessage.value = ''
  try {
    // Only submitting external configs per requirements
    await api.put('/tenant/settings', {
      external_api_url: settings.value.external_api_url,
      external_api_key: settings.value.external_api_key
    })
    
    alertType.value = 'success'
    alertMessage.value = 'Integration settings completely saved.'
    
    // Auto-dismiss alert after 3s
    setTimeout(() => { alertMessage.value = '' }, 3000)
    
  } catch (error) {
    console.error('Error saving settings', error)
    alertType.value = 'danger'
    alertMessage.value = error.response?.data?.message || 'Failed to save settings. Please try again later.'
  } finally {
    isSaving.value = false
  }
}

const copyToClipboard = async () => {
  if (!settings.value.api_key) return
  
  try {
    await navigator.clipboard.writeText(settings.value.api_key)
    copyToastVisible.value = true
    setTimeout(() => { copyToastVisible.value = false }, 2500)
  } catch (err) {
    console.error('Failed to copy', err)
  }
}

const toggleKeyVisibility = () => {
  showApiKey.value = !showApiKey.value
}

onMounted(() => {
  fetchSettings()
})
</script>

<template>
  <div class="container-fluid py-4">
    <div class="row mb-4 align-items-center">
      <div class="col-md">
        <h2 class="fw-bold mb-0 text-dark">Workspace Settings</h2>
        <p class="text-muted mb-0">Manage incoming credentials and outgoing integrations</p>
      </div>
    </div>
    
    <!-- Global Success/Error Alerts -->
    <div v-if="alertMessage" class="alert mb-4 shadow-sm" :class="`alert-${alertType}`" role="alert">
       <i class="bi me-2" :class="alertType === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'"></i>
       {{ alertMessage }}
    </div>
    
    <div v-if="isLoading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading settings...</span>
      </div>
    </div>

    <div class="row g-4" v-else>
      <!-- LEFT COLUMN: Internal Credentials -->
      <div class="col-lg-5 col-xl-4">
        <div class="card shadow-sm border-0 h-100">
          <div class="card-header bg-white border-bottom-0 pt-4 pb-0">
            <h5 class="card-title fw-bold text-dark d-flex align-items-center">
              <i class="bi bi-key-fill text-primary me-2"></i> Support Pilot API
            </h5>
          </div>
          <div class="card-body">
            <p class="text-muted small mb-4">
              Use this key in your email provider's webhook settings to securely forward incoming support emails to your Support Pilot inbox.
            </p>
            
            <label class="form-label fw-medium small mb-1">Your Secret Key</label>
            <div class="input-group mb-2 shadow-sm rounded">
              <input type="text" class="form-control bg-light text-secondary font-monospace" :value="settings.api_key" readonly>
              <button class="btn btn-outline-primary" type="button" @click="copyToClipboard" title="Copy to clipboard">
                 <i class="bi bi-clipboard"></i> Copy
              </button>
            </div>
            
            <!-- Toast notification strictly for copying -->
            <div class="small fw-semibold text-success mt-2 fade-in" v-if="copyToastVisible">
               <i class="bi bi-check2"></i> Copied to clipboard!
            </div>
          </div>
        </div>
      </div>
      
      <!-- RIGHT COLUMN: External Integrations Form -->
      <div class="col-lg-7 col-xl-8">
        <div class="card shadow-sm border-0 h-100">
          <div class="card-header bg-white border-bottom-0 pt-4 pb-0">
            <h5 class="card-title fw-bold text-dark d-flex align-items-center">
              <i class="bi bi-plug-fill text-primary me-2"></i> E-Commerce Integration
            </h5>
          </div>
          <div class="card-body pb-2">
            <p class="text-muted small mb-4">
              Link your external store (e.g., Shopify, custom system) to embed customer and order data directly into your agent's knowledge base.
            </p>
            
            <form @submit.prevent="saveSettings">
              <div class="row g-3 mb-4">
                <div class="col-md-12">
                  <label for="ext_url" class="form-label fw-medium small mb-1">External API URL</label>
                  <input type="url" id="ext_url" class="form-control mb-1" v-model="settings.external_api_url" placeholder="https://your-store.com/api">
                  <div class="form-text">The base endpoint our AI agent will query for data.</div>
                </div>
                
                <div class="col-md-12">
                  <label for="ext_key" class="form-label fw-medium small mb-1">External API Token</label>
                  <div class="input-group">
                    <input :type="showApiKey ? 'text' : 'password'" id="ext_key" class="form-control" v-model="settings.external_api_key" placeholder="Bearer custom-token">
                    <button class="btn btn-outline-secondary" type="button" @click="toggleKeyVisibility" :title="showApiKey ? 'Hide token' : 'Show token'">
                      <i class="bi" :class="showApiKey ? 'bi-eye-slash' : 'bi-eye'"></i>
                    </button>
                  </div>
                </div>
              </div>
              
              <div class="d-flex justify-content-end mt-4 pt-3 border-top">
                <button type="submit" class="btn btn-primary px-4 shadow-sm" :disabled="isSaving || isLoading">
                  <span v-if="isSaving" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  <i v-else class="bi bi-save me-2"></i> Save Changes
                </button>
              </div>
            </form>
            
          </div>
        </div>
      </div>
      
    </div>
  </div>
</template>

<style scoped>
.fade-in {
  animation: fadeIn 0.3s ease-in-out;
}
@keyframes fadeIn {
  0% { opacity: 0; transform: translateY(-5px); }
  100% { opacity: 1; transform: translateY(0); }
}
</style>
