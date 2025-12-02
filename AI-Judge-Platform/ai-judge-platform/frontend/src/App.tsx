import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import CaseFilingPage from './pages/CaseFilingPage';
import DashboardPage from './pages/DashboardPage';
import CaseDetailPage from './pages/CaseDetailPage';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-neutral-50">
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/file-case" element={<CaseFilingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/case/:caseId" element={<CaseDetailPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
