import { useState } from 'react'
import { ChevronDown, User, Settings, LogOut } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppSelector } from '../../../app/store/hooks'
import type { UserMenuProps } from './types'

export function AppUserMenu({ onLogout }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false)

  const user = useAppSelector((state) => state.auth.user)

  if (!user) return null

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="
          flex items-center gap-2 rounded-md p-2
          transition-colors hover:bg-background
        "
      >
        <div
          className="
          flex size-9 items-center justify-center
          rounded-full bg-primary/10
          text-sm font-semibold text-primary
        "
        >
          {user.name.charAt(0).toUpperCase()}
        </div>

        <span className="hidden text-sm font-medium text-text-primary sm:block">{user.name}</span>

        <ChevronDown size={16} className="text-text-secondary" />
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close user menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setIsOpen(false)}
          />

          <div
            role="menu"
            className="
              absolute right-0 top-full z-50 mt-2
              w-60 rounded-lg border border-border
              bg-surface p-2 shadow-lg
            "
          >
            <div className="border-b border-border px-3 py-2">
              <p className="text-sm font-semibold text-text-primary">{user.name}</p>
              <p className="truncate text-xs text-text-secondary">{user.email}</p>
            </div>

            <Link
              to="/account"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="
                flex w-full items-center gap-3
                rounded-md px-3 py-2 text-sm
                text-text-primary hover:bg-background
              "
            >
              <User size={17} />
              My Profile
            </Link>

            <Link
              to="/settings"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="
                flex w-full items-center gap-3
                rounded-md px-3 py-2 text-sm
                text-text-primary hover:bg-background
              "
            >
              <Settings size={17} />
              Settings
            </Link>

            <div className="my-1 border-t border-border" />

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false)
                onLogout()
              }}
              className="
                flex w-full items-center gap-3
                rounded-md px-3 py-2 text-sm
                text-danger hover:bg-danger/10
              "
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </>
      )}
    </div>
  )
}
