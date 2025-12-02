import { BarChart3, TrendingUp, Clock, Scale } from 'lucide-react'

export default function Analytics() {
  return (
    <div className="space-y-6">
      <div className="flex-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-100">Analytics Dashboard</h1>
          <p className="text-neutral-400 mt-1">
            Monitor system performance and case resolution metrics
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card text-center">
          <BarChart3 className="h-8 w-8 text-primary-500 mx-auto mb-3" />
          <p className="text-2xl font-bold text-neutral-100">1,247</p>
          <p className="text-sm text-neutral-400">Total Cases</p>
        </div>
        <div className="card text-center">
          <TrendingUp className="h-8 w-8 text-success-500 mx-auto mb-3" />
          <p className="text-2xl font-bold text-neutral-100">94.2%</p>
          <p className="text-sm text-neutral-400">Resolution Rate</p>
        </div>
        <div className="card text-center">
          <Clock className="h-8 w-8 text-warning-500 mx-auto mb-3" />
          <p className="text-2xl font-bold text-neutral-100">3.2</p>
          <p className="text-sm text-neutral-400">Avg Days to Resolve</p>
        </div>
        <div className="card text-center">
          <Scale className="h-8 w-8 text-info-500 mx-auto mb-3" />
          <p className="text-2xl font-bold text-neutral-100">89.7%</p>
          <p className="text-sm text-neutral-400">AI Confidence</p>
        </div>
      </div>

      <div className="card text-center py-12">
        <BarChart3 className="h-16 w-16 text-neutral-600 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-neutral-300 mb-2">Advanced Analytics</h3>
        <p className="text-neutral-400">
          Comprehensive analytics for justice ecosystem performance monitoring
        </p>
      </div>
    </div>
  )
}