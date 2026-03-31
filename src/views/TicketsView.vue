<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../services/api'

const route = useRoute()
const router = useRouter()

const tickets = ref([])
const selectedTicket = ref(null)
const isLoadingTickets = ref(true)
const isLoadingDetail = ref(false)

const fetchTickets = async () => {
  isLoadingTickets.value = true
  try {
    const { data } = await api.get('/tickets')
    tickets.value = data
  } catch (error) {
    console.error('Failed to load tickets', error)
    // Fallback Mock Data for UI presentation
    tickets.value = [
      { id: 1, subject: 'Login issue on mobile app', status: 'Open', created_at: '2026-03-31T10:00:00', customer: { name: 'Alice Smith', email: 'alice@example.com' } },
      { id: 2, subject: 'Billing discrepancy for March invoice', status: 'Escalated', created_at: '2026-03-30T14:30:00', customer: { name: 'Bob Johnson', email: 'bob@example.com' } },
      { id: 3, subject: 'How to export reports?', status: 'Closed', created_at: '2026-03-29T09:15:00', customer: { name: 'Carol Williams', email: 'carol@example.com' } }
    ]
  } finally {
    isLoadingTickets.value = false
  }
}

const fetchTicketDetail = async (id) => {
  isLoadingDetail.value = true
  try {
    const { data } = await api.get(`/tickets/${id}`)
    selectedTicket.value = data
  } catch (error) {
    console.error(`Failed to load ticket ${id}`, error)
    // Fallback Mock Data
    const baseTicket = tickets.value.find(t => t.id === Number(id)) || tickets.value[0]
    selectedTicket.value = {
      ...baseTicket,
      messages: [
        { id: 101, sender_type: 'customer', content: 'Hi, I cannot access my account on the iOS app. It keeps crashing.', created_at: '2026-03-31T10:05:00' },
        { id: 102, sender_type: 'agent', content: 'Hello Alice! I am sorry to hear that. Have you tried updating to the latest version (v2.4.1) released this morning?', created_at: '2026-03-31T10:10:00' },
        { id: 103, sender_type: 'customer', content: 'Ah, I just updated and it works now. Thanks!', created_at: '2026-03-31T10:15:00' }
      ]
    }
  } finally {
    isLoadingDetail.value = false
  }
}

const selectTicket = (id) => {
  router.push({ name: 'ticket-detail', params: { id } })
}

const getStatusBadgeClass = (status) => {
  switch (status.toLowerCase()) {
    case 'open': return 'bg-success'
    case 'escalated': return 'bg-danger'
    case 'closed': return 'bg-secondary'
    default: return 'bg-primary'
  }
}

const formatDate = (dateString) => {
  const options = { hour: 'numeric', minute: '2-digit', month: 'short', day: 'numeric' }
  return new Date(dateString).toLocaleDateString(undefined, options)
}

onMounted(() => {
  fetchTickets().then(() => {
    if (route.params.id) {
      fetchTicketDetail(route.params.id)
    }
  })
})

watch(() => route.params.id, (newId) => {
  if (newId) {
    fetchTicketDetail(newId)
  } else {
    selectedTicket.value = null
  }
})
</script>

