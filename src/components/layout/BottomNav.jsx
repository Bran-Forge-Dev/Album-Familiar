import { Plus } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { NAV_ITEMS } from './navItems'

function NavButton({ to, label, icon: Icon, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex flex-1 flex-col items-center gap-1 py-2 text-[11px] font-semibold transition-colors ${
          isActive ? 'text-bosque-600' : 'text-tinta-500'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${isActive ? 'bg-bosque-100' : ''}`}>
            <Icon className="size-5" strokeWidth={isActive ? 2.5 : 2} />
          </span>
          {label}
        </>
      )}
    </NavLink>
  )
}

export default function BottomNav() {
  const [first, second, third, fourth] = NAV_ITEMS

  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-crema-200 bg-crema-50/95 backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-lg items-end px-2">
        <NavButton {...first} />
        <NavButton {...second} />
        <div className="flex flex-1 justify-center">
          <Link
            to="/subir"
            aria-label="Subir recuerdo"
            className="-mt-6 mb-1 flex size-14 items-center justify-center rounded-full bg-terracota-500 text-crema-50 shadow-elevada ring-4 ring-crema-100 transition active:scale-90"
          >
            <Plus className="size-7" strokeWidth={2.75} />
          </Link>
        </div>
        <NavButton {...third} />
        <NavButton {...fourth} />
      </div>
    </nav>
  )
}
