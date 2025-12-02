import { Upload, FileText, Shield, Search } from 'lucide-react'

export default function EvidenceManagement() {
  return (
    <div className="space-y-6">
      <div className="flex-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-100">Evidence Management</h1>
          <p className="text-neutral-400 mt-1">
            Manage and verify evidence for all cases
          </p>
        </div>
        <button className="btn-primary flex items-center space-x-2">
          <Upload className="h-5 w-5" />
          <span>Upload Evidence</span>
        </button>
      </div>

      <div className="card text-center py-12">
        <Upload className="h-16 w-16 text-neutral-600 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-neutral-300 mb-2">Evidence Management System</h3>
        <p className="text-neutral-400">
          Comprehensive evidence upload, verification, and blockchain security system
        </p>
      </div>
    </div>
  )
}