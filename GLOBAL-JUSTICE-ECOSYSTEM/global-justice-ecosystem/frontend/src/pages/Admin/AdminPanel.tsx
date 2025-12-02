import { Settings, Users, Shield, Database } from 'lucide-react'

export default function AdminPanel() {
  return (
    <div className="space-y-6">
      <div className="flex-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-100">Admin Panel</h1>
          <p className="text-neutral-400 mt-1">
            System administration and configuration
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card text-center">
          <Users className="h-8 w-8 text-primary-500 mx-auto mb-3" />
          <p className="text-2xl font-bold text-neutral-100">2,847</p>
          <p className="text-sm text-neutral-400">Total Users</p>
        </div>
        <div className="card text-center">
          <Shield className="h-8 w-8 text-success-500 mx-auto mb-3" />
          <p className="text-2xl font-bold text-neutral-100">99.9%</p>
          <p className="text-sm text-neutral-400">System Uptime</p>
        </div>
        <div className="card text-center">
          <Database className="h-8 w-8 text-info-500 mx-auto mb-3" />
          <p className="text-2xl font-bold text-neutral-100">847 GB</p>
          <p className="text-sm text-neutral-400">Data Storage</p>
        </div>
        <div className="card text-center">
          <Settings className="h-8 w-8 text-warning-500 mx-auto mb-3" />
          <p className="text-2xl font-bold text-neutral-100">12</p>
          <p className="text-sm text-neutral-400">Active Services</p>
        </div>
      </div>

      <div className="card text-center py-12">
        <Settings className="h-16 w-16 text-neutral-600 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-neutral-300 mb-2">System Administration</h3>
        <p className="text-neutral-400">
          Complete administrative control for the Global Justice Ecosystem
        </p>
      </div>
    </div>
  )
}