export type Tone = 'professional' | 'casual' | 'exciting' | 'trustworthy';

export interface CampaignContext {
  name: string;
  industry: string;
  audience: string;
  tone: Tone;
  description?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

