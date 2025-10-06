import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface ChartBoxProps {
  title: string
  type: 'line' | 'bar' | 'area' | 'donut' | 'pie'
  dataset: any
  color?: string
  className?: string
  children?: React.ReactNode
}

export function ChartBox({
  title,
  type,
  dataset,
  color = '#F97316',
  className,
  children,
}: ChartBoxProps) {
  return (
    <Card className={cn(
      'card-hossai hover-lift group relative overflow-hidden',
      className
    )}>
      {/* Loading shimmer effect */}
      <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold group-hover:text-primary transition-colors duration-300">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full group-hover:scale-[1.02] transition-transform duration-300">
          {children || (
            <div className="flex items-center justify-center h-full text-muted-foreground group-hover:text-foreground/80 transition-colors duration-300">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors duration-300 flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
                <p className="text-sm font-medium">Chart placeholder for {type}</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
