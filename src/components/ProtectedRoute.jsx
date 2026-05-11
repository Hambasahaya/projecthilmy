// src/components/ProtectedRoute.jsx
import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/auth.jsx'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center' style={{ background: '#eef2f7' }}>
        <div className='text-yellow-300 text-center'>
          <div className='text-2xl font-semibold mb-2'>Loading...</div>
          <div className='text-yellow-600'>Mengecek autentikasi</div>
        </div>
      </div>
    )
  }
  
  if (!user) return <Navigate to="/login" replace />
  return children
}
