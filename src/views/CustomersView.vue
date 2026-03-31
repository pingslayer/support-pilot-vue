<script setup>
import { ref, onMounted, computed } from 'vue'
import api from '../services/api'

const customers = ref([])
const isLoading = ref(true)
const searchQuery = ref('')
const sortKey = ref('name')
const sortDesc = ref(false)

const fetchCustomers = async () => {
  isLoading.value = true
  try {
    const { data } = await api.get('/customers')
    customers.value = data
  } catch (error) {
    console.error('Failed to load customers', error)
    // Fallback Mock Data for UI presentation
    customers.value = [
      { id: 1, name: 'Alice Smith', email: 'alice@example.com', tickets_count: 5, last_active: '2026-03-31' },
      { id: 2, name: 'Bob Johnson', email: 'bob@example.com', tickets_count: 1, last_active: '2026-03-28' },
      { id: 3, name: 'Carol Williams', email: 'carol@example.com', tickets_count: 12, last_active: '2026-03-30' },
      { id: 4, name: 'David Lee', email: 'david@example.com', tickets_count: 0, last_active: '2026-02-15' },
      { id: 5, name: 'Eve Davis', email: 'eve@example.com', tickets_count: 3, last_active: '2026-03-29' }
    ]
  } finally {
    isLoading.value = false
  }
}

const sortBy = (key) => {
  if (sortKey.value === key) {
    sortDesc.value = !sortDesc.value
  } else {
    sortKey.value = key
    sortDesc.value = false
  }
}

const filteredAndSortedCustomers = computed(() => {
  // Frontend search filter
  let result = customers.value.filter(customer => {
    const term = searchQuery.value.toLowerCase()
    return customer.name.toLowerCase().includes(term) || 
           customer.email.toLowerCase().includes(term)
  })

  // Frontend sort
  result.sort((a, b) => {
    let aVal = a[sortKey.value]
    let bVal = b[sortKey.value]
    
    if (typeof aVal === 'string') aVal = aVal.toLowerCase()
    if (typeof bVal === 'string') bVal = bVal.toLowerCase()

    if (aVal < bVal) return sortDesc.value ? 1 : -1
    if (aVal > bVal) return sortDesc.value ? -1 : 1
    return 0
  })

  return result
})

onMounted(() => {
  fetchCustomers()
})
</script>

<template>
  <div class="container-fluid py-4">
    <!-- Header -->
    <div class="row mb-4 align-items-center g-3">
      <div class="col-md">
        <h2 class="fw-bold mb-0 text-dark">Customers</h2>
        <p class="text-muted mb-0">Manage and view your user base</p>
      </div>
      <div class="col-md-auto">
        <button class="btn btn-primary shadow-sm card-hover">
          <i class="bi bi-person-plus-fill me-2"></i>New Customer
        </button>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="card shadow-sm mb-4">
      <div class="card-body p-3">
        <div class="row g-2">
          <div class="col-md-4">
            <div class="input-group">
              <span class="input-group-text bg-white border-end-0"><i class="bi bi-search text-muted"></i></span>
              <input type="text" class="form-control border-start-0 ps-0" placeholder="Search customers..." v-model="searchQuery">
            </div>
          </div>
          <div class="col-md-8 d-flex justify-content-md-end">
            <button class="btn btn-outline-secondary me-2"><i class="bi bi-cloud-download me-2"></i>Export</button>
            <button class="btn btn-outline-secondary"><i class="bi bi-filter me-2"></i>Filters</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Data Table -->
    <div class="card shadow-sm border-0 overflow-hidden">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light text-muted small text-uppercase">
            <tr>
              <th scope="col" class="py-3 px-4" style="cursor: pointer" @click="sortBy('name')">
                Name <i class="bi" :class="sortKey === 'name' ? (sortDesc ? 'bi-sort-alpha-down-alt text-dark' : 'bi-sort-alpha-down text-dark') : 'bi-arrow-down-up opacity-25'"></i>
              </th>
              <th scope="col" class="py-3 px-4" style="cursor: pointer" @click="sortBy('email')">
                Email <i class="bi" :class="sortKey === 'email' ? (sortDesc ? 'bi-sort-alpha-down-alt text-dark' : 'bi-sort-alpha-down text-dark') : 'bi-arrow-down-up opacity-25'"></i>
              </th>
              <th scope="col" class="py-3 px-4" style="cursor: pointer" @click="sortBy('tickets_count')">
                Tickets <i class="bi" :class="sortKey === 'tickets_count' ? (sortDesc ? 'bi-sort-numeric-down-alt text-dark' : 'bi-sort-numeric-down text-dark') : 'bi-arrow-down-up opacity-25'"></i>
              </th>
              <th scope="col" class="py-3 px-4 text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="4" class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
              </td>
            </tr>
            <tr v-else-if="filteredAndSortedCustomers.length === 0">
              <td colspan="4" class="text-center py-5 text-muted">
                <i class="bi bi-people fs-2 mb-2 d-block text-secondary"></i>
                <p class="mb-0">No customers found.</p>
              </td>
            </tr>
            <tr v-for="customer in filteredAndSortedCustomers" :key="customer.id" v-else>
              <td class="py-3 px-4 fw-medium text-dark">
                <div class="d-flex align-items-center">
                  <img :src="`https://ui-avatars.com/api/?name=${encodeURIComponent(customer.name)}&background=random&color=fff`" width="32" height="32" class="rounded-circle me-3">
                  {{ customer.name }}
                </div>
              </td>
              <td class="py-3 px-4 text-secondary">{{ customer.email }}</td>
              <td class="py-3 px-4">
                <span class="badge bg-light text-dark border">{{ customer.tickets_count }} Tickets</span>
              </td>
              <td class="py-3 px-4 text-end">
                <button class="btn btn-sm btn-light border me-2" title="View Profile"><i class="bi bi-person"></i></button>
                <button class="btn btn-sm btn-light border text-danger" title="Delete"><i class="bi bi-trash"></i></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
th {
  user-select: none;
}
th:hover {
  background-color: #f1f5f9;
}
</style>
