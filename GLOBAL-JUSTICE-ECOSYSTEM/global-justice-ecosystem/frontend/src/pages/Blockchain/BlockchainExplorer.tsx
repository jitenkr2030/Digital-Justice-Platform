import { Shield, Search, ExternalLink, CheckCircle } from 'lucide-react'

export default function BlockchainExplorer() {
  return (
    <div className="space-y-6">
      <div className="flex-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-100">Blockchain Explorer</h1>
          <p className="text-neutral-400 mt-1">
            Verify case integrity and transaction history
          </p>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search by case ID or transaction hash..."
              className="input-field pl-10"
            />
          </div>
          <button className="btn-primary">
            Search
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card text-center">
          <Shield className="h-8 w-8 text-success-500 mx-auto mb-3" />
          <p className="text-2xl font-bold text-neutral-100">12,847</p>
          <p className="text-sm text-neutral-400">Verified Transactions</p>
        </div>
        <div className="card text-center">
          <CheckCircle className="h-8 w-8 text-primary-500 mx-auto mb-3" />
          <p className="text-2xl font-bold text-neutral-100">99.98%</p>
          <p className="text-sm text-neutral-400">Integrity Score</p>
        </div>
        <div className="card text-center">
          <ExternalLink className="h-8 w-8 text-info-500 mx-auto mb-3" />
          <p className="text-2xl font-bold text-neutral-100">5</p>
          <p className="text-sm text-neutral-400">Active Networks</p>
        </div>
      </div>

      <div className="card text-center py-12">
        <Shield className="h-16 w-16 text-neutral-600 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-neutral-300 mb-2">Blockchain Verification</h3>
        <p className="text-neutral-400">
          Advanced blockchain explorer for justice case verification and integrity checking
        </p>
      </div>
    </div>
  )
}