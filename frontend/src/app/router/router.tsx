import { createBrowserRouter } from 'react-router-dom'
import { ProtectedLayout } from '../../components/layout/ProtectedLayout'
import { LoginPage } from '../../features/auth/pages/LoginPage'
import { RegistrationPage } from '../../features/auth/pages/RegistrationPage'
import { VerificationPage } from '../../features/auth/pages/VerifcationPage'
import { ForgotPasswordPage } from '../../features/auth/pages/ForgotPasswordPage'
import { ResetPasswordPage } from '../../features/auth/pages/ResetPasswordPage'
import { ProtectedRoute } from './ProtectedRoute'
import { PublicLayout } from '../../components/layout/PublicLayout'
import {
  DashboardPage,
  NotFoundPage,
  ReviewsPage,
  SettingsPage,
  UnauthorizedPage,
} from './PlaceholderPages'

export const routes = [
  // Public routes
  // Public routes
  {
    element: <PublicLayout />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/register',
        element: <RegistrationPage />,
      },
      {
        path: '/verify-email',
        element: <VerificationPage />,
      },
      {
        path: '/forgot-password',
        element: <ForgotPasswordPage />,
      },
      {
        path: '/reset-password',
        element: <ResetPasswordPage />,
      },
    ],
  },
  {
    path: '/unauthorized',
    element: <UnauthorizedPage />,
  },

  // Protected routes
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <ProtectedLayout />,
        children: [
          {
            path: '/dashboard',
            element: <DashboardPage />,
          },
          {
            path: '/reviews',
            element: <ReviewsPage />,
          },
          {
            path: '/settings',
            element: <SettingsPage />,
          },

          // Administrator-only routes will be added here later.
        ],
      },
    ],
  },
  // Fallback route
  {
    path: '*',
    element: <NotFoundPage />,
  },
]

export const router = createBrowserRouter(routes)
