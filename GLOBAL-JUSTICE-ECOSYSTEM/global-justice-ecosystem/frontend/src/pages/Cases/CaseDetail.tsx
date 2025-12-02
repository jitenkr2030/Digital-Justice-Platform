import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Scale, Shield, Clock, User, FileText, AlertTriangle } from 'lucide-react'
import api from '../../services/api'
import { motion } from 'framer-motion'

export default function CaseDetail() {
  const { caseId } = useParams<{ caseId: string }>()
  const [caseData, setCaseData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (caseId) {
      loadCaseDetails()
    }
  }, [caseId])

  const loadCaseDetails = async () => {
    try {
      const response = await api.get(`/cases/${caseId}`)
      setCaseData(response.data)
    } catch (error) {
      console.error('Failed to load case details:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner" />
        <span className="ml-3 text-neutral-400">Loading case details...</span>
      </div>
    )
  }

  if (!caseData) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="h-12 w-12 text-error-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-neutral-300 mb-2">Case Not Found</h3>
        <Link to="/cases" className="btn-primary mt-4">
          Back to Cases
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link to="/cases" className="btn-secondary p-2">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-neutral-100">{caseData.case.title}</h1>
          <p className="text-neutral-400">{caseData.case.case_id}</p>
        </div>
      </div>

      {/* Case Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Case Details */}
          <div className="card">
            <h2 className="text-xl font-semibold text-neutral-100 mb-4">Case Details</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-neutral-400">Description</h3>
                <p className="text-neutral-100 mt-1">{caseData.case.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-neutral-400">Type</h3>
                  <span className={`case-${caseData.case.case_type} mt-1 inline-block`}>
                    {caseData.case.case_type.charAt(0).toUpperCase() + caseData.case.case_type.slice(1)}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-neutral-400">Status</h3>
                  <span className="status-pending mt-1 inline-block">
                    {caseData.case.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Parties */}
          <div className="card">
            <h2 className="text-xl font-semibold text-neutral-100 mb-4">Parties Involved</h2>
            <div className="space-y-4">
              {caseData.parties.map((party: any) => (
                <div key={party.id} className="flex items-center justify-between p-3 bg-neutral-800 rounded-lg">
                  <div>
                    <p className="font-medium text-neutral-100">{party.name}</p>
                    <p className="text-sm text-neutral-400 capitalize">{party.party_type}</p>
                  </div>
                  {party.email && (
                    <p className="text-sm text-neutral-400">{party.email}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Evidence */}
          <div className="card">
            <h2 className="text-xl font-semibold text-neutral-100 mb-4">Evidence</h2>
            {caseData.evidence.length === 0 ? (
              <p className="text-neutral-400">No evidence uploaded yet.</p>
            ) : (
              <div className="space-y-2">
                {caseData.evidence.map((evidence: any) => (
                  <div key={evidence.id} className="flex items-center justify-between p-3 bg-neutral-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-5 w-5 text-primary-500" />
                      <div>
                        <p className="text-neutral-100">{evidence.file_name}</p>
                        <p className="text-sm text-neutral-400">{evidence.evidence_type}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {evidence.verified && <Shield className="h-4 w-4 text-success-500" />}
                      <span className="text-sm text-neutral-400">
                        {(evidence.file_size / 1024).toFixed(1)} KB
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="card">
            <h3 className="text-lg font-semibold text-neutral-100 mb-4">Case Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-neutral-400">Filed</span>
                <span className="text-neutral-100">{new Date(caseData.case.filing_date).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Evidence Files</span>
                <span className="text-neutral-100">{caseData.evidence.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Parties</span>
                <span className="text-neutral-100">{caseData.parties.length}</span>
              </div>
              {caseData.case.ai_confidence_score && (
                <div className="flex justify-between">
                  <span className="text-neutral-400">AI Confidence</span>
                  <span className="text-success-500">{(caseData.case.ai_confidence_score * 100).toFixed(0)}%</span>
                </div>
              )}
            </div>
          </div>

          {/* Blockchain Status */}
          {caseData.case.blockchain_hash && (
            <div className="card">
              <h3 className="text-lg font-semibold text-neutral-100 mb-4">Blockchain Verification</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-success-500" />
                  <span className="text-success-500">Verified</span>
                </div>
                <div>
                  <p className="text-sm text-neutral-400">Transaction Hash</p>
                  <code className="text-xs text-neutral-300 font-mono">
                    {caseData.case.blockchain_hash.slice(0, 16)}...
                  </code>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="card">
            <h3 className="text-lg font-semibold text-neutral-100 mb-4">Actions</h3>
            <div className="space-y-2">
              <button className="btn-primary w-full">
                Analyze with AI
              </button>
              <button className="btn-secondary w-full">
                Generate Judgment
              </button>
              <button className="btn-secondary w-full">
                Upload Evidence
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}