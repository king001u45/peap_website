// src/components/ScrollToTop.jsx
import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

const scrollPositions = {}

const ScrollToTop = () => {
    const { pathname } = useLocation()
    const navType = useNavigationType() // 'PUSH', 'POP', 'REPLACE'
    const prevPathname = useRef(null)

    useEffect(() => {
        // Save scroll position of the page we're leaving
        if (prevPathname.current) {
            scrollPositions[prevPathname.current] = window.scrollY
        }

        if (navType === 'POP') {
            // Going back — restore saved position
            const saved = scrollPositions[pathname]
            window.scrollTo(0, saved ?? 0)
        } else {
            // Forward navigation — go to top
            window.scrollTo(0, 0)
        }

        prevPathname.current = pathname
    }, [pathname, navType])

    return null
}

export default ScrollToTop