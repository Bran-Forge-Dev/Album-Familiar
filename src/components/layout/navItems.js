import { Images, PawPrint, User, Users } from 'lucide-react'

export const NAV_ITEMS = [
  { to: '/', label: 'Álbumes', icon: Images, end: true },
  { to: '/mascotas', label: 'Peludos', icon: PawPrint },
  { to: '/familia', label: 'Familia', icon: Users },
  { to: '/perfil', label: 'Perfil', icon: User },
]
