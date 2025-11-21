
export enum AppStep {
  CONFIGURATION = 'configuration',
  PROCESSING = 'processing',
  RESULTS = 'results',
}

export type OutputLanguage = 'Português' | 'Espanhol' | 'Francês' | 'Inglês';

export interface Criterion {
  term: string;
  weight: number;
}

export interface CandidateAnalysis {
  candidateName: string;
  score: number;
  summary: string;
  isSelected: boolean;
  foundKeywords: string[];
}

export interface CandidateResult extends CandidateAnalysis {
  id: string;
  fileName: string;
  scheduledForInterview: boolean;
}
