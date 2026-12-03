import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { administratorNavigationItems } from './SideBarItems'

export function AppMobileAdminMenu() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="relative z-40 md:hidden">
      <button
        type="button"
        aria-label={isOpen ? 'Close admin navigation' : 'Open admin navigation'}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex size-9 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-background hover:text-text-primary focus-visible:outline-2 focus-visible:outline-primary"
      >
        {isOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close admin navigation menu"
            className="fixed inset-0 z-30 cursor-default"
            onClick={() => setIsOpen(false)}
          />

          <nav
            aria-label="Admin navigation"
            className="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border border-border bg-surface p-2 shadow-lg"
          >
            {administratorNavigationItems.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/dashboard'}
                onClick={() => setIsOpen(false)}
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
                <Icon size={18} aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>
        </>
      )}
    </div>
  )
}
