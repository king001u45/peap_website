import React from 'react'
import './styles/App.css'
import { Routes, Route, Navigate } from 'react-router-dom'
import './styles/App.css'
import Navbar from './components/Navbar'
import './styles/App.css'
import Home from './pages/Home'
import './styles/App.css'
import Login from './pages/Login'
import './styles/App.css'
import Register from './pages/Register'
import './styles/App.css'
import Dashboard from './pages/Dashboard'
import './styles/App.css'
import Services from './pages/Services'
import './styles/App.css'
import NewRepair from './pages/NewRepair'
import './styles/App.css'
import RepairDetails from './pages/RepairDetails'
import './styles/App.css'
import About from './pages/About'
import './styles/App.css'
import Contact from './pages/Contact'
import './styles/App.css'
import Profile from './pages/Profile'
import './styles/App.css'
import useAuthStore from './store/authStore'
import './styles/App.css'
// Change these at the top of App.jsx
import RepairTVs from './pages/RepairTVs'
import RepairTablets from './pages/RepairTablets'
import RepairSpeakers from './pages/RepairSpeakers'
import RepairMobiles from './pages/RepairMobiles'
import RepairLaptops from './pages/RepairLaptops'
import RepairFans from './pages/RepairFans'

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  return isAuthenticated ? children : <Navigate to="/login" />
}

// Guest Route component (only for non-authenticated users)
const GuestRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  return !isAuthenticated ? children : <Navigate to="/dashboard" />
}

function App() {
  return (
    <div className="App">
      <Navbar />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        
        {/* Guest Routes */}
        <Route
          path="/login"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />
        
        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/repairs/new"
          element={
            <ProtectedRoute>
              <NewRepair />
            </ProtectedRoute>
          }
        />
        <Route
          path="/repairs/:id"
          element={
            <ProtectedRoute>
              <RepairDetails />
            </ProtectedRoute>
          }
        />

        {/* These lines connect the button to the actual file */}
        <Route path="/RepairMobiles" element={<RepairMobiles />} />
        <Route path="/RepairLaptops" element={<RepairLaptops />} />
        <Route path="/RepairSpeakers" element={<RepairSpeakers />} />
        <Route path="/RepairTVs" element={<RepairTVs />} />
        <Route path="/RepairFans" element={<RepairFans />} />
        <Route path="/RepairTablets" element={<RepairTablets />} />
        
        {/* 404 Route */}
        <Route
          path="*"
          element={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
                <p className="text-xl text-gray-600 mb-8">Page not found</p>
                <a 
                  href="/" 
                  className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition inline-block"
                >
                  Go Home
                </a>
              </div>
            </div>
          }
        />
      </Routes>
    </div>
  )
}

export default App
