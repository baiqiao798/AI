/**
 * ScrollToTop
 * -----------------------------------------
 * Listen to route changes and smoothly scroll to top on navigation.
 */

import React from 'react'
import { useLocation } from 'react-router'

/**
 * ScrollToTop
 * -----------------------------------------
 * Place inside the router; observes pathname.
 */
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation()

  React.useEffect(() => {
    // Smoothly scroll to the top
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      window.scrollTo(0, 0)
    }
  }, [pathname])

  return null
}

export default ScrollToTop
