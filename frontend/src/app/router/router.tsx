import { createBrowserRouter } from 'react-router-dom'
import { ProtectedLayout } from '../../components/layout/ProtectedLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { PublicLayout } from '../../components/layout/PublicLayout'
import {
  DashboardPage,
  LoginPage,
  NotFoundPage,
  RegisterPage,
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
        element: <RegisterPage />,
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
