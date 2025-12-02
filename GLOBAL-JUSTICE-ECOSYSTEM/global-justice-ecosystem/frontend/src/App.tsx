import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './stores/authStore'
import Layout from './components/Layout/Layout'
import AuthPage from './pages/Auth/AuthPage'
import Dashboard from './pages/Dashboard/Dashboard'
import CaseFiling from './pages/Cases/CaseFiling'
import CaseList from './pages/Cases/CaseList'
import CaseDetail from './pages/Cases/CaseDetail'
import EvidenceManagement from './pages/Evidence/EvidenceManagement'
import Analytics from './pages/Analytics/Analytics'
import AdminPanel from './pages/Admin/AdminPanel'
import BlockchainExplorer from './pages/Blockchain/BlockchainExplorer'
import LoadingScreen from './components/UI/LoadingScreen'

function App() {
  const { isAuthenticated, isLoading } = useAuthStore()

  if (isLoading) {
    return <LoadingScreen />
  }

  if (!isAuthenticated) {
    return <AuthPage />
  }

  return (
    <Layout>
      <Routes>
        {/* Dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Case Management */}
        <Route path="/cases" element={<CaseList />} />
        <Route path="/cases/new" element={<CaseFiling />} />
        <Route path="/cases/:caseId" element={<CaseDetail />} />
        
        {/* Evidence Management */}
        <Route path="/evidence" element={<EvidenceManagement />} />
        
        {/* Analytics */}
        <Route path="/analytics" element={<Analytics />} />
        
        {/* Blockchain Explorer */}
        <Route path="/blockchain" element={<BlockchainExplorer />} />
        
        {/* Admin Panel - Only for admins */}
        <Route path="/admin" element={
          <RequireRole roles={['admin']}>
            <AdminPanel />
          </RequireRole>
        } />
        
        {/* 404 Route */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  )
}

// Role-based route protection component
interface RequireRoleProps {
  children: React.ReactNode
  roles: string[]
}

function RequireRole({ children, roles }: RequireRoleProps) {
  const { user } = useAuthStore()
  
  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }
  
  return <>{children}</>
}

export default App