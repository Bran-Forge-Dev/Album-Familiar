import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { isSupabaseConfigured } from './lib/supabase'
import ComingSoon from './pages/ComingSoon'
import ConfigMissing from './pages/ConfigMissing'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Profile from './pages/Profile'

export default function App() {
  if (!isSupabaseConfigured) return <ConfigMissing />

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<ComingSoon title="Álbumes" subtitle="Todos nuestros recuerdos." />} />
              <Route path="mascotas" element={<ComingSoon title="Nuestros Peludos" subtitle="Los miembros de cuatro patas." />} />
              <Route path="familia" element={<ComingSoon title="Familia" subtitle="Las fotos de cada quien." />} />
              <Route path="subir" element={<ComingSoon title="Subir recuerdo" subtitle="Comparte fotos con la familia." />} />
              <Route path="perfil" element={<Profile />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
