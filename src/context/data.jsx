import React, { createContext, useContext, useEffect, useState } from 'react'
import { productsAPI, usersAPI, ordersAPI, dashboardAPI } from '../utils/api.js'
import { handleApiError } from '../utils/alert.js'
import { useAuth } from './auth.jsx'

const DataContext = createContext()
export function useData(){ return useContext(DataContext) }

export function DataProvider({ children }){
  const { user, loading: authLoading } = useAuth()
  const [products, setProducts] = useState([])
  const [users, setUsers] = useState([])
  const [orders, setOrders] = useState([])
  const [stats, setStats] = useState(null)
  const [recentOrders, setRecentOrders] = useState([])
  const [chartData, setChartData] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!authLoading && user) {
      loadAllData()
    }

    if (!authLoading && !user) {
      setProducts([])
      setUsers([])
      setOrders([])
      setStats(null)
      setRecentOrders([])
      setChartData([])
      setLoading(false)
    }
  }, [authLoading, user])

  async function loadAllData() {
    try {
      setLoading(true)
      await Promise.all([
        loadProducts(),
        loadUsers(),
        loadOrders(),
        loadStats()
      ])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  async function loadProducts(page = 1, limit = 100) {
    try {
      const response = await productsAPI.list(page, limit)
      setProducts(response.data.data || response.data)
    } catch (error) {
      handleApiError(error)
    }
  }

  async function loadUsers(page = 1, limit = 100, role = '', search = '') {
    try {
      const response = await usersAPI.list(page, limit, role, search)
      setUsers(response.data.data || response.data)
    } catch (error) {
      handleApiError(error)
    }
  }

  async function loadOrders(page = 1, limit = 100, status = '', date = '') {
    try {
      const response = await ordersAPI.list(page, limit, status, date)
      setOrders(response.data.data || response.data)
    } catch (error) {
      handleApiError(error)
    }
  }

  async function loadStats() {
    try {
      const [statsRes, ordersRes] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getRecentOrders(5)
      ])
      setStats(statsRes.data)
      setRecentOrders(ordersRes.data)
    } catch (error) {
      console.error('Error loading stats:', error)
    }
  }

  async function loadChart(startDate = '', endDate = '') {
    try {
      const response = await dashboardAPI.getChart(startDate, endDate)
      setChartData(response.data || [])
      return response.data || []
    } catch (error) {
      handleApiError(error)
      return []
    }
  }

  // Products
  async function addProduct(data) {
    try {
      const response = await productsAPI.create(data)
      await loadProducts()
      return response.data
    } catch (error) {
      handleApiError(error)
      throw error
    }
  }

  async function updateProduct(id, data) {
    try {
      const response = await productsAPI.update(id, data)
      await loadProducts()
      return response.data
    } catch (error) {
      handleApiError(error)
      throw error
    }
  }

  async function deleteProduct(id) {
    try {
      await productsAPI.delete(id)
      await loadProducts()
    } catch (error) {
      handleApiError(error)
      throw error
    }
  }

  // Users
  async function addUser(data) {
    try {
      const response = await usersAPI.create(data)
      await loadUsers()
      return response.data
    } catch (error) {
      handleApiError(error)
      throw error
    }
  }

  async function updateUser(id, data) {
    try {
      const response = await usersAPI.update(id, data)
      await loadUsers()
      return response.data
    } catch (error) {
      handleApiError(error)
      throw error
    }
  }

  async function deleteUser(id) {
    try {
      await usersAPI.delete(id)
      await loadUsers()
    } catch (error) {
      handleApiError(error)
      throw error
    }
  }

  // Orders
  async function addOrder(data) {
    try {
      const stockRes = await ordersAPI.validateStock(data.items)
      if (stockRes.data?.available === false) {
        const error = new Error('Stok produk tidak mencukupi')
        error.response = { data: { message: 'Stok produk tidak mencukupi', errors: stockRes.data.errors } }
        throw error
      }

      const response = await ordersAPI.create(data)
      await loadOrders()
      await loadProducts()
      await loadStats()
      return response.data
    } catch (error) {
      handleApiError(error)
      throw error
    }
  }

  async function updateOrder(id, data) {
    try {
      const response = await ordersAPI.update(id, data)
      await loadOrders()
      await loadProducts()
      await loadStats()
      return response.data
    } catch (error) {
      handleApiError(error)
      throw error
    }
  }

  async function deleteOrder(id) {
    try {
      await ordersAPI.delete(id)
      await loadOrders()
      await loadProducts()
      await loadStats()
    } catch (error) {
      handleApiError(error)
      throw error
    }
  }

  async function getOrder(id) {
    const response = await ordersAPI.getById(id)
    return response.data
  }

  async function exportOrderPdf(orderId) {
    const response = await ordersAPI.exportPdf(orderId)
    return response.data
  }

  async function checkEmail(email, excludeId) {
    const response = await usersAPI.checkEmail(email, excludeId)
    return response.data.available
  }

  const value = {
    products,
    users,
    orders,
    stats,
    recentOrders,
    chartData,
    loading,
    loadProducts,
    loadUsers,
    loadOrders,
    loadStats,
    loadChart,
    addProduct,
    updateProduct,
    deleteProduct,
    addUser,
    updateUser,
    deleteUser,
    addOrder,
    updateOrder,
    deleteOrder,
    getOrder,
    exportOrderPdf,
    checkEmail
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
