<script setup>
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

const logout = () => {
  authStore.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="d-flex" style="min-height: 100vh;">
    <!-- Sidebar -->
    <div class="glass d-flex flex-column flex-shrink-0 p-3 shadow-sm" style="width: 250px; z-index: 10;">
      <a href="/" class="d-flex align-items-center mb-3 mb-md-0 me-md-auto text-dark text-decoration-none">
        <i class="bi bi-headset fs-4 me-2 text-primary"></i>
        <span class="fs-5 fw-bold text-primary">Support Pilot</span>
      </a>
      <hr>
      <ul class="nav nav-pills flex-column mb-auto gap-2">
        <li class="nav-item">
          <router-link :to="{ name: 'dashboard' }" class="nav-link text-dark d-flex align-items-center sidebar-link" active-class="active bg-primary text-white shadow-sm">
            <i class="bi bi-house-door me-2"></i> Dashboard
          </router-link>
        </li>
        <li>
          <router-link :to="{ name: 'tickets' }" class="nav-link text-dark d-flex align-items-center sidebar-link" active-class="active bg-primary text-white shadow-sm">
            <i class="bi bi-ticket-detailed me-2"></i> Tickets
          </router-link>
        </li>
        <li>
          <router-link :to="{ name: 'customers' }" class="nav-link text-dark d-flex align-items-center sidebar-link" active-class="active bg-primary text-white shadow-sm">
            <i class="bi bi-people me-2"></i> Customers
          </router-link>
        </li>
        <li>
          <router-link :to="{ name: 'knowledge-base' }" class="nav-link text-dark d-flex align-items-center sidebar-link" active-class="active bg-primary text-white shadow-sm">
            <i class="bi bi-book me-2"></i> Knowledge Base
          </router-link>
        </li>
        <li>
          <router-link :to="{ name: 'settings' }" class="nav-link text-dark d-flex align-items-center sidebar-link" active-class="active bg-primary text-white shadow-sm">
            <i class="bi bi-gear me-2"></i> Settings
          </router-link>
        </li>
      </ul>
      <hr>
      <div class="dropdown">
        <a href="#" class="d-flex align-items-center text-dark text-decoration-none dropdown-toggle" id="dropdownUser1" data-bs-toggle="dropdown" aria-expanded="false">
          <img src="https://ui-avatars.com/api/?name=Agent&background=0d9488&color=fff" alt="" width="32" height="32" class="rounded-circle me-2">
          <strong>{{ authStore.user?.name || 'Agent' }}</strong>
        </a>
        <ul class="dropdown-menu dropdown-menu-dark text-small shadow" aria-labelledby="dropdownUser1">
          <li><a class="dropdown-item" href="#">Profile</a></li>
          <li><hr class="dropdown-divider"></li>
          <li><a class="dropdown-item" href="#" @click.prevent="logout">Sign out</a></li>
        </ul>
      </div>
    </div>

    <!-- Main Content wrapper -->
    <div class="w-100 d-flex flex-column">
      <!-- Fixed Top Header -->
      <header class="p-3 bg-white border-bottom shadow-sm d-flex justify-content-between align-items-center" style="z-index: 5;">
        <h5 class="mb-0 fw-semibold text-secondary">{{ authStore.tenant?.name || 'Acme Corp Tenant' }} Workspace</h5>
        <div class="d-flex align-items-center">
          <button class="btn btn-outline-secondary btn-sm position-relative me-3">
             <i class="bi bi-bell"></i>
             <span class="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle">
                <span class="visually-hidden">New alerts</span>
              </span>
          </button>
          <span class="fw-medium text-dark">{{ authStore.user?.name || 'John Doe' }}</span>
        </div>
      </header>

      <!-- Page Content -->
      <main class="flex-grow-1 p-4" style="overflow-y: auto; height: calc(100vh - 65px);">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
.sidebar-link {
  transition: all 0.2s ease;
  border-radius: 0.5rem;
}
.sidebar-link:not(.active):hover {
  background-color: rgba(13, 148, 136, 0.08); /* subtle teal background on hover */
  color: #0d9488 !important; /* switch text to primary */
}

.nav-link.active {
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
}
</style>
