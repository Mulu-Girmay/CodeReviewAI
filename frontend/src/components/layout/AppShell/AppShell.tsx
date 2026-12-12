import { useAppSelector } from '../../../app/store/hooks'
import { AppSidebar } from '../SideBar/AppSidebar'
import { AppBottomTabBar } from '../BottomBar/AppBottomBar'
import { AppTopBar } from '../TopBar/AppTopBar'
import { ThemeToggle } from '../ThemeToggle/ThemeToggle'
import type { AppShellProps } from './types'
import { AppUserMenu } from '../UserMenu/AppUserMenu'
import { AppMobileAdminMenu } from '../SideBar/AppMobileAdminMenu'

export function AppShell({ children, onLogout }: AppShellProps) {
  const user = useAppSelector((state) => state.auth.user)

  const isAdmin = user?.role === 'ADMINISTRATOR'

  return (
    <div className="min-h-screen bg-background text-text-primary">
      <div className="flex min-h-screen">
        <AppSidebar isAdmin={isAdmin} />

        <div className="flex min-w-0 flex-1 flex-col">
          <AppTopBar
            children={
              <span className="text-lg font-bold text-primary md:hidden">CodeReview AI</span>
            }
            actions={
              <>
                {isAdmin && <AppMobileAdminMenu />}
                <ThemeToggle />
                <AppUserMenu onLogout={onLogout} />
              </>
            }
          />

          <main
            className={`flex-1 px-3 py-4 ${isAdmin ? 'pb-6' : 'pb-24'} md:py-5 md:pl-3 md:pr-5`}
          >
            {children}
          </main>

          {!isAdmin && <AppBottomTabBar />}
        </div>
      </div>
    </div>
  )
}
