'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, X, ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Error {
  id: string
  message: string
  timestamp: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  source: string
}

interface ErrorBannerProps {
  errors: Error[]
  onDismiss?: (errorId: string) => void
  onDismissAll?: () => void
  className?: string
}

export function ErrorBanner({ errors, onDismiss, onDismissAll, className }: ErrorBannerProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [dismissedErrors, setDismissedErrors] = useState<Set<string>>(new Set())

  const activeErrors = errors.filter(error => !dismissedErrors.has(error.id))
  const criticalErrors = activeErrors.filter(error => error.severity === 'critical')
  const highErrors = activeErrors.filter(error => error.severity === 'high')

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200'
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const handleDismiss = (errorId: string) => {
    setDismissedErrors(prev => new Set([...prev, errorId]))
    onDismiss?.(errorId)
  }

  const handleDismissAll = () => {
    setDismissedErrors(new Set(activeErrors.map(error => error.id)))
    onDismissAll?.()
  }

  if (activeErrors.length === 0) {
    return null
  }

  return (
    <Card className={cn("border-l-4 border-l-red-500 bg-red-50/50 dark:bg-red-950/20", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <CardTitle className="text-lg font-semibold text-red-800 dark:text-red-200">
              System Alerts
            </CardTitle>
            <Badge className="bg-red-100 text-red-800 border-red-200">
              {activeErrors.length} error{activeErrors.length !== 1 ? 's' : ''}
            </Badge>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-red-700 hover:text-red-800 hover:bg-red-100"
            >
              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              {isExpanded ? 'Collapse' : 'Expand'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDismissAll}
              className="text-red-700 hover:text-red-800 hover:bg-red-100"
            >
              <X className="h-4 w-4 mr-1" />
              Dismiss All
            </Button>
          </div>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="pt-0">
          <div className="space-y-3">
            {activeErrors.map((error) => (
              <div
                key={error.id}
                className="flex items-start justify-between p-3 rounded-lg border border-red-200 bg-white dark:bg-red-950/10"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <Badge className={getSeverityColor(error.severity)}>
                      {error.severity.toUpperCase()}
                    </Badge>
                    <span className="text-sm text-red-600 dark:text-red-400">
                      {error.source}
                    </span>
                    <span className="text-xs text-red-500">
                      {error.timestamp}
                    </span>
                  </div>
                  <p className="text-sm text-red-800 dark:text-red-200">
                    {error.message}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDismiss(error.id)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-100 ml-2"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  )
}
