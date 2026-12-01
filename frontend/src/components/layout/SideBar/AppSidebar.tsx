import { LayoutDashboard, GitPullRequest, Settings, ShieldCheck } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import type { SidebarProps } from './types'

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

export function AppSidebar({
  currentPath: currentPathProp,
  isAdmin = false,
  className = '',
  ...props
}: SidebarProps) {
  const { pathname } = useLocation()
  const currentPath = currentPathProp ?? pathname
  const items = isAdmin
    ? [
        ...navigationItems,
        {
          label: 'Administration',
          path: '/admin',
          icon: ShieldCheck,
        },
      ]
    : navigationItems

  return (
    <aside
      className={`
        hidden w-64 shrink-0 border-r border-border
        bg-surface md:flex md:flex-col
        ${className}
      `}
      {...props}
    >
      <div className="flex h-16 items-center border-b border-border px-6">
        <span className="text-lg font-bold text-primary">CodeReview AI</span>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {items.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/dashboard'}
            aria-current={currentPath === path ? 'page' : undefined}
            className={({ isActive }) => `
              flex items-center gap-3 rounded-md px-3 py-2.5
              text-sm font-medium transition-colors
              ${
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-text-secondary hover:bg-background hover:text-text-primary'
              }
            `}
          >
            <Icon size={19} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
