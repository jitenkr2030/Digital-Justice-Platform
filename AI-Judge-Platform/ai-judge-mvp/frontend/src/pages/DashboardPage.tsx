import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter } from 'lucide-react';
import { caseAPI } from '../api';
import { Case } from '../types';

const DashboardPage = () => {
  const [cases, setCases] = useState<Case[]>([]);
  const [filteredCases, setFilteredCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    loadCases();
  }, []);

  useEffect(() => {
    filterCases();
  }, [cases, searchTerm, statusFilter]);

  const loadCases = async () => {
    try {
      const data = await caseAPI.getAllCases();
      setCases(data);
    } catch (error) {
      console.error('Failed to load cases:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterCases = () => {
    let filtered = [...cases];

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(c => c.status === statusFilter);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(c =>
        c.case_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.claimant_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.respondent_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredCases(filtered);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'status-badge status-pending';
      case 'Under Analysis':
        return 'status-badge status-analysis';
      case 'Judgment Issued':
        return 'status-badge status-resolved';
      default:
        return 'status-badge status-pending';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="py-xxxl text-center">
        <div className="text-h2 text-neutral-600">Loading cases...</div>
      </div>
    );
  }

  return (
    <div className="py-xxl">
      <div className="max-w-content mx-auto px-xxl">
        <div className="flex items-center justify-between mb-xl">
          <div>
            <h1 className="text-h1 mb-sm">Case Dashboard</h1>
            <p className="text-body text-neutral-600">
              Manage and track all your dispute resolution cases
            </p>
          </div>
          <Link to="/file-case" className="btn-primary">
            File New Case
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-neutral-100 p-lg rounded-md shadow-md mb-xl">
          <div className="grid grid-cols-2 gap-md">
            <div className="relative">
              <Search className="absolute left-sm top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-600" />
              <input
                type="text"
                placeholder="Search by case number, name, or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field w-full pl-12"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-sm top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-600" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field w-full pl-12"
              >
                <option value="all">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Under Analysis">Under Analysis</option>
                <option value="Judgment Issued">Judgment Issued</option>
              </select>
            </div>
          </div>
        </div>

        {/* Case Count */}
        <div className="mb-lg">
          <p className="text-ui text-neutral-600">
            Showing {filteredCases.length} of {cases.length} cases
          </p>
        </div>

        {/* Cases Grid */}
        {filteredCases.length === 0 ? (
          <div className="bg-neutral-100 p-xxxl rounded-md shadow-md text-center">
            <p className="text-h3 text-neutral-600">No cases found</p>
            <p className="text-body text-neutral-600 mt-sm">
              {cases.length === 0 
                ? "You haven't filed any cases yet. Get started by filing your first case."
                : "Try adjusting your search or filter criteria."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-xl">
            {filteredCases.map((caseItem) => (
              <Link
                key={caseItem.id}
                to={`/case/${caseItem.id}`}
                className="card block"
              >
                <div className="flex items-start justify-between mb-md">
                  <div>
                    <h3 className="text-h3 text-primary-500">{caseItem.case_number}</h3>
                    <p className="text-small text-neutral-600">{caseItem.category} Dispute</p>
                  </div>
                  <span className={getStatusBadge(caseItem.status)}>
                    {caseItem.status}
                  </span>
                </div>

                <div className="space-y-sm mb-md">
                  <div className="flex justify-between">
                    <span className="text-small text-neutral-600">Claimant:</span>
                    <span className="text-small font-medium">{caseItem.claimant_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-small text-neutral-600">Respondent:</span>
                    <span className="text-small font-medium">{caseItem.respondent_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-small text-neutral-600">Dispute Amount:</span>
                    <span className="text-small font-medium text-primary-500">
                      {formatCurrency(caseItem.dispute_amount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-small text-neutral-600">Filed:</span>
                    <span className="text-small font-medium">{formatDate(caseItem.created_at)}</span>
                  </div>
                </div>

                <div className="pt-md border-t border-neutral-400">
                  <p className="text-small text-neutral-600 line-clamp-2">
                    {caseItem.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
