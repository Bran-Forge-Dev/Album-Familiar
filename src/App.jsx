import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { isSupabaseConfigured } from './lib/supabase'
import AlbumDetail from './pages/AlbumDetail'
import Albums from './pages/Albums'
import ConfigMissing from './pages/ConfigMissing'
import Family from './pages/Family'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import PetDetail from './pages/PetDetail'
import Pets from './pages/Pets'
import Profile from './pages/Profile'
import UploadMemory from './pages/UploadMemory'

export default function App() {
  if (!isSupabaseConfigured) return <ConfigMissing />

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<Albums />} />
              <Route path="albumes/:id" element={<AlbumDetail />} />
              <Route path="mascotas" element={<Pets />} />
              <Route path="mascotas/:id" element={<PetDetail />} />
              <Route path="familia" element={<Family />} />
              <Route path="subir" element={<UploadMemory />} />
              <Route path="perfil" element={<Profile />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
