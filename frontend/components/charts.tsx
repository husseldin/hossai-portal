'use client'

import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

interface MetricChartProps {
  data: number[]
  labels: string[]
  title: string
  color?: string
  type?: 'line' | 'bar' | 'doughnut'
}

export function MetricChart({ data, labels, title, color = '#3B82F6', type = 'line' }: MetricChartProps) {
  const chartData = {
    labels,
    datasets: [
      {
        label: title,
        data,
        borderColor: color,
        backgroundColor: type === 'doughnut' ? [
          color,
          `${color}20`,
          `${color}40`,
          `${color}60`,
          `${color}80`
        ] : `${color}20`,
        borderWidth: 2,
        fill: type === 'line',
        tension: 0.4,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: title,
        font: {
          size: 14,
          weight: 'bold' as const,
        },
      },
    },
    scales: type !== 'doughnut' ? {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 12,
          },
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#F3F4F6',
        },
        ticks: {
          font: {
            size: 12,
          },
        },
      },
    } : {},
  }

  if (type === 'doughnut') {
    return (
      <div className="h-48">
        <Doughnut data={chartData} options={options} />
      </div>
    )
  }

  if (type === 'bar') {
    return (
      <div className="h-48">
        <Bar data={chartData} options={options} />
      </div>
    )
  }

  return (
    <div className="h-48">
      <Line data={chartData} options={options} />
    </div>
  )
}

interface SystemMetricsProps {
  cpu: number
  memory: number
  disk: number
  networkIn: number
  networkOut: number
}

export function SystemMetricsChart({ cpu, memory, disk, networkIn, networkOut }: SystemMetricsProps) {
  const data = {
    labels: ['CPU', 'Memory', 'Disk', 'Network In', 'Network Out'],
    datasets: [
      {
        label: 'Usage %',
        data: [cpu, memory, disk, Math.min(networkIn * 100, 100), Math.min(networkOut * 100, 100)],
        backgroundColor: [
          '#EF4444', // Red for CPU
          '#F59E0B', // Amber for Memory
          '#10B981', // Green for Disk
          '#3B82F6', // Blue for Network In
          '#8B5CF6', // Purple for Network Out
        ],
        borderColor: [
          '#DC2626',
          '#D97706',
          '#059669',
          '#2563EB',
          '#7C3AED',
        ],
        borderWidth: 2,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          font: {
            size: 12,
          },
        },
      },
      title: {
        display: true,
        text: 'System Resource Usage',
        font: {
          size: 16,
          weight: 'bold' as const,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: '#F3F4F6',
        },
        ticks: {
          font: {
            size: 12,
          },
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 12,
          },
        },
      },
    },
  }

  return (
    <div className="h-64">
      <Bar data={data} options={options} />
    </div>
  )
}

interface TimeSeriesChartProps {
  data: Array<{ timestamp: string; value: number }>
  title: string
  color?: string
}

export function TimeSeriesChart({ data, title, color = '#3B82F6' }: TimeSeriesChartProps) {
  const chartData = {
    labels: data.map(d => new Date(d.timestamp).toLocaleTimeString()),
    datasets: [
      {
        label: title,
        data: data.map(d => d.value),
        borderColor: color,
        backgroundColor: `${color}20`,
        borderWidth: 2,
        fill: true,
        tension: 0.4,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: title,
        font: {
          size: 14,
          weight: 'bold' as const,
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: '#F3F4F6',
        },
        ticks: {
          font: {
            size: 11,
          },
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#F3F4F6',
        },
        ticks: {
          font: {
            size: 11,
          },
        },
      },
    },
  }

  return (
    <div className="h-48">
      <Line data={chartData} options={options} />
    </div>
  )
}
