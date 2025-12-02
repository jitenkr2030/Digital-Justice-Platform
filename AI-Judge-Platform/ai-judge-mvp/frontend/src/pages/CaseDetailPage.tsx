import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, FileText, AlertTriangle, Scale, 
  TrendingUp, Calendar, DollarSign, Users,
  Video, Bot, Sparkles
} from 'lucide-react';
import { caseAPI, courtroomAPI } from '../api';
import { CaseDetail, TimelineEvent } from '../types';

const CaseDetailPage = () => {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const [caseData, setCaseData] = useState<CaseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [judging, setJudging] = useState(false);
  const [creatingSession, setCreatingSession] = useState(false);

  useEffect(() => {
    if (caseId) {
      loadCase();
    }
  }, [caseId]);

  const loadCase = async () => {
    try {
      const data = await caseAPI.getCase(caseId!);
      setCaseData(data);
    } catch (error) {
      console.error('Failed to load case:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      await caseAPI.analyzeCase(caseId!);
      await loadCase();
    } catch (error) {
      console.error('Failed to analyze case:', error);
      alert('Failed to analyze case. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerateJudgment = async () => {
    setJudging(true);
    try {
      await caseAPI.generateJudgment(caseId!);
      await loadCase();
    } catch (error) {
      console.error('Failed to generate judgment:', error);
      alert('Failed to generate judgment. Please try again.');
    } finally {
      setJudging(false);
    }
  };

  const handleCreateCourtroom = async () => {
    setCreatingSession(true);
    try {
      // Schedule session for 5 minutes from now
      const scheduledTime = new Date();
      scheduledTime.setMinutes(scheduledTime.getMinutes() + 5);

      const session = await courtroomAPI.createSession({
        case_id: caseId!,
        scheduled_time: scheduledTime.toISOString(),
        recording_enabled: true,
      });

      // Navigate to courtroom page
      navigate(`/courtroom/${session.id}`);
    } catch (error: any) {
      console.error('Failed to create courtroom session:', error);
      if (error.response?.status === 403) {
        alert('Enterprise tier subscription required for Virtual Courtroom. Please upgrade your plan.');
      } else {
        alert('Failed to create virtual courtroom session. Please try again.');
      }
    } finally {
      setCreatingSession(false);
    }
  };

  const handleStartVoiceAI = () => {
    navigate(`/voice-ai?caseId=${caseId}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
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

  if (loading) {
    return (
      <div className="py-xxxl text-center">
        <div className="text-h2 text-neutral-600">Loading case details...</div>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="py-xxxl text-center">
        <div className="text-h2 text-neutral-600">Case not found</div>
        <Link to="/dashboard" className="btn-primary mt-lg inline-block">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const timeline: TimelineEvent[] = caseData.analysis 
    ? JSON.parse(caseData.analysis.timeline)
    : [];
  
  const keyIssues: string[] = caseData.analysis 
    ? JSON.parse(caseData.analysis.key_issues)
    : [];
  
  const precedents: string[] = caseData.judgment 
    ? JSON.parse(caseData.judgment.precedents)
    : [];

  return (
    <div className="py-xxl">
      <div className="max-w-content mx-auto px-xxl">
        {/* Header */}
        <Link to="/dashboard" className="inline-flex items-center gap-xs text-ui text-primary-500 hover:text-primary-700 mb-lg">
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </Link>

        <div className="flex items-start justify-between mb-xl">
          <div>
            <h1 className="text-h1 mb-sm">{caseData.case_number}</h1>
            <p className="text-body text-neutral-600">{caseData.category} Dispute</p>
          </div>
          <span className={getStatusBadge(caseData.status)}>
            {caseData.status}
          </span>
        </div>

        {/* Case Overview */}
        <div className="card mb-xl">
          <h2 className="text-h2 mb-lg flex items-center gap-xs">
            <FileText className="w-6 h-6 text-primary-500" />
            Case Overview
          </h2>
          
          <div className="grid grid-cols-2 gap-lg mb-lg">
            <div>
              <div className="flex items-center gap-xs mb-sm text-neutral-600">
                <Users className="w-5 h-5" />
                <span className="text-ui">Parties Involved</span>
              </div>
              <div className="pl-7 space-y-sm">
                <div>
                  <p className="text-small text-neutral-600">Claimant</p>
                  <p className="text-body font-medium">{caseData.claimant_name}</p>
                  <p className="text-small text-neutral-600">{caseData.claimant_email}</p>
                </div>
                <div className="pt-sm border-t border-neutral-400">
                  <p className="text-small text-neutral-600">Respondent</p>
                  <p className="text-body font-medium">{caseData.respondent_name}</p>
                  <p className="text-small text-neutral-600">{caseData.respondent_email}</p>
                </div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center gap-xs mb-sm text-neutral-600">
                <DollarSign className="w-5 h-5" />
                <span className="text-ui">Financial Details</span>
              </div>
              <div className="pl-7">
                <p className="text-small text-neutral-600">Dispute Amount</p>
                <p className="text-h2 text-primary-500">{formatCurrency(caseData.dispute_amount)}</p>
              </div>
              
              <div className="flex items-center gap-xs mb-sm mt-lg text-neutral-600">
                <Calendar className="w-5 h-5" />
                <span className="text-ui">Timeline</span>
              </div>
              <div className="pl-7">
                <p className="text-small text-neutral-600">Filed: {formatDate(caseData.created_at)}</p>
                <p className="text-small text-neutral-600">Updated: {formatDate(caseData.updated_at)}</p>
              </div>
            </div>
          </div>

          <div className="pt-lg border-t border-neutral-400">
            <h3 className="text-h3 mb-sm">Description</h3>
            <p className="text-body text-neutral-600 leading-relaxed">
              {caseData.description}
            </p>
          </div>
        </div>

        {/* Evidence */}
        <div className="card mb-xl">
          <h2 className="text-h2 mb-lg">Evidence ({caseData.evidence.length})</h2>
          {caseData.evidence.length === 0 ? (
            <p className="text-body text-neutral-600">No evidence uploaded</p>
          ) : (
            <div className="grid grid-cols-3 gap-md">
              {caseData.evidence.map((evidence) => (
                <div key={evidence.id} className="bg-neutral-50 p-md rounded-md border border-neutral-400">
                  <FileText className="w-8 h-8 text-primary-500 mb-sm" />
                  <p className="text-body font-medium truncate">{evidence.file_name}</p>
                  <p className="text-small text-neutral-600">
                    Uploaded: {formatDate(evidence.uploaded_at)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Phase 4: Enterprise Features */}
        <div className="card mb-xl bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-300">
          <div className="flex items-center gap-xs mb-lg">
            <Sparkles className="w-6 h-6 text-blue-600" />
            <h2 className="text-h2">Enterprise Features</h2>
            <span className="px-sm py-xs bg-yellow-500 text-neutral-100 text-small rounded-md ml-xs">
              Premium
            </span>
          </div>
          
          <p className="text-body text-neutral-600 mb-lg">
            Unlock powerful collaboration and AI assistance tools for your case
          </p>

          <div className="grid grid-cols-2 gap-lg">
            {/* Virtual Courtroom */}
            <div className="bg-white p-lg rounded-lg border border-blue-300 hover:border-blue-500 transition-colors">
              <div className="flex items-center gap-sm mb-md">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Video className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-h3">Virtual Courtroom</h3>
              </div>
              <p className="text-body text-neutral-600 mb-lg">
                Conduct live video hearings with all parties, screen sharing, and automatic recording
              </p>
              <button
                onClick={handleCreateCourtroom}
                disabled={creatingSession}
                className="btn-primary w-full"
              >
                {creatingSession ? 'Creating Session...' : 'Create Virtual Hearing'}
              </button>
            </div>

            {/* Voice AI Assistant */}
            <div className="bg-white p-lg rounded-lg border border-purple-300 hover:border-purple-500 transition-colors">
              <div className="flex items-center gap-sm mb-md">
                <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-h3">AI Legal Assistant</h3>
              </div>
              <p className="text-body text-neutral-600 mb-lg">
                Get instant voice-based legal guidance and case strategy recommendations
              </p>
              <button
                onClick={handleStartVoiceAI}
                className="btn-secondary w-full"
              >
                Start Voice Consultation
              </button>
            </div>
          </div>

          <div className="mt-lg pt-lg border-t border-blue-200">
            <p className="text-small text-neutral-600 text-center">
              Enterprise features require an active Enterprise tier subscription ($1,999)
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        {caseData.status === 'Pending' && (
          <div className="card mb-xl bg-primary-100 border-2 border-primary-500">
            <h3 className="text-h3 mb-md">Next Step: AI Analysis</h3>
            <p className="text-body text-neutral-600 mb-lg">
              Click below to start the AI analysis process. Our system will verify evidence,
              construct a timeline, and identify key issues in your case.
            </p>
            <button
              onClick={handleAnalyze}
              disabled={analyzing}
              className="btn-primary"
            >
              {analyzing ? 'Analyzing...' : 'Start AI Analysis'}
            </button>
          </div>
        )}

        {/* AI Analysis */}
        {caseData.analysis && (
          <div className="card mb-xl">
            <h2 className="text-h2 mb-lg flex items-center gap-xs">
              <TrendingUp className="w-6 h-6 text-primary-500" />
              AI Analysis Results
            </h2>

            {/* Fraud Score */}
            <div className="mb-lg p-md bg-neutral-50 rounded-md">
              <div className="flex items-center justify-between mb-sm">
                <span className="text-ui">Fraud Risk Score</span>
                <span className="text-h3">{caseData.analysis.fraud_score}%</span>
              </div>
              <div className="w-full bg-neutral-400 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${
                    caseData.analysis.fraud_score < 30 ? 'bg-success' :
                    caseData.analysis.fraud_score < 70 ? 'bg-warning' :
                    'bg-error'
                  }`}
                  style={{ width: `${caseData.analysis.fraud_score}%` }}
                />
              </div>
              <p className="text-small text-neutral-600 mt-sm">
                {caseData.analysis.fraud_score < 30 ? 'Low risk - Evidence appears authentic' :
                 caseData.analysis.fraud_score < 70 ? 'Medium risk - Some inconsistencies detected' :
                 'High risk - Significant fraud indicators found'}
              </p>
            </div>

            {/* Evidence Summary */}
            <div className="mb-lg">
              <h3 className="text-h3 mb-sm">Evidence Summary</h3>
              <p className="text-body text-neutral-600">{caseData.analysis.evidence_summary}</p>
            </div>

            {/* Timeline */}
            <div className="mb-lg">
              <h3 className="text-h3 mb-md">Timeline of Events</h3>
              <div className="space-y-md">
                {timeline.map((event, index) => (
                  <div key={index} className="flex gap-md">
                    <div className="flex-shrink-0 w-24 text-small text-neutral-600">
                      {formatDate(event.date)}
                    </div>
                    <div className="flex-1 border-l-2 border-primary-500 pl-md">
                      <p className="text-body font-medium">{event.event}</p>
                      <p className="text-small text-neutral-600">Source: {event.source}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Issues */}
            <div>
              <h3 className="text-h3 mb-md">Key Issues Identified</h3>
              <ul className="space-y-sm">
                {keyIssues.map((issue, index) => (
                  <li key={index} className="flex items-start gap-xs">
                    <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-1" />
                    <span className="text-body">{issue}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Generate Judgment Button */}
        {caseData.status === 'Under Analysis' && !caseData.judgment && (
          <div className="card mb-xl bg-primary-100 border-2 border-primary-500">
            <h3 className="text-h3 mb-md">Next Step: AI Judgment</h3>
            <p className="text-body text-neutral-600 mb-lg">
              Analysis complete. Click below to generate the AI judgment with legal reasoning
              and recommended settlement.
            </p>
            <button
              onClick={handleGenerateJudgment}
              disabled={judging}
              className="btn-primary"
            >
              {judging ? 'Generating Judgment...' : 'Generate AI Judgment'}
            </button>
          </div>
        )}

        {/* AI Judgment */}
        {caseData.judgment && (
          <div className="card bg-gradient-to-br from-primary-100 to-neutral-100">
            <h2 className="text-h2 mb-lg flex items-center gap-xs">
              <Scale className="w-6 h-6 text-primary-500" />
              AI Judgment
            </h2>

            {/* Ruling */}
            <div className="mb-lg p-lg bg-neutral-100 rounded-md border-2 border-primary-500">
              <h3 className="text-h3 mb-sm text-primary-500">{caseData.judgment.ruling}</h3>
              <div className="flex items-center gap-md">
                <span className="text-small text-neutral-600">Confidence Score:</span>
                <span className="text-ui font-medium">{caseData.judgment.confidence_score}%</span>
                <span className="text-small text-neutral-600">•</span>
                <span className="text-small text-neutral-600">{caseData.judgment.judgment_type}</span>
              </div>
            </div>

            {/* Legal Reasoning */}
            <div className="mb-lg">
              <h3 className="text-h3 mb-sm">Legal Reasoning</h3>
              <p className="text-body text-neutral-600 leading-relaxed whitespace-pre-line">
                {caseData.judgment.legal_reasoning}
              </p>
            </div>

            {/* Precedents */}
            <div className="mb-lg">
              <h3 className="text-h3 mb-md">Applicable Precedents & Laws</h3>
              <ul className="space-y-sm">
                {precedents.map((precedent, index) => (
                  <li key={index} className="flex items-start gap-xs">
                    <div className="w-6 h-6 bg-primary-500 text-neutral-100 rounded-full flex items-center justify-center text-small flex-shrink-0 mt-1">
                      {index + 1}
                    </div>
                    <span className="text-body">{precedent}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommendation */}
            <div className="p-lg bg-success/10 rounded-md border-2 border-success">
              <h3 className="text-h3 mb-sm text-success">Recommended Settlement</h3>
              <p className="text-body leading-relaxed">
                {caseData.judgment.recommendation}
              </p>
            </div>

            {/* Export Options */}
            <div className="mt-lg pt-lg border-t border-neutral-400">
              <h3 className="text-h3 mb-md">Export Judgment</h3>
              <div className="flex gap-md">
                <button className="btn-primary">Download as PDF</button>
                <button className="btn-secondary">Export Legal Document</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseDetailPage;
