import { Outlet } from 'react-router'
import type { User } from '@supabase/supabase-js'
import Header from '../components/header'

export default function Layout({ user }: { user: User }) {
  return (
    <div className="app-page min-h-screen bg-background text-foreground">
      <Header username={user.user_metadata.username} />
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>
    </div>
  )
}
