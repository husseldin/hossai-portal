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
  { id: 1, level: 'info', message: 'System health check completed successfully', timestamp: '2024-01-20 14:30:15.123', service: 'health-monitor', details: 'All services responding within SLA' },
  { id: 2, level: 'warn', message: 'High CPU usage detected on node-1', timestamp: '2024-01-20 14:29:45.456', service: 'node-exporter', details: 'CPU usage: 85.2% (threshold: 80%)' },
  { id: 3, level: 'info', message: 'Model loaded successfully: llama3.1:8b', timestamp: '2024-01-20 14:28:30.789', service: 'model-manager', details: 'Model size: 4.7GB, Load time: 2.3s' },
  { id: 4, level: 'error', message: 'Failed to connect to Qdrant vector database', timestamp: '2024-01-20 14:27:12.012', service: 'vector-db', details: 'Connection timeout after 30s, retrying...' },
  { id: 5, level: 'debug', message: 'Processing request: /api/health/summary', timestamp: '2024-01-20 14:26:58.345', service: 'gateway', details: 'Request ID: req_12345, Duration: 45ms' },
  { id: 6, level: 'info', message: 'Database backup completed', timestamp: '2024-01-20 14:25:30.678', service: 'postgres', details: 'Backup size: 1.2GB, Duration: 5m 23s' },
  { id: 7, level: 'warn', message: 'Memory usage approaching limit', timestamp: '2024-01-20 14:24:15.901', service: 'system', details: 'Memory: 7.8GB/8GB (97.5%)' },
  { id: 8, level: 'error', message: 'API rate limit exceeded', timestamp: '2024-01-20 14:23:45.234', service: 'gateway', details: 'Client IP: 192.168.1.100, Limit: 1000/min' },
  { id: 9, level: 'debug', message: 'Cache miss for key: user:12345', timestamp: '2024-01-20 14:22:30.567', service: 'redis', details: 'Key TTL: 3600s, Fallback to DB' },
  { id: 10, level: 'info', message: 'New user registration', timestamp: '2024-01-20 14:21:15.890', service: 'auth', details: 'User ID: 67890, Email: user@example.com' },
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
      <div className="flex justify-center items-center min-h-screen bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-foreground">Loading Metrics & Logs</h2>
            <p className="text-muted-foreground">Initializing monitoring dashboard...</p>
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
            <div className="text-center w-full">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-2">CPU Usage Over Time</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Current: 23.5%</span>
                  <Badge className="bg-green-100 text-green-800">-2.1%</Badge>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-gradient-to-r from-primary to-accent h-3 rounded-full" style={{ width: '23.5%' }}></div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div className="text-center">
                    <div className="font-semibold">Min</div>
                    <div>18.2%</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">Avg</div>
                    <div>25.8%</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">Max</div>
                    <div>45.3%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ChartBox>

        <ChartBox
          title="Memory Usage"
          type="area"
          dataset={{}}
        >
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center w-full">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center">
                  <Activity className="h-8 w-8 text-accent" />
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-2">Memory Consumption</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Current: 6.2GB / 8GB</span>
                  <Badge className="bg-yellow-100 text-yellow-800">+0.3GB</Badge>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-gradient-to-r from-accent to-primary h-3 rounded-full" style={{ width: '77.5%' }}></div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div className="text-center">
                    <div className="font-semibold">Used</div>
                    <div>6.2GB</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">Free</div>
                    <div>1.8GB</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">Cached</div>
                    <div>2.1GB</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ChartBox>

        <ChartBox
          title="Request Rate"
          type="bar"
          dataset={{}}
        >
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center w-full">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <TrendingUp className="h-8 w-8 text-blue-500" />
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-2">API Requests Per Minute</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Current: 1,247 req/min</span>
                  <Badge className="bg-green-100 text-green-800">+12%</Badge>
                </div>
                <div className="space-y-2">
                  {[85, 92, 78, 95, 88, 91].map((height, i) => (
                    <div key={i} className="flex items-end space-x-1">
                      <div className="w-3 bg-primary rounded-t" style={{ height: `${height}%` }}></div>
                      <div className="w-3 bg-accent rounded-t" style={{ height: `${height * 0.8}%` }}></div>
                      <div className="w-3 bg-blue-500 rounded-t" style={{ height: `${height * 0.6}%` }}></div>
                    </div>
                  ))}
                </div>
                <div className="text-xs text-muted-foreground">Last 6 minutes</div>
              </div>
            </div>
          </div>
        </ChartBox>

        <ChartBox
          title="Error Rate"
          type="line"
          dataset={{}}
        >
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center w-full">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
                  <TrendingDown className="h-8 w-8 text-red-500" />
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-2">Error Rate Over Time</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Current: 0.3%</span>
                  <Badge className="bg-green-100 text-green-800">-0.1%</Badge>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-gradient-to-r from-red-500 to-orange-500 h-3 rounded-full" style={{ width: '0.3%' }}></div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div className="text-center">
                    <div className="font-semibold">Errors</div>
                    <div>4</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">Total</div>
                    <div>1,247</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">Success</div>
                    <div>99.7%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ChartBox>
      </div>

      {/* Live Logs */}
      <Card className="card-hossai">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-primary" />
              <span>Live System Logs</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-green-600 border-green-200">
                <Activity className="h-3 w-3 mr-1 animate-pulse" />
                Live
              </Badge>
              <Badge variant="outline" className="text-xs">
                {filteredLogs.length} entries
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80 overflow-y-auto space-y-1 bg-panel/30 rounded-lg p-4 font-mono text-sm">
            {filteredLogs.map((log, index) => (
              <div
                key={log.id}
                className="flex items-start space-x-3 p-3 rounded-lg border border-border/50 hover:bg-panel/50 transition-all duration-200 hover:scale-[1.01] group"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex-shrink-0 mt-1 group-hover:scale-110 transition-transform duration-200">
                  {getLogIcon(log.level)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-3 mb-2">
                    <Badge className={`text-xs font-medium ${logLevels.find(l => l.level === log.level)?.color}`}>
                      {log.level.toUpperCase()}
                    </Badge>
                    <span className="text-xs text-muted-foreground font-mono">
                      {log.timestamp}
                    </span>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground font-semibold">
                      {log.service}
                    </span>
                  </div>
                  <p className="text-sm text-foreground mb-1 group-hover:text-foreground transition-colors duration-200">
                    {log.message}
                  </p>
                  {log.details && (
                    <p className="text-xs text-muted-foreground group-hover:text-foreground/80 transition-colors duration-200">
                      {log.details}
                    </p>
                  )}
                </div>
              </div>
            ))}
            {filteredLogs.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="h-12 w-12 mx-auto mb-4 text-primary/50" />
                <p className="text-lg font-medium">No logs found</p>
                <p className="text-sm">Try adjusting your filters or time range</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}