import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CaseFilingPage from './pages/CaseFilingPage';
import DashboardPage from './pages/DashboardPage';
import CaseDetailPage from './pages/CaseDetailPage';
import { VirtualCourtroomPage } from './pages/VirtualCourtroomPage';
import { VoiceAIPage } from './pages/VoiceAIPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-neutral-50">
          <Header />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            
            {/* Protected Routes */}
            <Route
              path="/file-case"
              element={
                <ProtectedRoute>
                  <CaseFilingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/case/:caseId"
              element={
                <ProtectedRoute>
                  <CaseDetailPage />
                </ProtectedRoute>
              }
            />
            
            {/* Phase 4: Enterprise Features */}
            <Route
              path="/courtroom/:sessionId?"
              element={
                <ProtectedRoute>
                  <VirtualCourtroomPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/voice-ai"
              element={
                <ProtectedRoute>
                  <VoiceAIPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
