import React, { createContext, useContext, useState } from 'react'
const ToastContext = createContext()
export function useToast(){ return useContext(ToastContext) }

export function ToastProvider({ children }){
  const [toasts, setToasts] = useState([])
  function show(message, type='info', ms=3000){
    const id = Date.now().toString()
    setToasts(t=>[...t, { id, message, type }])
    setTimeout(()=> setToasts(t=>t.filter(x=>x.id!==id)), ms)
  }
  const getToastClass = (type) => {
    const baseClass = 'px-4 py-2 rounded-md shadow-md'
    const typeClass = {
      'error': 'bg-red-500 text-white',
      'success': 'bg-green-500 text-white',
      'warning': 'bg-orange-500 text-white',
      'info': 'bg-blue-500 text-white'
    }
    return baseClass + ' ' + (typeClass[type] || 'bg-yellow-400 text-black')
  }

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className='fixed bottom-6 right-6 flex flex-col gap-2 z-50'>
        {toasts.map(t=>(
          <div key={t.id} className={getToastClass(t.type)}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
