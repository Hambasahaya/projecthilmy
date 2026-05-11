import React, { useState } from 'react'
import { useData } from '../context/data.jsx'
import { toast, confirm, handleApiError } from '../utils/alert.js'
import { Link } from 'react-router-dom'
import { Trash2, Eye } from 'lucide-react'

export default function Orders() {
  const { orders, products, addOrder, deleteOrder, loading } = useData()
  const [form, setForm] = useState({ customer: '', items: [], total: 0, date: '', status: 'Pending' })
  const [item, setItem] = useState({ productId: '', qty: 1 })
  const [submitting, setSubmitting] = useState(false)

  function addItem() {
    const p = products.find(x => String(x.id) === String(item.productId))
    if (!p) {
      toast.warning('Pilih produk terlebih dahulu')
      return
    }
    
    if (item.qty > p.stock) {
      toast.warning(`Stok hanya tersedia ${p.stock} unit`)
      return
    }

    const newItem = { 
      productId: Number(p.id), 
      name: p.name, 
      qty: Number(item.qty), 
      price: Number(p.price) 
    }

    setForm(f => ({
      ...f,
      items: [...f.items, newItem],
      total: (f.total || 0) + (newItem.qty * newItem.price)
    }))

    setItem({ productId: '', qty: 1 })
  }

  function removeItem(index) {
    setForm(f => {
      const removed = f.items[index]
      return {
        ...f,
        items: f.items.filter((_, i) => i !== index),
        total: f.total - (removed.qty * removed.price)
      }
    })
  }

  async function submit(e) {
    e.preventDefault()
    
    if (!form.customer.trim()) {
      toast.warning('Nama customer harus diisi')
      return
    }
    
    if (form.items.length === 0) {
      toast.warning('Tambahkan minimal 1 item')
      return
    }

    try {
      setSubmitting(true)
      
      const orderData = {
        customer: form.customer,
        items: form.items.map(it => ({
          productId: it.productId,
          qty: it.qty,
          price: it.price
        })),
        date: form.date || new Date().toISOString().slice(0, 10),
        status: form.status
      }

      await addOrder(orderData)
      toast.success('Order berhasil dibuat', 'Sukses')
      setForm({ customer: '', items: [], total: 0, date: '', status: 'Pending' })
    } catch (error) {
      handleApiError(error)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id) {
    const result = await confirm.delete('Yakin hapus order ini? Stok akan dikembalikan.')
    if (result.isConfirmed) {
      try {
        await deleteOrder(id)
        toast.success('Order berhasil dihapus', 'Sukses')
      } catch (error) {
        handleApiError(error)
      }
    }
  }

  return (
    <div>
      <div className='flex items-center justify-between mb-6'>
        <h1 className='text-2xl font-semibold text-yellow-300'>Order</h1>
      </div>

      <div className='bg-black/60 border border-yellow-700 rounded-2xl p-6 mb-6'>
        <h2 className='text-lg font-semibold text-yellow-300 mb-4'>Buat Order Baru</h2>
        <form onSubmit={submit} className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div>
              <label className='text-sm text-yellow-200 block mb-2'>Nama Customer</label>
              <input 
                required 
                value={form.customer} 
                onChange={e => setForm({...form, customer: e.target.value})} 
                disabled={submitting}
                className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50'
                placeholder='Masukkan nama customer'
              />
            </div>

            <div>
              <label className='text-sm text-yellow-200 block mb-2'>Tanggal Order</label>
              <input 
                type='date' 
                value={form.date} 
                onChange={e => setForm({...form, date: e.target.value})} 
                disabled={submitting}
                className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50'
              />
            </div>

            <div>
              <label className='text-sm text-yellow-200 block mb-2'>Status</label>
              <select 
                value={form.status} 
                onChange={e => setForm({...form, status: e.target.value})} 
                disabled={submitting}
                className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50'
              >
                <option value='Pending'>Pending</option>
                <option value='Confirmed'>Confirmed</option>
                <option value='Completed'>Completed</option>
                <option value='Cancelled'>Cancelled</option>
              </select>
            </div>
          </div>

          <div className='border-t border-yellow-700 pt-4'>
            <h3 className='text-sm font-semibold text-yellow-300 mb-3'>Tambah Item</h3>
            <div className='flex gap-2'>
              <select 
                value={item.productId} 
                onChange={e => setItem({...item, productId: e.target.value})} 
                disabled={submitting}
                className='flex-1 border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50'
              >
                <option value=''>-- Pilih Produk --</option>
                {products.map(p => 
                  <option key={p.id} value={p.id}>
                    {p.name} (Stok: {p.stock})
                  </option>
                )}
              </select>

              <input 
                type='number' 
                min='1' 
                value={item.qty} 
                onChange={e => setItem({...item, qty: Number(e.target.value)})} 
                disabled={submitting}
                className='w-20 border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50'
              />

              <button 
                type='button' 
                onClick={addItem}
                disabled={submitting || !item.productId}
                className='bg-blue-600 hover:bg-blue-700 text-white rounded px-4 py-2 font-semibold disabled:opacity-50'
              >
                Tambah
              </button>
            </div>
          </div>

          {form.items.length > 0 && (
            <div className='border border-yellow-700/30 rounded-md p-4 bg-black/20'>
              <h3 className='text-sm font-semibold text-yellow-300 mb-3'>Item dalam Order</h3>
              <div className='space-y-2'>
                {form.items.map((it, i) => (
                  <div key={i} className='flex items-center justify-between text-sm text-yellow-200 p-2 bg-black/40 rounded'>
                    <div>
                      {it.name} x {it.qty} @ Rp {Number(it.price).toLocaleString()}
                      <div className='text-xs text-yellow-600'>
                        Subtotal: Rp {(it.qty * it.price).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type='button'
                      onClick={() => removeItem(i)}
                      disabled={submitting}
                      className='text-red-400 hover:text-red-300 disabled:opacity-50 text-xs px-2 py-1 bg-red-900/20 rounded'
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
              <div className='mt-4 pt-3 border-t border-yellow-700/30'>
                <div className='text-lg font-semibold text-yellow-100'>
                  Total: Rp {form.total.toLocaleString()}
                </div>
              </div>
            </div>
          )}

          <div className='flex gap-2 pt-2'>
            <button 
              type='submit'
              disabled={submitting || form.items.length === 0}
              className='flex-1 bg-yellow-400 text-black rounded-md px-4 py-3 font-semibold hover:bg-yellow-500 transition disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {submitting ? 'Membuat Order...' : 'Buat Order'}
            </button>
            {form.items.length > 0 && (
              <button 
                type='button'
                onClick={() => setForm({ customer: '', items: [], total: 0, date: '', status: 'Pending' })}
                disabled={submitting}
                className='bg-gray-600 text-white rounded-md px-4 py-3 hover:bg-gray-700 transition disabled:opacity-50'
              >
                Bersihkan
              </button>
            )}
          </div>
        </form>
      </div>

      {loading ? (
        <div className='text-center py-12 text-yellow-300'>Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className='text-center py-12 text-yellow-600'>
          Belum ada order
        </div>
      ) : (
        <div className='bg-black/60 border border-yellow-700 rounded-2xl p-6 overflow-x-auto'>
          <h2 className='text-lg font-semibold text-yellow-300 mb-4'>Daftar Order</h2>
          <table className='w-full text-sm'>
            <thead className='text-yellow-300'>
              <tr className='border-b border-yellow-700'>
                <th className='text-left py-3 px-2'>Order ID</th>
                <th className='text-left py-3 px-2'>Customer</th>
                <th className='text-left py-3 px-2'>Items</th>
                <th className='text-left py-3 px-2'>Tanggal</th>
                <th className='text-left py-3 px-2'>Status</th>
                <th className='text-right py-3 px-2'>Total</th>
                <th className='text-right py-3 px-2'>Aksi</th>
              </tr>
            </thead>
            <tbody className='text-yellow-200'>
              {orders.map(o => (
                <tr key={o.id} className='border-b border-yellow-900/30 hover:bg-black/20 transition'>
                  <td className='py-3 px-2 text-yellow-100 font-semibold'>{o.order_number || o.id}</td>
                  <td className='py-3 px-2'>{o.customer}</td>
                  <td className='py-3 px-2 text-xs'>
                    {Array.isArray(o.items) && o.items.length > 0
                      ? o.items.map(it => `${it.product?.name || it.name || ''} x${it.qty}`).join(', ')
                      : 'N/A'
                    }
                  </td>
                  <td className='py-3 px-2'>{o.date}</td>
                  <td className='py-3 px-2'>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      o.status === 'Completed' ? 'bg-green-900/30 text-green-300' :
                      o.status === 'Pending' ? 'bg-yellow-900/30 text-yellow-300' :
                      o.status === 'Confirmed' ? 'bg-blue-900/30 text-blue-300' :
                      'bg-red-900/30 text-red-300'
                    }`}>
                      {o.status}
                    </span>
                  </td>
                  <td className='py-3 px-2 text-right font-semibold text-yellow-100'>
                    Rp {Number(o.total).toLocaleString()}
                  </td>
                  <td className='py-3 px-2 text-right space-x-2'>
                    <Link 
                      to={'/orders/' + o.id} 
                      className='inline-flex items-center gap-1 text-blue-300 hover:text-blue-200 transition'
                    >
                      <Eye size={16} /> Detail
                    </Link>
                    <button 
                      onClick={() => handleDelete(o.id)}
                      className='inline-flex items-center gap-1 text-red-400 hover:text-red-300 transition'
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