<template>
  <div class="container-fluid h-100 p-0">
    <div class="row h-100 g-0">
      
      <!-- Sidebar List -->
      <div class="col-md-4 col-lg-3 border-end bg-white d-flex flex-column h-100 shadow-sm" style="z-index: 2;">
        <div class="p-3 border-bottom d-flex justify-content-between align-items-center">
          <h5 class="mb-0 fw-bold">Inbox</h5>
          <button class="btn btn-sm btn-light border" title="Filter"><i class="bi bi-funnel"></i></button>
        </div>
        
        <div class="flex-grow-1 overflow-auto bg-light">
          <div v-if="isLoadingTickets" class="p-4 text-center">
             <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
             </div>
          </div>
          <div v-else-if="tickets.length === 0" class="p-4 text-center text-muted col">
            <i class="bi bi-inbox fs-2"></i>
            <p class="mt-2">No tickets available.</p>
          </div>
          <div class="list-group list-group-flush" v-else>
            <button 
              v-for="ticket in tickets" :key="ticket.id"
              class="list-group-item list-group-item-action p-3 ticket-item border-bottom"
              :class="{ 'active bg-primary bg-opacity-10 border-primary': route.params.id == ticket.id }"
              @click="selectTicket(ticket.id)"
            >
              <div class="d-flex w-100 justify-content-between align-items-center mb-1">
                <h6 class="mb-0 text-truncate fw-semibold" style="max-width: 75%;">{{ ticket.customer?.name }}</h6>
                <small class="text-muted" style="font-size: 0.75rem;">{{ formatDate(ticket.created_at) }}</small>
              </div>
              <p class="mb-2 text-truncate small text-secondary">{{ ticket.subject }}</p>
              <span class="badge rounded-pill" :class="getStatusBadgeClass(ticket.status)">{{ ticket.status }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Detail Pane -->
      <div class="col-md-8 col-lg-9 d-flex flex-column h-100 bg-white">
        <div v-if="!selectedTicket && !isLoadingDetail" class="m-auto text-center text-muted">
          <i class="bi bi-chat-left-dots fs-1 mb-3 d-block text-secondary opacity-50"></i>
          <h4>Select a ticket</h4>
          <p>Choose a ticket from the left sidebar to view details</p>
        </div>
        
        <div v-else-if="isLoadingDetail" class="m-auto text-center">
           <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading details...</span>
           </div>
        </div>

        <template v-else>
          <!-- Chat Header -->
          <div class="p-3 border-bottom d-flex justify-content-between align-items-center bg-light shadow-sm" style="z-index: 1;">
            <div>
              <h5 class="mb-1 fw-bold">{{ selectedTicket.subject }}</h5>
              <div class="small text-muted d-flex align-items-center">
                <i class="bi bi-person-circle me-1"></i> {{ selectedTicket.customer?.name }} ({{ selectedTicket.customer?.email }})
              </div>
            </div>
            <div>
              <button class="btn btn-outline-secondary btn-sm me-2"><i class="bi bi-three-dots"></i></button>
              <button class="btn btn-success btn-sm shadow-sm"><i class="bi bi-check-lg me-1"></i>Resolve</button>
            </div>
          </div>

          <!-- Chat Messages Area -->
          <div class="flex-grow-1 p-4 overflow-auto bg-white chat-container">
             <div 
               v-for="msg in selectedTicket.messages" 
               :key="msg.id" 
               class="chat-bubble shadow-sm"
               :class="msg.sender_type === 'customer' ? 'customer' : 'agent'"
             >
               <div class="message-content fw-medium">{{ msg.content }}</div>
               <span class="timestamp">{{ formatDate(msg.created_at) }}</span>
             </div>
          </div>
          
          <!-- Reply Input -->
          <div class="p-3 border-top bg-light">
             <div class="input-group dropup shadow-sm rounded">
               <button class="btn btn-outline-secondary dropdown-toggle border-end-0 bg-white" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                 <i class="bi bi-stars text-primary"></i> AI
               </button>
               <ul class="dropdown-menu shadow">
                 <li><a class="dropdown-item" href="#">Draft with AI</a></li>
                 <li><a class="dropdown-item" href="#">Summarize Ticket</a></li>
               </ul>
               <input type="text" class="form-control border-start-0 py-2" placeholder="Type your reply...">
               <button class="btn btn-primary px-4" type="button"><i class="bi bi-send-fill mt-1 d-inline-block"></i> Send</button>
             </div>
          </div>
        </template>
      </div>

    </div>
  </div>
</template>

<style scoped>
.ticket-item {
  transition: all 0.2s ease;
  cursor: pointer;
}
.ticket-item:hover {
  background-color: #f8fafc;
}
</style>
