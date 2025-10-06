'use client'

import { useEffect, useState } from 'react'
import { Activity, Server, Database, Cpu, Memory, HardDrive, Wifi } from '../../components/icons'
import { SystemMetricsChart, MetricChart } from '../../components/charts'

interface HealthSummary {
  host: {
    cpu: number
    mem_used: number
    disk_used: number
    net_in: number
    net_out: number
  }
  docker: {
    total: number
    running: number
    stopped: number
  }
  vector: {
    available: boolean
    collections: number
  }
  db: {
    status: string
    connections: number
    uptime: string
  }
  models: {
    loaded: number
  }
  degraded: boolean
  errors: string[]
}

export default function OverviewPage() {
  const [healthData, setHealthData] = useState<HealthSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchHealthData()
    const interval = setInterval(fetchHealthData, 10000) // Refresh every 10 seconds
    return () => clearInterval(interval)
  }, [])

  const fetchHealthData = async () => {
    try {
      const response = await fetch('/api/health/summary')
      if (!response.ok) {
        throw new Error('Failed to fetch health data')
      }
      const data = await response.json()
      setHealthData(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading health data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Connection Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={fetchHealthData}
            className="btn-primary"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!healthData) return null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-900">System Overview</h1>
            <div className="flex items-center space-x-4">
              <div className={`status-indicator ${healthData.degraded ? 'status-degraded' : 'status-healthy'}`}>
                {healthData.degraded ? 'Degraded' : 'Healthy'}
              </div>
              <button 
                onClick={fetchHealthData}
                className="btn-secondary"
              >
                Refresh
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Host Metrics with Charts */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">System Overview</h2>
          
          {/* System Metrics Chart */}
          <div className="card mb-6">
            <SystemMetricsChart
              cpu={healthData.host.cpu}
              memory={healthData.host.mem_used}
              disk={healthData.host.disk_used}
              networkIn={healthData.host.net_in}
              networkOut={healthData.host.net_out}
            />
          </div>

          {/* Individual Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Cpu className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">
                    {healthData.host.cpu.toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600">CPU Usage</div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${Math.min(healthData.host.cpu, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="card hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Memory className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">
                    {healthData.host.mem_used.toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600">Memory Usage</div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${Math.min(healthData.host.mem_used, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="card hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <HardDrive className="h-8 w-8 text-orange-600" />
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">
                    {healthData.host.disk_used.toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600">Disk Usage</div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div 
                      className="bg-orange-600 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${Math.min(healthData.host.disk_used, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="card hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Wifi className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">
                    {healthData.host.net_in.toFixed(1)}/{healthData.host.net_out.toFixed(1)}
                  </div>
                  <div className="text-sm text-gray-600">Network In/Out</div>
                  <div className="flex space-x-1 mt-2">
                    <div className="w-1/2 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-600 h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${Math.min(healthData.host.net_in * 10, 100)}%` }}
                      ></div>
                    </div>
                    <div className="w-1/2 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-500 h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${Math.min(healthData.host.net_out * 10, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Service Status */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Service Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Server className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">
                    {healthData.docker.running}/{healthData.docker.total}
                  </div>
                  <div className="text-sm text-gray-600">Docker Containers</div>
                  <div className="flex items-center mt-1">
                    <div className={`w-2 h-2 rounded-full mr-2 ${healthData.docker.running > 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="text-xs text-gray-500">
                      {healthData.docker.running > 0 ? 'Running' : 'Stopped'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="card hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Database className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">
                    {healthData.db.connections}
                  </div>
                  <div className="text-sm text-gray-600">DB Connections</div>
                  <div className="flex items-center mt-1">
                    <div className={`w-2 h-2 rounded-full mr-2 ${healthData.db.status === 'ok' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="text-xs text-gray-500 capitalize">
                      {healthData.db.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="card hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Activity className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">
                    {healthData.vector.collections}
                  </div>
                  <div className="text-sm text-gray-600">Vector Collections</div>
                  <div className="flex items-center mt-1">
                    <div className={`w-2 h-2 rounded-full mr-2 ${healthData.vector.available ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="text-xs text-gray-500">
                      {healthData.vector.available ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="card hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Cpu className="h-8 w-8 text-orange-600" />
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">
                    {healthData.models.loaded}
                  </div>
                  <div className="text-sm text-gray-600">Loaded Models</div>
                  <div className="flex items-center mt-1">
                    <div className={`w-2 h-2 rounded-full mr-2 ${healthData.models.loaded > 0 ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                    <span className="text-xs text-gray-500">
                      {healthData.models.loaded > 0 ? 'Active' : 'None'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Errors */}
        {healthData.errors.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Issues</h2>
            <div className="card bg-red-50 border-red-200">
              <div className="text-red-800">
                <strong>Degraded Services:</strong>
                <ul className="mt-2 list-disc list-inside">
                  {healthData.errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
