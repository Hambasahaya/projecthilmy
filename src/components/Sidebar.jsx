import React from 'react'
import { NavLink } from 'react-router-dom'
import { Home, Box, FileText, List, Users } from 'lucide-react'
import { useAuth } from '../context/auth.jsx'

export default function Sidebar(){
  const { user } = useAuth()
  const link = ({ isActive }) => 'flex items-center gap-3 py-2 px-3 rounded-lg ' + (isActive ? 'bg-yellow-500 text-black font-semibold' : 'text-yellow-300 hover:bg-yellow-900/20')
  return (
    <aside className='w-72 p-6 hidden lg:block' style={{background:'linear-gradient(0deg, rgba(255,214,0,0.02), transparent)'}}>
      <div className='mb-6'>
        <div className='text-2xl font-bold text-yellow-400'>Event Admin</div>
        <div className='text-sm text-yellow-300'>Manage orders & inventory</div>
      </div>
      <nav className='space-y-2'>
        <NavLink to='/dashboard' className={link}><Home className='w-4 h-4'/> Dashboard</NavLink>
        <NavLink to='/orders' className={link}><List className='w-4 h-4'/> Orders</NavLink>
        <NavLink to='/products' className={link}><Box className='w-4 h-4'/> Products</NavLink>
        <NavLink to='/salary-slips' className={link}><FileText className='w-4 h-4'/> Slip Gaji</NavLink>
        <NavLink to='/users' className={link}><Users className='w-4 h-4'/> Users</NavLink>
      </nav>
      <div className='mt-6 text-sm text-yellow-300'>Logged in as <div className='font-medium text-yellow-100'>{user?.name}</div></div>
    </aside>
)
}
