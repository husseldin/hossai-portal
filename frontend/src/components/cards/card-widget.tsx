import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CardWidgetProps {
  title: string
  value: string | number
  icon: LucideIcon
  color?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
  trend?: {
    value: number
    label: string
  }
  className?: string
}

const colorVariants = {
  default: 'text-gray-600 bg-gray-100',
  primary: 'text-tangerine-600 bg-tangerine-100',
  secondary: 'text-blue-600 bg-blue-100',
  success: 'text-green-600 bg-green-100',
  warning: 'text-yellow-600 bg-yellow-100',
  danger: 'text-red-600 bg-red-100',
}

export function CardWidget({
  title,
  value,
  icon: Icon,
  color = 'default',
  trend,
  className,
}: CardWidgetProps) {
  return (
    <Card className={cn(
      'card-hossai hover-lift group relative overflow-hidden',
      className
    )}>
      {/* Loading shimmer effect */}
      <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors duration-300">
          {title}
        </CardTitle>
        <div className={cn(
          'p-2 rounded-lg group-hover:scale-110 transition-all duration-300',
          colorVariants[color]
        )}>
          <Icon className="h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
          {value}
        </div>
        {trend && (
          <div className="flex items-center pt-1">
            {trend.value > 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500 mr-1 group-hover:scale-110 transition-transform duration-300" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500 mr-1 group-hover:scale-110 transition-transform duration-300" />
            )}
            <Badge
              variant={trend.value > 0 ? 'default' : 'destructive'}
              className="text-xs font-medium group-hover:shadow-md transition-shadow duration-300"
            >
              {trend.value > 0 ? '+' : ''}{trend.value}%
            </Badge>
            <span className="text-xs text-muted-foreground ml-2 group-hover:text-foreground/80 transition-colors duration-300">
              {trend.label}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
