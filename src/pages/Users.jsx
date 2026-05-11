import React, { useState } from 'react'
import { useData } from '../context/data.jsx'
import { useAuth } from '../context/auth.jsx'
import { toast, confirm, handleApiError } from '../utils/alert.js'
import { Edit2, Trash2 } from 'lucide-react'

export default function Users(){
  const { users, addUser, updateUser, deleteUser, checkEmail, loading } = useData()
  const { user: currentUser } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', role: 'staff', password: '' })
  const [editing, setEditing] = useState(null)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  async function submit(e){
    e.preventDefault()
    const newErrors = {}
    
    if (!form.name.trim()) newErrors.name = 'Nama diperlukan'
    if (!form.email.trim()) newErrors.email = 'Email diperlukan'
    if (!editing && !form.password) newErrors.password = 'Password diperlukan'
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      toast.warning('Periksa kembali form Anda')
      return
    }

    try {
      setSubmitting(true)
      const emailAvailable = await checkEmail(form.email, editing)

      if (!emailAvailable) {
        setErrors({ email: 'Email sudah terdaftar' })
        toast.warning('Email sudah terdaftar')
        return
      }
      
      if (editing) {
        const updateData = {
          name: form.name,
          email: form.email,
          role: form.role
        }
        if (form.password) {
          updateData.password = form.password
        }
        await updateUser(editing, updateData)
        toast.success('User berhasil diperbarui', 'Sukses')
        setEditing(null)
      } else {
        await addUser({
          name: form.name,
          email: form.email,
          role: form.role,
          password: form.password
        })
        toast.success('User berhasil ditambahkan', 'Sukses')
      }
      
      setForm({ name: '', email: '', role: 'staff', password: '' })
      setErrors({})
    } catch (error) {
      handleApiError(error)
    } finally {
      setSubmitting(false)
    }
  }

  function startEdit(u){
    setEditing(u.id)
    setForm({ name: u.name, email: u.email, role: u.role, password: '' })
    setErrors({})
  }

  function cancelEdit(){
    setEditing(null)
    setForm({ name: '', email: '', role: 'staff', password: '' })
    setErrors({})
  }

  async function handleDelete(id){
    if (currentUser?.id === id) {
      toast.warning('Tidak bisa menghapus user yang sedang login')
      return
    }

    const result = await confirm.delete('Yakin hapus user ini?')
    if (result.isConfirmed) {
      try {
        await deleteUser(id)
        toast.success('User berhasil dihapus', 'Sukses')
      } catch (error) {
        handleApiError(error)
      }
    }
  }

  return (
    <div>
      <div className='flex items-center justify-between mb-6'>
        <h1 className='text-2xl font-semibold text-yellow-300'>User Management</h1>
      </div>

      <div className='bg-black/60 border border-yellow-700 rounded-2xl p-6 mb-6'>
        <h2 className='text-lg font-semibold text-yellow-300 mb-4'>
          {editing ? 'Edit User' : 'Tambah User Baru'}
        </h2>
        <form onSubmit={submit} className='grid grid-cols-1 md:grid-cols-4 gap-4'>
          <div>
            <label className='text-sm text-yellow-200 block mb-2'>Nama</label>
            <input 
              required 
              value={form.name} 
              onChange={e => setForm({...form, name: e.target.value})} 
              disabled={submitting}
              className={'w-full border rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50 ' + (errors.name ? 'border-red-500' : 'border-yellow-700')}
              placeholder='Nama lengkap'
            />
            {errors.name && <span className='text-xs text-red-400 mt-1'>{errors.name}</span>}
          </div>

          <div>
            <label className='text-sm text-yellow-200 block mb-2'>Email</label>
            <input 
              type='email' 
              required 
              value={form.email} 
              onChange={e => setForm({...form, email: e.target.value})} 
              disabled={submitting}
              className={'w-full border rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50 ' + (errors.email ? 'border-red-500' : 'border-yellow-700')}
              placeholder='email@example.com'
            />
            {errors.email && <span className='text-xs text-red-400 mt-1'>{errors.email}</span>}
          </div>

          <div>
            <label className='text-sm text-yellow-200 block mb-2'>Role</label>
            <select 
              value={form.role} 
              onChange={e => setForm({...form, role: e.target.value})} 
              disabled={submitting}
              className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50'
            >
              <option value='admin'>Admin</option>
              <option value='staff'>Staff</option>
            </select>
          </div>

          <div>
            <label className='text-sm text-yellow-200 block mb-2'>
              {editing ? 'Password (Kosongi jika tidak diubah)' : 'Password'}
            </label>
            <input 
              type='password' 
              required={!editing}
              value={form.password} 
              onChange={e => setForm({...form, password: e.target.value})} 
              disabled={submitting}
              className={'w-full border rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50 ' + (errors.password ? 'border-red-500' : 'border-yellow-700')}
              placeholder='●●●●●●●●'
            />
            {errors.password && <span className='text-xs text-red-400 mt-1'>{errors.password}</span>}
          </div>

          <div className='md:col-span-4 flex gap-2 items-end'>
            <button 
              type='submit'
              disabled={submitting}
              className='bg-yellow-400 text-black rounded-md px-6 py-2 font-semibold hover:bg-yellow-500 transition disabled:opacity-50 disabled:cursor-not-allowed flex-1'
            >
              {submitting ? 'Menyimpan...' : editing ? 'Simpan User' : 'Tambah User'}
            </button>
            {editing && (
              <button 
                type='button' 
                onClick={cancelEdit}
                disabled={submitting}
                className='bg-gray-600 text-white rounded-md px-6 py-2 hover:bg-gray-700 transition disabled:opacity-50'
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      {loading ? (
        <div className='text-center py-12 text-yellow-300'>Loading users...</div>
      ) : users.length === 0 ? (
        <div className='text-center py-12 text-yellow-600'>
          Belum ada user
        </div>
      ) : (
        <div className='bg-black/60 border border-yellow-700 rounded-2xl p-6 overflow-x-auto'>
          <h2 className='text-lg font-semibold text-yellow-300 mb-4'>Daftar User</h2>
          <table className='w-full text-sm'>
            <thead className='text-yellow-300'>
              <tr className='border-b border-yellow-700'>
                <th className='text-left py-3 px-3'>ID</th>
                <th className='text-left py-3 px-3'>Nama</th>
                <th className='text-left py-3 px-3'>Email</th>
                <th className='text-left py-3 px-3'>Role</th>
                <th className='text-right py-3 px-3'>Aksi</th>
              </tr>
            </thead>
            <tbody className='text-yellow-200'>
              {users.map(u => (
                <tr key={u.id} className='border-b border-yellow-900/30 hover:bg-black/20 transition'>
                  <td className='py-3 px-3 text-yellow-600'>{u.id}</td>
                  <td className='py-3 px-3 font-medium'>
                    {u.name}
                    {currentUser?.id === u.id && (
                      <span className='ml-2 text-xs bg-yellow-900/30 text-yellow-300 px-2 py-0.5 rounded'>
                        (You)
                      </span>
                    )}
                  </td>
                  <td className='py-3 px-3 text-yellow-300'>{u.email}</td>
                  <td className='py-3 px-3'>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      u.role === 'admin' 
                        ? 'bg-red-900/30 text-red-300'
                        : 'bg-blue-900/30 text-blue-300'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className='py-3 px-3 text-right space-x-2'>
                    <button 
                      onClick={() => startEdit(u)}
                      className='inline-flex items-center gap-1 text-blue-300 hover:text-blue-200 transition'
                    >
                      <Edit2 size={16} /> Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(u.id)}
                      disabled={currentUser?.id === u.id}
                      className='inline-flex items-center gap-1 text-red-400 hover:text-red-300 transition disabled:opacity-50 disabled:cursor-not-allowed'
                    >
                      <Trash2 size={16} /> Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
