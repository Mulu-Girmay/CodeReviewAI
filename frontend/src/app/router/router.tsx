import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedLayout } from '../../components/layout/ProtectedLayout'
import { LoginPage } from '../../features/auth/pages/LoginPage'
import { RegistrationPage } from '../../features/auth/pages/RegistrationPage'
import { VerificationPage } from '../../features/auth/pages/VerifcationPage'
import { ForgotPasswordPage } from '../../features/auth/pages/ForgotPasswordPage'
import { ResetPasswordPage } from '../../features/auth/pages/ResetPasswordPage'
import { ChangeTemporaryPasswordPage } from '../../features/auth/pages/ChangeTemporaryPasswordPage'
import { NewReviewPage } from '../../features/user/reviews/pages/NewReview/NewReview'
import { DashboardPage } from '../../features/user/dashboard/pages/DashboardPage'
import { ReviewDetailsPage } from '../../features/user/reviews/pages/ReviewDetails/ReviewDetailsPage'
import { HistoryPage } from '../../features/user/reviews/pages/History/HistoryPage'
import { SettingsPage } from '../../features/shared/settings/pages/SettingsPage'
import { UsersPage } from '../../features/admin/users/pages/UsersPage'
import { AuditLogPage } from '../../features/admin/audit/pages/AuditLogPage'
import { ProtectedRoute } from './ProtectedRoute'
import { PublicLayout } from '../../components/layout/PublicLayout'
import { RoleGuard } from './RoleGuard'
import { NotFoundPage, ReviewsPage, UnauthorizedPage } from './PlaceholderPages'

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
        path: '/change-password',
        element: <ChangeTemporaryPasswordPage />,
      },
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
            path: '/reviews/:reviewId',
            element: <ReviewDetailsPage />,
          },
          {
            path: '/new-review',
            element: <NewReviewPage />,
          },
          {
            path: '/history',
            element: <HistoryPage />,
          },
          {
            path: '/account',
            element: <Navigate to="/settings" replace />,
          },
          {
            path: '/settings',
            element: <SettingsPage />,
          },
          {
            element: <RoleGuard allowedRoles={['ADMINISTRATOR']} />,
            children: [
              {
                path: '/users',
                element: <UsersPage />,
              },
              {
                path: '/audit-log',
                element: <AuditLogPage />,
              },
            ],
          },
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
