import { createBrowserRouter } from 'react-router-dom'

import { ProtectedRoute } from './ProtectedRoute'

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
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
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

  // Fallback route
  {
    path: '*',
    element: <NotFoundPage />,
  },
]

export const router = createBrowserRouter(routes)
