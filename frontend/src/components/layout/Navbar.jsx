import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
    Wrench, LogOut, User, Home, Package, Info,
    MessageSquare, ChevronDown, Bell,
    TrendingUp, Users, FileText, AlertTriangle, Sun, Moon
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import useAuthStore from '../../store/authStore'
import { notificationsAPI, authAPI } from '../../services/api'
import toast from 'react-hot-toast'
import '../../styles/Navbar.css'

const isManager = (role) => ['manager', 'admin'].includes(role)

/* ─── Animated Light/Dark Toggle Switch ─────────────────────────────────── */
const ThemeSwitch = () => {
    const [dark, setDark] = useState(() => {
        const stored = localStorage.getItem('theme')
        if (stored) return stored === 'dark'
        return window.matchMedia('(prefers-color-scheme: dark)').matches
    })

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
        document.documentElement.classList.toggle('dark', dark)
        localStorage.setItem('theme', dark ? 'dark' : 'light')
    }, [dark])

    return (
        <button
            className={`theme-switch${dark ? ' theme-switch--dark' : ''}`}
            onClick={() => setDark(d => !d)}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
      <span className="theme-switch__track">
        <span className="theme-switch__thumb">
          {dark ? <Moon size={10} /> : <Sun size={10} />}
        </span>
      </span>
        </button>
    )
}

/* ─── Scroll threshold: hide navbar after scrolling 80px down ────────────── */
const SCROLL_THRESHOLD = 80

