import React, { useState } from 'react'
import { useData } from '../context/data.jsx'
import { toast, confirm, handleApiError } from '../utils/alert.js'
import { Download, Edit2, Trash2, Plus } from 'lucide-react'

export default function Products(){
  const { products, addProduct, updateProduct, deleteProduct, loading } = useData()
  const [form, setForm] = useState({ name: '', price: 0, stock: 0 })
  const [editing, setEditing] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function submit(e){
    e.preventDefault()
    if (!form.name || form.price < 0 || form.stock < 0) {
      toast.warning('Semua field harus diisi dengan benar')
      return
    }

    try {
      setSubmitting(true)
      const data = {
        name: form.name,
        price: Number(form.price),
        stock: Number(form.stock)
      }

      if (editing) {
        await updateProduct(editing, data)
        toast.success('Produk berhasil diperbarui', 'Sukses')
        setEditing(null)
      } else {
        await addProduct(data)
        toast.success('Produk berhasil ditambahkan', 'Sukses')
      }
      
      setForm({ name: '', price: 0, stock: 0 })
    } catch (error) {
      handleApiError(error)
    } finally {
      setSubmitting(false)
    }
  }

  function startEdit(p){
    setEditing(p.id)
    setForm({ name: p.name, price: p.price, stock: p.stock })
  }

  function cancelEdit(){
    setEditing(null)
    setForm({ name: '', price: 0, stock: 0 })
  }

  async function handleDelete(id){
    const result = await confirm.delete('Yakin hapus produk ini? Stok akan kembali ke sistem.')
    if (result.isConfirmed) {
      try {
        await deleteProduct(id)
        toast.success('Produk berhasil dihapus', 'Sukses')
      } catch (error) {
        handleApiError(error)
      }
    }
  }

  return (
    <div>
      <div className='flex items-center justify-between mb-6'>
        <h1 className='text-2xl font-semibold text-yellow-300'>Produk</h1>
        <button className='bg-yellow-400 text-black px-4 py-2 rounded-lg hover:bg-yellow-500 transition flex items-center gap-2 font-semibold'>
          <Plus size={18} /> Export
        </button>
      </div>

      <div className='bg-black/60 border border-yellow-700 rounded-2xl p-6 mb-6'>
        <h2 className='text-lg font-semibold text-yellow-300 mb-4'>
          {editing ? 'Edit Produk' : 'Tambah Produk Baru'}
        </h2>
        <form onSubmit={submit} className='grid grid-cols-1 md:grid-cols-4 gap-4'>
          <div>
            <label className='text-sm text-yellow-200 block mb-2'>Nama Produk</label>
            <input 
              required 
              value={form.name} 
              onChange={e => setForm({...form, name: e.target.value})} 
              disabled={submitting}
              className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50'
              placeholder='Masukkan nama produk'
            />
          </div>

          <div>
            <label className='text-sm text-yellow-200 block mb-2'>Harga</label>
            <input 
              type='number' 
              min='0' 
              value={form.price} 
              onChange={e => setForm({...form, price: e.target.value})} 
              disabled={submitting}
              className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50'
              placeholder='0'
            />
          </div>

          <div>
            <label className='text-sm text-yellow-200 block mb-2'>Stok</label>
            <input 
              type='number' 
              min='0' 
              value={form.stock} 
              onChange={e => setForm({...form, stock: e.target.value})} 
              disabled={submitting}
              className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50'
              placeholder='0'
            />
          </div>

          <div className='flex gap-2 items-end'>
            <button 
              type='submit'
              disabled={submitting}
              className='bg-yellow-400 text-black rounded-md px-4 py-2 font-semibold hover:bg-yellow-500 transition disabled:opacity-50 disabled:cursor-not-allowed flex-1'
            >
              {submitting ? 'Menyimpan...' : editing ? 'Simpan' : 'Tambah'}
            </button>
            {editing && (
              <button 
                type='button' 
                onClick={cancelEdit} 
                disabled={submitting}
                className='bg-gray-600 text-white rounded-md px-4 py-2 hover:bg-gray-700 transition disabled:opacity-50'
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      {loading ? (
        <div className='text-center py-12 text-yellow-300'>Loading produk...</div>
      ) : products.length === 0 ? (
        <div className='text-center py-12 text-yellow-600'>
          Belum ada produk
        </div>
      ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
          {products.map(p => (
            <div key={p.id} className='bg-black/60 border border-yellow-700 rounded-2xl p-5 hover:border-yellow-500 transition'>
              <div className='flex justify-between items-start mb-2'>
                <div className='text-xs text-yellow-600'>ID: {p.id}</div>
                {p.stock <= 5 && (
                  <span className='bg-red-900/30 text-red-300 text-xs px-2 py-1 rounded'>
                    Stok Rendah
                  </span>
                )}
              </div>
              
              <div className='mt-3 font-semibold text-yellow-100 text-lg'>{p.name}</div>
              
              <div className='mt-3 space-y-1'>
                <div className='text-yellow-200'>
                  <span className='text-sm text-yellow-600'>Harga:</span>
                  <div className='text-lg font-semibold text-yellow-100'>Rp {Number(p.price).toLocaleString()}</div>
                </div>
                <div className='text-yellow-200'>
                  <span className='text-sm text-yellow-600'>Stok:</span>
                  <div className='text-lg font-semibold text-yellow-100'>{p.stock} unit</div>
                </div>
              </div>
              
              <div className='mt-5 flex gap-2'>
                <button 
                  onClick={() => startEdit(p)} 
                  className='flex-1 bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 rounded-md py-2 px-3 transition flex items-center justify-center gap-2 text-sm'
                >
                  <Edit2 size={16} /> Edit
                </button>
                <button 
                  onClick={() => handleDelete(p.id)} 
                  className='flex-1 bg-red-600/30 hover:bg-red-600/50 text-red-300 rounded-md py-2 px-3 transition flex items-center justify-center gap-2 text-sm'
                >
                  <Trash2 size={16} /> Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
