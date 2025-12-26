import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from '../api/axios'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const username = ref<string | null>(localStorage.getItem('username'))
  const userId = ref<number | null>(localStorage.getItem('userId') ? parseInt(localStorage.getItem('userId') || '') : null)

  const isAuthenticated = ref(!!token.value)

  const login = async (userName: string, password: string) => {
    try {
      const response = await axios.post('/login/', {
        username: userName,
        password
      })
      
      // Save token and user info
      token.value = response.data.token
      username.value = response.data.username
      userId.value = response.data.user_id
      
      // Store in localStorage
      if (token.value) {
        localStorage.setItem('token', token.value)
      }
      if (username.value) {
        localStorage.setItem('username', username.value)
      }
      if (userId.value !== null) {
        localStorage.setItem('userId', userId.value.toString())
      }
      
      // Update axios headers for authenticated requests
      if (token.value) {
        axios.defaults.headers.common['Authorization'] = `Token ${token.value}`
      }
      
      isAuthenticated.value = true
      
      return { success: true }
    } catch (error: any) {
      console.error('Login failed:', error)
      return { 
        success: false, 
        message: error.response?.data?.error || '登录失败，请检查用户名和密码'
      }
    }
  }

  const logout = () => {
    // Clear token and user info
    token.value = null
    username.value = null
    userId.value = null
    
    // Remove from localStorage
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    localStorage.removeItem('userId')
    
    // Remove auth header from axios
    delete axios.defaults.headers.common['Authorization']
    
    isAuthenticated.value = false
  }

  // Initialize axios headers if token exists
  if (token.value) {
    axios.defaults.headers.common['Authorization'] = `Token ${token.value}`
  }

  return {
    token,
    username,
    userId,
    isAuthenticated,
    login,
    logout
  }
})