'use client'

import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CardWidget } from '@/components/cards/card-widget'
import { ChartBox } from '@/components/charts/chart-box'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Activity, 
  Server, 
  Brain, 
  Database,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react'
import { apiEndpoints, queryKeys } from '@/lib/queryClient'

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false)
  const [isLive, setIsLive] = useState(true)

  useEffect(() => {
    setMounted(true)
  }, [])

  const { data: healthData, isLoading: healthLoading } = useQuery({
    queryKey: queryKeys.health,
    queryFn: () => apiEndpoints.getHealthSummary().then(res => res.data),
    refetchInterval: isLive ? 5000 : false,
    enabled: mounted,
  })

  const { data: metricsData, isLoading: metricsLoading } = useQuery({
    queryKey: queryKeys.metrics,
    queryFn: () => apiEndpoints.getMetrics().then(res => res.data),
    refetchInterval: isLive ? 5000 : false,
    enabled: mounted,
  })

  const alerts = [
    { id: 1, type: 'warning', message: 'High CPU usage detected', time: '2 min ago' },
    { id: 2, type: 'info', message: 'Model loaded successfully', time: '5 min ago' },
    { id: 3, type: 'success', message: 'Database backup completed', time: '10 min ago' },
  ]

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case 'info': return <Clock className="h-4 w-4 text-blue-500" />
      case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />
      default: return <Activity className="h-4 w-4 text-gray-500" />
    }
  }

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'info': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'success': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (!mounted) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-tangerine-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Real-time system monitoring and metrics</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={isLive ? 'default' : 'secondary'}>
            {isLive ? 'Live' : 'Paused'}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsLive(!isLive)}
          >
            {isLive ? 'Pause' : 'Resume'} Updates
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartBox
          title="Resource Usage Over Time"
          type="line"
          dataset={{}}
        >
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <TrendingUp className="h-12 w-12 mx-auto mb-2" />
              <p>CPU, Memory, and Disk usage trends</p>
              <p className="text-sm">Chart will be implemented with ApexCharts</p>
            </div>
          </div>
        </ChartBox>

        <ChartBox
          title="Model Usage Distribution"
          type="donut"
          dataset={{}}
        >
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Brain className="h-12 w-12 mx-auto mb-2" />
              <p>Model usage and performance metrics</p>
              <p className="text-sm">Chart will be implemented with ApexCharts</p>
            </div>
          </div>
        </ChartBox>
      </div>

      {/* Alerts and System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alerts Panel */}
        <div className="bg-card rounded-lg p-6 border">
          <h3 className="text-lg font-semibold mb-4">Recent Alerts</h3>
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`flex items-start space-x-3 p-3 rounded-lg border ${getAlertColor(alert.type)}`}
              >
                {getAlertIcon(alert.type)}
                <div className="flex-1">
                  <p className="text-sm font-medium">{alert.message}</p>
                  <p className="text-xs opacity-75">{alert.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Status */}
        <div className="bg-card rounded-lg p-6 border">
          <h3 className="text-lg font-semibold mb-4">System Status</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Gateway API</span>
              <Badge variant="outline" className="text-green-600 border-green-200">
                Online
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Prometheus</span>
              <Badge variant="outline" className="text-green-600 border-green-200">
                Online
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Qdrant</span>
              <Badge variant="outline" className="text-green-600 border-green-200">
                Online
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">PostgreSQL</span>
              <Badge variant="outline" className="text-green-600 border-green-200">
                Online
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Docker Engine</span>
              <Badge variant="outline" className="text-green-600 border-green-200">
                Online
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}