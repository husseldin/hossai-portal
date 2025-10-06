'use client'

import { useEffect, useState } from 'react'
import { Brain, Cpu, Loader, Play, Square, CheckCircle, XCircle, Clock } from '../../components/icons'
import { MetricChart } from '../../components/charts'

interface Model {
  name: string
  provider: string
  status: string
  size?: number
  modified_at?: string
  object?: string
}

export default function ModelsPage() {
  const [models, setModels] = useState<Model[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [queryText, setQueryText] = useState('')
  const [selectedModel, setSelectedModel] = useState('')
  const [queryResult, setQueryResult] = useState<string | null>(null)
  const [queryLoading, setQueryLoading] = useState(false)

  useEffect(() => {
    fetchModels()
  }, [])

  const fetchModels = async () => {
    try {
      const response = await fetch('/api/models/list')
      if (!response.ok) {
        throw new Error('Failed to fetch models')
      }
      const data = await response.json()
      setModels(data.models || [])
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  const queryModel = async () => {
    if (!selectedModel || !queryText.trim()) return

    setQueryLoading(true)
    try {
      const response = await fetch('/api/models/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          provider: models.find(m => m.name === selectedModel)?.provider || 'ollama',
          name: selectedModel,
          input: queryText,
          params: {
            max_tokens: 100,
            temperature: 0.7
          }
        })
      })

      if (!response.ok) {
        throw new Error('Failed to query model')
      }

      const data = await response.json()
      setQueryResult(data.output_text || 'No response')
    } catch (err) {
      setQueryResult(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setQueryLoading(false)
    }
  }

  const getProviderColor = (provider: string) => {
    switch (provider) {
      case 'mlx':
        return 'bg-orange-100 text-orange-800'
      case 'ollama':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800'
      case 'loading':
        return 'bg-yellow-100 text-yellow-800'
      case 'error':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading models...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-900">LLM Models</h1>
            <div className="flex items-center space-x-4">
              <button 
                onClick={fetchModels}
                className="btn-secondary"
              >
                Refresh
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6">
            <div className="card bg-red-50 border-red-200">
              <div className="text-red-800">
                <strong>Error:</strong> {error}
              </div>
            </div>
          </div>
        )}

        {/* Models Overview Chart */}
        <div className="mb-8">
          <div className="card">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Model Distribution</h2>
              <p className="text-sm text-gray-600">Available models by provider</p>
            </div>
            <div className="p-6">
              <MetricChart
                data={[
                  models.filter(m => m.provider === 'mlx').length,
                  models.filter(m => m.provider === 'ollama').length,
                ]}
                labels={['MLX Models', 'Ollama Models']}
                title="Model Providers"
                type="doughnut"
                color="#3B82F6"
              />
            </div>
          </div>
        </div>

        {/* Models List */}
        <div className="mb-8">
          <div className="card">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Available Models</h2>
              <p className="text-sm text-gray-600">MLX and Ollama models ready for use</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Model
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Provider
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Size
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Modified
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {models.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                        No models available
                      </td>
                    </tr>
                  ) : (
                    models.map((model) => (
                      <tr key={model.name} className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="p-1 bg-gray-100 rounded-lg">
                              <Brain className="h-6 w-6 text-gray-600" />
                            </div>
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">
                                {model.name}
                              </div>
                              <div className="text-xs text-gray-500">
                                {model.object || 'model'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getProviderColor(model.provider)}`}>
                            <div className="w-2 h-2 rounded-full mr-2 bg-current opacity-60"></div>
                            {model.provider.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {model.status === 'available' ? (
                              <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-500 mr-2" />
                            )}
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(model.status)}`}>
                              {model.status}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {model.size ? (
                            <div className="flex items-center">
                              <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                                <div 
                                  className="bg-blue-600 h-2 rounded-full" 
                                  style={{ width: `${Math.min((model.size / 5000000000) * 100, 100)}%` }}
                                ></div>
                              </div>
                              <span>{(model.size / 1024 / 1024 / 1024).toFixed(1)} GB</span>
                            </div>
                          ) : (
                            <span className="text-gray-400">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {model.modified_at ? (
                            <div className="flex items-center">
                              <Clock className="h-4 w-4 text-gray-400 mr-1" />
                              {new Date(model.modified_at).toLocaleDateString()}
                            </div>
                          ) : (
                            <span className="text-gray-400">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <button
                            onClick={() => setSelectedModel(model.name)}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 transition-colors duration-150"
                          >
                            <Play className="h-3 w-3 mr-1" />
                            Select
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Model Query Interface */}
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Query Model</h2>
            <p className="text-sm text-gray-600">Test your selected model with a query</p>
          </div>
          
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Model
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Choose a model...</option>
                {models.map((model) => (
                  <option key={model.name} value={model.name}>
                    {model.name} ({model.provider})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Query Text
              </label>
              <textarea
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Enter your query here..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
            </div>

            <button
              onClick={queryModel}
              disabled={!selectedModel || !queryText.trim() || queryLoading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {queryLoading ? (
                <>
                  <Loader className="h-4 w-4 mr-2 animate-spin" />
                  Querying...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Query Model
                </>
              )}
            </button>

            {queryResult && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Response
                </label>
                <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                  <pre className="whitespace-pre-wrap text-sm text-gray-900">
                    {queryResult}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
