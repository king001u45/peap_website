import React, { useEffect, useState } from 'react'
import { Sun, Moon, Monitor } from 'lucide-react'
import '../styles/ThemeToggle.css'

const ThemeToggle = ({ showLabel = false, variant = 'toggle' }) => {
    const [theme, setTheme] = useState('light')
    const [mounted, setMounted] = useState(false)
    const [showMenu, setShowMenu] = useState(false)

    // Initialize theme on component mount
    useEffect(() => {
        setMounted(true)

        // Check for saved theme preference or default to system preference
        const savedTheme = localStorage.getItem('theme')
        const systemPreference = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
        const initialTheme = savedTheme || systemPreference

        setTheme(initialTheme)
        applyTheme(initialTheme)
    }, [])

    // Listen for system theme changes
    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

        const handleChange = (e) => {
            // Only update if user hasn't manually set a preference
            if (!localStorage.getItem('theme')) {
                const newTheme = e.matches ? 'dark' : 'light'
                setTheme(newTheme)
                applyTheme(newTheme)
            }
        }

        mediaQuery.addEventListener('change', handleChange)
        return () => mediaQuery.removeEventListener('change', handleChange)
    }, [])

    const applyTheme = (newTheme) => {
        const root = document.documentElement

        // Add transitioning class to prevent flash
        root.classList.add('theme-transitioning')

        // Apply theme
        root.setAttribute('data-theme', newTheme)

        // Remove transitioning class after a short delay
        setTimeout(() => {
            root.classList.remove('theme-transitioning')
        }, 50)
    }

    const toggleTheme = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light'
        setTheme(newTheme)
        applyTheme(newTheme)
        localStorage.setItem('theme', newTheme)
        setShowMenu(false)
    }

    const setSpecificTheme = (newTheme) => {
        setTheme(newTheme)
        applyTheme(newTheme)
        localStorage.setItem('theme', newTheme)
        setShowMenu(false)
    }

    const useSystemTheme = () => {
        localStorage.removeItem('theme')
        const systemPreference = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
        setTheme(systemPreference)
        applyTheme(systemPreference)
        setShowMenu(false)
    }

    // Prevent hydration mismatch by not rendering until mounted
    if (!mounted) {
        return (
            <div className={`theme-toggle-wrapper variant-${variant}`}>
                <button className="theme-toggle" aria-label="Toggle theme">
                    <div className="theme-toggle-icon-placeholder" />
                </button>
            </div>
        )
    }

    // Toggle variant (simple switch)
    if (variant === 'toggle') {
        return (
            <div className="theme-toggle-wrapper">
                <button
                    onClick={toggleTheme}
                    className="theme-toggle modern"
                    aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                    title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                >
                    <div className="theme-toggle-track">
                        <div className={`theme-toggle-thumb ${theme}`}>
                            {theme === 'light' ? (
                                <Sun className="theme-icon sun" size={16} />
                            ) : (
                                <Moon className="theme-icon moon" size={16} />
                            )}
                        </div>
                    </div>
                    {showLabel && (
                        <span className="theme-label">
                            {theme === 'light' ? 'Light' : 'Dark'}
                        </span>
                    )}
                </button>
            </div>
        )
    }

    // Button variant (icon button)
    if (variant === 'button') {
        return (
            <div className="theme-toggle-wrapper">
                <button
                    onClick={toggleTheme}
                    className="theme-button modern"
                    aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                    title={`Current theme: ${theme}`}
                >
                    <div className="theme-button-icon">
                        {theme === 'light' ? (
                            <Sun className="theme-icon sun" size={20} />
                        ) : (
                            <Moon className="theme-icon moon" size={20} />
                        )}
                    </div>
                    {showLabel && (
                        <span className="theme-label">
                            {theme === 'light' ? 'Light' : 'Dark'}
                        </span>
                    )}
                </button>
            </div>
        )
    }

    // Dropdown variant (with system option)
    if (variant === 'dropdown') {
        const isSystemTheme = !localStorage.getItem('theme')

        return (
            <div className="theme-toggle-wrapper dropdown">
                <button
                    onClick={() => setShowMenu(!showMenu)}
                    className="theme-dropdown-trigger modern"
                    aria-label="Theme options"
                    title="Change theme"
                >
                    <div className="theme-button-icon">
                        {isSystemTheme ? (
                            <Monitor className="theme-icon system" size={20} />
                        ) : theme === 'light' ? (
                            <Sun className="theme-icon sun" size={20} />
                        ) : (
                            <Moon className="theme-icon moon" size={20} />
                        )}
                    </div>
                    {showLabel && (
                        <span className="theme-label">
                            {isSystemTheme ? 'System' : theme === 'light' ? 'Light' : 'Dark'}
                        </span>
                    )}
                </button>

                {showMenu && (
                    <>
                        <div
                            className="theme-dropdown-overlay"
                            onClick={() => setShowMenu(false)}
                        />
                        <div className="theme-dropdown-menu modern">
                            <button
                                onClick={() => setSpecificTheme('light')}
                                className={`theme-option ${theme === 'light' && !isSystemTheme ? 'active' : ''}`}
                            >
                                <Sun size={18} />
                                <span>Light</span>
                            </button>
                            <button
                                onClick={() => setSpecificTheme('dark')}
                                className={`theme-option ${theme === 'dark' && !isSystemTheme ? 'active' : ''}`}
                            >
                                <Moon size={18} />
                                <span>Dark</span>
                            </button>
                            <button
                                onClick={useSystemTheme}
                                className={`theme-option ${isSystemTheme ? 'active' : ''}`}
                            >
                                <Monitor size={18} />
                                <span>System</span>
                            </button>
                        </div>
                    </>
                )}
            </div>
        )
    }

    return null
}

export default ThemeToggle