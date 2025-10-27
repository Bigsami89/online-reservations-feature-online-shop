import axios from 'axios'
import { useAuthStore } from '@/stores/authStore' // path as needed

const baseURL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'

const Api = axios.create({
  baseURL, // Change to your API base URL
})

// Request interceptor to add auth token
Api.interceptors.request.use(
  (config) => {
    // Always get latest store instance (works outside setup with Pinia v2+)
    const { user } = useAuthStore()
    const token = user?.token
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

export default Api
