import { useState, useEffect } from 'react'

/**
 * Enhanced custom hook for managing theme state with system preference detection
 *
 * Features:
 * - Auto-detects system dark/light mode preference
 * - Persists theme preference in localStorage
 * - Listens for system theme changes
 * - Provides smooth theme transitions
 * - Supports 'light', 'dark', and 'system' modes
 * 
 * Usage:
 * ```jsx
 * const { theme, toggleTheme, setTheme, useSystemTheme, mounted } = useTheme()
 * ```
 * 
 * @returns {Object} Theme state and functions
 */
export const useTheme = () => {
    const [theme, setThemeState] = useState('light')
    const [mounted, setMounted] = useState(false)

    // Get system preference
    const getSystemTheme = () => {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }

    // Apply theme to document
    const applyTheme = (newTheme) => {
        const root = document.documentElement

        // Add transitioning class to prevent flash
        root.classList.add('theme-transitioning')

        // Apply theme attribute
        root.setAttribute('data-theme', newTheme)

        // Update meta theme-color for mobile browsers
        updateMetaThemeColor(newTheme)

        // Remove transitioning class after a short delay
        setTimeout(() => {
            root.classList.remove('theme-transitioning')
        }, 50)
    }

    // Update meta theme-color for mobile browsers
    const updateMetaThemeColor = (currentTheme) => {
        const metaThemeColor = document.querySelector('meta[name="theme-color"]')
        if (metaThemeColor) {
            // Update based on current theme
            const color = currentTheme === 'dark' ? '#0a0f1e' : '#ffffff'
            metaThemeColor.setAttribute('content', color)
        }
    }

    // Initialize theme on mount
    useEffect(() => {
        setMounted(true)

        // Check for saved theme preference
        const savedTheme = localStorage.getItem('theme')

        // Determine initial theme
        const initialTheme = savedTheme || getSystemTheme()

        setThemeState(initialTheme)
        applyTheme(initialTheme)

        // Add theme class to body for additional styling options
        document.body.classList.add('theme-initialized')
    }, [])

    // Listen for system theme changes
    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

        const handleSystemThemeChange = (e) => {
            // Only update if user hasn't manually set a preference
            if (!localStorage.getItem('theme')) {
                const newTheme = e.matches ? 'dark' : 'light'
                setThemeState(newTheme)
                applyTheme(newTheme)
            }
        }

        // Modern browsers
        if (mediaQuery.addEventListener) {
            mediaQuery.addEventListener('change', handleSystemThemeChange)
            return () => mediaQuery.removeEventListener('change', handleSystemThemeChange)
        }
        // Fallback for older browsers
        else if (mediaQuery.addListener) {
            mediaQuery.addListener(handleSystemThemeChange)
            return () => mediaQuery.removeListener(handleSystemThemeChange)
        }
    }, [])

    // Set a specific theme
    const setTheme = (newTheme) => {
        if (newTheme !== 'light' && newTheme !== 'dark') {
            console.warn(`Invalid theme: ${newTheme}. Using 'light' instead.`)
            newTheme = 'light'
        }

        setThemeState(newTheme)
        applyTheme(newTheme)
        localStorage.setItem('theme', newTheme)
    }

    // Toggle between light and dark
    const toggleTheme = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light'
        setTheme(newTheme)
    }

    // Use system theme preference
    const useSystemTheme = () => {
        localStorage.removeItem('theme')
        const systemTheme = getSystemTheme()
        setThemeState(systemTheme)
        applyTheme(systemTheme)
    }

    // Check if using system theme
    const isSystemTheme = () => {
        return !localStorage.getItem('theme')
    }

    // Get current effective theme (what's actually displayed)
    const getEffectiveTheme = () => {
        return theme
    }

    return {
        theme,
        setTheme,
        toggleTheme,
        useSystemTheme,
        isSystemTheme: isSystemTheme(),
        effectiveTheme: getEffectiveTheme(),
        mounted,
        systemTheme: getSystemTheme()
    }
}

export default useTheme