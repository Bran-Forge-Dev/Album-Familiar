import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'
import TopNav from './TopNav'

export default function AppLayout() {
  return (
    <div className="min-h-dvh">
      <TopNav />
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 md:px-6 md:pt-10 md:pb-12">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
