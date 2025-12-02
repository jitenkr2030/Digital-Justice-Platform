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
