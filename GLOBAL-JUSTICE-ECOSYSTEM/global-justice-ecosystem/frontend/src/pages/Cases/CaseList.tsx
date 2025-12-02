import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  User, 
  MapPin, 
  Clock,
  Shield,
  Eye,
  MoreVertical,
  FileText,
  AlertTriangle
} from 'lucide-react'
import { motion } from 'framer-motion'
import api from '../../services/api'
import { useAuthStore } from '../../stores/authStore'

interface Case {
  id: number
  case_id: string
  case_type: 'criminal' | 'civil'
  title: string
  description: string
  status: string
  priority: 'low' | 'normal' | 'high' | 'urgent'
  filing_date: string
  assigned_officer?: string
  assigned_judge?: string
  jurisdiction: string
  blockchain_hash?: string
  ai_confidence_score?: number
  parties: Array<{
    party_type: string
    name: string
    contact_info?: string
  }>
  evidence_count: number
  created_at: string
}

export default function CaseList() {
  const [cases, setCases] = useState<Case[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const { user } = useAuthStore()

  useEffect(() => {
    loadCases()
  }, [statusFilter, typeFilter, priorityFilter])

  const loadCases = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (statusFilter) params.append('status', statusFilter)
      if (typeFilter) params.append('case_type', typeFilter)
      if (priorityFilter) params.append('priority', priorityFilter)
      
      const response = await api.get(`/cases?${params.toString()}`)
      setCases(response.data)
    } catch (error) {
      console.error('Failed to load cases:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredCases = cases.filter(case_ => 
    case_.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    case_.case_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    case_.parties.some(party => 
      party.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  )

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      'pending': 'status-pending',
      'under_investigation': 'status-in-progress',
      'court_proceedings': 'status-in-progress',
      'ai_analysis': 'status-pending',
      'resolved': 'status-resolved',
      'rejected': 'status-rejected',
      'judgment_issued': 'status-resolved'
    }
    
    const statusText = status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
    return (
      <span className={statusClasses[status as keyof typeof statusClasses] || 'status-pending'}>
        {statusText}
      </span>
    )
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-error-500'
      case 'high': return 'text-warning-500'
      case 'normal': return 'text-info-500'
      case 'low': return 'text-neutral-400'
      default: return 'text-neutral-400'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner" />
        <span className="ml-3 text-neutral-400">Loading cases...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-100">Case Management</h1>
          <p className="text-neutral-400 mt-1">
            Manage both criminal and civil justice cases
          </p>
        </div>
        <Link 
          to="/cases/new"
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>New Case</span>
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search cases by title, ID, or party name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10 w-full"
            />
          </div>
          
          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary flex items-center space-x-2"
          >
            <Filter className="h-5 w-5" />
            <span>Filters</span>
          </button>
        </div>

        {/* Filter Options */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-4 border-t border-neutral-800"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  Case Type
                </label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="input-field"
                >
                  <option value="">All Types</option>
                  <option value="criminal">Criminal</option>
                  <option value="civil">Civil</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="input-field"
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="under_investigation">Under Investigation</option>
                  <option value="court_proceedings">Court Proceedings</option>
                  <option value="ai_analysis">AI Analysis</option>
                  <option value="resolved">Resolved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  Priority
                </label>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="input-field"
                >
                  <option value="">All Priorities</option>
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="normal">Normal</option>
                  <option value="low">Low</option>
                </select>
              </div>
              
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setStatusFilter('')
                    setTypeFilter('')
                    setPriorityFilter('')
                    setSearchTerm('')
                  }}
                  className="btn-secondary w-full"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Case Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="Total Cases"
          value={cases.length}
          icon={FileText}
          color="primary"
        />
        <StatCard
          title="Criminal Cases"
          value={cases.filter(c => c.case_type === 'criminal').length}
          icon={AlertTriangle}
          color="error"
        />
        <StatCard
          title="Civil Disputes"
          value={cases.filter(c => c.case_type === 'civil').length}
          icon={User}
          color="info"
        />
        <StatCard
          title="Resolved"
          value={cases.filter(c => c.status === 'resolved').length}
          icon={Shield}
          color="success"
        />
      </div>

      {/* Cases Table */}
      <div className="table-container">
        <div className="px-6 py-4 border-b border-neutral-800">
          <h3 className="text-lg font-semibold text-neutral-100">
            Cases ({filteredCases.length})
          </h3>
        </div>
        
        {filteredCases.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-neutral-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-300 mb-2">No cases found</h3>
            <p className="text-neutral-400 mb-4">
              {searchTerm || statusFilter || typeFilter || priorityFilter
                ? "Try adjusting your search or filter criteria"
                : "Get started by creating your first case"
              }
            </p>
            {!searchTerm && !statusFilter && !typeFilter && !priorityFilter && (
              <Link to="/cases/new" className="btn-primary">
                Create New Case
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-neutral-800">
                <tr>
                  <th className="table-header">Case ID</th>
                  <th className="table-header">Title</th>
                  <th className="table-header">Type</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Priority</th>
                  <th className="table-header">Parties</th>
                  <th className="table-header">Filed</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCases.map((case_, index) => (
                  <motion.tr
                    key={case_.case_id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="table-row"
                  >
                    <td className="table-cell">
                      <div className="flex items-center space-x-2">
                        <code className="text-sm font-mono text-neutral-400">
                          {case_.case_id}
                        </code>
                        {case_.blockchain_hash && (
                          <Shield className="h-4 w-4 text-success-500" title="Blockchain Verified" />
                        )}
                      </div>
                    </td>
                    
                    <td className="table-cell">
                      <div className="max-w-xs">
                        <p className="font-medium text-neutral-100 truncate" title={case_.title}>
                          {case_.title}
                        </p>
                        <p className="text-sm text-neutral-400 truncate" title={case_.description}>
                          {case_.description}
                        </p>
                      </div>
                    </td>
                    
                    <td className="table-cell">
                      <span className={`case-${case_.case_type}`}>
                        {case_.case_type.charAt(0).toUpperCase() + case_.case_type.slice(1)}
                      </span>
                    </td>
                    
                    <td className="table-cell">
                      {getStatusBadge(case_.status)}
                    </td>
                    
                    <td className="table-cell">
                      <span className={`capitalize font-medium ${getPriorityColor(case_.priority)}`}>
                        {case_.priority}
                      </span>
                    </td>
                    
                    <td className="table-cell">
                      <div className="space-y-1">
                        {case_.parties.slice(0, 2).map((party, idx) => (
                          <div key={idx} className="text-sm">
                            <span className="text-neutral-400 capitalize">{party.party_type}:</span>
                            <span className="text-neutral-100 ml-1">{party.name}</span>
                          </div>
                        ))}
                        {case_.parties.length > 2 && (
                          <div className="text-xs text-neutral-500">
                            +{case_.parties.length - 2} more
                          </div>
                        )}
                      </div>
                    </td>
                    
                    <td className="table-cell">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4 text-neutral-400" />
                        <span className="text-sm text-neutral-300">
                          {formatDate(case_.filing_date)}
                        </span>
                      </div>
                    </td>
                    
                    <td className="table-cell">
                      <div className="flex items-center space-x-2">
                        <Link
                          to={`/cases/${case_.case_id}`}
                          className="btn-secondary text-xs px-3 py-1 flex items-center space-x-1"
                        >
                          <Eye className="h-3 w-3" />
                          <span>View</span>
                        </Link>
                        
                        {case_.evidence_count > 0 && (
                          <div className="flex items-center space-x-1 text-xs text-neutral-400">
                            <FileText className="h-3 w-3" />
                            <span>{case_.evidence_count}</span>
                          </div>
                        )}
                        
                        {case_.ai_confidence_score && (
                          <div className="text-xs text-success-500">
                            AI: {(case_.ai_confidence_score * 100).toFixed(0)}%
                          </div>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

// Helper Components
interface StatCardProps {
  title: string
  value: number
  icon: any
  color: 'primary' | 'success' | 'error' | 'info'
}

function StatCard({ title, value, icon: Icon, color }: StatCardProps) {
  const colorClasses = {
    primary: 'text-primary-500 bg-primary-500/10',
    success: 'text-success-500 bg-success-500/10',
    error: 'text-error-500 bg-error-500/10',
    info: 'text-info-500 bg-info-500/10'
  }

  return (
    <div className="card text-center">
      <div className={`inline-flex p-3 rounded-lg mb-3 ${colorClasses[color]}`}>
        <Icon className="h-6 w-6" />
      </div>
      <p className="text-2xl font-bold text-neutral-100">{value}</p>
      <p className="text-sm text-neutral-400">{title}</p>
    </div>
  )
}