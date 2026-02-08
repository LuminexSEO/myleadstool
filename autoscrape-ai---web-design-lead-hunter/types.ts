export interface Lead {
  id: string;
  url: string;
  companyName: string;
  industry: string;
  leadScore: number; // 0-100
  status: 'new' | 'contacted' | 'meeting_booked' | 'closed';
  audit: AuditResult;
  discoveredAt: string;
}

export interface AuditResult {
  designQuality: 'low' | 'medium' | 'high';
  responsiveness: 'poor' | 'average' | 'good';
  outdatedTech: boolean;
  lastCopyrightYear: string | null;
  issues: string[];
  suggestedImprovements: string[];
  estimatedValue: number; // Estimated project value in EUR
}

export interface SearchParams {
  niche: string;
  location: string;
}

export type ViewState = 'dashboard' | 'discovery' | 'leads' | 'advisor' | 'settings';

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface EmailConfig {
  framework: string;
  tone: string;
}