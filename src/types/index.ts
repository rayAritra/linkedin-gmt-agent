export type LeadStatus = "new" | "contacted" | "replied" | "qualified" | "won";

export interface Lead {
  id: number;
  full_name: string;
  headline: string;
  company: string;
  linkedin_url: string;
  status: LeadStatus;
  score: number | null;
  personalized_message: string | null;
  created_at: string;
}

export interface DashboardMetrics {
  totalLeads: number;
  averageScore: number;
  replied: number;
  qualified: number;
  queued: number;
  sent: number;
  meetings: number;
  byStatus: Array<{ status: LeadStatus; count: number }>;
  trend: Array<{
    day: string;
    connections: number;
    replies: number;
    interested: number;
    meetings: number;
  }>;
}
