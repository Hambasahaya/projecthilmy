import React, { useState } from 'react'
import { Menu, LogOut } from 'lucide-react'
import { useAuth } from '../context/auth.jsx'
import { useNavigate } from 'react-router-dom'
import { confirm } from '../utils/alert.js'

export default function Topbar(){
  const { user, logout } = useAuth()
  const nav = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  async function doLogout(){
    const result = await confirm.custom({
      title: 'Logout',
      message: 'Apakah Anda yakin ingin keluar?',
      confirmButtonText: 'Ya, Logout',
      cancelButtonText: 'Batal'
    })

    if (result.isConfirmed) {
      try {
        setLoggingOut(true)
        await logout()
        nav('/login')
      } catch (error) {
        console.error('Logout error:', error)
      } finally {
        setLoggingOut(false)
      }
    }
  }

  return (
    <header className='flex items-center justify-between p-4 border-b border-yellow-900/40 bg-black/40'>
      <div className='flex items-center gap-3'>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
          className='lg:hidden p-2 rounded-md hover:bg-yellow-900/20 transition'
        >
          <Menu className='w-5 h-5 text-yellow-300'/>
        </button>
        <div className='text-lg font-bold text-yellow-300'>Admin Panel</div>
      </div>

      <div className='flex items-center gap-4'>
        {user ? (
          <div className='flex items-center gap-4'>
            <div className='text-right'>
              <div className='text-sm font-semibold text-yellow-100'>{user.name}</div>
              <div className='text-xs text-yellow-600 capitalize'>{user.role}</div>
            </div>
            <div className='w-px h-6 bg-yellow-900/40'></div>
            <button 
              onClick={doLogout}
              disabled={loggingOut}
              className='flex items-center gap-2 px-3 py-2 rounded-md bg-yellow-900/20 hover:bg-yellow-900/40 text-yellow-300 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm'
            >
              <LogOut size={16} />
              {loggingOut ? 'Logging out...' : 'Logout'}
            </button>
          </div>
        ) : null}
      </div>
    </header>
  )
}
