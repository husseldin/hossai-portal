'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Workflow, 
  Play, 
  Square, 
  Plus,
  Settings,
  Activity,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface Agent {
  id: string
  name: string
  status: 'idle' | 'running' | 'error'
  lastRun?: string
  tasks: number
}

const mockAgents: Agent[] = [
  { id: '1', name: 'Data Processor', status: 'idle', lastRun: '2 hours ago', tasks: 5 },
  { id: '2', name: 'Model Trainer', status: 'running', lastRun: '5 minutes ago', tasks: 12 },
  { id: '3', name: 'Health Monitor', status: 'idle', lastRun: '1 hour ago', tasks: 3 },
  { id: '4', name: 'Backup Agent', status: 'error', lastRun: '3 hours ago', tasks: 0 },
]

export default function AgentsPage() {
  const [mounted, setMounted] = useState(false)
  const [agents, setAgents] = useState<Agent[]>(mockAgents)
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null)
  const [isRunning, setIsRunning] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'bg-green-100 text-green-800 border-green-200'
      case 'idle': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'error': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running': return <Activity className="h-4 w-4 text-green-500" />
      case 'idle': return <Clock className="h-4 w-4 text-blue-500" />
      case 'error': return <XCircle className="h-4 w-4 text-red-500" />
      default: return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const handleRunAgent = (agentId: string) => {
    setIsRunning(true)
    setAgents(prev => prev.map(agent => 
      agent.id === agentId 
        ? { ...agent, status: 'running' as const, lastRun: 'Just now' }
        : agent
    ))
    
    // Simulate running
    setTimeout(() => {
      setAgents(prev => prev.map(agent => 
        agent.id === agentId 
          ? { ...agent, status: 'idle' as const, tasks: agent.tasks + 1 }
          : agent
      ))
      setIsRunning(false)
    }, 3000)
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
          <h1 className="text-3xl font-bold text-foreground">Agents & Task Flow</h1>
          <p className="text-muted-foreground">Manage AI agents and visualize task workflows</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          New Agent
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Agent List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Available Agents</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {agents.map((agent) => (
                <div
                  key={agent.id}
                  className={cn(
                    'p-3 rounded-lg border cursor-pointer transition-colors',
                    selectedAgent?.id === agent.id 
                      ? 'bg-tangerine-100 border-tangerine-200' 
                      : 'hover:bg-muted'
                  )}
                  onClick={() => setSelectedAgent(agent)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Workflow className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{agent.name}</span>
                    </div>
                    <Badge className={getStatusColor(agent.status)}>
                      {getStatusIcon(agent.status)}
                      <span className="ml-1">{agent.status}</span>
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <div>Tasks: {agent.tasks}</div>
                    <div>Last run: {agent.lastRun}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Task Flow Canvas */}
        <div className="lg:col-span-2">
          <Card className="h-96">
            <CardHeader>
              <CardTitle>Task Flow Visualization</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-full flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Workflow className="h-12 w-12 mx-auto mb-2" />
                  <p>React Flow canvas will be implemented here</p>
                  <p className="text-sm">Drag and drop nodes to build workflows</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Agent Details */}
      {selectedAgent && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Agent Details: {selectedAgent.name}</CardTitle>
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  onClick={() => handleRunAgent(selectedAgent.id)}
                  disabled={isRunning || selectedAgent.status === 'running'}
                >
                  {selectedAgent.status === 'running' ? (
                    <>
                      <Activity className="h-4 w-4 mr-2 animate-pulse" />
                      Running...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Run Agent
                    </>
                  )}
                </Button>
                <Button size="sm" variant="outline">
                  <Settings className="h-4 w-4 mr-2" />
                  Configure
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="font-semibold mb-2">Status Information</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <Badge className={getStatusColor(selectedAgent.status)}>
                      {selectedAgent.status}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Tasks Completed</span>
                    <span className="text-sm font-medium">{selectedAgent.tasks}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Last Run</span>
                    <span className="text-sm font-medium">{selectedAgent.lastRun}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Configuration</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Auto-run</span>
                    <span className="text-sm font-medium">Disabled</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Timeout</span>
                    <span className="text-sm font-medium">30s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Retries</span>
                    <span className="text-sm font-medium">3</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Performance</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Success Rate</span>
                    <span className="text-sm font-medium text-green-600">95%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Avg Runtime</span>
                    <span className="text-sm font-medium">2.3s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Memory Usage</span>
                    <span className="text-sm font-medium">45MB</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}