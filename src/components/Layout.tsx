import type { ReactNode } from 'react'
import Sidebar from './Sidebar'
import BottomNav from './BottomNav'
import TopBar from './TopBar'
import MenuSheet from './MenuSheet'
import AddSheet from './AddSheet'

// Responsive shell:
//  - phone / tablet-portrait: TopBar (brand + ☰ / back) + content + bottom nav
//  - tablet-landscape / desktop (lg+): fixed left sidebar + widened content
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-svh lg:pl-60">
      <Sidebar />
      <TopBar />
      <main className="mx-auto w-full max-w-md sm:max-w-2xl lg:max-w-4xl px-5 sm:px-8 lg:px-12 pt-6 sm:pt-8 lg:pt-16 pb-32 lg:pb-16">
        {children}
      </main>
      <BottomNav />
      <MenuSheet />
      <AddSheet />
    </div>
  )
}
