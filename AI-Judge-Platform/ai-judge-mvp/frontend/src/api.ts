import axios from 'axios';
import { 
  Case, 
  CaseCreate, 
  CaseDetail, 
  Statistics,
  CourtroomSession,
  SessionParticipant,
  SessionChatMessage,
  SessionCreateRequest,
  SessionJoinRequest,
  VoiceSession,
  VoiceMessage,
  VoiceTranscript,
  VoiceSessionRequest,
  TranscribeRequest,
  LegalQueryRequest
} from './types';

const API_BASE_URL = '/api';

// Create axios instance with auth interceptor
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to all requests
api.interceptors.request.use(
  (config) => {
    const tokens = localStorage.getItem('auth_tokens');
    if (tokens) {
      const { access_token } = JSON.parse(tokens);
      config.headers.Authorization = `Bearer ${access_token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle token refresh on 401 errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const tokens = localStorage.getItem('auth_tokens');
        if (!tokens) throw new Error('No tokens');

        const { refresh_token } = JSON.parse(tokens);

        // Try to refresh the access token
        const response = await axios.post('http://localhost:8000/api/auth/refresh', {
          refresh_token,
        });

        const { access_token } = response.data;

        // Update stored tokens
        const updatedTokens = { ...JSON.parse(tokens), access_token };
        localStorage.setItem('auth_tokens', JSON.stringify(updatedTokens));

        // Retry original request
        originalRequest.headers.Authorization = `Bearer ${access_token}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('auth_tokens');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const caseAPI = {
  // Get all cases
  getAllCases: async (status?: string): Promise<Case[]> => {
    const response = await api.get('/cases', { params: { status } });
    return response.data;
  },

  // Get single case with details
  getCase: async (caseId: string): Promise<CaseDetail> => {
    const response = await api.get(`/cases/${caseId}`);
    return response.data;
  },

  // Create new case
  createCase: async (caseData: CaseCreate): Promise<Case> => {
    const response = await api.post('/cases', caseData);
    return response.data;
  },

  // Upload evidence
  uploadEvidence: async (caseId: string, file: File): Promise<any> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post(`/cases/${caseId}/evidence`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Trigger analysis
  analyzeCase: async (caseId: string): Promise<any> => {
    const response = await api.post(`/cases/${caseId}/analyze`);
    return response.data;
  },

  // Generate judgment
  generateJudgment: async (caseId: string): Promise<any> => {
    const response = await api.post(`/cases/${caseId}/judge`);
    return response.data;
  },

  // Get statistics
  getStatistics: async (): Promise<Statistics> => {
    const response = await api.get('/statistics');
    return response.data;
  },
};

// ============= Phase 4: Virtual Courtroom API =============
export const courtroomAPI = {
  // Create a new courtroom session
  createSession: async (data: SessionCreateRequest): Promise<CourtroomSession> => {
    const response = await api.post('/courtroom/session', data);
    return response.data;
  },

  // Get session details
  getSession: async (sessionId: string): Promise<CourtroomSession> => {
    const response = await api.get(`/courtroom/session/${sessionId}`);
    return response.data;
  },

  // Join a session
  joinSession: async (data: SessionJoinRequest): Promise<SessionParticipant> => {
    const response = await api.post(`/courtroom/session/${data.session_id}/join`, {
      role: data.role
    });
    return response.data;
  },

  // Start a session
  startSession: async (sessionId: string): Promise<CourtroomSession> => {
    const response = await api.post(`/courtroom/session/${sessionId}/start`);
    return response.data;
  },

  // End a session
  endSession: async (sessionId: string): Promise<CourtroomSession> => {
    const response = await api.post(`/courtroom/session/${sessionId}/end`);
    return response.data;
  },

  // Start recording
  startRecording: async (sessionId: string): Promise<{ recording_id: string }> => {
    const response = await api.post(`/courtroom/session/${sessionId}/record/start`);
    return response.data;
  },

  // Stop recording
  stopRecording: async (sessionId: string): Promise<{ recording_url: string }> => {
    const response = await api.post(`/courtroom/session/${sessionId}/record/stop`);
    return response.data;
  },

  // Get session participants
  getParticipants: async (sessionId: string): Promise<SessionParticipant[]> => {
    const response = await api.get(`/courtroom/session/${sessionId}/participants`);
    return response.data;
  },

  // Send chat message
  sendChatMessage: async (sessionId: string, message: string): Promise<SessionChatMessage> => {
    const response = await api.post(`/courtroom/session/${sessionId}/chat`, { message });
    return response.data;
  },

  // Get chat messages
  getChatMessages: async (sessionId: string): Promise<SessionChatMessage[]> => {
    const response = await api.get(`/courtroom/session/${sessionId}/chat`);
    return response.data;
  },

  // Get sessions by case
  getSessionsByCase: async (caseId: string): Promise<CourtroomSession[]> => {
    const response = await api.get(`/courtroom/sessions`, { params: { case_id: caseId } });
    return response.data;
  },
};

// ============= Phase 4: Voice AI API =============
export const voiceAIAPI = {
  // Create a new voice session
  createSession: async (data: VoiceSessionRequest): Promise<VoiceSession> => {
    const response = await api.post('/voice/session', data);
    return response.data;
  },

  // Get session details
  getSession: async (sessionId: string): Promise<VoiceSession> => {
    const response = await api.get(`/voice/session/${sessionId}`);
    return response.data;
  },

  // Transcribe audio
  transcribe: async (data: TranscribeRequest): Promise<VoiceMessage> => {
    const response = await api.post('/voice/transcribe', data);
    return response.data;
  },

  // Send legal query
  query: async (data: LegalQueryRequest): Promise<{ analysis: any }> => {
    const response = await api.post('/voice/query', data);
    return response.data;
  },

  // Generate voice response
  respond: async (sessionId: string, text: string): Promise<VoiceMessage> => {
    const response = await api.post('/voice/respond', { session_id: sessionId, text });
    return response.data;
  },

  // End session
  endSession: async (sessionId: string): Promise<VoiceSession> => {
    const response = await api.post(`/voice/session/${sessionId}/end`);
    return response.data;
  },

  // Get session messages
  getMessages: async (sessionId: string): Promise<VoiceMessage[]> => {
    const response = await api.get(`/voice/session/${sessionId}/messages`);
    return response.data;
  },

  // Get session transcript
  getTranscript: async (sessionId: string): Promise<VoiceTranscript> => {
    const response = await api.get(`/voice/session/${sessionId}/transcript`);
    return response.data;
  },

  // Generate transcript
  generateTranscript: async (sessionId: string): Promise<VoiceTranscript> => {
    const response = await api.post(`/voice/session/${sessionId}/transcript`);
    return response.data;
  },
};

export default api;
