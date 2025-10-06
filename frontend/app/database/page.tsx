'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { 
  Database, 
  Server, 
  Activity, 
  CheckCircle, 
  XCircle, 
  Clock,
  RefreshCw,
  AlertTriangle,
  Play,
  Square,
  Cpu,
  HardDrive as Memory,
  Users,
  DatabaseZap,
  HardDrive,
  Cloud,
  Loader2 as Loader
} from 'lucide-react'

interface DatabaseStatus {
  name: string
  status: 'online' | 'offline' | 'error' | 'starting' | 'stopping'
  lastCheck: string
  connections: number
  version: string
  uptime: string
  cpuUsage: number
  memoryUsage: number
  diskUsage: number
  maxConnections: number
  isRunning: boolean
}

const mockPostgresData: DatabaseStatus = {
  name: 'PostgreSQL',
  status: 'online',
  lastCheck: '2 minutes ago',
  connections: 12,
  version: '15.4',
  uptime: '7 days, 3 hours',
  cpuUsage: 15,
  memoryUsage: 45,
  diskUsage: 78,
  maxConnections: 100,
  isRunning: true
}

const mockQdrantData: DatabaseStatus = {
  name: 'Qdrant',
  status: 'online',
  lastCheck: '1 minute ago',
  connections: 3,
  version: '1.7.0',
  uptime: '2 days, 14 hours',
  cpuUsage: 8,
  memoryUsage: 32,
  diskUsage: 12,
  maxConnections: 50,
  isRunning: true
}

export default function DatabasePage() {
  const [postgresData, setPostgresData] = useState<DatabaseStatus | null>(null)
  const [qdrantData, setQdrantData] = useState<DatabaseStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    fetchDatabaseStatus()
  }, [])

  const fetchDatabaseStatus = async () => {
    try {
      setLoading(true)
      // Simulate API calls
      await new Promise(resolve => setTimeout(resolve, 1000))
      setPostgresData(mockPostgresData)
      setQdrantData(mockQdrantData)
    } catch (err) {
      setError('Failed to fetch database status')
    } finally {
      setLoading(false)
    }
  }

  const handleStartStop = async (dbType: 'postgres' | 'qdrant') => {
    setActionLoading(dbType)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      if (dbType === 'postgres') {
        setPostgresData(prev => prev ? {
          ...prev,
          isRunning: !prev.isRunning,
          status: !prev.isRunning ? 'online' : 'offline'
        } : null)
      } else {
        setQdrantData(prev => prev ? {
          ...prev,
          isRunning: !prev.isRunning,
          status: !prev.isRunning ? 'online' : 'offline'
        } : null)
      }
    } catch (err) {
      console.error('Failed to toggle database:', err)
    } finally {
      setActionLoading(null)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'offline':
        return <XCircle className="h-5 w-5 text-red-500" />
      case 'error':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />
      case 'starting':
        return <Clock className="h-5 w-5 text-blue-500 animate-spin" />
      case 'stopping':
        return <Clock className="h-5 w-5 text-orange-500 animate-spin" />
      default:
        return <Clock className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'online':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Online</Badge>
      case 'offline':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Offline</Badge>
      case 'error':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Error</Badge>
      case 'starting':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Starting</Badge>
      case 'stopping':
        return <Badge className="bg-orange-100 text-orange-800 border-orange-200">Stopping</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Unknown</Badge>
    }
  }

  const DatabaseCard = ({ data, title, dbType }: { data: DatabaseStatus | null, title: string, dbType: 'postgres' | 'qdrant' }) => (
    <Card className="card-hossai hover-lift">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          {dbType === 'postgres' ? <Database className="h-5 w-5" /> : <Cloud className="h-5 w-5" />}
          {title}
        </CardTitle>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={fetchDatabaseStatus}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
          <Button
            variant={data?.isRunning ? "destructive" : "default"}
            size="sm"
            onClick={() => handleStartStop(dbType)}
            disabled={actionLoading === dbType}
            className={data?.isRunning ? "btn-primary-hossai" : ""}
          >
            {actionLoading === dbType ? (
              <Loader className="h-4 w-4 animate-spin" />
            ) : data?.isRunning ? (
              <Square className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {actionLoading === dbType ? 'Processing...' : data?.isRunning ? 'Stop' : 'Start'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : error ? (
          <div className="text-center py-8 text-red-500">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2" />
            <p>{error}</p>
          </div>
        ) : data ? (
          <div className="space-y-6">
            {/* Status Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {getStatusIcon(data.status)}
                <div>
                  <h3 className="font-semibold text-lg">{data.name}</h3>
                  <p className="text-sm text-muted-foreground">Version {data.version}</p>
                </div>
              </div>
              {getStatusBadge(data.status)}
            </div>

            {/* 3-Column Layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Column 1: Basic Info */}
              <div className="space-y-4">
                <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Basic Information</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Uptime</span>
                    <span className="font-medium">{data.uptime}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Last Check</span>
                    <span className="font-medium">{data.lastCheck}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Max Connections</span>
                    <span className="font-medium">{data.maxConnections}</span>
                  </div>
                </div>
              </div>

              {/* Column 2: Performance Metrics */}
              <div className="space-y-4">
                <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Performance</h4>
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-muted-foreground flex items-center gap-1">
                        <Cpu className="h-3 w-3" />
                        CPU Usage
                      </span>
                      <span className="text-sm font-medium">{data.cpuUsage}%</span>
                    </div>
                    <Progress value={data.cpuUsage} className="h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-muted-foreground flex items-center gap-1">
                        <Memory className="h-3 w-3" />
                        Memory Usage
                      </span>
                      <span className="text-sm font-medium">{data.memoryUsage}%</span>
                    </div>
                    <Progress value={data.memoryUsage} className="h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-muted-foreground flex items-center gap-1">
                        <HardDrive className="h-3 w-3" />
                        Disk Usage
                      </span>
                      <span className="text-sm font-medium">{data.diskUsage}%</span>
                    </div>
                    <Progress value={data.diskUsage} className="h-2" />
                  </div>
                </div>
              </div>

              {/* Column 3: Connections & Status */}
              <div className="space-y-4">
                <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Connections</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      Active Connections
                    </span>
                    <span className="font-medium">{data.connections}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Connection Usage</span>
                    <span className="font-medium">{Math.round((data.connections / data.maxConnections) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${(data.connections / data.maxConnections) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Database className="h-8 w-8 mx-auto mb-2" />
            <p>No data available</p>
          </div>
        )}
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Database</h1>
          <p className="text-muted-foreground">
            Monitor and manage your database connections
          </p>
        </div>
        <Button onClick={fetchDatabaseStatus} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh All
        </Button>
      </div>

      <Tabs defaultValue="postgres" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="postgres" className="flex items-center gap-2">
            <Server className="h-4 w-4" />
            PostgreSQL
          </TabsTrigger>
          <TabsTrigger value="qdrant" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Qdrant
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="postgres" className="space-y-4">
          <DatabaseCard data={postgresData} title="PostgreSQL Database" dbType="postgres" />
        </TabsContent>
        
        <TabsContent value="qdrant" className="space-y-4">
          <DatabaseCard data={qdrantData} title="Qdrant Vector Database" dbType="qdrant" />
        </TabsContent>
      </Tabs>
    </div>
  )
}
