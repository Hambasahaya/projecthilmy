import React from 'react'
import Sidebar from './Sidebar.jsx'
import Topbar from './Topbar.jsx'

export default function MainLayout({ children }){
  return (
    <div className='min-h-screen flex'>
      <Sidebar />
      <div className='flex-1 flex flex-col min-h-screen'>
        <Topbar />
        <main className='p-6 flex-1'>{children}</main>
      </div>
    </div>
  )
}
