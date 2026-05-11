import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth.jsx'
import { toast } from '../utils/alert.js'

export default function Login(){
  const [email, setEmail] = useState('admin@example.com')
  const [password, setPassword] = useState('password123')
  const [loading, setLoading] = useState(false)
  const auth = useAuth()
  const nav = useNavigate()

  async function submit(e){
    e.preventDefault()
    if (!email || !password) {
      toast.warning('Email dan password harus diisi')
      return
    }

    try {
      setLoading(true)
      const res = await auth.login({ email, password })
      if (res.ok) {
        nav('/dashboard')
      }
    } catch (error) {
      console.error('Login error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen flex items-center justify-center' style={{ background: '#eef2f7' }}>
      <div className='max-w-md w-full bg-black/60 border border-yellow-800 rounded-2xl p-6'>
        <h1 className='text-2xl font-bold text-yellow-300 mb-2'>Sign in</h1>
        <form onSubmit={submit} className='space-y-3'>
          <div>
            <label className='text-sm text-yellow-200'>Email</label>
            <input 
              type='email'
              value={email} 
              onChange={e=>setEmail(e.target.value)} 
              disabled={loading}
              className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50' 
            />
          </div>
          <div>
            <label className='text-sm text-yellow-200'>Password</label>
            <input 
              type='password' 
              value={password} 
              onChange={e=>setPassword(e.target.value)} 
              disabled={loading}
              className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50' 
            />
          </div>
          <div className='pt-2'>
            <button 
              disabled={loading}
              className='w-full py-2 rounded-md bg-yellow-400 text-black font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-yellow-500 transition'
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
