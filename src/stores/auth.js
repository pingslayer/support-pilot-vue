import { defineStore } from 'pinia';
import api from '../services/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    tenant: JSON.parse(localStorage.getItem('tenant')) || null,
    accessToken: localStorage.getItem('access_token') || null,
  }),
  getters: {
    isAuthenticated: (state) => !!state.accessToken,
  },
  actions: {
    async login(credentials) {
      const { data } = await api.post('/login', credentials);
      this.setAuthData(data);
    },
    async register(userData) {
      const { data } = await api.post('/register', userData);
      this.setAuthData(data);
    },
    async fetchUser() {
      try {
        const { data } = await api.get('/user');
        this.user = data;
        this.tenant = data.tenant;
        localStorage.setItem('user', JSON.stringify(data));
        localStorage.setItem('tenant', JSON.stringify(data.tenant));
      } catch (error) {
        this.logout();
      }
    },
    setAuthData(data) {
      this.accessToken = data.access_token;
      this.user = data.user;
      this.tenant = data.tenant;
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('tenant', JSON.stringify(data.tenant));
    },
    logout() {
      this.accessToken = null;
      this.user = null;
      this.tenant = null;
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      localStorage.removeItem('tenant');
    }
  }
});
