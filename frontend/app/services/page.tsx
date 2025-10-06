'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Server, 
  Play, 
  Square, 
  RotateCcw, 
  Activity, 
  CheckCircle, 
  XCircle, 
  Clock,
  RefreshCw,
  TrendingUp,
  Cpu,
  HardDrive
} from 'lucide-react'

interface DockerService {
  id: string
  name: string
  status: 'running' | 'stopped' | 'restarting' | 'error'
  image: string
  ports: string[]
  cpu: number
  memory: number
  uptime: string
  restartCount: number
}

const mockServices: DockerService[] = [
  {
    id: '1',
    name: 'gateway-api',
    status: 'running',
    image: 'oneportal/gateway:latest',
    ports: ['9000:8000'],
    cpu: 12.5,
    memory: 256,
    uptime: '2 days, 5 hours',
    restartCount: 0
  },
  {
    id: '2',
    name: 'prometheus',
    status: 'running',
    image: 'prom/prometheus:latest',
    ports: ['9090:9090'],
    cpu: 8.2,
    memory: 512,
    uptime: '1 day, 12 hours',
    restartCount: 1
  },
  {
    id: '3',
    name: 'qdrant',
    status: 'running',
    image: 'qdrant/qdrant:latest',
    ports: ['6333:6333'],
    cpu: 15.8,
    memory: 1024,
    uptime: '3 days, 2 hours',
    restartCount: 0
  },
  {
    id: '4',
    name: 'postgres',
    status: 'stopped',
    image: 'postgres:15',
    ports: ['5432:5432'],
    cpu: 0,
    memory: 0,
    uptime: '0',
    restartCount: 3
  },
  {
    id: '5',
    name: 'grafana',
    status: 'restarting',
    image: 'grafana/grafana:latest',
    ports: ['3000:3000'],
    cpu: 5.1,
    memory: 128,
    uptime: '0',
    restartCount: 5
  }
]

export default function ServicesPage() {
  const [services, setServices] = useState<DockerService[]>([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState<'name' | 'status' | 'cpu' | 'memory'>('name')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  useEffect(() => {
    fetchServices()
  }, [])

  const fetchServices = async () => {
    try {
      setLoading(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      setServices(mockServices)
    } catch (error) {
      console.error('Failed to fetch services:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'stopped':
        return <Square className="h-4 w-4 text-red-500" />
      case 'restarting':
        return <RotateCcw className="h-4 w-4 text-yellow-500 animate-spin" />
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'running':
        return <Badge className="bg-green-100 text-green-800">Running</Badge>
      case 'stopped':
        return <Badge className="bg-red-100 text-red-800">Stopped</Badge>
      case 'restarting':
        return <Badge className="bg-yellow-100 text-yellow-800">Restarting</Badge>
      case 'error':
        return <Badge className="bg-red-100 text-red-800">Error</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>
    }
  }

  const handleServiceAction = (serviceId: string, action: 'start' | 'stop' | 'restart') => {
    console.log(`${action} service ${serviceId}`)
    // Implement actual service control logic
  }

  const sortedServices = [...services].sort((a, b) => {
    let aValue = a[sortBy]
    let bValue = b[sortBy]
    
    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase()
      bValue = bValue.toLowerCase()
    }
    
    if (sortOrder === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
    }
  })

  const SparklineChart = ({ data, type }: { data: number[], type: 'cpu' | 'memory' }) => {
    const max = Math.max(...data)
    const min = Math.min(...data)
    const range = max - min || 1
    
    const points = data.map((value, index) => {
      const x = (index / (data.length - 1)) * 100
      const y = 100 - ((value - min) / range) * 100
      return `${x},${y}`
    }).join(' ')
    
    return (
      <div className="w-20 h-8">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polyline
            points={points}
            fill="none"
            stroke={type === 'cpu' ? '#F97316' : '#3B82F6'}
            strokeWidth="2"
          />
        </svg>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Services</h1>
          <p className="text-muted-foreground">
            Manage Docker containers and monitor service health
          </p>
        </div>
        <Button onClick={fetchServices} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <Card className="card-hossai">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            Docker Services
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-4 text-sm font-medium text-muted-foreground border-b pb-2">
                <div className="col-span-3">Name</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-2">Image</div>
                <div className="col-span-1">CPU</div>
                <div className="col-span-1">Memory</div>
                <div className="col-span-2">Uptime</div>
                <div className="col-span-1">Actions</div>
              </div>

              {/* Table Rows */}
              {sortedServices.map((service) => (
                <div key={service.id} className="grid grid-cols-12 gap-4 items-center py-3 border-b border-gray-700 last:border-b-0">
                  <div className="col-span-3 flex items-center gap-2">
                    {getStatusIcon(service.status)}
                    <span className="font-medium">{service.name}</span>
                  </div>
                  <div className="col-span-2">
                    {getStatusBadge(service.status)}
                  </div>
                  <div className="col-span-2 text-sm text-muted-foreground truncate">
                    {service.image}
                  </div>
                  <div className="col-span-1 flex items-center gap-2">
                    <Cpu className="h-3 w-3" />
                    <span className="text-sm">{service.cpu}%</span>
                  </div>
                  <div className="col-span-1 flex items-center gap-2">
                    <HardDrive className="h-3 w-3" />
                    <span className="text-sm">{service.memory}MB</span>
                  </div>
                  <div className="col-span-2 text-sm text-muted-foreground">
                    {service.uptime}
                  </div>
                  <div className="col-span-1 flex gap-1">
                    {service.status === 'running' ? (
                      <>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleServiceAction(service.id, 'stop')}
                        >
                          <Square className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleServiceAction(service.id, 'restart')}
                        >
                          <RotateCcw className="h-3 w-3" />
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleServiceAction(service.id, 'start')}
                      >
                        <Play className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
