'use client'

import { useState } from 'react'
import { SidebarNav } from './sidebar-nav'
import { TopBar } from './top-bar'
import { cn } from '@/lib/utils'

interface MainLayoutProps {
  children: React.ReactNode
  className?: string
}

export function MainLayout({ children, className }: MainLayoutProps) {
  const [isPaused, setIsPaused] = useState(false)

  return (
    <div className="flex h-screen bg-background text-foreground theme-transition">
      {/* Sidebar */}
      <aside className="border-r border-border bg-card theme-transition">
        <SidebarNav />
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar onPauseToggle={setIsPaused} isPaused={isPaused} />

        <main className={cn('flex-1 overflow-auto p-6', className)}>
          {children}
        </main>
      </div>
    </div>
  )
}
