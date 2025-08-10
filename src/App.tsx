import { createHashRouter, RouterProvider, Outlet } from 'react-router'
import HomePage from './pages/Home'
/**
 * i18n bootstrap (English only). Ensure it runs before App renders.
 */
import './i18n'
import AboutPage from './pages/About'
import BlogPage from './pages/Blog'
import BlogDetailPage from './pages/BlogDetail'
import SignInPage from './pages/SignIn'
import SignUpPage from './pages/SignUp'
import ContactPage from './pages/Contact'
import SupportPage from './pages/Support'
import TermsPage from './pages/Terms'
import PrivacyPage from './pages/Privacy'
import NotFoundPage from './pages/NotFound'
import ScrollToTop from './components/ScrollToTop'
import GamesPage from './pages/Games'
import BackgroundDecor from './components/BackgroundDecor'
import ErrorBoundary from './components/ErrorBoundary'
import PaymentsPage from './pages/Payments'
import WalletPage from './pages/Wallet'
import SupportAgentPage from './pages/SupportAgent'
import GamesDicePage from './pages/GamesDice'
import AdminContentPage from './pages/AdminContent'
import TopBanner from './components/TopBanner'
import { ContentProvider } from './content/ContentContext'

/**
 * RootLayout
 * -----------------------------------------
 * Shared page chrome: global animated background + content outlet.
 * Uses z-0 for background and z-10 for content to ensure background never overlaps.
 * Wraps children with ContentProvider to enable runtime content overrides.
 */
function RootLayout() {
  return (
    <div className="relative min-h-screen text-white bg-[#0c0b11]">
      {/* Background layer (emerald glows) — emblem bubbles disabled per request */}
      <BackgroundDecor showEmblems={false} />

      {/* Foreground content wrapper to guarantee it sits above the background */}
      <div className="relative z-10">
        <ContentProvider>
          {/* Scroll position reset on navigation */}
          <ScrollToTop />

          {/* Global, content-driven announcement */}
          <TopBanner />

          {/* Routed content with global error boundary */}
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </ContentProvider>
      </div>
    </div>
  )
}

/**
 * App
 * -----------------------------------------
 * Data router (hash) setup to match dependency "react-router" v7.
 */
export default function App() {
  const router = createHashRouter([
    {
      path: '/',
      element: <RootLayout />,
      children: [
        { index: true, element: <HomePage /> },
        { path: 'about', element: <AboutPage /> },
        { path: 'games', element: <GamesPage /> },
        { path: 'games/dice', element: <GamesDicePage /> },

        { path: 'blog', element: <BlogPage /> },
        { path: 'blog/:id', element: <BlogDetailPage /> },

        // Auth
        { path: 'auth/sign-in', element: <SignInPage /> },
        { path: 'auth/sign-up', element: <SignUpPage /> },

        // Wallet (logged-in landing)
        { path: 'wallet', element: <WalletPage /> },

        // Contact
        { path: 'contact', element: <ContactPage /> },

        // Support (user) + Support Agent (staff)
        { path: 'support', element: <SupportPage /> },
        { path: 'support/agent', element: <SupportAgentPage /> },

        // Payments Guide
        { path: 'payments', element: <PaymentsPage /> },

        // Admin (local content manager)
        { path: 'admin/content', element: <AdminContentPage /> },

        // Legal
        { path: 'pages/terms', element: <TermsPage /> },
        { path: 'pages/privacy', element: <PrivacyPage /> },

        // 404 fallback (catch-all)
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ])

  return <RouterProvider router={router} />
}
