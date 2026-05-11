import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useData } from '../context/data.jsx'
import { toast, handleApiError } from '../utils/alert.js'
import { ArrowLeft, Download } from 'lucide-react'

export default function OrderDetail(){
  const { id } = useParams()
  const { orders, loading, getOrder, exportOrderPdf } = useData()
  const [order, setOrder] = useState(() => orders.find(o => String(o.id) === String(id)) || null)
  const [detailLoading, setDetailLoading] = useState(!order)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    let active = true

    async function loadDetail() {
      try {
        setDetailLoading(true)
        const data = await getOrder(id)
        if (active) setOrder(data)
      } catch (error) {
        if (active) setOrder(null)
        handleApiError(error)
      } finally {
        if (active) setDetailLoading(false)
      }
    }

    loadDetail()
    return () => {
      active = false
    }
  }, [id])

  async function downloadInvoice() {
    try {
      setExporting(true)
      const blob = await exportOrderPdf(order.order_number || order.id)
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `invoice-${order.order_number || order.id}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('Invoice berhasil diunduh', 'Sukses')
    } catch (error) {
      handleApiError(error)
    } finally {
      setExporting(false)
    }
  }

  if (loading || detailLoading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-yellow-300'>Loading order detail...</div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className='text-center py-12'>
        <div className='text-yellow-200 mb-4'>Order tidak ditemukan</div>
        <Link 
          to='/orders' 
          className='inline-flex items-center gap-2 text-yellow-300 hover:text-yellow-200 transition'
        >
          <ArrowLeft size={18} /> Kembali ke Order
        </Link>
      </div>
    )
  }

  const statusColors = {
    'Completed': 'bg-green-900/30 text-green-300',
    'Pending': 'bg-yellow-900/30 text-yellow-300',
    'Confirmed': 'bg-blue-900/30 text-blue-300',
    'Cancelled': 'bg-red-900/30 text-red-300'
  }

  return (
    <div>
      <div className='flex items-center justify-between mb-6'>
        <div>
          <h1 className='text-2xl font-bold text-yellow-300'>{order.order_number || order.id}</h1>
          <p className='text-sm text-yellow-600 mt-1'>Order tanggal {order.date}</p>
        </div>
        <Link 
          to='/orders' 
          className='inline-flex items-center gap-2 text-yellow-300 hover:text-yellow-200 transition'
        >
          <ArrowLeft size={18} /> Kembali
        </Link>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        {/* Customer Info */}
        <div className='bg-black/60 border border-yellow-700 rounded-2xl p-6'>
          <h2 className='font-semibold text-yellow-300 mb-4'>Informasi Customer</h2>
          <div className='space-y-3'>
            <div>
              <div className='text-xs text-yellow-600 uppercase'>Nama Customer</div>
              <div className='text-lg font-semibold text-yellow-100'>{order.customer}</div>
            </div>
            <div>
              <div className='text-xs text-yellow-600 uppercase'>Status Order</div>
              <span className={`inline-block px-4 py-2 rounded-full text-sm font-semibold mt-1 ${statusColors[order.status] || 'bg-gray-900/30 text-gray-300'}`}>
                {order.status}
              </span>
            </div>
            <div>
              <div className='text-xs text-yellow-600 uppercase'>Tanggal Order</div>
              <div className='text-lg font-semibold text-yellow-100'>{order.date}</div>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className='bg-black/60 border border-yellow-700 rounded-2xl p-6'>
          <h2 className='font-semibold text-yellow-300 mb-4'>Ringkasan Order</h2>
          <div className='space-y-3'>
            <div>
              <div className='text-xs text-yellow-600 uppercase'>Jumlah Item</div>
              <div className='text-lg font-semibold text-yellow-100'>
                {Array.isArray(order.items) ? order.items.length : 0} item
              </div>
            </div>
            <div className='pt-3 border-t border-yellow-700'>
              <div className='text-xs text-yellow-600 uppercase mb-2'>Total Pembayaran</div>
              <div className='text-2xl font-bold text-yellow-100'>
                Rp {Number(order.total).toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className='bg-black/60 border border-yellow-700 rounded-2xl p-6'>
          <h2 className='font-semibold text-yellow-300 mb-4'>Aksi</h2>
          <div className='space-y-3'>
            <Link 
              to='/orders' 
              className='block w-full bg-yellow-400 text-black text-center py-3 rounded-lg font-semibold hover:bg-yellow-500 transition'
            >
              Edit Order
            </Link>
            <button 
              type='button'
              onClick={downloadInvoice}
              disabled={exporting}
              className='inline-flex w-full items-center justify-center gap-2 bg-gray-600 text-white text-center py-3 rounded-lg font-semibold hover:bg-gray-700 transition disabled:opacity-50 disabled:cursor-not-allowed'
            >
              <Download size={18} /> {exporting ? 'Mengunduh...' : 'Cetak Invoice'}
            </button>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className='mt-6 bg-black/60 border border-yellow-700 rounded-2xl p-6'>
        <h2 className='font-semibold text-yellow-300 mb-4'>Detail Item</h2>
        {Array.isArray(order.items) && order.items.length > 0 ? (
          <div className='overflow-x-auto'>
            <table className='w-full text-sm'>
              <thead className='text-yellow-300'>
                <tr className='border-b border-yellow-700'>
                  <th className='text-left py-3 px-4'>Produk</th>
                  <th className='text-center py-3 px-4'>Qty</th>
                  <th className='text-right py-3 px-4'>Harga Satuan</th>
                  <th className='text-right py-3 px-4'>Subtotal</th>
                </tr>
              </thead>
              <tbody className='text-yellow-200'>
                {order.items.map((item, index) => (
                  <tr key={index} className='border-b border-yellow-900/30 hover:bg-black/20 transition'>
                    <td className='py-3 px-4 font-medium text-yellow-100'>
                      {item.product?.name || item.name || 'Unknown Product'}
                    </td>
                    <td className='py-3 px-4 text-center'>{item.qty}</td>
                    <td className='py-3 px-4 text-right'>Rp {Number(item.price).toLocaleString()}</td>
                    <td className='py-3 px-4 text-right font-semibold text-yellow-100'>
                      Rp {(item.qty * Number(item.price)).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className='border-t-2 border-yellow-700'>
                <tr>
                  <td colSpan='3' className='text-right py-4 px-4 font-semibold text-yellow-300'>
                    TOTAL:
                  </td>
                  <td className='text-right py-4 px-4 text-2xl font-bold text-yellow-100'>
                    Rp {Number(order.total).toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <div className='text-center py-8 text-yellow-600'>
            Belum ada item dalam order
          </div>
        )}
      </div>
    </div>
  )
}
