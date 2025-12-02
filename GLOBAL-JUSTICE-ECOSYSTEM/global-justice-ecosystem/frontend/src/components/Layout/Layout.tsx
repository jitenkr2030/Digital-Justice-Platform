import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  FileText, 
  Upload, 
  BarChart3, 
  Shield, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Scale,
  Users,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { motion, AnimatePresence } from 'framer-motion'

interface LayoutProps {
  children: React.ReactNode
}

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'judge', 'lawyer', 'police', 'citizen', 'business'] },
  { name: 'Cases', href: '/cases', icon: FileText, roles: ['admin', 'judge', 'lawyer', 'police', 'citizen', 'business'] },
  { name: 'New Case', href: '/cases/new', icon: FileText, roles: ['admin', 'judge', 'lawyer', 'police', 'citizen', 'business'] },
  { name: 'Evidence', href: '/evidence', icon: Upload, roles: ['admin', 'judge', 'lawyer', 'police', 'citizen'] },
  { name: 'Analytics', href: '/analytics', icon: BarChart3, roles: ['admin', 'judge', 'police'] },
  { name: 'Blockchain', href: '/blockchain', icon: Shield, roles: ['admin', 'judge', 'lawyer', 'police'] },
  { name: 'Admin', href: '/admin', icon: Settings, roles: ['admin'] },
]

export default function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
  }

  const isCurrentPath = (href: string) => {
    return location.pathname === href
  }

  const canAccessRoute = (roles: string[]) => {
    return user && roles.includes(user.role)
  }

  return (
    <div className="h-screen flex overflow-hidden bg-neutral-1000">
      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 flex z-40 lg:hidden"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-neutral-900/80"
                onClick={() => setSidebarOpen(false)}
              />
              <motion.div
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                exit={{ x: -300 }}
                transition={{ type: "spring", damping: 30, stiffness: 300 }}
                className="relative flex-1 flex flex-col max-w-xs w-full bg-neutral-900"
              >
                <SidebarContent 
                  navigation={navigation} 
                  currentPath={location.pathname}
                  user={user}
                  onLogout={handleLogout}
                  canAccessRoute={canAccessRoute}
                  isMobile={true}
                  onLinkClick={() => setSidebarOpen(false)}
                />
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:flex-shrink-0">
        <div className="flex flex-col w-64">
          <SidebarContent 
            navigation={navigation} 
            currentPath={location.pathname}
            user={user}
            onLogout={handleLogout}
            canAccessRoute={canAccessRoute}
          />
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        {/* Top bar */}
        <div className="relative z-10 flex-shrink-0 flex h-16 bg-neutral-900 border-b border-neutral-800">
          <button
            className="px-4 border-r border-neutral-800 text-neutral-400 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
          
          <div className="flex-1 px-4 flex justify-between">
            <div className="flex-1 flex">
              <div className="w-full flex md:ml-0">
                <div className="relative w-full text-neutral-400 focus-within:text-neutral-100">
                  <div className="flex items-center h-full">
                    <h1 className="text-xl font-semibold text-neutral-100">
                      Global Justice Ecosystem
                    </h1>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="ml-4 flex items-center md:ml-6 space-x-4">
              {/* System Status Indicators */}
              <div className="hidden md:flex items-center space-x-2">
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-4 w-4 text-success-500" />
                  <span className="text-xs text-neutral-400">Blockchain</span>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-4 w-4 text-success-500" />
                  <span className="text-xs text-neutral-400">AI Engine</span>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-4 w-4 text-success-500" />
                  <span className="text-xs text-neutral-400">Database</span>
                </div>
              </div>
              
              {/* User menu */}
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-neutral-100">{user?.full_name}</p>
                  <p className="text-xs text-neutral-400 capitalize">{user?.role}</p>
                </div>
                <div className="h-8 w-8 bg-primary-500 rounded-full flex items-center justify-center">
                  <Users className="h-4 w-4 text-white" />
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-neutral-800 p-1 rounded-full text-neutral-400 hover:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

interface SidebarContentProps {
  navigation: Array<{ name: string; href: string; icon: any; roles: string[] }>
  currentPath: string
  user: any
  onLogout: () => void
  canAccessRoute: (roles: string[]) => boolean
  isMobile?: boolean
  onLinkClick?: () => void
}

function SidebarContent({ 
  navigation, 
  currentPath, 
  user, 
  onLogout, 
  canAccessRoute,
  isMobile = false,
  onLinkClick 
}: SidebarContentProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center h-16 flex-shrink-0 px-4 bg-neutral-900 border-b border-neutral-800">
        <div className="flex items-center space-x-3">
          <div className="bg-primary-500 p-2 rounded-lg">
            <Scale className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-neutral-100">Justice OS</h1>
            <p className="text-xs text-neutral-400">Global Platform</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-8 flex-1 px-4 space-y-2">
        {navigation.map((item) => {
          if (!canAccessRoute(item.roles)) return null
          
          const isActive = currentPath === item.href
          const Icon = item.icon
          
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={onLinkClick}
              className={`
                group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200
                ${isActive 
                  ? 'bg-primary-500 text-white shadow-hover' 
                  : 'text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800'
                }
              `}
            >
              <Icon
                className={`
                  mr-3 h-5 w-5 flex-shrink-0 transition-colors duration-200
                  ${isActive ? 'text-white' : 'text-neutral-400 group-hover:text-neutral-100'}
                `}
              />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* Emergency Alert (for police/judges) */}
      {(user?.role === 'police' || user?.role === 'judge') && (
        <div className="px-4 pb-4">
          <div className="bg-warning-500/10 border border-warning-500/20 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-warning-500" />
              <span className="text-xs font-medium text-warning-500">Priority Cases</span>
            </div>
            <p className="text-xs text-neutral-400 mt-1">
              3 urgent cases require immediate attention
            </p>
          </div>
        </div>
      )}

      {/* User info at bottom */}
      <div className="flex-shrink-0 border-t border-neutral-800 p-4">
        <div className="text-xs text-neutral-400">
          <p className="font-medium">{user?.organization || 'Independent'}</p>
          <p>{user?.jurisdiction || 'Global Jurisdiction'}</p>
        </div>
      </div>
    </div>
  )
}