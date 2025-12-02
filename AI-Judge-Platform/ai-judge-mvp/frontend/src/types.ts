// Type definitions for the AI Judge Platform

export interface Case {
  id: string;
  case_number: string;
  category: string;
  claimant_name: string;
  claimant_email: string;
  respondent_name: string;
  respondent_email: string;
  description: string;
  dispute_amount: number;
  status: 'Pending' | 'Under Analysis' | 'Judgment Issued';
  created_at: string;
  updated_at: string;
}

export interface Evidence {
  id: string;
  case_id: string;
  file_name: string;
  file_path: string;
  file_type: string;
  uploaded_at: string;
}

export interface TimelineEvent {
  date: string;
  event: string;
  source: string;
}

export interface Analysis {
  id: string;
  case_id: string;
  timeline: string; // JSON string
  key_issues: string; // JSON string
  fraud_score: number;
  evidence_summary: string;
  created_at: string;
}

export interface Judgment {
  id: string;
  case_id: string;
  legal_reasoning: string;
  precedents: string; // JSON string
  recommendation: string;
  ruling: string;
  confidence_score: number;
  judgment_type: string;
  created_at: string;
}

export interface CaseDetail extends Case {
  evidence: Evidence[];
  analysis: Analysis | null;
  judgment: Judgment | null;
}

export interface CaseCreate {
  category: string;
  claimant_name: string;
  claimant_email: string;
  respondent_name: string;
  respondent_email: string;
  description: string;
  dispute_amount: number;
}

export interface Statistics {
  total_cases: number;
  pending: number;
  under_analysis: number;
  resolved: number;
  categories: { category: string; count: number }[];
}

// ============= Phase 4: Virtual Courtroom & Voice AI Types =============

export interface CourtroomSession {
  id: string;
  case_id: string;
  room_name: string;
  room_url: string;
  status: 'scheduled' | 'active' | 'ended' | 'cancelled';
  scheduled_time: string;
  started_at?: string;
  ended_at?: string;
  recording_enabled: boolean;
  recording_url?: string;
  created_by: string;
  created_at: string;
}

export interface SessionParticipant {
  id: string;
  session_id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  role: 'judge' | 'claimant' | 'respondent' | 'observer';
  joined_at?: string;
  left_at?: string;
  participant_token?: string;
}

export interface SessionChatMessage {
  id: string;
  session_id: string;
  user_id: string;
  user_name: string;
  message: string;
  created_at: string;
}

export interface VoiceSession {
  id: string;
  case_id?: string;
  user_id: string;
  session_type: 'consultation' | 'case_review' | 'hearing_prep' | 'follow_up';
  status: 'active' | 'ended';
  started_at: string;
  ended_at?: string;
  message_count: number;
  total_duration?: number;
}

export interface VoiceMessage {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  audio_url?: string;
  duration?: number;
  created_at: string;
}

export interface VoiceTranscript {
  id: string;
  session_id: string;
  full_transcript: string;
  summary?: string;
  key_points?: string[];
  created_at: string;
}

// API Request/Response Types
export interface SessionCreateRequest {
  case_id: string;
  scheduled_time: string;
  recording_enabled?: boolean;
}

export interface SessionJoinRequest {
  session_id: string;
  role: 'judge' | 'claimant' | 'respondent' | 'observer';
}

export interface VoiceSessionRequest {
  case_id?: string;
  session_type: 'consultation' | 'case_review' | 'hearing_prep' | 'follow_up';
}

export interface TranscribeRequest {
  session_id: string;
  audio_data: string; // base64 encoded audio
}

export interface LegalQueryRequest {
  session_id: string;
  query: string;
  case_id?: string;
}
