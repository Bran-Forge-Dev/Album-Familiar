import { Plus } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Avatar from '../ui/Avatar'
import Logo from '../ui/Logo'
import { NAV_ITEMS } from './navItems'

export default function TopNav() {
  const { profile } = useAuth()
  const links = NAV_ITEMS.filter((item) => item.to !== '/perfil')

  return (
    <header className="sticky top-0 z-30 hidden border-b border-crema-200 bg-crema-100/85 backdrop-blur-md md:block">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <Logo />
          <span className="font-display text-xl font-semibold text-tinta-900">Álbum Familiar</span>
        </Link>

        <nav className="flex items-center gap-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive ? 'bg-bosque-500 text-crema-50' : 'text-tinta-700 hover:bg-crema-200'
                }`
              }
            >
              <Icon className="size-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-4">
          <Link
            to="/subir"
            className="flex items-center gap-2 rounded-full bg-terracota-500 px-5 py-2.5 text-sm font-bold text-crema-50 shadow-suave transition hover:bg-terracota-600 active:scale-95"
          >
            <Plus className="size-4" strokeWidth={3} />
            Subir recuerdo
          </Link>
          <NavLink to="/perfil" aria-label="Mi perfil" className="rounded-full transition hover:opacity-90">
            <Avatar path={profile?.avatar_url} name={profile?.nombre} />
          </NavLink>
        </div>
      </div>
    </header>
  )
}
