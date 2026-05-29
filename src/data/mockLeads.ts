import { Lead } from "@/types";

export const mockLeads: Lead[] = [
  {
    id: 1,
    full_name: "Alex Johnson",
    headline: "Founder at RevBoost",
    company: "RevBoost",
    linkedin_url: "https://linkedin.com/in/alex-johnson",
    status: "new",
    score: 8,
    personalized_message: null,
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    full_name: "Priya Sharma",
    headline: "Growth Lead at ScaleOps",
    company: "ScaleOps",
    linkedin_url: "https://linkedin.com/in/priya-sharma",
    status: "replied",
    score: 9,
    personalized_message: null,
    created_at: new Date().toISOString(),
  },
];
