'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import { ToastProvider } from '@/components/ui/Toast'

const NAV = [
  { href: '/',           label: 'Home',      icon: '🏠' },
  { href: '/schedule',   label: 'Schedule',  icon: '📅' },
  { href: '/residents',  label: 'Residents', icon: '👥' },
  { href: '/bookings/new', label: 'Book',    icon: '➕' },
  { href: '/settings',   label: 'Settings',  icon: '⚙️' },
]

function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 pb-safe">
      <div className="flex max-w-2xl mx-auto">
        {NAV.map(item => {
          const active = item.href === '/'
            ? pathname === '/'
            : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 transition-colors',
                active ? 'text-sage-700' : 'text-gray-400 hover:text-gray-600'
              )}
            >
              <span className={cn('text-2xl leading-none', item.href === '/bookings/new' && active && 'scale-110')}>{item.icon}</span>
              <span className={cn('text-[10px] font-semibold leading-none', active && 'text-sage-700')}>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

function SideNav() {
  const pathname = usePathname()
  const { user, signOut } = useAuth()

  return (
    <aside className="hidden md:flex flex-col w-56 shrink-0 bg-white border-r border-gray-200 min-h-screen sticky top-0">
      <div className="px-5 py-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sage-600 flex items-center justify-center text-white text-lg">✂️</div>
          <div>
            <div className="font-bold text-gray-900 text-sm leading-tight">Hair Appointments</div>
            <div className="text-xs text-gray-500">Booking system</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(item => {
          const active = item.href === '/'
            ? pathname === '/'
            : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                active
                  ? 'bg-sage-50 text-sage-700 font-semibold'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <span className="text-xl w-6 text-center">{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="px-5 py-4 border-t border-gray-100">
        <p className="text-xs text-gray-500 truncate mb-2">{user?.email}</p>
        <button onClick={signOut} className="text-sm text-gray-500 hover:text-red-600 transition-colors">
          Sign out
        </button>
      </div>
    </aside>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <div className="flex min-h-screen bg-warm-50">
        <SideNav />
        <main className="flex-1 min-w-0">
          <div className="max-w-2xl mx-auto px-4 py-6 mb-nav md:mb-0 md:py-8">
            {children}
          </div>
        </main>
        <div className="md:hidden">
          <BottomNav />
        </div>
      </div>
    </ToastProvider>
  )
}
