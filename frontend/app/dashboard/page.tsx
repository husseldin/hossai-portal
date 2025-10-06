'use client'

import { useState, useEffect } from 'react'
import { CardWidget } from '@/components/cards/card-widget'
import { ChartBox } from '@/components/charts/chart-box'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ErrorBanner } from '@/components/ui/error-banner'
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

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false)
  const [isLive, setIsLive] = useState(true)

  useEffect(() => {
    setMounted(true)
  }, [])

  const alerts = [
    { id: 1, type: 'warning', message: 'High CPU usage detected', time: '2 min ago' },
    { id: 2, type: 'success', message: 'Model loaded successfully', time: '5 min ago' },
    { id: 3, type: 'info', message: 'Database backup completed', time: '10 min ago' },
  ]

  const errors = [
    {
      id: '1',
      message: 'Database connection timeout on primary server',
      timestamp: '2 minutes ago',
      severity: 'high' as const,
      source: 'PostgreSQL'
    },
    {
      id: '2',
      message: 'Memory usage exceeded 90% threshold',
      timestamp: '5 minutes ago',
      severity: 'medium' as const,
      source: 'Node-1'
    },
    {
      id: '3',
      message: 'SSL certificate expires in 7 days',
      timestamp: '1 hour ago',
      severity: 'low' as const,
      source: 'Gateway'
    }
  ]

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error': return <AlertTriangle className="h-4 w-4 text-red-500" />
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'info': return <Activity className="h-4 w-4 text-blue-500" />
      default: return <Activity className="h-4 w-4 text-gray-500" />
    }
  }

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'error': return 'bg-red-100 text-red-800 border-red-200'
      case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'info': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'success': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (!mounted) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-foreground">Loading Dashboard</h2>
            <p className="text-muted-foreground">Initializing system metrics...</p>
            <div className="flex justify-center space-x-1">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Error Banner */}
      <ErrorBanner errors={errors} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Real-time system monitoring and metrics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={isLive ? "default" : "secondary"}>
            {isLive ? 'Live' : 'Paused'}
          </Badge>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setIsLive(!isLive)}
          >
            {isLive ? 'Pause Updates' : 'Resume Updates'}
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <CardWidget
          title="System Health"
          value="Healthy"
          icon={CheckCircle}
          color="success"
          trend={{ value: 2, label: "uptime improved" }}
        />
        <CardWidget
          title="Active Models"
          value="3"
          icon={Brain}
          color="primary"
          trend={{ value: 1, label: "new model loaded" }}
        />
        <CardWidget
          title="Running Containers"
          value="5"
          icon={Server}
          color="secondary"
          trend={{ value: 2, label: "containers started" }}
        />
        <CardWidget
          title="Database Status"
          value="Online"
          icon={Database}
          color="success"
          trend={{ value: 0, label: "stable for 7 days" }}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartBox
          title="Requests Per Minute"
          type="line"
          dataset={{}}
        >
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Activity className="h-12 w-12 mx-auto mb-2 text-primary" />
              <p>API requests per minute over time</p>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Current: 1,247 req/min</span>
                  <span className="text-green-500">+12%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full" style={{ width: '75%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </ChartBox>

        <ChartBox
          title="Latency P95/P99"
          type="line"
          dataset={{}}
        >
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Clock className="h-12 w-12 mx-auto mb-2 text-accent" />
              <p>Response time percentiles</p>
              <div className="mt-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span>P95: 245ms</span>
                  <span className="text-yellow-500">+5%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>P99: 890ms</span>
                  <span className="text-red-500">+18%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div className="bg-accent h-2 rounded-full" style={{ width: '60%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </ChartBox>
      </div>

      {/* Model Usage Distribution */}
      <ChartBox
        title="Model Usage Distribution"
        type="donut"
        dataset={{}}
      >
        <div className="flex items-center justify-center h-full text-muted-foreground">
          <div className="text-center">
            <Brain className="h-12 w-12 mx-auto mb-2 text-primary" />
            <p>Model usage and performance metrics</p>
            <div className="mt-4 grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-2xl font-bold text-primary">45%</span>
                </div>
                <p className="text-sm">GPT-4</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-accent/20 flex items-center justify-center">
                  <span className="text-2xl font-bold text-accent">30%</span>
                </div>
                <p className="text-sm">Claude</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-gray-500/20 flex items-center justify-center">
                  <span className="text-2xl font-bold text-gray-400">25%</span>
                </div>
                <p className="text-sm">Others</p>
              </div>
            </div>
          </div>
        </div>
      </ChartBox>

      {/* Alerts and System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alerts Panel */}
        <div className="card-hossai p-6 hover-lift group">
          <h3 className="text-lg font-semibold mb-4 group-hover:text-primary transition-colors duration-300">
            Recent Alerts
          </h3>
          <div className="space-y-3">
            {alerts.map((alert, index) => (
              <div
                key={alert.id}
                className={`flex items-start space-x-3 p-3 rounded-lg border hover:shadow-md transition-all duration-300 hover:scale-[1.02] ${getAlertColor(alert.type)}`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                  {getAlertIcon(alert.type)}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium group-hover:text-foreground transition-colors duration-300">
                    {alert.message}
                  </p>
                  <p className="text-xs opacity-75 group-hover:opacity-100 transition-opacity duration-300">
                    {alert.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Status */}
        <div className="card-hossai p-6 hover-lift group">
          <h3 className="text-lg font-semibold mb-4 group-hover:text-primary transition-colors duration-300">
            System Status
          </h3>
          <div className="space-y-4">
            {[
              { name: 'Gateway API', status: 'Online' },
              { name: 'Prometheus', status: 'Online' },
              { name: 'Qdrant', status: 'Online' },
              { name: 'PostgreSQL', status: 'Online' },
              { name: 'Docker Engine', status: 'Online' }
            ].map((service, index) => (
              <div 
                key={service.name}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-panel/50 transition-all duration-300 hover:scale-[1.02]"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <span className="text-sm font-medium group-hover:text-foreground transition-colors duration-300">
                  {service.name}
                </span>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <Badge className="bg-green-100 text-green-800 group-hover:shadow-md transition-shadow duration-300">
                    {service.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}