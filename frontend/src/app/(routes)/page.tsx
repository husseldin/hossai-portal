'use client'

import { motion } from 'framer-motion'
import { CardWidget } from '@/components/cards/card-widget'
import { Button } from '@/components/ui/button'
import { 
  Activity, 
  Server, 
  Brain, 
  Database,
  Play,
  Settings,
  BarChart3
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { apiEndpoints, queryKeys } from '@/lib/queryClient'
import { useEffect, useState } from 'react'

export default function HomePage() {
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])

  const { data: healthData, isLoading } = useQuery({
    queryKey: queryKeys.health,
    queryFn: () => apiEndpoints.getHealthSummary().then(res => res.data),
    refetchInterval: 5000,
    enabled: mounted,
  })

  const quickActions = [
    { name: 'View Dashboard', href: '/dashboard', icon: BarChart3, color: 'primary' },
    { name: 'Manage Models', href: '/models', icon: Brain, color: 'secondary' },
    { name: 'System Settings', href: '/settings', icon: Settings, color: 'default' },
  ]

  if (!mounted) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-tangerine-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center space-y-4"
      >
        <div className="relative">
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ 
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="w-20 h-20 bg-gradient-ai rounded-full mx-auto flex items-center justify-center shadow-ai"
          >
            <Brain className="h-10 w-10 text-white" />
          </motion.div>
        </div>
        
        <h1 className="text-4xl font-bold text-foreground">
          Welcome to OnePortal
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Your AI-powered infrastructure control center. Monitor, manage, and optimize your systems with ease.
        </p>
      </motion.div>

      {/* System Status Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <CardWidget
          title="System Health"
          value={healthData?.degraded ? "Degraded" : "Healthy"}
          icon={Activity}
          color={healthData?.degraded ? "warning" : "success"}
          trend={healthData?.host ? {
            value: Math.round(healthData.host.cpu),
            label: "CPU Usage"
          } : undefined}
        />
        
        <CardWidget
          title="Active Models"
          value={healthData?.models?.loaded || 0}
          icon={Brain}
          color="primary"
        />
        
        <CardWidget
          title="Running Containers"
          value={healthData?.docker?.running || 0}
          icon={Server}
          color="secondary"
        />
        
        <CardWidget
          title="Database Status"
          value={healthData?.db?.status || "Unknown"}
          icon={Database}
          color={healthData?.db?.status === "ok" ? "success" : "danger"}
        />
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="space-y-6"
      >
        <h2 className="text-2xl font-bold text-foreground">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickActions.map((action, index) => (
            <motion.div
              key={action.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 + index * 0.1 }}
            >
              <Button
                variant="outline"
                className="w-full h-20 flex flex-col items-center justify-center space-y-2 hover:shadow-lg transition-all duration-200"
                asChild
              >
                <a href={action.href}>
                  <action.icon className="h-6 w-6" />
                  <span className="font-medium">{action.name}</span>
                </a>
              </Button>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* System Overview */}
      {healthData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="bg-card rounded-lg p-6 border"
        >
          <h2 className="text-2xl font-bold text-foreground mb-4">System Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">Resource Usage</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>CPU Usage</span>
                  <span className="font-medium">{healthData.host?.cpu?.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Memory Usage</span>
                  <span className="font-medium">{healthData.host?.mem_used?.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Disk Usage</span>
                  <span className="font-medium">{healthData.host?.disk_used?.toFixed(1)}%</span>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-2">Services</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Docker Containers</span>
                  <span className="font-medium">
                    {healthData.docker?.running}/{healthData.docker?.total}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Vector Collections</span>
                  <span className="font-medium">{healthData.vector?.collections || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>DB Connections</span>
                  <span className="font-medium">{healthData.db?.connections || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
