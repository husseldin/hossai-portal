'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Home, 
  BarChart3, 
  Workflow, 
  Brain, 
  Activity, 
  Settings,
  Server,
  Database,
  Search,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navigation = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
  { name: 'Agents', href: '/agents', icon: Workflow },
  { name: 'Models', href: '/models', icon: Brain },
  { name: 'Metrics', href: '/metrics', icon: Activity },
  { name: 'Settings', href: '/settings', icon: Settings },
]

const systemNav = [
  { name: 'Services', href: '/services', icon: Server },
  { name: 'Database', href: '/database', icon: Database },
  { name: 'Vector DB', href: '/vector', icon: Search },
]

interface SidebarNavProps {
  className?: string
}

export function SidebarNav({ className }: SidebarNavProps) {
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(false)

  return (
    <div className={cn(
      'flex flex-col h-full transition-all duration-300',
      isCollapsed ? 'w-16' : 'w-64',
      className
    )}>
      {/* Logo */}
      <div className="flex items-center px-4 py-6 border-b">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-ai rounded-lg flex items-center justify-center">
            <Brain className="h-5 w-5 text-white" />
          </div>
          {!isCollapsed && (
            <div>
              <h1 className="text-lg font-bold text-foreground">OnePortal</h1>
              <p className="text-xs text-muted-foreground">Control Center</p>
            </div>
          )}
        </div>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="ml-auto p-1 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-1">
        <div className="space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link key={item.name} href={item.href}>
                <Button
                  variant={isActive ? 'secondary' : 'ghost'}
                  className={cn(
                    'w-full justify-start transition-all duration-300 hover:scale-105',
                    isActive && 'bg-gradient-to-r from-primary to-accent text-white shadow-lg'
                  )}
                  title={isCollapsed ? item.name : undefined}
                >
                  <item.icon className={cn("h-4 w-4", !isCollapsed && "mr-3")} />
                  {!isCollapsed && item.name}
                </Button>
              </Link>
            )
          })}
        </div>

        {/* System Section */}
        <div className="pt-4">
          <h3 className={cn(
            "px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider transition-opacity duration-300",
            isCollapsed && "opacity-0"
          )}>
            System
          </h3>
          <div className="mt-2 space-y-1">
            {systemNav.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link key={item.name} href={item.href}>
                  <Button
                    variant={isActive ? 'secondary' : 'ghost'}
                    className={cn(
                      'w-full justify-start transition-all duration-300 hover:scale-105',
                      isActive && 'bg-gradient-to-r from-primary to-accent text-white shadow-lg'
                    )}
                    title={isCollapsed ? item.name : undefined}
                  >
                    <item.icon className={cn("h-4 w-4", !isCollapsed && "mr-3")} />
                    {!isCollapsed && item.name}
                  </Button>
                </Link>
              )
            })}
          </div>
        </div>
      </nav>

      {/* Status */}
      <div className="px-4 py-4 border-t">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          {!isCollapsed && <span className="text-sm text-muted-foreground">System Online</span>}
        </div>
      </div>
    </div>
  )
}
