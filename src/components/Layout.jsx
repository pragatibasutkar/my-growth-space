import { NavLink, Outlet } from 'react-router-dom'
import { Download } from 'lucide-react'
import { navItems } from '../data/nav.js'
import useInstallPrompt from '../hooks/useInstallPrompt.js'
import UpdateToast from './UpdateToast.jsx'

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <img src={import.meta.env.VITE_LOGO_URL ?? '/logo.svg'} alt="" className="h-9 w-9 shadow-sm rounded-xl" />
      <span className="text-lg font-semibold text-lavender-700">My Growth Space</span>
    </div>
  )
}

export default function Layout() {
  const { canInstall, install } = useInstallPrompt()

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender-50 via-cream-50 to-blush-50">
      {/* Sidebar — tablets and up */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-lavender-100 bg-white/60 px-5 py-6 backdrop-blur md:flex">
        <Brand />
        <nav className="mt-10 flex flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-lavender-100 text-lavender-700'
                    : 'text-ink/70 hover:bg-blush-50 hover:text-ink'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </nav>
        {canInstall && (
          <button
            onClick={install}
            className="mt-auto flex items-center justify-center gap-2 rounded-xl bg-lavender-500 px-3 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-lavender-600"
          >
            <Download className="h-4 w-4" /> Install app
          </button>
        )}
        <div className={`${canInstall ? 'mt-3' : 'mt-auto'} rounded-2xl bg-gradient-to-br from-blush-100 to-lavender-100 p-4 text-sm`}>
          <p className="font-medium text-lavender-700">Small steps count 🌱</p>
          <p className="mt-1 text-ink/70">Showing up today is already growth.</p>
        </div>
      </aside>

      {/* Top bar — phones */}
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-lavender-100 bg-white/70 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur md:hidden">
        <Brand />
        {canInstall && (
          <button
            onClick={install}
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-lavender-500 px-3 py-1.5 text-xs font-medium text-white shadow-sm"
          >
            <Download className="h-3.5 w-3.5" /> Install
          </button>
        )}
      </header>

      <main className="px-4 pb-28 pt-6 sm:px-6 md:ml-64 md:px-10 md:pb-10 md:pt-10">
        <Outlet />
      </main>

      {/* Bottom nav — phones */}
      <nav className="fixed inset-x-0 bottom-0 z-10 flex justify-around border-t border-lavender-100 bg-white/85 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden">
        {navItems.map(({ to, label, short, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition ${
                isActive ? 'text-lavender-600' : 'text-ink/50'
              }`
            }
          >
            <Icon className="h-5 w-5" />
            {short ?? label}
          </NavLink>
        ))}
      </nav>

      <UpdateToast />
    </div>
  )
}
