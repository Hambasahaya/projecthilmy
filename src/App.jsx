import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Orders from './pages/Orders.jsx'
import OrderDetail from './pages/OrderDetail.jsx'
import Products from './pages/Products.jsx'
import SalarySlips from './pages/SalarySlips.jsx'
import Users from './pages/Users.jsx'
import MainLayout from './components/MainLayout.jsx'
import { AuthProvider } from './context/auth.jsx'
import { ToastProvider } from './context/toast.jsx'
import { DataProvider } from './context/data.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'  // Import ProtectedRoute

export default function App(){
  return (
    <AuthProvider>
      <ToastProvider>
        <DataProvider>
          <BrowserRouter>
            <Routes>
              {/* Route public */}
              <Route path="/login" element={<Login/>} />

              {/* Default route */}
              <Route path="/" element={<Navigate to="/dashboard" replace/>} />

              {/* Route protected */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <MainLayout><Dashboard/></MainLayout>
                </ProtectedRoute>
              } />

              <Route path="/orders" element={
                <ProtectedRoute>
                  <MainLayout><Orders/></MainLayout>
                </ProtectedRoute>
              } />

              <Route path="/orders/:id" element={
                <ProtectedRoute>
                  <MainLayout><OrderDetail/></MainLayout>
                </ProtectedRoute>
              } />

              <Route path="/products" element={
                <ProtectedRoute>
                  <MainLayout><Products/></MainLayout>
                </ProtectedRoute>
              } />

              <Route path="/salary-slips" element={
                <ProtectedRoute>
                  <MainLayout><SalarySlips/></MainLayout>
                </ProtectedRoute>
              } />

              <Route path="/users" element={
                <ProtectedRoute>
                  <MainLayout><Users/></MainLayout>
                </ProtectedRoute>
              } />

              {/* Catch-all route */}
              <Route path="*" element={<Navigate to='/dashboard' replace />} />
            </Routes>
          </BrowserRouter>
        </DataProvider>
      </ToastProvider>
    </AuthProvider>
  )
}