/* ─── Navbar ─────────────────────────────────────────────────────────────── */
const Navbar = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const { isAuthenticated, user, logout } = useAuthStore()

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [userMenuOpen, setUserMenuOpen] = useState(false)
    const [navHidden, setNavHidden] = useState(false)

    const navRef = useRef(null)
    const role = user?.role || 'customer'

    /* ── Scroll hide: hide after threshold, reveal on any upward scroll ── */
    useEffect(() => {
        let lastY = window.scrollY
        const onScroll = () => {
            const currentY = window.scrollY
            const scrollingDown = currentY > lastY
            if (currentY < SCROLL_THRESHOLD) {
                setNavHidden(false)         // always show near the top
            } else if (scrollingDown) {
                setNavHidden(true)          // hide when scrolling down past threshold
            } else {
                setNavHidden(false)         // reveal on any upward scroll
            }
            lastY = currentY
        }
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    /* ── Close mobile menu on outside click ───────────────────────────── */
    useEffect(() => {
        if (!mobileMenuOpen) return
        const onOutside = (e) => {
            if (navRef.current && !navRef.current.contains(e.target)) {
                setMobileMenuOpen(false)
            }
        }
        document.addEventListener('mousedown', onOutside)
        return () => document.removeEventListener('mousedown', onOutside)
    }, [mobileMenuOpen])

    /* ── Notifications ────────────────────────────────────────────────── */
    const { data: unread = [] } = useQuery({
        queryKey: ['notifications-unread'],
        queryFn: () =>
            notificationsAPI.list({ unread: true }).then((r) => {
                const d = r.data
                return Array.isArray(d) ? d : (d.results ?? [])
            }),
        enabled: isAuthenticated,
        refetchInterval: 60000,
    })

    /* ── Logout ───────────────────────────────────────────────────────── */
    const handleLogout = async () => {
        try {
            const refresh = localStorage.getItem('refresh')
            if (refresh) await authAPI.logout(refresh)
        } catch {
          // Best-effort token blacklist; clear local session regardless
        }
        logout()
        toast.success('Logged out successfully')
        setUserMenuOpen(false)
        setMobileMenuOpen(false)
        navigate('/')
    }

    const isActive = (path) => location.pathname === path

    const navLinks = [
        { path: '/', label: 'Home', icon: <Home size={16} /> },
        { path: '/services', label: 'Services', icon: <Package size={16} /> },
        { path: '/about', label: 'About', icon: <Info size={16} /> },
        { path: '/contact', label: 'Contact', icon: <MessageSquare size={16} /> },
    ]

    return (
        <nav ref={navRef} className={`navbar${navHidden ? ' navbar--hidden' : ''}`}>
            <div className="navbar-container">
                <div className="navbar-content">

                    {/* Logo */}
                    <Link to="/" className="navbar-logo">
                        <Wrench className="logo-icon" />
                        <span className="logo-text-full">PEAP Technologies</span>
                        <span className="logo-text-short">PEAP</span>
                    </Link>

                    {/* Desktop nav links */}
                    <div className="desktop-nav">
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`nav-link${isActive(link.path) ? ' active' : ''}`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Right-side actions */}
                    <div className="navbar-actions">
                        <ThemeSwitch />

                        {isAuthenticated ? (
                            <div className="user-menu-wrapper">

                                {/* Notification bell */}
                                <Link to="/notifications" className="icon-btn" aria-label="Notifications">
                                    <Bell size={18} />
                                    {unread.length > 0 && (
                                        <span className="badge">
                      {unread.length > 9 ? '9+' : unread.length}
                    </span>
                                    )}
                                </Link>

                                {/* User dropdown trigger */}
                                <button
                                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                                    className="user-menu-button"
                                    aria-expanded={userMenuOpen}
                                >
                                    <User size={15} />
                                    <span className="user-name">{user?.username}</span>
                                    <ChevronDown
                                        size={13}
                                        className={`chevron-icon${userMenuOpen ? ' rotated' : ''}`}
                                    />
                                </button>

                                {userMenuOpen && (
                                    <>
                                        <div
                                            className="dropdown-overlay"
                                            onClick={() => setUserMenuOpen(false)}
                                        />
                                        <div className="dropdown-menu" role="menu">
                                            <Link to="/dashboard" onClick={() => setUserMenuOpen(false)} className="dropdown-item">Dashboard</Link>
                                            <Link to="/profile" onClick={() => setUserMenuOpen(false)} className="dropdown-item">My Profile</Link>
                                            <Link to="/notifications" onClick={() => setUserMenuOpen(false)} className="dropdown-item">
                                                Notifications
                                                {unread.length > 0 && (
                                                    <span className="badge-inline">{unread.length}</span>
                                                )}
                                            </Link>
                                            <Link to="/invoices" onClick={() => setUserMenuOpen(false)} className="dropdown-item">
                                                <FileText size={13} /> Invoices
                                            </Link>
                                            <Link to="/disputes" onClick={() => setUserMenuOpen(false)} className="dropdown-item">
                                                <AlertTriangle size={13} /> Disputes
                                            </Link>
                                            {role !== 'technician' && (
                                                <Link to="/repairs/new" onClick={() => setUserMenuOpen(false)} className="dropdown-item">
                                                    New Repair
                                                </Link>
                                            )}
                                            {isManager(role) && (
                                                <>
                                                    <div className="dropdown-divider" />
                                                    <Link to="/admin/analytics" onClick={() => setUserMenuOpen(false)} className="dropdown-item">
                                                        <TrendingUp size={13} /> Analytics
                                                    </Link>
                                                    <Link to="/admin/technicians" onClick={() => setUserMenuOpen(false)} className="dropdown-item">
                                                        <Users size={13} /> Technicians
                                                    </Link>
                                                </>
                                            )}
                                            <div className="dropdown-divider" />
                                            <button onClick={handleLogout} className="dropdown-item logout-button">
                                                <LogOut size={13} /> Logout
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ) : (
                            <div className="auth-links">
                                <Link to="/login" className="login-link">Login</Link>
                                <Link to="/register" className="signup-button">Sign Up</Link>
                            </div>
                        )}

                        {/* Mobile hamburger */}
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="mobile-menu-button"
                            aria-expanded={mobileMenuOpen}
                            aria-label="Toggle menu"
                        >
              <span className={`hamburger-icon${mobileMenuOpen ? ' open' : ''}`}>
                <span /><span /><span />
              </span>
                        </button>
                    </div>
                </div>

                {/* Mobile slide-down panel */}
                <div className={`mobile-nav${mobileMenuOpen ? ' mobile-nav--open' : ''}`}>
                    <div className="mobile-nav-content">

                        {/* Nav links */}
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`mobile-nav-link${isActive(link.path) ? ' active' : ''}`}
                            >
                                <span className="mobile-nav-icon">{link.icon}</span>
                                {link.label}
                            </Link>
                        ))}

                        {/*<div className="mobile-divider" />*/}

                        {/* Theme switch row */}
                        {/*<div className="mobile-theme-row">*/}
                        {/*    <span>{false ? 'Dark mode' : 'Light mode'}</span>*/}
                        {/*    <ThemeSwitch />*/}
                        {/*</div>*/}

                        {/*<div className="mobile-divider" />*/}

                        {isAuthenticated ? (
                            <>
                                <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link">
                                    <User size={16} className="mobile-nav-icon" /> Dashboard
                                </Link>
                                <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link">
                                    <User size={16} className="mobile-nav-icon" /> My Profile
                                </Link>
                                <Link to="/notifications" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link">
                                    <Bell size={16} className="mobile-nav-icon" />
                                    Notifications
                                    {unread.length > 0 && (
                                        <span className="badge-inline">{unread.length}</span>
                                    )}
                                </Link>
                                <Link to="/invoices" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link">
                                    <FileText size={16} className="mobile-nav-icon" /> Invoices
                                </Link>
                                <Link to="/disputes" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link">
                                    <AlertTriangle size={16} className="mobile-nav-icon" /> Disputes
                                </Link>
                                {role !== 'technician' && (
                                    <Link to="/repairs/new" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link primary">
                                        <Package size={16} className="mobile-nav-icon" /> New Repair
                                    </Link>
                                )}
                                {isManager(role) && (
                                    <>
                                        <Link to="/admin/analytics" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link">
                                            <TrendingUp size={16} className="mobile-nav-icon" /> Analytics
                                        </Link>
                                        <Link to="/admin/technicians" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link">
                                            <Users size={16} className="mobile-nav-icon" /> Technicians
                                        </Link>
                                    </>
                                )}
                                <button onClick={handleLogout} className="mobile-nav-link logout">
                                    <LogOut size={16} className="mobile-nav-icon" /> Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link">
                                    Login
                                </Link>
                                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link primary">
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    )
}

export default Navbar