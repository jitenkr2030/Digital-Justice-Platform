import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Bot, MessageCircle, FileText, Gavel, UserCircle, AlertCircle } from 'lucide-react';
import { VoiceAIChat } from '../components/VoiceAIChat';
import { VoiceSession } from '../types';
import { voiceAIAPI } from '../api';

const SESSION_TYPES = [
  {
    type: 'consultation' as const,
    icon: MessageCircle,
    title: 'Legal Consultation',
    description: 'Get general legal advice and guidance',
    color: 'from-blue-500 to-blue-600',
  },
  {
    type: 'case_review' as const,
    icon: FileText,
    title: 'Case Review',
    description: 'Review and discuss your case details',
    color: 'from-purple-500 to-purple-600',
  },
  {
    type: 'hearing_prep' as const,
    icon: Gavel,
    title: 'Hearing Preparation',
    description: 'Prepare for upcoming hearings',
    color: 'from-green-500 to-green-600',
  },
  {
    type: 'follow_up' as const,
    icon: UserCircle,
    title: 'Follow-up Discussion',
    description: 'Continue previous conversations',
    color: 'from-orange-500 to-orange-600',
  },
];

export const VoiceAIPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const caseId = searchParams.get('caseId');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<VoiceSession | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const handleStartSession = async (sessionType: 'consultation' | 'case_review' | 'hearing_prep' | 'follow_up') => {
    setIsLoading(true);
    setError(null);

    try {
      const newSession = await voiceAIAPI.createSession({
        case_id: caseId || undefined,
        session_type: sessionType,
      });

      setSession(newSession);
      setSelectedType(sessionType);
    } catch (err: any) {
      console.error('Failed to start session:', err);
      if (err.response?.status === 403) {
        setError('Enterprise tier subscription required for Voice AI features. Please upgrade your plan.');
      } else {
        setError(err.response?.data?.detail || 'Failed to start voice AI session');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndSession = () => {
    setSession(null);
    setSelectedType(null);
    navigate('/dashboard');
  };

  // If session is active, show the chat interface
  if (session) {
    return (
      <VoiceAIChat
        session={session}
        caseId={caseId || undefined}
        onEnd={handleEndSession}
      />
    );
  }

  // Session type selection screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 mt-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-4 rounded-2xl">
              <Bot className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-3">
            AI Legal Assistant
          </h1>
          <p className="text-gray-300 text-lg">
            Get instant legal guidance through voice or text
          </p>
          <div className="inline-flex items-center px-4 py-2 bg-yellow-900/30 border border-yellow-700 rounded-full mt-4">
            <span className="text-yellow-400 text-sm font-medium">Enterprise Feature</span>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="max-w-2xl mx-auto mb-8 bg-red-900/30 border border-red-700 rounded-lg p-4 flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-400 font-medium">Error</p>
              <p className="text-red-300 text-sm mt-1">{error}</p>
              {error.includes('Enterprise tier') && (
                <button
                  onClick={() => navigate('/pricing')}
                  className="mt-3 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg transition-colors"
                >
                  View Pricing Plans
                </button>
              )}
            </div>
          </div>
        )}

        {/* Case Info */}
        {caseId && (
          <div className="max-w-2xl mx-auto mb-8 bg-blue-900/30 border border-blue-700 rounded-lg p-4">
            <p className="text-blue-300 text-sm">
              <span className="font-medium">Linked to Case:</span> {caseId}
            </p>
          </div>
        )}

        {/* Session Type Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {SESSION_TYPES.map((sessionType) => {
            const Icon = sessionType.icon;
            return (
              <button
                key={sessionType.type}
                onClick={() => handleStartSession(sessionType.type)}
                disabled={isLoading}
                className="group relative bg-gray-800/80 backdrop-blur-sm rounded-2xl p-8 border-2 border-gray-700 hover:border-gray-600 transition-all transform hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {/* Gradient Background */}
                <div className={`absolute inset-0 bg-gradient-to-br ${sessionType.color} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity`} />

                {/* Content */}
                <div className="relative">
                  {/* Icon */}
                  <div className={`w-16 h-16 mx-auto mb-4 bg-gradient-to-br ${sessionType.color} rounded-xl flex items-center justify-center transform group-hover:rotate-6 transition-transform`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>

                  {/* Title */}
                  <h3 className="text-white text-xl font-semibold mb-2">
                    {sessionType.title}
                  </h3>

                  {/* Description */}
                  <p className="text-gray-400 text-sm leading-relaxed">
                    {sessionType.description}
                  </p>

                  {/* Hover Indicator */}
                  <div className="mt-6 flex items-center justify-center space-x-2 text-gray-500 group-hover:text-blue-400 transition-colors">
                    <span className="text-sm font-medium">
                      {isLoading ? 'Starting...' : 'Click to start'}
                    </span>
                    <svg
                      className="w-4 h-4 transform group-hover:translate-x-1 transition-transform"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Features Info */}
        <div className="max-w-4xl mx-auto mt-12 bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700">
          <h3 className="text-white text-lg font-semibold mb-4 text-center">
            What You Can Do
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                <MessageCircle className="w-6 h-6 text-blue-400" />
              </div>
              <h4 className="text-white font-medium mb-1">Voice or Text</h4>
              <p className="text-gray-400 text-sm">
                Speak naturally or type your questions
              </p>
            </div>
            <div>
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Bot className="w-6 h-6 text-purple-400" />
              </div>
              <h4 className="text-white font-medium mb-1">AI-Powered</h4>
              <p className="text-gray-400 text-sm">
                Get intelligent legal guidance instantly
              </p>
            </div>
            <div>
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                <FileText className="w-6 h-6 text-green-400" />
              </div>
              <h4 className="text-white font-medium mb-1">Full Transcripts</h4>
              <p className="text-gray-400 text-sm">
                Download complete conversation records
              </p>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <div className="text-center mt-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-400 hover:text-white transition-colors"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
