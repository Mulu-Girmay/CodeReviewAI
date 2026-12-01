import { History, LayoutDashboard, GitPullRequest, ScrollText, Settings, Users } from 'lucide-react'

export const developerNavigationItems = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'New Review',
    path: '/new-review',
    icon: GitPullRequest,
  },
  {
    label: 'History',
    path: '/history',
    icon: History,
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: Settings,
  },
]

export const administratorNavigationItems = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },

  {
    label: 'History',
    path: '/history',
    icon: History,
  },

  {
    label: 'Users',
    path: '/users',
    icon: Users,
  },
  {
    label: 'Audit Log',
    path: '/audit-log',
    icon: ScrollText,
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: Settings,
  },
]
