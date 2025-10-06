'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ChartBox } from '@/components/charts/chart-box'
import { 
  Brain, 
  Play, 
  Square, 
  Loader2,
  CheckCircle,
  XCircle,
  Clock,
  HardDrive,
  Zap
} from 'lucide-react'
import { apiEndpoints, queryKeys } from '@/lib/queryClient'
import { cn } from '@/lib/utils'

interface Model {
  name: string
  provider: string
  status: string
  size?: number
  modified_at?: string
  object?: string
}

export default function ModelsPage() {
  const [selectedModel, setSelectedModel] = useState<string | null>(null)
  const [queryText, setQueryText] = useState('')
  const [queryResponse, setQueryResponse] = useState('')
  const [isQuerying, setIsQuerying] = useState(false)

  const queryClient = useQueryClient()

  const { data: modelsData, isLoading } = useQuery({
    queryKey: queryKeys.models,
    queryFn: () => apiEndpoints.getModels().then(res => res.data),
    refetchInterval: 10000,
  })

  const loadModelMutation = useMutation({
    mutationFn: (modelName: string) => apiEndpoints.loadModel(modelName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.models })
    },
  })

  const unloadModelMutation = useMutation({
    mutationFn: (modelName: string) => apiEndpoints.unloadModel(modelName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.models })
    },
  })

  const queryModelMutation = useMutation({
    mutationFn: ({ modelName, query }: { modelName: string; query: string }) =>
      apiEndpoints.queryModel(modelName, query),
    onSuccess: (response) => {
      setQueryResponse(response.data.response || 'No response received')
    },
  })

  const handleLoadModel = (modelName: string) => {
    loadModelMutation.mutate(modelName)
  }

  const handleUnloadModel = (modelName: string) => {
    unloadModelMutation.mutate(modelName)
  }

  const handleQueryModel = async () => {
    if (!selectedModel || !queryText.trim()) return
    
    setIsQuerying(true)
    try {
      await queryModelMutation.mutateAsync({
        modelName: selectedModel,
        query: queryText,
      })
    } finally {
      setIsQuerying(false)
    }
  }

  const getProviderColor = (provider: string) => {
    switch (provider) {
      case 'mlx': return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'ollama': return 'bg-blue-100 text-blue-800 border-blue-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800 border-green-200'
      case 'loading': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'error': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const models = modelsData?.models || []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Models Center</h1>
          <p className="text-muted-foreground">Manage and interact with AI models</p>
        </div>
        <Badge variant="outline" className="text-tangerine-600 border-tangerine-200">
          {models.length} Models Available
        </Badge>
      </div>

      {/* Model Distribution Chart */}
      <ChartBox
        title="Model Distribution by Provider"
        type="donut"
        dataset={{}}
      >
        <div className="flex items-center justify-center h-full text-muted-foreground">
          <div className="text-center">
            <Brain className="h-12 w-12 mx-auto mb-2" />
            <p>MLX vs Ollama model distribution</p>
            <p className="text-sm">Chart will be implemented with ApexCharts</p>
          </div>
        </div>
      </ChartBox>

      {/* Models Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {models.map((model: Model) => (
          <Card key={model.name} className="hover:shadow-lg transition-shadow duration-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-tangerine-100 rounded-lg">
                    <Brain className="h-5 w-5 text-tangerine-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{model.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {model.object || 'model'}
                    </p>
                  </div>
                </div>
                <Badge className={getProviderColor(model.provider)}>
                  {model.provider.toUpperCase()}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Status */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge className={getStatusColor(model.status)}>
                    {model.status === 'available' ? (
                      <CheckCircle className="h-3 w-3 mr-1" />
                    ) : (
                      <XCircle className="h-3 w-3 mr-1" />
                    )}
                    {model.status}
                  </Badge>
                </div>

                {/* Size */}
                {model.size && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Size</span>
                    <div className="flex items-center space-x-2">
                      <HardDrive className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">
                        {(model.size / 1024 / 1024 / 1024).toFixed(1)} GB
                      </span>
                    </div>
                  </div>
                )}

                {/* Modified Date */}
                {model.modified_at && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Modified</span>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        {new Date(model.modified_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    onClick={() => setSelectedModel(model.name)}
                    className="flex-1"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Select
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleLoadModel(model.name)}
                    disabled={loadModelMutation.isPending}
                  >
                    {loadModelMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Zap className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Model Query Interface */}
      {selectedModel && (
        <Card>
          <CardHeader>
            <CardTitle>Query Model: {selectedModel}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Query</label>
                <Textarea
                  placeholder="Enter your query here..."
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  rows={4}
                />
                <Button
                  onClick={handleQueryModel}
                  disabled={!queryText.trim() || isQuerying}
                  className="w-full"
                >
                  {isQuerying ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Querying...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Send Query
                    </>
                  )}
                </Button>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Response</label>
                <div className="min-h-[100px] p-3 bg-muted rounded-md border">
                  {queryResponse ? (
                    <p className="text-sm whitespace-pre-wrap">{queryResponse}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Response will appear here...
                    </p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
