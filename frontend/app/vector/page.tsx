'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { 
  Search, 
  Plus, 
  Trash2, 
  Database, 
  Activity, 
  HardDrive,
  Cpu,
  Cloud,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Loader2 as Loader
} from 'lucide-react'

interface VectorItem {
  id: string
  name: string
  size: number
  dimensions: number
  status: 'indexed' | 'indexing' | 'error'
  createdAt: string
  lastAccessed: string
}

interface VectorStats {
  totalItems: number
  totalSize: number
  memoryUsage: number
  cpuUsage: number
  diskUsage: number
  indexedItems: number
  indexingItems: number
  errorItems: number
}

const mockVectorItems: VectorItem[] = [
  {
    id: '1',
    name: 'embeddings_model_1',
    size: 1024,
    dimensions: 768,
    status: 'indexed',
    createdAt: '2024-01-15 10:30:00',
    lastAccessed: '2024-01-20 14:22:00'
  },
  {
    id: '2',
    name: 'document_vectors',
    size: 2048,
    dimensions: 512,
    status: 'indexed',
    createdAt: '2024-01-16 09:15:00',
    lastAccessed: '2024-01-20 13:45:00'
  },
  {
    id: '3',
    name: 'image_embeddings',
    size: 512,
    dimensions: 1024,
    status: 'indexing',
    createdAt: '2024-01-20 11:20:00',
    lastAccessed: '2024-01-20 11:20:00'
  },
  {
    id: '4',
    name: 'failed_vectors',
    size: 256,
    dimensions: 256,
    status: 'error',
    createdAt: '2024-01-19 16:45:00',
    lastAccessed: '2024-01-19 16:45:00'
  }
]

const mockStats: VectorStats = {
  totalItems: 4,
  totalSize: 3840,
  memoryUsage: 65,
  cpuUsage: 23,
  diskUsage: 78,
  indexedItems: 2,
  indexingItems: 1,
  errorItems: 1
}

export default function VectorPage() {
  const [items, setItems] = useState<VectorItem[]>([])
  const [stats, setStats] = useState<VectorStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    fetchVectorData()
  }, [])

  const fetchVectorData = async () => {
    try {
      setLoading(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      setItems(mockVectorItems)
      setStats(mockStats)
    } catch (err) {
      console.error('Failed to fetch vector data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddItem = async () => {
    setActionLoading('add')
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      const newItem: VectorItem = {
        id: Date.now().toString(),
        name: `new_vector_${Date.now()}`,
        size: Math.floor(Math.random() * 1000) + 100,
        dimensions: 768,
        status: 'indexing',
        createdAt: new Date().toISOString(),
        lastAccessed: new Date().toISOString()
      }
      setItems(prev => [...prev, newItem])
    } catch (err) {
      console.error('Failed to add item:', err)
    } finally {
      setActionLoading(null)
    }
  }

  const handleDeleteItem = async (id: string) => {
    setActionLoading(id)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      setItems(prev => prev.filter(item => item.id !== id))
    } catch (err) {
      console.error('Failed to delete item:', err)
    } finally {
      setActionLoading(null)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'indexed':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'indexing':
        return <Loader className="h-4 w-4 text-blue-500 animate-spin" />
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      default:
        return <Activity className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'indexed':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Indexed</Badge>
      case 'indexing':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Indexing</Badge>
      case 'error':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Error</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Unknown</Badge>
    }
  }

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-foreground">Loading Vector Database</h2>
            <p className="text-muted-foreground">Fetching indexed items and metrics...</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Vector Database</h1>
          <p className="text-muted-foreground">
            Manage and monitor your vector embeddings and indexes
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <Button 
            variant="outline" 
            onClick={fetchVectorData} 
            disabled={loading}
            className="btn-secondary-hossai"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button 
            onClick={handleAddItem} 
            disabled={actionLoading === 'add'}
            className="btn-primary-hossai"
          >
            {actionLoading === 'add' ? (
              <Loader className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Plus className="h-4 w-4 mr-2" />
            )}
            Add Vector
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="card-hossai hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Total Items</CardTitle>
              <Database className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalItems}</div>
              <p className="text-xs text-muted-foreground">
                {stats.indexedItems} indexed, {stats.indexingItems} indexing
              </p>
            </CardContent>
          </Card>

          <Card className="card-hossai hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Memory Usage</CardTitle>
              <HardDrive className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.memoryUsage}%</div>
              <Progress value={stats.memoryUsage} className="mt-2 h-2" />
            </CardContent>
          </Card>

          <Card className="card-hossai hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">CPU Usage</CardTitle>
              <Cpu className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.cpuUsage}%</div>
              <Progress value={stats.cpuUsage} className="mt-2 h-2" />
            </CardContent>
          </Card>

          <Card className="card-hossai hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Disk Usage</CardTitle>
              <HardDrive className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.diskUsage}%</div>
              <Progress value={stats.diskUsage} className="mt-2 h-2" />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search and Filters */}
      <Card className="card-hossai">
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search vector items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 input-hossai"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-xs">
                {filteredItems.length} items
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Vector Items List */}
      <Card className="card-hossai">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Cloud className="h-5 w-5 text-primary" />
            <span>Indexed Items</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredItems.length > 0 ? (
              filteredItems.map((item, index) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-panel/50 transition-all duration-300 hover:scale-[1.01]"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      {getStatusIcon(item.status)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-foreground truncate">
                        {item.name}
                      </h3>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="text-xs text-muted-foreground">
                          {item.dimensions} dimensions
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {item.size} vectors
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Created: {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    {getStatusBadge(item.status)}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteItem(item.id)}
                      disabled={actionLoading === item.id}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      {actionLoading === item.id ? (
                        <Loader className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Cloud className="h-12 w-12 mx-auto mb-4 text-primary/50" />
                <p className="text-lg font-medium">No vector items found</p>
                <p className="text-sm">Start by adding your first vector collection</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
