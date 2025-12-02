import { useState, useEffect } from 'react'
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Users, 
  Scale, 
  Shield,
  Brain,
  FileText,
  BarChart3,
  DollarSign,
  Activity
} from 'lucide-react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import api from '../../services/api'
import { useAuthStore } from '../../stores/authStore'

interface DashboardStats {
  total_cases: Record<string, number>
  monthly_cases: Array<{ case_type: string; status: string; count: number }>
  resolution_times: Record<string, number>
  ai_performance: {
    average_confidence: number
    total_analyses: number
  }
  recent_activity: Array<{
    transaction_hash: string
    case_id: string
    transaction_type: string
    description: string
    timestamp: string
  }>
  system_health: {
    blockchain_status: string
    ai_services: string
    database: string
    file_storage: string
  }
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const { user } = useAuthStore()

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const response = await api.get('/analytics/dashboard')
      setStats(response.data)
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner" />
        <span className="ml-3 text-neutral-400">Loading dashboard...</span>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-neutral-400">Failed to load dashboard data</p>
      </div>
    )
  }

  // Prepare chart data
  const caseTypeData = Object.entries(stats.total_cases).map(([type, count]) => ({
    name: type.charAt(0).toUpperCase() + type.slice(1),
    value: count,
    color: type === 'criminal' ? '#EF4444' : '#6366F1'
  }))

  const statusData = stats.monthly_cases.reduce((acc: any[], item) => {
    const existing = acc.find(d => d.status === item.status)
    if (existing) {
      existing[item.case_type] = (existing[item.case_type] || 0) + item.count
    } else {
      acc.push({ 
        status: item.status,
        [item.case_type]: item.count 
      })
    }
    return acc
  }, [])

  const recentCases = [
    { id: 'CRIM-20251124-ABC12345', type: 'criminal', status: 'under_investigation', title: 'Theft Case Investigation', priority: 'high' },
    { id: 'CIVIL-20251124-DEF67890', type: 'civil', status: 'ai_analysis', title: 'Contract Dispute Resolution', priority: 'normal' },
    { id: 'CRIM-20251124-GHI11111', type: 'criminal', status: 'court_proceedings', title: 'Fraud Investigation', priority: 'urgent' },
    { id: 'CIVIL-20251124-JKL22222', type: 'civil', status: 'judgment_issued', title: 'Property Dispute Settlement', priority: 'normal' },
  ]

  const quickActions = [
    {
      title: 'File New Case',
      description: 'Report a crime or file a civil dispute',
      icon: FileText,
      href: '/cases/new',
      color: 'bg-primary-500'
    },
    {
      title: 'Upload Evidence',
      description: 'Add evidence to existing cases',
      icon: Shield,
      href: '/evidence',
      color: 'bg-success-500'
    },
    {
      title: 'View Analytics',
      description: 'Monitor case resolution metrics',
      icon: BarChart3,
      href: '/analytics',
      color: 'bg-info-500'
    },
    {
      title: 'Blockchain Explorer',
      description: 'Verify case integrity',
      icon: Activity,
      href: '/blockchain',
      color: 'bg-warning-500'
    }
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-100">
            Justice Dashboard
          </h1>
          <p className="text-neutral-400 mt-1">
            Welcome back, {user?.full_name}. Here's what's happening in the justice ecosystem.
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-neutral-400">Last updated</p>
          <p className="text-sm text-neutral-100">{new Date().toLocaleString()}</p>
        </div>
      </div>

      {/* System Status */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatusCard
          title="Blockchain Network"
          status={stats.system_health.blockchain_status}
          icon={Shield}
          color="success"
        />
        <StatusCard
          title="AI Engine"
          status={stats.system_health.ai_services}
          icon={Brain}
          color="success"
        />
        <StatusCard
          title="Database"
          status={stats.system_health.database}
          icon={Activity}
          color="success"
        />
        <StatusCard
          title="File Storage"
          status={stats.system_health.file_storage}
          icon={CheckCircle}
          color="success"
        />
      </div>

      {/* Key Metrics */}
      <div className="dashboard-grid">
        <MetricCard
          title="Total Cases"
          value={Object.values(stats.total_cases).reduce((a, b) => a + b, 0)}
          change={+12}
          changeLabel="from last month"
          icon={Scale}
          color="primary"
        />
        <MetricCard
          title="Active Criminal"
          value={stats.total_cases.criminal || 0}
          change={+8}
          changeLabel="from last week"
          icon={AlertTriangle}
          color="error"
        />
        <MetricCard
          title="Civil Disputes"
          value={stats.total_cases.civil || 0}
          change={+15}
          changeLabel="from last week"
          icon={Users}
          color="info"
        />
        <MetricCard
          title="AI Confidence"
          value={`${(stats.ai_performance.average_confidence * 100).toFixed(1)}%`}
          change={+2.3}
          changeLabel="improvement"
          icon={Brain}
          color="success"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Case Type Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-neutral-100 mb-6">Case Type Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={caseTypeData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {caseTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Case Status Overview */}
        <div className="card">
          <h3 className="text-lg font-semibold text-neutral-100 mb-6">Case Status Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1D1D1D" />
              <XAxis dataKey="status" stroke="#A3A3A3" />
              <YAxis stroke="#A3A3A3" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#111111', 
                  border: '1px solid #1D1D1D',
                  borderRadius: '8px'
                }} 
              />
              <Bar dataKey="criminal" fill="#EF4444" name="Criminal" />
              <Bar dataKey="civil" fill="#6366F1" name="Civil" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Cases */}
        <div className="card">
          <h3 className="text-lg font-semibold text-neutral-100 mb-6">Recent Cases</h3>
          <div className="space-y-4">
            {recentCases.map((case_, index) => (
              <motion.div
                key={case_.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between p-4 bg-neutral-800 rounded-lg hover:bg-neutral-700 transition-colors cursor-pointer"
              >
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-lg ${
                    case_.type === 'criminal' ? 'bg-error-500/10 text-error-500' : 'bg-info-500/10 text-info-500'
                  }`}>
                    <Scale className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-medium text-neutral-100">{case_.title}</p>
                    <p className="text-sm text-neutral-400">{case_.id}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`status-${case_.status.replace('_', '-')}`}>
                    {case_.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                  <p className="text-xs text-neutral-400 mt-1">{case_.priority}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h3 className="text-lg font-semibold text-neutral-100 mb-6">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            {quickActions.map((action, index) => (
              <motion.div
                key={action.title}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-neutral-800 rounded-lg hover:bg-neutral-700 transition-all cursor-pointer hover-lift"
              >
                <div className="flex items-center space-x-3 mb-3">
                  <div className={`p-2 rounded-lg ${action.color}`}>
                    <action.icon className="h-5 w-5 text-white" />
                  </div>
                </div>
                <h4 className="font-medium text-neutral-100 mb-1">{action.title}</h4>
                <p className="text-sm text-neutral-400">{action.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="card">
        <h3 className="text-lg font-semibold text-neutral-100 mb-6">System Performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-3xl font-bold text-success-500">
              {stats.ai_performance.total_analyses}
            </p>
            <p className="text-neutral-400 mt-1">AI Analyses Completed</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-primary-500">
              {stats.resolution_times.criminal ? `${stats.resolution_times.criminal.toFixed(1)} days` : 'N/A'}
            </p>
            <p className="text-neutral-400 mt-1">Avg Criminal Resolution</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-info-500">
              {stats.resolution_times.civil ? `${stats.resolution_times.civil.toFixed(1)} days` : 'N/A'}
            </p>
            <p className="text-neutral-400 mt-1">Avg Civil Resolution</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Helper Components
interface StatusCardProps {
  title: string
  status: string
  icon: any
  color: 'success' | 'error' | 'warning' | 'info'
}

function StatusCard({ title, status, icon: Icon, color }: StatusCardProps) {
  const colorClasses = {
    success: 'text-success-500',
    error: 'text-error-500',
    warning: 'text-warning-500',
    info: 'text-info-500'
  }

  return (
    <div className="card text-center">
      <Icon className={`h-8 w-8 mx-auto mb-3 ${colorClasses[color]}`} />
      <p className="text-sm text-neutral-400">{title}</p>
      <p className={`text-lg font-semibold ${colorClasses[color]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </p>
    </div>
  )
}

interface MetricCardProps {
  title: string
  value: string | number
  change: number
  changeLabel: string
  icon: any
  color: 'primary' | 'success' | 'error' | 'info'
}

function MetricCard({ title, value, change, changeLabel, icon: Icon, color }: MetricCardProps) {
  const colorClasses = {
    primary: 'text-primary-500',
    success: 'text-success-500',
    error: 'text-error-500',
    info: 'text-info-500'
  }

  const changeColor = change >= 0 ? 'text-success-500' : 'text-error-500'
  const ChangeIcon = change >= 0 ? TrendingUp : TrendingDown

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <Icon className={`h-8 w-8 ${colorClasses[color]}`} />
        <div className={`flex items-center space-x-1 ${changeColor}`}>
          <ChangeIcon className="h-4 w-4" />
          <span className="text-sm font-medium">{Math.abs(change)}%</span>
        </div>
      </div>
      <p className="text-2xl font-bold text-neutral-100 mb-1">{value}</p>
      <p className="text-sm text-neutral-400">{title}</p>
      <p className="text-xs text-neutral-500 mt-1">{changeLabel}</p>
    </div>
  )
}