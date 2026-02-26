'use client'

import { useState, useEffect } from 'react'
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  FileText, 
  MessageSquare, 
  Activity,
  Calendar,
  Download,
  Eye,
  Clock,
  BarChart3,
  PieChart,
  LineChart,
  Filter,
  RefreshCw,
  MoreVertical,
  ArrowUp,
  ArrowDown,
  Minus,
  Upload,
  Share
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface MetricCard {
  title: string
  value: string | number
  change: number
  changeType: 'increase' | 'decrease' | 'neutral'
  icon: React.ReactNode
  description: string
  trend: number[]
}

interface ChartData {
  name: string
  value: number
  change?: number
}

interface ActivityItem {
  id: string
  type: 'upload' | 'download' | 'view' | 'share' | 'login'
  user: string
  action: string
  timestamp: Date
  details: string
}

export function AnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d')
  const [refreshing, setRefreshing] = useState(false)
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [refreshInterval, setRefreshInterval] = useState(30000) // 30 seconds

  const [metrics, setMetrics] = useState<MetricCard[]>([
    {
      title: 'Total Users',
      value: 1248,
      change: 12.5,
      changeType: 'increase',
      icon: <Users className="h-6 w-6" />,
      description: 'Active users this period',
      trend: [1000, 1050, 1100, 1150, 1200, 1220, 1248]
    },
    {
      title: 'Documents',
      value: 3421,
      change: 8.2,
      changeType: 'increase',
      icon: <FileText className="h-6 w-6" />,
      description: 'Total documents uploaded',
      trend: [3000, 3100, 3150, 3200, 3250, 3300, 3421]
    },
    {
      title: 'Chat Messages',
      value: 8964,
      change: -2.4,
      changeType: 'decrease',
      icon: <MessageSquare className="h-6 w-6" />,
      description: 'Messages exchanged',
      trend: [9200, 9100, 9050, 9000, 8980, 8970, 8964]
    },
    {
      title: 'Active Sessions',
      value: 156,
      change: 5.8,
      changeType: 'increase',
      icon: <Activity className="h-6 w-6" />,
      description: 'Currently active sessions',
      trend: [120, 130, 140, 145, 150, 152, 156]
    }
  ])

  // Auto-refresh functionality
  useEffect(() => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      handleRefresh()
    }, refreshInterval)

    return () => clearInterval(interval)
  }, [autoRefresh, refreshInterval])

  // Add real-time notifications for significant changes
  useEffect(() => {
    const interval = setInterval(() => {
      // Check for significant metric changes
      if (metrics.length > 0) {
        metrics.forEach(metric => {
          if (Math.abs(metric.change) > 10) {
            // Could trigger a notification here
            console.log(`Significant change in ${metric.title}: ${metric.change}%`)
          }
        })
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [metrics])

  // Add keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'r':
            e.preventDefault()
            handleRefresh()
            break
          case 'e':
            e.preventDefault()
            exportData('json')
            break
        }
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [])

  // Simulate real-time data updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Update metrics with small random changes
      setMetrics(prev => prev.map(metric => ({
        ...metric,
        value: typeof metric.value === 'number' 
          ? Math.max(0, metric.value + Math.floor(Math.random() * 10 - 5))
          : metric.value,
        change: Math.max(-20, Math.min(20, metric.change + (Math.random() * 2 - 1))),
        trend: [...metric.trend.slice(1), Math.max(0, metric.trend[metric.trend.length - 1] + Math.floor(Math.random() * 20 - 10))]
      })))

      // Update chart data
      setChartData(prev => ({
        ...prev,
        userActivity: prev.userActivity.map(item => ({
          ...item,
          value: Math.max(50, item.value + Math.floor(Math.random() * 20 - 10)),
          change: Math.floor(Math.random() * 20 - 10)
        }))
      }))
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const [chartData, setChartData] = useState({
    userActivity: [
      { name: 'Mon', value: 120, change: 5 },
      { name: 'Tue', value: 145, change: 8 },
      { name: 'Wed', value: 132, change: -3 },
      { name: 'Thu', value: 168, change: 12 },
      { name: 'Fri', value: 189, change: 15 },
      { name: 'Sat', value: 98, change: -8 },
      { name: 'Sun', value: 87, change: -5 }
    ],
    documentTypes: [
      { name: 'PDF', value: 45 },
      { name: 'Word', value: 25 },
      { name: 'Excel', value: 15 },
      { name: 'Images', value: 10 },
      { name: 'Other', value: 5 }
    ],
    userGrowth: [
      { month: 'Jan', users: 800 },
      { month: 'Feb', users: 920 },
      { month: 'Mar', users: 1050 },
      { month: 'Apr', users: 1180 },
      { month: 'May', users: 1220 },
      { month: 'Jun', users: 1248 }
    ]
  })

  const [activities, setActivities] = useState<ActivityItem[]>([
    {
      id: '1',
      type: 'upload',
      user: 'John Doe',
      action: 'uploaded',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      details: 'Q4 Financial Report.pdf'
    },
    {
      id: '2',
      type: 'download',
      user: 'Jane Smith',
      action: 'downloaded',
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      details: 'Marketing Strategy.docx'
    },
    {
      id: '3',
      type: 'view',
      user: 'Mike Johnson',
      action: 'viewed',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      details: 'Product Roadmap.xlsx'
    },
    {
      id: '4',
      type: 'share',
      user: 'Sarah Wilson',
      action: 'shared',
      timestamp: new Date(Date.now() - 1000 * 60 * 45),
      details: '3 documents with team'
    },
    {
      id: '5',
      type: 'login',
      user: 'Tom Brown',
      action: 'logged in',
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      details: 'from New York, US'
    }
  ])

  const handleRefresh = async () => {
    setRefreshing(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Add new activity
    const newActivity: ActivityItem = {
      id: Date.now().toString(),
      type: ['upload', 'download', 'view', 'share', 'login'][Math.floor(Math.random() * 5)] as ActivityItem['type'],
      user: ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Wilson', 'Tom Brown'][Math.floor(Math.random() * 5)],
      action: ['uploaded', 'downloaded', 'viewed', 'shared', 'logged in'][Math.floor(Math.random() * 5)],
      timestamp: new Date(),
      details: ['Q4 Financial Report.pdf', 'Marketing Strategy.docx', 'Product Roadmap.xlsx', '3 documents with team', 'from New York, US'][Math.floor(Math.random() * 5)]
    }
    
    setActivities(prev => [newActivity, ...prev.slice(0, 4)])
    setRefreshing(false)
  }

  const exportData = (format: 'csv' | 'json' | 'pdf') => {
    // Simulate data export
    const data = {
      metrics,
      chartData,
      activities,
      exportDate: new Date().toISOString(),
      format
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `analytics-export-${format}-${new Date().toISOString().split('T')[0]}.${format}`
    a.click()
    URL.revokeObjectURL(url)
  }

  const formatChange = (change: number, type: 'increase' | 'decrease' | 'neutral') => {
    const formatted = Math.abs(change).toFixed(1)
    const sign = type === 'increase' ? '+' : type === 'decrease' ? '-' : ''
    return `${sign}${formatted}%`
  }

  const getChangeColor = (type: 'increase' | 'decrease' | 'neutral') => {
    switch (type) {
      case 'increase':
        return 'text-green-600 dark:text-green-400'
      case 'decrease':
        return 'text-red-600 dark:text-red-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  const getChangeIcon = (type: 'increase' | 'decrease' | 'neutral') => {
    switch (type) {
      case 'increase':
        return <ArrowUp className="h-4 w-4" />
      case 'decrease':
        return <ArrowDown className="h-4 w-4" />
      default:
        return <Minus className="h-4 w-4" />
    }
  }

  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'upload':
        return <Upload className="h-4 w-4 text-blue-500" />
      case 'download':
        return <Download className="h-4 w-4 text-green-500" />
      case 'view':
        return <Eye className="h-4 w-4 text-purple-500" />
      case 'share':
        return <Share className="h-4 w-4 text-yellow-500" />
      case 'login':
        return <Users className="h-4 w-4 text-indigo-500" />
      default:
        return <Activity className="h-4 w-4 text-gray-500" />
    }
  }

  const formatTimestamp = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Monitor your application performance and user activity
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {autoRefresh ? 'Live' : 'Paused'}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="input w-32"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`btn btn-sm ${autoRefresh ? 'btn-primary' : 'btn-secondary'}`}
            >
              {autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
            </button>
            <select
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(Number(e.target.value))}
              className="input w-24 text-sm"
              disabled={!autoRefresh}
            >
              <option value={5000}>5s</option>
              <option value={10000}>10s</option>
              <option value={30000}>30s</option>
              <option value={60000}>60s</option>
            </select>
          </div>
          
          <button
            onClick={handleRefresh}
            className="btn btn-secondary"
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          
          <div className="relative group">
            <button className="btn btn-secondary">
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
            <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
              <button
                onClick={() => exportData('csv')}
                className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-t-lg"
              >
                Export CSV
              </button>
              <button
                onClick={() => exportData('json')}
                className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                Export JSON
              </button>
              <button
                onClick={() => exportData('pdf')}
                className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-b-lg"
              >
                Export PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <AnimatePresence>
          {metrics.map((metric, index) => (
            <motion.div
              key={metric.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.1 }}
              className="analytics-card cursor-pointer"
              onClick={() => setSelectedMetric(selectedMetric === metric.title ? null : metric.title)}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                    {metric.icon}
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {metric.title}
                    </h3>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {metric.value.toLocaleString()}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-1">
                  <span className={`flex items-center gap-1 text-sm font-medium ${getChangeColor(metric.changeType)}`}>
                    {getChangeIcon(metric.changeType)}
                    {formatChange(metric.change, metric.changeType)}
                  </span>
                </div>
              </div>
              
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                {metric.description}
              </p>
              
              {/* Mini Sparkline */}
              {selectedMetric === metric.title && (
                <div className="mt-4 h-16">
                  <div className="flex items-end justify-between h-full">
                    {metric.trend.map((value, index) => (
                      <div
                        key={index}
                        className="w-4 bg-blue-500 rounded-t"
                        style={{ 
                          height: `${(value / Math.max(...metric.trend)) * 100}%` 
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Activity Chart */}
        <div className="analytics-card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              User Activity
            </h3>
            <button className="btn btn-ghost btn-sm">
              <MoreVertical className="h-4 w-4" />
            </button>
          </div>
          
          <div className="h-64">
            <div className="flex items-end justify-between h-full gap-2">
              {chartData.userActivity.map((item, index) => (
                <div key={item.name} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full flex flex-col items-center">
                    <span className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      {item.change > 0 ? '+' : ''}{item.change}%
                    </span>
                    <div
                      className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t hover:from-blue-700 hover:to-blue-500 transition-colors cursor-pointer"
                      style={{ 
                        height: `${(item.value / Math.max(...chartData.userActivity.map(d => d.value))) * 100}%` 
                      }}
                      title={`${item.name}: ${item.value} users`}
                    />
                  </div>
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    {item.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Document Types Chart */}
        <div className="analytics-card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Document Types
            </h3>
            <button className="btn btn-ghost btn-sm">
              <MoreVertical className="h-4 w-4" />
            </button>
          </div>
          
          <div className="h-64">
            <div className="flex items-center justify-center h-full">
              <div className="relative w-48 h-48">
                {/* Simple Pie Chart */}
                <svg className="w-full h-full transform -rotate-90">
                  {chartData.documentTypes.map((item, index) => {
                    const total = chartData.documentTypes.reduce((sum, d) => sum + d.value, 0)
                    const percentage = (item.value / total) * 100
                    const strokeDasharray = `${percentage} ${100 - percentage}`
                    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444']
                    
                    return (
                      <circle
                        key={item.name}
                        cx="96"
                        cy="96"
                        r="80"
                        fill="none"
                        stroke={colors[index]}
                        strokeWidth="16"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={index > 0 ? chartData.documentTypes.slice(0, index).reduce((sum, d) => sum + (d.value / total) * 100, 0) : 0}
                        className="transition-all duration-300 hover:opacity-80"
                      />
                    )
                  })}
                </svg>
                
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {chartData.documentTypes.reduce((sum, d) => sum + d.value, 0)}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Total Documents
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-4 space-y-2">
              {chartData.documentTypes.map((item, index) => {
                const colors = ['bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-red-500']
                return (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${colors[index]}`} />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {item.name}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {item.value}%
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* User Growth Chart */}
      <div className="analytics-card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            User Growth
          </h3>
          <button className="btn btn-ghost btn-sm">
            <MoreVertical className="h-4 w-4" />
          </button>
        </div>
        
        <div className="h-64">
          <div className="flex items-end justify-between h-full gap-2">
            {chartData.userGrowth.map((item, index) => (
              <div key={item.month} className="flex-1 flex flex-col items-center gap-2">
                <div
                  className="w-full bg-gradient-to-t from-green-600 to-green-400 rounded-t hover:from-green-700 hover:to-green-500 transition-colors cursor-pointer"
                  style={{ 
                    height: `${(item.users / Math.max(...chartData.userGrowth.map(d => d.users))) * 100}%` 
                  }}
                  title={`${item.month}: ${item.users} users`}
                />
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  {item.month}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="analytics-card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Performance Metrics
          </h3>
          <button className="btn btn-ghost btn-sm">
            <MoreVertical className="h-4 w-4" />
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Response Time</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">245ms</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: '75%' }} />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Server Uptime</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">99.9%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full" style={{ width: '99.9%' }} />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Error Rate</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">0.1%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '0.1%' }} />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">API Load</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">42%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div className="bg-purple-500 h-2 rounded-full" style={{ width: '42%' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="analytics-card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Recent Activity
          </h3>
          <button className="btn btn-ghost btn-sm">
            <MoreVertical className="h-4 w-4" />
          </button>
        </div>
        
        <div className="space-y-3">
          <AnimatePresence>
            {activities.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.1 }}
                className="activity-item"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                    {getActivityIcon(activity.type)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {activity.user}
                        </span>
                        <span className="text-gray-600 dark:text-gray-400 ml-2">
                          {activity.action}
                        </span>
                        <span className="text-gray-900 dark:text-white ml-1">
                          {activity.details}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatTimestamp(activity.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
