import React, { useEffect } from 'react'
import { useData } from '../context/data.jsx'
import { XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'

export default function Dashboard(){
  const { stats, recentOrders, chartData, loadChart, loading } = useData()

  useEffect(() => {
    loadChart()
  }, [])

  const totalRevenue = stats?.totalRevenue ? parseFloat(stats.totalRevenue).toLocaleString() : 'Rp 0'
  const pendingOrders = stats?.pendingOrders || 0
  const lowStockProducts = stats?.lowStock || 0

  if (loading) {
    return (
      <div className='space-y-6'>
        <h1 className='text-2xl font-semibold text-yellow-300'>Dashboard</h1>
        <div className='flex justify-center items-center h-64'>
          <div className='text-yellow-300'>Loading dashboard...</div>
        </div>
      </div>
    )
  }

  return (
    <div className='space-y-6'>
      <h1 className='text-2xl font-semibold text-yellow-300'>Dashboard</h1>
      
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        <div className='bg-black/60 border border-yellow-700 rounded-2xl p-5 hover:border-yellow-500 transition'>
          <div className='text-sm text-yellow-200'>Total Pemasukan</div>
          <div className='text-2xl font-bold text-yellow-100 mt-2'>Rp {totalRevenue}</div>
          <div className='text-xs text-yellow-600 mt-1'>Revenue bulan ini</div>
        </div>

        <div className='bg-black/60 border border-yellow-700 rounded-2xl p-5 hover:border-yellow-500 transition'>
          <div className='text-sm text-yellow-200'>Pending Orders</div>
          <div className='text-2xl font-bold text-yellow-100 mt-2'>{pendingOrders}</div>
          <div className='text-xs text-yellow-600 mt-1'>Menunggu konfirmasi</div>
        </div>

        <div className='bg-black/60 border border-yellow-700 rounded-2xl p-5 hover:border-yellow-500 transition'>
          <div className='text-sm text-yellow-200'>Low Stock</div>
          <div className='text-2xl font-bold text-yellow-100 mt-2'>{lowStockProducts}</div>
          <div className='text-xs text-yellow-600 mt-1'>Produk stok rendah</div>
        </div>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-4'>
        <div className='lg:col-span-2 bg-black/60 border border-yellow-700 rounded-2xl p-4'>
          <h2 className='font-semibold text-yellow-200 mb-4'>Revenue Chart</h2>
          {chartData && chartData.length > 0 ? (
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer width='100%' height='100%'>
                <LineChart data={chartData}>
                  <XAxis 
                    dataKey='date' 
                    stroke='#facc15'
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis 
                    stroke='#facc15'
                    style={{ fontSize: '12px' }}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', color: '#0f172a' }}
                    labelStyle={{ color: '#2563eb' }}
                  />
                  <Line 
                    type='monotone' 
                    dataKey='revenue' 
                    stroke='#facc15' 
                    dot={{ fill: '#facc15' }}
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className='h-64 flex items-center justify-center text-yellow-600'>
              Tidak ada data revenue
            </div>
          )}
        </div>

        <div className='bg-black/60 border border-yellow-700 rounded-2xl p-4'>
          <h2 className='font-semibold text-yellow-200 mb-4'>Recent Orders</h2>
          <div className='text-sm text-yellow-200'>
            {recentOrders && recentOrders.length > 0 ? (
              recentOrders.slice(0, 5).map((order) => (
                <div key={order.id} className='border-b border-yellow-900/30 py-3 last:border-b-0'>
                  <div className='font-medium text-yellow-100'>{order.customer}</div>
                  <div className='text-xs text-yellow-600 mt-1'>
                    {order.order_number} - {order.date}
                  </div>
                  <div className='text-xs text-yellow-600'>
                    <span className={`inline-block px-2 py-0.5 rounded text-xs mt-1 ${
                      order.status === 'Completed' ? 'bg-green-900/30 text-green-300' :
                      order.status === 'Pending' ? 'bg-yellow-900/30 text-yellow-300' :
                      'bg-red-900/30 text-red-300'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  <div className='text-yellow-100 font-semibold mt-1'>
                    Rp {parseFloat(order.total).toLocaleString()}
                  </div>
                </div>
              ))
            ) : (
              <div className='text-yellow-600 text-center py-8'>
                Tidak ada order
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
