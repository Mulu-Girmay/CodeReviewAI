import { NavLink } from 'react-router-dom'
import { administratorNavigationItems, developerNavigationItems } from '../SideBar/SideBarItems'
import type { BottomTabBarProps } from './types'

export function AppBottomTabBar({ isAdmin = false, className = '', ...props }: BottomTabBarProps) {
  const items = isAdmin ? administratorNavigationItems : developerNavigationItems

  return (
    <nav
      aria-label="Mobile navigation"
      className={`
        fixed inset-x-0 bottom-0 z-40 overflow-x-auto
        border-t border-border bg-sidebar-background
        px-1 pb-[env(safe-area-inset-bottom)] pt-1 shadow-[0_-4px_8px_-4px_rgba(0,0,0,0.16)]
        md:hidden
        ${className}
      `}
      {...props}
    >
      <div className="mx-auto flex min-h-16 w-full max-w-screen-md items-stretch justify-around gap-1">
        {items.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/dashboard'}
            className={({ isActive }) => `
              flex min-w-14 flex-1 flex-col items-center justify-center gap-1
              rounded-md px-1 py-1.5 text-center text-[10px] font-medium leading-tight
              transition-colors sm:text-xs
              ${
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-text-secondary hover:bg-background hover:text-text-primary'
              }
            `}
          >
            <Icon size={19} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
