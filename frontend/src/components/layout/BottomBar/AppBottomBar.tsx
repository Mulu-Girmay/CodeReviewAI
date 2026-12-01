import { LayoutDashboard, GitPullRequest, Settings, ShieldCheck } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import type { BottomTabBarProps } from './types'

const navigationItems = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Reviews',
    path: '/reviews',
    icon: GitPullRequest,
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: Settings,
  },
]

export function AppBottomTabBar({ isAdmin = false, className = '', ...props }: BottomTabBarProps) {
  const items = isAdmin
    ? [
        ...navigationItems,
        {
          label: 'Admin',
          path: '/admin',
          icon: ShieldCheck,
        },
      ]
    : navigationItems

  return (
    <nav
      aria-label="Mobile navigation"
      className={`
        fixed inset-x-0 bottom-0 z-40
        flex items-center justify-around
        border-t border-border bg-surface
        px-2 pb-[env(safe-area-inset-bottom)] pt-2
        md:hidden
        ${className}
      `}
      {...props}
    >
      {items.map(({ label, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === '/dashboard'}
          className={({ isActive }) => `
            flex flex-1 flex-col items-center gap-1
            py-1 text-xs transition-colors
            ${isActive ? 'font-semibold text-primary' : 'text-text-secondary'}
          `}
        >
          <Icon size={21} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
