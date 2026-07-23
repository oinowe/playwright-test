// Mock data for the miCoach onboarding flow (front-end only).

export const ROLES = [
  { id: 'mentee', emoji: '🌱', title: 'Mentee', desc: 'I want to learn and grow with a coach' },
  { id: 'coach', emoji: '🎯', title: 'Coach', desc: 'I guide and mentor others' },
  { id: 'team-lead', emoji: '🧭', title: 'Team Lead', desc: 'I develop my team members' },
  { id: 'recruiter', emoji: '🔎', title: 'Recruiter', desc: 'I discover and match talent' },
]

export const SKILLS = [
  { id: 'leadership', emoji: '👑', label: 'Leadership' },
  { id: 'communication', emoji: '💬', label: 'Communication' },
  { id: 'public-speaking', emoji: '🎤', label: 'Public Speaking' },
  { id: 'time-management', emoji: '⏱️', label: 'Time Management' },
  { id: 'negotiation', emoji: '🤝', label: 'Negotiation' },
  { id: 'product', emoji: '🧩', label: 'Product Strategy' },
  { id: 'coding', emoji: '💻', label: 'Coding' },
  { id: 'design', emoji: '🎨', label: 'Design' },
  { id: 'data', emoji: '📊', label: 'Data Analysis' },
  { id: 'marketing', emoji: '📣', label: 'Marketing' },
  { id: 'finance', emoji: '💡', label: 'Finance' },
  { id: 'wellbeing', emoji: '🧘', label: 'Wellbeing' },
]

// A small mock country → cities map.
export const COUNTRIES = {
  'United Kingdom': ['London', 'Manchester', 'Edinburgh', 'Bristol'],
  'United States': ['New York', 'San Francisco', 'Austin', 'Seattle'],
  'Spain': ['Madrid', 'Barcelona', 'Valencia', 'Seville'],
  'Germany': ['Berlin', 'Munich', 'Hamburg', 'Cologne'],
  'France': ['Paris', 'Lyon', 'Marseille', 'Toulouse'],
  'Mexico': ['Mexico City', 'Guadalajara', 'Monterrey', 'Cancún'],
  'Brazil': ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Curitiba'],
  'India': ['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad'],
}
