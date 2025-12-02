import axios from 'axios';
import { Case, CaseCreate, CaseDetail, Statistics } from './types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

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

export default api;
