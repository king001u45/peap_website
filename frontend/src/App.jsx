import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import ScrollToTop from './components/ScrollToTop'

// Auth pages
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'

// Core pages
import Home from './pages/Home'
import Services from './pages/Services'
import About from './pages/About'
import Contact from './pages/Contact'

// Authenticated pages
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import NewRepair from './pages/NewRepair'
import RepairDetails from './pages/RepairDetails'
import Notifications from './pages/Notifications'
import Invoices from './pages/Invoices'
import InvoiceDetail from './pages/InvoiceDetail'
import Disputes from './pages/Disputes'

// Admin pages
import Analytics from './pages/admin/Analytics'
import Technicians from './pages/admin/Technicians'
import AdminDashboard from './pages/admin/AdminDashboard'

// Manager pages
import ManagerDashboard from './pages/manager/ManagerDashboard'

// Technician pages
import TechnicianDashboard from './pages/technician/TechnicianDashboard'

// Repair service info pages
import RepairMobiles from './pages/repair/RepairMobiles'
import RepairLaptops from './pages/repair/RepairLaptops'
import RepairSpeakers from './pages/repair/RepairSpeakers'
import RepairTVs from './pages/repair/RepairTVs'
import RepairFans from './pages/repair/RepairFans'
import RepairProgramming from './pages/repair/RepairProgramming'

// Info pages
import HowBookOnline from './pages/info/HowBookOnline'
import HowDropOff from './pages/info/HowDropOff'
import HowWeFixIt from './pages/info/HowWeFixIt'
import HowPickUp from './pages/info/HowPickUp'
import WhyFastService from './pages/info/WhyFastService'
import WhyExpertTechnicians from './pages/info/WhyExpertTechnicians'
import WhyWarranty from './pages/info/WhyWarranty'

import useAuthStore from './store/authStore'
import { getPostLoginPath } from './utils/authRedirect'

const ProtectedRoute = ({ children, requiredRoles }) => {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" />
  if (requiredRoles && !requiredRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" />
  }
  return children
}

const GuestRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return children
  const path = getPostLoginPath(user)
  if (path === '/admin/') {
    window.location.href = path
    return null
  }
  return <Navigate to={path} replace />
}

const RoleDashboard = () => {
  const user = useAuthStore((s) => s.user)
  if (user?.role === 'admin')      return <AdminDashboard />
  if (user?.role === 'manager')    return <ManagerDashboard />
  if (user?.role === 'technician') return <TechnicianDashboard />
  return <Dashboard />
}

function App() {
  return (
    <div className="App">
      <ScrollToTop />
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        {/* Repair service info */}
        <Route path="/repair/mobiles"     element={<RepairMobiles />} />
        <Route path="/repair/laptops"     element={<RepairLaptops />} />
        <Route path="/repair/speakers"    element={<RepairSpeakers />} />
        <Route path="/repair/tvs"         element={<RepairTVs />} />
        <Route path="/repair/fans"        element={<RepairFans />} />
        <Route path="/repair/programming" element={<RepairProgramming />} />

        {/* How it works */}
        <Route path="/how-it-works/book-online" element={<HowBookOnline />} />
        <Route path="/how-it-works/drop-off"    element={<HowDropOff />} />
        <Route path="/how-it-works/we-fix-it"   element={<HowWeFixIt />} />
        <Route path="/how-it-works/pick-up"     element={<HowPickUp />} />

        {/* Why choose us */}
        <Route path="/why-choose-us/fast-service"        element={<WhyFastService />} />
        <Route path="/why-choose-us/expert-technicians"  element={<WhyExpertTechnicians />} />
        <Route path="/why-choose-us/warranty"            element={<WhyWarranty />} />

        {/* Guest-only */}
        <Route path="/login"    element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

        {/* Authenticated */}
        <Route path="/dashboard"    element={<ProtectedRoute><RoleDashboard /></ProtectedRoute>} />
        <Route path="/profile"      element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
        <Route path="/invoices"     element={<ProtectedRoute><Invoices /></ProtectedRoute>} />
        <Route path="/invoices/new" element={<ProtectedRoute><Invoices /></ProtectedRoute>} />
        <Route path="/invoices/:id" element={<ProtectedRoute><InvoiceDetail /></ProtectedRoute>} />
        <Route path="/disputes"     element={<ProtectedRoute><Disputes /></ProtectedRoute>} />
        <Route path="/repairs/new"  element={<ProtectedRoute><NewRepair /></ProtectedRoute>} />
        <Route path="/repairs/:id"  element={<ProtectedRoute><RepairDetails /></ProtectedRoute>} />

        {/* Admin / Manager only */}
        <Route path="/admin/analytics"   element={<ProtectedRoute requiredRoles={['admin','manager']}><Analytics /></ProtectedRoute>} />
        <Route path="/admin/technicians" element={<ProtectedRoute requiredRoles={['admin','manager']}><Technicians /></ProtectedRoute>} />

        {/* 404 */}
        <Route path="*" element={
          <div className="min-h-screen flex items-center justify-center">
            <div style={{ textAlign: 'center', padding: '4rem' }}>
              <h1 style={{ fontSize: '4rem', fontWeight: 700, marginBottom: '1rem' }}>404</h1>
              <p style={{ marginBottom: '2rem', opacity: 0.6 }}>Page not found</p>
              <a href="/" style={{ padding: '0.75rem 1.5rem', background: 'var(--color-primary)', color: 'white', borderRadius: 8, textDecoration: 'none' }}>
                Go Home
              </a>
            </div>
          </div>
        } />
      </Routes>
    </div>
  )
}

export default App
