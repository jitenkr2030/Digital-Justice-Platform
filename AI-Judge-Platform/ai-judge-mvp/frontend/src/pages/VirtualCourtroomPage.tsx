import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Video, Calendar, Clock, Users, AlertCircle } from 'lucide-react';
import { VirtualCourtroom } from '../components/VirtualCourtroom';
import { CourtroomSession, SessionParticipant } from '../types';
import { courtroomAPI } from '../api';

export const VirtualCourtroomPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId?: string }>();
  const navigate = useNavigate();
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<CourtroomSession | null>(null);
  const [participantData, setParticipantData] = useState<SessionParticipant | null>(null);
  const [selectedRole, setSelectedRole] = useState<'judge' | 'claimant' | 'respondent' | 'observer'>('observer');
  const [hasJoined, setHasJoined] = useState(false);

  // Load session if sessionId is provided
  useEffect(() => {
    if (sessionId) {
      loadSession();
    }
  }, [sessionId]);

  const loadSession = async () => {
    if (!sessionId) return;

    setIsLoading(true);
    setError(null);

    try {
      const sessionData = await courtroomAPI.getSession(sessionId);
      setSession(sessionData);

      // Check if session is active
      if (sessionData.status !== 'scheduled' && sessionData.status !== 'active') {
        setError('This session has ended or been cancelled.');
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load session');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinSession = async () => {
    if (!sessionId || !session) return;

    setIsLoading(true);
    setError(null);

    try {
      // Join the session
      const participant = await courtroomAPI.joinSession({
        session_id: sessionId,
        role: selectedRole,
      });

      setParticipantData(participant);
      setHasJoined(true);

      // Start session if not already started
      if (session.status === 'scheduled') {
        await courtroomAPI.startSession(sessionId);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to join session');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLeaveSession = () => {
    setHasJoined(false);
    navigate('/dashboard');
  };

  // If already joined, show the courtroom interface
  if (hasJoined && session && participantData) {
    return (
      <VirtualCourtroom
        session={session}
        participantToken={participantData.participant_token || ''}
        participantRole={selectedRole}
        onLeave={handleLeaveSession}
      />
    );
  }

  // Pre-join screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-6">
          <div className="flex items-center space-x-3">
            <Video className="w-8 h-8 text-white" />
            <div>
              <h1 className="text-2xl font-bold text-white">Virtual Courtroom</h1>
              <p className="text-blue-100 text-sm">Enterprise Feature</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {isLoading && (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-400">Loading session...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 flex items-start space-x-3 mb-6">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-400 font-medium">Error</p>
                <p className="text-red-300 text-sm mt-1">{error}</p>
              </div>
            </div>
          )}

          {!isLoading && !error && session && (
            <>
              {/* Session Info */}
              <div className="bg-gray-700/50 rounded-lg p-6 mb-6">
                <h2 className="text-white text-lg font-semibold mb-4">Session Information</h2>
                
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Video className="w-5 h-5 text-blue-400" />
                    <div>
                      <p className="text-gray-400 text-sm">Room</p>
                      <p className="text-white">{session.room_name}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-blue-400" />
                    <div>
                      <p className="text-gray-400 text-sm">Scheduled Time</p>
                      <p className="text-white">
                        {new Date(session.scheduled_time).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        session.status === 'active'
                          ? 'bg-green-500'
                          : session.status === 'scheduled'
                          ? 'bg-yellow-500'
                          : 'bg-gray-500'
                      }`}
                    />
                    <div>
                      <p className="text-gray-400 text-sm">Status</p>
                      <p className="text-white capitalize">{session.status}</p>
                    </div>
                  </div>

                  {session.recording_enabled && (
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <p className="text-white text-sm">Recording Enabled</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Role Selection */}
              <div className="mb-6">
                <label className="block text-white text-sm font-medium mb-3">
                  Select Your Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(['judge', 'claimant', 'respondent', 'observer'] as const).map((role) => (
                    <button
                      key={role}
                      onClick={() => setSelectedRole(role)}
                      className={`px-4 py-3 rounded-lg border-2 transition-all ${
                        selectedRole === role
                          ? 'border-blue-500 bg-blue-500/20 text-blue-400'
                          : 'border-gray-600 bg-gray-700/30 text-gray-300 hover:border-gray-500'
                      }`}
                    >
                      <p className="font-medium capitalize">{role}</p>
                    </button>
                  ))}
                </div>
                <p className="text-gray-400 text-xs mt-2">
                  Your role determines your permissions in the courtroom
                </p>
              </div>

              {/* Join Button */}
              <button
                onClick={handleJoinSession}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Joining...' : 'Join Virtual Courtroom'}
              </button>

              <p className="text-gray-400 text-sm text-center mt-4">
                Make sure your camera and microphone are ready
              </p>
            </>
          )}

          {!isLoading && !sessionId && (
            <div className="text-center py-12">
              <Video className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-white text-lg font-medium mb-2">
                No Session Selected
              </h3>
              <p className="text-gray-400 mb-6">
                Create or join a virtual courtroom session from your case details
              </p>
              <button
                onClick={() => navigate('/dashboard')}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Go to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
