import React, { createContext, useContext, useEffect, useState } from 'react'
import { authAPI } from '../utils/api.js'
import { toast, handleApiError } from '../utils/alert.js'

const AuthContext = createContext()
export function useAuth(){ return useContext(AuthContext) }

export function AuthProvider({ children }){
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Check if user is already logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('token')
        
        if (token) {
          const response = await authAPI.getCurrentUser()
          const userData = response.data.user
          localStorage.setItem('user', JSON.stringify(userData))
          setUser(userData)
        }
      } catch (error) {
        console.error('Auth check error:', error)
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      } finally {
        setLoading(false)
      }
    }
    
    checkAuth()
  }, [])

  async function login({ email, password }){
    try {
      setLoading(true)
      const response = await authAPI.login(email, password)
      
      if (response.data.ok) {
        const userData = response.data.user
        localStorage.setItem('token', response.data.token)
        localStorage.setItem('user', JSON.stringify(userData))
        setUser(userData)
        toast.success('Berhasil login!', 'Selamat Datang')
        return { ok: true }
      }
      
      return { ok: false, message: 'Login gagal' }
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Email atau password salah'
      handleApiError({ ...error, response: { ...error.response, data: { message: errorMsg } } })
      return { ok: false, message: errorMsg }
    } finally {
      setLoading(false)
    }
  }

  async function logout(){
    try {
      setLoading(true)
      if (localStorage.getItem('token')) {
        await authAPI.logout()
      }
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      setUser(null)
      toast.success('Berhasil logout', 'Sampai Jumpa')
    } catch (error) {
      // Still logout even if API fails
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  return <AuthContext.Provider value={{ user, login, logout, loading }}>{children}</AuthContext.Provider>
}
