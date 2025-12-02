import { Link } from 'react-router-dom';
import { Scale, Clock, DollarSign, Globe, Shield, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { caseAPI } from '../api';
import { Statistics } from '../types';

const HomePage = () => {
  const [stats, setStats] = useState<Statistics | null>(null);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      const data = await caseAPI.getStatistics();
      setStats(data);
    } catch (error) {
      console.error('Failed to load statistics:', error);
    }
  };

  const features = [
    {
      icon: <Clock className="w-8 h-8" />,
      title: 'Instant Resolution',
      description: 'AI analyzes cases and delivers judgments in minutes, not months'
    },
    {
      icon: <DollarSign className="w-8 h-8" />,
      title: '90% Cost Reduction',
      description: 'Affordable justice accessible to everyone, from $1 to $999 per case'
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: 'Global Coverage',
      description: 'Cross-border dispute resolution with neutral AI arbitration'
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Unbiased Decisions',
      description: 'AI ensures fairness with transparent, explainable reasoning'
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: 'Evidence Analysis',
      description: 'Advanced fraud detection and document verification'
    },
    {
      icon: <Scale className="w-8 h-8" />,
      title: 'Legal Precedents',
      description: 'Decisions based on global laws and proven judicial logic'
    }
  ];

  const caseTypes = [
    'Contract Disputes',
    'E-commerce Issues',
    'Property Conflicts',
    'Business Disputes',
    'Online Fraud',
    'Cross-border Cases',
    'Family Matters',
    'Employment Issues'
  ];

  return (
    <div className="pb-xxxl">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-100 via-neutral-50 to-neutral-50 py-xxxl">
        <div className="max-w-content mx-auto px-xxl text-center">
          <h1 className="text-h1 mb-md">
            Fair, Fast, and Final<br />Digital Dispute Resolution
          </h1>
          <p className="text-[18px] text-neutral-600 mb-xl max-w-3xl mx-auto leading-relaxed">
            Our AI-powered platform analyzes evidence, applies legal reasoning, and delivers 
            unbiased judgments—resolving your disputes with unprecedented efficiency and fairness.
          </p>
          <div className="flex items-center justify-center gap-md">
            <Link to="/file-case" className="btn-primary h-14 px-xl text-lg">
              File a New Case
            </Link>
            <Link to="/dashboard" className="btn-secondary h-14 px-xl text-lg">
              View Dashboard
            </Link>
          </div>
          
          {stats && (
            <div className="mt-xl grid grid-cols-4 gap-lg max-w-4xl mx-auto">
              <div className="bg-neutral-100 p-lg rounded-md shadow-md">
                <div className="text-h2 text-primary-500">{stats.total_cases}</div>
                <div className="text-small text-neutral-600">Total Cases</div>
              </div>
              <div className="bg-neutral-100 p-lg rounded-md shadow-md">
                <div className="text-h2 text-warning">{stats.under_analysis}</div>
                <div className="text-small text-neutral-600">Under Analysis</div>
              </div>
              <div className="bg-neutral-100 p-lg rounded-md shadow-md">
                <div className="text-h2 text-success">{stats.resolved}</div>
                <div className="text-small text-neutral-600">Resolved</div>
              </div>
              <div className="bg-neutral-100 p-lg rounded-md shadow-md">
                <div className="text-h2 text-neutral-600">{stats.pending}</div>
                <div className="text-small text-neutral-600">Pending</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-xxxl bg-neutral-100">
        <div className="max-w-content mx-auto px-xxl">
          <h2 className="text-h2 text-center mb-xl">Why Choose AI Judge Platform?</h2>
          <div className="grid grid-cols-3 gap-xl">
            {features.map((feature, index) => (
              <div key={index} className="card text-center">
                <div className="text-primary-500 flex justify-center mb-md">
                  {feature.icon}
                </div>
                <h3 className="text-h3 mb-sm">{feature.title}</h3>
                <p className="text-body text-neutral-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Case Types Section */}
      <section className="py-xxxl">
        <div className="max-w-content mx-auto px-xxl">
          <h2 className="text-h2 text-center mb-xl">Types of Cases We Handle</h2>
          <div className="grid grid-cols-4 gap-md max-w-4xl mx-auto">
            {caseTypes.map((type, index) => (
              <div key={index} className="bg-neutral-100 p-md rounded-md border border-neutral-400 text-center">
                <p className="text-ui text-neutral-900">{type}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-xxxl bg-neutral-100">
        <div className="max-w-content mx-auto px-xxl">
          <h2 className="text-h2 text-center mb-xl">How It Works</h2>
          <div className="grid grid-cols-4 gap-lg">
            {[
              { step: '1', title: 'File Case', desc: 'Submit dispute details and upload evidence' },
              { step: '2', title: 'AI Analysis', desc: 'System verifies evidence and analyzes timeline' },
              { step: '3', title: 'AI Judgment', desc: 'Legal reasoning applied with precedent review' },
              { step: '4', title: 'Resolution', desc: 'Receive binding or non-binding ruling' }
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-16 h-16 bg-primary-500 text-neutral-100 rounded-full flex items-center justify-center text-h2 mx-auto mb-md">
                  {item.step}
                </div>
                <h3 className="text-h3 mb-sm">{item.title}</h3>
                <p className="text-body text-neutral-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-xxxl">
        <div className="max-w-content mx-auto px-xxl text-center">
          <h2 className="text-h2 mb-md">Ready to Resolve Your Dispute?</h2>
          <p className="text-body text-neutral-600 mb-xl max-w-2xl mx-auto">
            Join thousands who have experienced fast, fair, and affordable digital justice.
          </p>
          <Link to="/file-case" className="btn-primary h-14 px-xl text-lg">
            File Your Case Now
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
