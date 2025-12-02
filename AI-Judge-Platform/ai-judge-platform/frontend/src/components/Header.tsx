import { Link } from 'react-router-dom';
import { Scale } from 'lucide-react';

const Header = () => {
  return (
    <header className="bg-neutral-100 border-b border-neutral-400 sticky top-0 z-50 shadow-sm">
      <div className="max-w-content mx-auto px-xxl py-md">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-xs hover:opacity-80 transition-opacity">
            <Scale className="w-8 h-8 text-primary-500" />
            <div>
              <h1 className="text-h3 text-primary-500">AI Judge Platform</h1>
              <p className="text-small text-neutral-600">Digital Justice System</p>
            </div>
          </Link>
          
          <nav className="flex items-center gap-lg">
            <Link 
              to="/" 
              className="text-ui text-neutral-900 hover:text-primary-500 transition-colors"
            >
              Home
            </Link>
            <Link 
              to="/dashboard" 
              className="text-ui text-neutral-900 hover:text-primary-500 transition-colors"
            >
              Dashboard
            </Link>
            <Link 
              to="/file-case" 
              className="btn-primary"
            >
              File New Case
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
