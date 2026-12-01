import { useAppSelector } from '../../../app/store/hooks'
import { AppSidebar } from '../SideBar/AppSidebar'
import { AppBottomTabBar } from '../BottomBar/AppBottomBar'
import { AppTopBar } from '../TopBar/AppTopBar'
import { ThemeToggle } from '../ThemeToggle/ThemeToggle'
import type { AppShellProps } from './types'
import { AppUserMenu } from '../UserMenu/AppUserMenu'

export function AppShell({ children, onLogout }: AppShellProps) {
  const user = useAppSelector((state) => state.auth.user)

  const isAdmin = user?.role === 'ADMINISTRATOR'

  return (
    <div className="min-h-screen bg-background text-text-primary">
      <div className="flex min-h-screen">
        <AppSidebar isAdmin={isAdmin} />

        <div className="flex min-w-0 flex-1 flex-col">
          <AppTopBar
            actions={
              <>
                <ThemeToggle />
                <AppUserMenu onLogout={onLogout} />
              </>
            }
          />

          <main className="flex-1 p-4 pb-24 md:p-6 ">{children}</main>

          <AppBottomTabBar isAdmin={isAdmin} />
        </div>
      </div>
    </div>
  )
}
