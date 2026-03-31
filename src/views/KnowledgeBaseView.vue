<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'

const policies = ref([])
const currentMode = ref('list') // 'list' or 'form'
const isLoadingList = ref(true)
const isSyncingAI = ref(false)
const showSuccessToast = ref(false)

const form = ref({
  id: null,
  title: '',
  content: ''
})

const fetchPolicies = async () => {
  isLoadingList.value = true
  try {
    const { data } = await api.get('/knowledge-base')
    policies.value = data
  } catch (error) {
    console.error('Failed to load knowledge base articles', error)
  } finally {
    isLoadingList.value = false
  }
}

const formatDate = (dateString) => {
  if (!dateString) return 'Never'
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
  return new Date(dateString).toLocaleDateString(undefined, options)
}

const openCreateForm = () => {
  form.value = { id: null, title: '', content: '' }
  currentMode.value = 'form'
}

const openEditForm = async (id) => {
  currentMode.value = 'form'
  // Mock finding locally first to populate fields instantly before API returns
  const localMatch = policies.value.find(p => p.id === id)
  if (localMatch) {
    form.value = { ...localMatch }
  }
  
  try {
     const { data } = await api.get(`/knowledge-base/${id}`)
     form.value = data // Update with full text from server once loaded
  } catch (error) {
     console.error('Error fetching full article content, relying on cached data', error)
  }
}

const closeForm = () => {
  currentMode.value = 'list'
  form.value = { id: null, title: '', content: '' }
}

const savePolicy = async () => {
  isSyncingAI.value = true
  
  try {
    if (form.value.id) {
      // Update existing
      await api.put(`/knowledge-base/${form.value.id}`, {
        title: form.value.title,
        content: form.value.content
      })
    } else {
      // Create new
      await api.post('/knowledge-base', {
        title: form.value.title,
        content: form.value.content
      })
    }
    
    // Reload list and show feedback
    await fetchPolicies()
    currentMode.value = 'list'
    triggerSuccessToast()
    
  } catch (error) {
    console.error('Error syncing AI knowledge', error)
    alert('An error occurred while saving the policy. Check your network or permissions.')
  } finally {
    isSyncingAI.value = false
  }
}

const deletePolicy = async (id) => {
  if (window.confirm('Are you sure you want to delete this policy and all its learned AI embeddings? This cannot be undone.')) {
    try {
      await api.delete(`/knowledge-base/${id}`)
      policies.value = policies.value.filter(p => p.id !== id)
    } catch (error) {
      console.error('Failed to delete policy', error)
      alert('Failed to delete policy from the server.')
    }
  }
}

const triggerSuccessToast = () => {
  showSuccessToast.value = true
  setTimeout(() => { showSuccessToast.value = false }, 3500)
}

onMounted(() => {
  fetchPolicies()
})
</script>

<template>
  <div class="container-fluid py-4 position-relative">
    
    <!-- Success Toast Notification -->
    <div class="position-absolute top-0 end-0 p-3" style="z-index: 1050">
      <div class="toast align-items-center text-bg-success border-0 shadow-lg fade" :class="{'show': showSuccessToast}" role="alert" aria-live="assertive" aria-atomic="true">
        <div class="d-flex">
          <div class="toast-body fw-medium">
            <i class="bi bi-check-circle-fill me-2"></i>Policy Synced to AI successfully!
          </div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" @click="showSuccessToast = false" aria-label="Close"></button>
        </div>
      </div>
    </div>

    <div class="row mb-4 align-items-center">
      <div class="col">
        <h2 class="fw-bold mb-0 text-dark">Knowledge Base</h2>
        <p class="text-muted mb-0">Manage and sync company documents into the AI agent brain.</p>
      </div>
      <div class="col-auto" v-if="currentMode === 'list'">
        <button class="btn btn-primary shadow-sm card-hover" @click="openCreateForm">
          <i class="bi bi-plus-lg me-2"></i>Create New Policy
        </button>
      </div>
    </div>

    <!-- LIST MODE -->
    <div v-if="currentMode === 'list'" class="card shadow-sm border-0 overflow-hidden">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light text-muted small text-uppercase">
            <tr>
              <th scope="col" class="py-3 px-4">Title</th>
              <th scope="col" class="py-3 px-4">Last Synced to AI</th>
              <th scope="col" class="py-3 px-4 text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoadingList">
              <td colspan="3" class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
              </td>
            </tr>
            <tr v-else-if="policies.length === 0">
              <td colspan="3" class="text-center py-5 text-muted">
                <i class="bi bi-journal-x fs-2 mb-2 d-block text-secondary"></i>
                <h6 class="fw-semibold text-dark">No policies found</h6>
                <p class="small mb-0">Your agent relies on your company documents to answer confidently.</p>
                <button class="btn btn-outline-primary btn-sm mt-3" @click="openCreateForm">Add First Policy</button>
              </td>
            </tr>
            <tr v-for="policy in policies" :key="policy.id" v-else>
              <td class="py-3 px-4 fw-medium text-dark">
                 <i class="bi bi-file-earmark-text text-primary me-2"></i>{{ policy.title }}
              </td>
              <td class="py-3 px-4 text-secondary small">
                <i class="bi bi-clock-history me-1 opacity-50"></i> {{ formatDate(policy.last_synced_at) }}
              </td>
              <td class="py-3 px-4 text-end">
                <button class="btn btn-sm btn-light border me-2" title="Edit Document" @click="openEditForm(policy.id)">
                  <i class="bi bi-pencil"></i> Edit
                </button>
                <button class="btn btn-sm btn-light border text-danger" title="Delete Document" @click="deletePolicy(policy.id)">
                  <i class="bi bi-trash"></i> Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- FORM MODE -->
    <div v-if="currentMode === 'form'" class="card shadow-sm border-0">
      <div class="card-header bg-white border-bottom pt-4 pb-3">
        <h5 class="fw-bold mb-0 text-dark">
          <i class="bi bi-magic text-primary me-2"></i>
          {{ form.id ? 'Edit Policy' : 'Create New Policy' }}
        </h5>
      </div>
      <div class="card-body p-4">
        <form @submit.prevent="savePolicy">
          
          <div class="mb-4">
            <label for="policyTitle" class="form-label fw-medium">Document Title</label>
            <input type="text" class="form-control form-control-lg" id="policyTitle" v-model="form.title" required placeholder="e.g. Return Policy & Warranty Info" :disabled="isSyncingAI">
          </div>
          
          <div class="mb-4">
            <label for="policyContent" class="form-label fw-medium">Document Content</label>
            <p class="text-muted small mb-2">Paste the entire raw text of your policy here. The AI will automatically clean, split, and ingest it upon saving.</p>
            <textarea class="form-control" id="policyContent" v-model="form.content" rows="15" required placeholder="Raw plain-text formatting goes here..." :disabled="isSyncingAI"></textarea>
          </div>
          
          <div class="d-flex justify-content-end gap-2 border-top pt-4">
            <button type="button" class="btn btn-outline-secondary px-4 fw-medium" @click="closeForm" :disabled="isSyncingAI">Cancel</button>
            <button type="submit" class="btn btn-primary px-4 fw-medium shadow-sm" :disabled="isSyncingAI">
              <span v-if="isSyncingAI">
                 <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                 Syncing AI...
              </span>
              <span v-else>
                 <i class="bi bi-cloud-arrow-up-fill me-2"></i>Save & Sync
              </span>
            </button>
          </div>
          
        </form>
      </div>
    </div>

  </div>
</template>
