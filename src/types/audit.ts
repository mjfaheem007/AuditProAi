export interface PageSpeedData {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  timeToInteractive: number;
  totalBlockingTime: number;
  cumulativeLayoutShift: number;
  speedIndex: number;
}

export interface AuditIssue {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
  category: 'performance' | 'accessibility' | 'seo' | 'best-practices';
  recommendation: string;
}

export interface QuickWin {
  id: string;
  title: string;
  impact: string;
  effort: 'low' | 'medium' | 'high';
}

export interface GrowthOpportunity {
  id: string;
  title: string;
  description: string;
  potentialImpact: string;
}

export interface AuditResult {
  url: string;
  domain: string;
  timestamp: string;
  overallScore: number;
  pageSpeed: PageSpeedData;
  issues: AuditIssue[];
  quickWins: QuickWin[];
  growthOpportunities: GrowthOpportunity[];
  executiveSummary: string;
  metaData: {
    title: string;
    description: string;
    headings: {
      h1: number;
      h2: number;
      h3: number;
    };
    images: number;
    links: number;
    hasSchema: boolean;
    hasSitemap: boolean;
    hasRobotsTxt: boolean;
  };
}

export interface TrialSignup {
  name: string;
  email: string;
  company?: string;
  website?: string;
  trialStartDate: string;
  trialEndDate: string;
}

export interface ContactForm {
  name: string;
  email: string;
  company?: string;
  website?: string;
  phone?: string;
  message: string;
}

export type ViewState = 'home' | 'audit-loading' | 'audit-results' | 'contact' | 'trial';

export interface Theme {
  mode: 'light' | 'dark' | 'system';
}
