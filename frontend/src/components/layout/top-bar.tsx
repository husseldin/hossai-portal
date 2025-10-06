'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu'
import { 
  Search, 
  Bell, 
  Settings, 
  Moon, 
  Sun,
  Play,
  Pause,
  Activity,
  AlertTriangle,
  CheckCircle,
  Info,
  X
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

interface TopBarProps {
  className?: string
  onPauseToggle?: (paused: boolean) => void
  isPaused?: boolean
}

export function TopBar({ className, onPauseToggle, isPaused = false }: TopBarProps) {
  const { theme, setTheme } = useTheme()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'success', message: 'System backup completed successfully', time: '2 min ago', read: false, action: '/database' },
    { id: 2, type: 'warning', message: 'High CPU usage detected on node-1', time: '5 min ago', read: false, action: '/metrics?node=node1' },
    { id: 3, type: 'info', message: 'New model loaded: llama3.1:8b', time: '10 min ago', read: true, action: '/models' },
    { id: 4, type: 'error', message: 'Database connection timeout', time: '15 min ago', read: true, action: '/database' },
  ])
  const [hasNewNotifications, setHasNewNotifications] = useState(true)

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  const togglePause = () => {
    onPauseToggle?.(!isPaused)
  }

  const markAsRead = (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
    setHasNewNotifications(notifications.some(n => !n.read && n.id !== id))
  }

  const clearAllNotifications = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    setHasNewNotifications(false)
  }

  const handleNotificationClick = (notification: any) => {
    // Mark as read
    markAsRead(notification.id)
    
    // Navigate to relevant page
    if (notification.action) {
      router.push(notification.action)
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case 'error': return <X className="h-4 w-4 text-red-500" />
      default: return <Info className="h-4 w-4 text-blue-500" />
    }
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <header className={cn('flex items-center justify-between px-6 py-4 border-b bg-background theme-transition', className)}>
      {/* Left side - Search */}
      <div className="flex items-center space-x-4 flex-1">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search services, models, logs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 w-80 input-hossai"
          />
        </div>
      </div>

      {/* Center - Status */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Activity className="h-5 w-5 text-green-500 animate-pulse" />
          <span className="text-sm font-medium">All Systems Operational</span>
          <Badge variant="outline" className="text-green-600 border-green-200">
            Healthy
          </Badge>
        </div>
      </div>

      {/* Right side - Actions */}
      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={togglePause}
          className={cn(
            'transition-all duration-300 hover:scale-105',
            isPaused ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' : 'bg-green-100 text-green-700 hover:bg-green-200'
          )}
        >
          {isPaused ? <Play className="h-5 w-5 mr-2" /> : <Pause className="h-5 w-5 mr-2" />}
          {isPaused ? 'Resume' : 'Pause'} Live
        </Button>

            {/* Notifications Dropdown */}
            <TooltipProvider>
              <DropdownMenu>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="relative transition-all duration-300 hover:scale-105">
                        <Bell className={cn(
                          "h-5 w-5 transition-all duration-300",
                          hasNewNotifications && "animate-bounce"
                        )} />
                        {unreadCount > 0 && (
                          <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-red-500 text-white">
                            {unreadCount}
                          </Badge>
                        )}
                      </Button>
                    </DropdownMenuTrigger>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Click to view notifications</p>
                  </TooltipContent>
                </Tooltip>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Notifications</span>
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAllNotifications}
                  className="h-6 px-2 text-xs"
                >
                  Clear All
                </Button>
              )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
                {notifications.length > 0 ? (
                  notifications.map((notification) => (
                    <DropdownMenuItem
                      key={notification.id}
                      className={cn(
                        "flex items-start space-x-3 p-3 cursor-pointer hover:bg-accent/20 transition-colors",
                        !notification.read && "bg-accent/10"
                      )}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      {getNotificationIcon(notification.type)}
                      <div className="flex-1 min-w-0">
                        <p className={cn(
                          "text-sm",
                          !notification.read && "font-semibold"
                        )}>
                          {notification.message}
                        </p>
                        <p className="text-xs text-muted-foreground">{notification.time}</p>
                        {notification.action && (
                          <p className="text-xs text-primary mt-1">Click to view details</p>
                        )}
                      </div>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0" />
                      )}
                    </DropdownMenuItem>
                  ))
                ) : (
                  <DropdownMenuItem disabled>
                    <p className="text-sm text-muted-foreground">No notifications</p>
                  </DropdownMenuItem>
                )}
          </DropdownMenuContent>
        </DropdownMenu>
      </TooltipProvider>

        <Button 
          variant="outline" 
          size="sm" 
          onClick={toggleTheme}
          className="transition-all duration-300 hover:scale-105 hover:shadow-lg"
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>

        <Button 
          variant="outline" 
          size="sm"
          className="transition-all duration-300 hover:scale-105 hover:shadow-lg"
        >
          <Settings className="h-5 w-5" />
        </Button>
      </div>
    </header>
  )
}
