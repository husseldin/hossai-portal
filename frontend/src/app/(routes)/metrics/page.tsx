'use client'

import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ChartBox } from '@/components/charts/chart-box'
import { 
  Activity, 
  Download, 
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Clock,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import { apiEndpoints, queryKeys } from '@/lib/queryClient'

const timeRanges = [
  { value: '15m', label: 'Last 15 minutes' },
  { value: '1h', label: 'Last hour' },
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
]

const logLevels = [
  { level: 'info', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  { level: 'warn', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  { level: 'error', color: 'bg-red-100 text-red-800 border-red-200' },
  { level: 'debug', color: 'bg-gray-100 text-gray-800 border-gray-200' },
]

const mockLogs = [
  { id: 1, level: 'info', message: 'System health check completed', timestamp: '2024-01-15 14:30:15', service: 'health-monitor' },
  { id: 2, level: 'warn', message: 'High CPU usage detected on node-1', timestamp: '2024-01-15 14:29:45', service: 'node-exporter' },
  { id: 3, level: 'info', message: 'Model loaded successfully: llama3.1:8b', timestamp: '2024-01-15 14:28:30', service: 'model-manager' },
  { id: 4, level: 'error', message: 'Failed to connect to Qdrant', timestamp: '2024-01-15 14:27:12', service: 'vector-db' },
  { id: 5, level: 'debug', message: 'Processing request: /api/health/summary', timestamp: '2024-01-15 14:26:58', service: 'gateway' },
]

export default function MetricsPage() {
  const [mounted, setMounted] = useState(false)
  const [selectedTimeRange, setSelectedTimeRange] = useState('1h')
  const [selectedLogLevel, setSelectedLogLevel] = useState('all')

  useEffect(() => {
    setMounted(true)
  }, [])

  const { data: metricsData, isLoading: metricsLoading } = useQuery({
    queryKey: [queryKeys.metrics, selectedTimeRange],
    queryFn: () => apiEndpoints.getMetrics().then(res => res.data),
    refetchInterval: 2000,
    enabled: mounted,
  })

  const { data: logsData, isLoading: logsLoading } = useQuery({
    queryKey: [queryKeys.logs, selectedTimeRange],
    queryFn: () => apiEndpoints.getLogs().then(res => res.data),
    refetchInterval: 2000,
    enabled: mounted,
  })

  const filteredLogs = mockLogs.filter(log => 
    selectedLogLevel === 'all' || log.level === selectedLogLevel
  )

  const getLogIcon = (level: string) => {
    switch (level) {
      case 'info': return <CheckCircle className="h-4 w-4 text-blue-500" />
      case 'warn': return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case 'error': return <AlertTriangle className="h-4 w-4 text-red-500" />
      case 'debug': return <Clock className="h-4 w-4 text-gray-500" />
      default: return <Activity className="h-4 w-4 text-gray-500" />
    }
  }

  const handleExport = (format: 'csv' | 'png') => {
    // Implement export functionality
    console.log(`Exporting as ${format}`)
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
          <h1 className="text-3xl font-bold text-foreground">Metrics & Logs</h1>
          <p className="text-muted-foreground">System performance and activity monitoring</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={() => handleExport('csv')}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleExport('png')}>
            <Download className="h-4 w-4 mr-2" />
            Export PNG
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium">Time Range:</label>
          <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {timeRanges.map((range) => (
                <SelectItem key={range.value} value={range.value}>
                  {range.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium">Log Level:</label>
          <Select value={selectedLogLevel} onValueChange={setSelectedLogLevel}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              {logLevels.map((level) => (
                <SelectItem key={level.level} value={level.level}>
                  {level.level.toUpperCase()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Metrics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartBox
          title="CPU Usage"
          type="line"
          dataset={{}}
        >
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <TrendingUp className="h-12 w-12 mx-auto mb-2" />
              <p>CPU usage over time</p>
              <p className="text-sm">Chart will be implemented with ApexCharts</p>
            </div>
          </div>
        </ChartBox>

        <ChartBox
          title="Memory Usage"
          type="area"
          dataset={{}}
        >
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Activity className="h-12 w-12 mx-auto mb-2" />
              <p>Memory consumption trends</p>
              <p className="text-sm">Chart will be implemented with ApexCharts</p>
            </div>
          </div>
        </ChartBox>

        <ChartBox
          title="Request Rate"
          type="bar"
          dataset={{}}
        >
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <TrendingUp className="h-12 w-12 mx-auto mb-2" />
              <p>API requests per minute</p>
              <p className="text-sm">Chart will be implemented with ApexCharts</p>
            </div>
          </div>
        </ChartBox>

        <ChartBox
          title="Error Rate"
          type="line"
          dataset={{}}
        >
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <TrendingDown className="h-12 w-12 mx-auto mb-2" />
              <p>Error rate over time</p>
              <p className="text-sm">Chart will be implemented with ApexCharts</p>
            </div>
          </div>
        </ChartBox>
      </div>

      {/* Live Logs */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Live Logs</CardTitle>
            <Badge variant="outline" className="text-green-600 border-green-200">
              <Activity className="h-3 w-3 mr-1 animate-pulse" />
              Live
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-64 overflow-y-auto space-y-2">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-start space-x-3 p-2 rounded border hover:bg-muted/50 transition-colors"
              >
                {getLogIcon(log.level)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <Badge className={logLevels.find(l => l.level === log.level)?.color}>
                      {log.level.toUpperCase()}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{log.timestamp}</span>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground">{log.service}</span>
                  </div>
                  <p className="text-sm">{log.message}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}