export type ConversationMessage = {
  id: string;
  sender: "fin" | "applicant";
  message: string;
  timestamp: string;
  channel: "email" | "chat" | "call";
  sentiment?: "positive" | "neutral" | "disengaged";
};

export type LeadNote = {
  id: string;
  author: string;
  date: string;
  text: string;
};

export type ScheduledAction = {
  id: string;
  day: number | null;
  label: string;
  date: string | null;
  trigger?: string;
  status: "done" | "upcoming" | "overdue";
  type: "auto" | "manual";
};

export type CRMLead = {
  id: string;
  business_name: string;
  contact_name: string;
  contact_email?: string;
  industry: string;
  location: string;
  monthly_revenue: number;
  time_in_business: number;
  credit_score: number;
  loan_amount: number;
  decline_reason: string;
  decline_details: {
    revenue_target: number;
    credit_target: number;
    months_target: number;
  };
  stage: "declined" | "nurture_30" | "nurture_60" | "ready" | "won";
  readiness_score: number;
  likelihood_score: number;
  assigned_to: string;
  created_at: string;
  last_contact_at: string;
  next_contact_at: string;
  days_in_pipeline: number;
  conversation: ConversationMessage[];
  notes: LeadNote[];
  scheduled_actions: ScheduledAction[];
};

// All dates relative to today: 2026-03-24

export const CRM_SEED_LEADS: CRMLead[] = [
  {
    id: "lead-001",
    business_name: "Metro Auto Repair",
    contact_name: "Marcus Rivera",
    contact_email: "marcus@metroauto.com",
    industry: "Auto Repair",
    location: "Brooklyn, NY",
    monthly_revenue: 21500,
    time_in_business: 16,
    credit_score: 612,
    loan_amount: 85000,
    decline_reason: "Insufficient Revenue",
    decline_details: { revenue_target: 25000, credit_target: 640, months_target: 18 },
    stage: "nurture_60",
    readiness_score: 79,
    likelihood_score: 84,
    assigned_to: "Sarah Chen",
    created_at: "2026-02-25",
    last_contact_at: "2026-03-21",
    next_contact_at: "2026-04-07",
    days_in_pipeline: 27,
    conversation: [
      { id: "m1", sender: "fin",       message: "Hi Marcus, I wanted to reach out about your recent application with Fundwell. While we weren't able to approve your request today, I want to share exactly what would change that — and how close you actually are.", timestamp: "2026-02-25T14:34:00", channel: "email" },
      { id: "m2", sender: "applicant", message: "Thanks for reaching out. I was disappointed but I appreciate the explanation. What exactly do I need to improve?", timestamp: "2026-02-26T09:12:00", channel: "email", sentiment: "positive" },
      { id: "m3", sender: "fin",       message: "Great question! You're actually closer than you might think. Three things: (1) Revenue — you're at $21.5K/month, we need $25K. (2) Time in business — 16 months, we need 18. (3) Credit score — 612, we need 640. In 2 months you'll hit the time requirement automatically. Focus on revenue and credit in the meantime.", timestamp: "2026-02-26T09:30:00", channel: "email" },
      { id: "m4", sender: "fin",       message: "Hi Marcus! It's been 30 days — checking in on your progress. Have you had a chance to work on any of the improvement areas we discussed?", timestamp: "2026-03-20T10:00:00", channel: "email" },
      { id: "m5", sender: "applicant", message: "Yes actually! We just landed a big catering contract. Revenue should be up significantly next month. Things are looking good.", timestamp: "2026-03-21T16:45:00", channel: "email", sentiment: "positive" },
      { id: "m6", sender: "fin",       message: "That's fantastic news, Marcus! A catering contract could really help close that revenue gap. Keep me posted — I'll check in again in a few weeks.", timestamp: "2026-03-21T17:00:00", channel: "email" },
    ],
    notes: [
      { id: "n1", author: "Sarah Chen", date: "2026-03-21", text: "Marcus mentioned catering contract worth ~$8K/mo. Revenue gap may close sooner than expected. Flag for early re-application check." },
    ],
    scheduled_actions: [
      { id: "sa1", day: 0,   label: "Decline message sent by Bethany", date: "2026-02-25", status: "done",     type: "auto" },
      { id: "sa2", day: 14,  label: "30-day nurture sent by Bethany",  date: "2026-03-10", status: "done",     type: "auto" },
      { id: "sa3", day: 60,  label: "60-day check-in",                 date: "2026-04-07", status: "upcoming", type: "auto" },
      { id: "sa4", day: 85,  label: "Readiness threshold alert",       date: null, trigger: "Score ≥ 85",    status: "upcoming", type: "auto" },
      { id: "sa5", day: null, label: "Re-application invitation",      date: null, trigger: "Stage → Ready", status: "upcoming", type: "auto" },
    ],
  },
  {
    id: "lead-002",
    business_name: "Sunrise Bakery LLC",
    contact_name: "Elena Vasquez",
    contact_email: "elena@sunrisebakery.com",
    industry: "Food & Beverage",
    location: "Queens, NY",
    monthly_revenue: 14200,
    time_in_business: 22,
    credit_score: 595,
    loan_amount: 62000,
    decline_reason: "Low Credit Score",
    decline_details: { revenue_target: 15000, credit_target: 650, months_target: 12 },
    stage: "nurture_30",
    readiness_score: 61,
    likelihood_score: 54,
    assigned_to: "James Park",
    created_at: "2026-03-04",
    last_contact_at: "2026-03-19",
    next_contact_at: "2026-04-01",
    days_in_pipeline: 20,
    conversation: [
      { id: "m7", sender: "fin",       message: "Hi Elena, thank you for applying with Fundwell. I have some feedback that I think will be really useful for getting you approved next time.", timestamp: "2026-03-04T11:00:00", channel: "chat" },
      { id: "m8", sender: "applicant", message: "Oh okay, what do I need to do?", timestamp: "2026-03-04T11:30:00", channel: "chat", sentiment: "neutral" },
      { id: "m9", sender: "fin",       message: "Your revenue and time in business look great! The main thing is your credit score — it's at 595 and we need 650. I recommend paying down revolving debt and disputing any inaccuracies on your credit report.", timestamp: "2026-03-04T11:32:00", channel: "chat" },
      { id: "m10", sender: "fin",      message: "Hi Elena, just checking in at the 30-day mark. Your revenue is very close to our threshold — great progress. The main focus now is credit score improvement.", timestamp: "2026-03-19T10:00:00", channel: "email" },
    ],
    notes: [],
    scheduled_actions: [
      { id: "sa6", day: 0,  label: "Decline message sent by Bethany", date: "2026-03-04", status: "done",     type: "auto" },
      { id: "sa7", day: 15, label: "30-day nurture sent by Bethany",  date: "2026-03-19", status: "done",     type: "auto" },
      { id: "sa8", day: 45, label: "60-day check-in",                 date: "2026-04-18", status: "upcoming", type: "auto" },
    ],
  },
  {
    id: "lead-003",
    business_name: "Coastal Cleaning Co.",
    contact_name: "Derek Thompson",
    contact_email: "derek@coastalclean.com",
    industry: "Cleaning Services",
    location: "Miami, FL",
    monthly_revenue: 28000,
    time_in_business: 20,
    credit_score: 648,
    loan_amount: 48500,
    decline_reason: "Time in Business",
    decline_details: { revenue_target: 20000, credit_target: 640, months_target: 24 },
    stage: "ready",
    readiness_score: 91,
    likelihood_score: 93,
    assigned_to: "Aisha Williams",
    created_at: "2026-02-24",
    last_contact_at: "2026-03-23",
    next_contact_at: "2026-03-25",
    days_in_pipeline: 28,
    conversation: [
      { id: "m11", sender: "fin",      message: "Hi Derek, I'm reaching out from Fundwell. Your application was declined due to time in business — you're at 20 months and we need 24. The good news: you meet every other requirement. Let's stay in touch.", timestamp: "2026-02-24T10:00:00", channel: "email" },
      { id: "m12", sender: "applicant", message: "I understand. How long until I can reapply?", timestamp: "2026-02-25T08:00:00", channel: "email", sentiment: "neutral" },
      { id: "m13", sender: "fin",      message: "Just 4 more months! I'll reach out at the 30-day mark to check in. Your revenue and credit look great — keep doing what you're doing.", timestamp: "2026-02-25T09:00:00", channel: "email" },
      { id: "m14", sender: "fin",      message: "Hi Derek! Great news — you've hit all three of our improvement targets. Your application is ready for re-review. Would you like to re-apply now?", timestamp: "2026-03-23T09:00:00", channel: "email" },
      { id: "m15", sender: "applicant", message: "Yes! I've been waiting for this. How do I re-apply?", timestamp: "2026-03-23T10:30:00", channel: "email", sentiment: "positive" },
    ],
    notes: [
      { id: "n2", author: "Aisha Williams", date: "2026-03-23", text: "Derek is very eager to re-apply. Sending re-application link tomorrow. High confidence on approval." },
    ],
    scheduled_actions: [
      { id: "sa9",  day: 0,    label: "Decline message sent by Bethany", date: "2026-02-24", status: "done",     type: "auto" },
      { id: "sa10", day: 14,   label: "30-day nurture sent by Bethany",  date: "2026-03-09", status: "done",     type: "auto" },
      { id: "sa11", day: null, label: "Readiness alert triggered",       date: "2026-03-23", status: "done",     type: "auto" },
      { id: "sa12", day: null, label: "Re-application invitation",       date: "2026-03-25", status: "upcoming", type: "auto" },
    ],
  },
  {
    id: "lead-004",
    business_name: "Iron Peak Fitness",
    contact_name: "Ryan Kowalski",
    industry: "Fitness & Wellness",
    location: "Chicago, IL",
    monthly_revenue: 41000,
    time_in_business: 42,
    credit_score: 582,
    loan_amount: 250000,
    decline_reason: "Low Credit Score",
    decline_details: { revenue_target: 30000, credit_target: 640, months_target: 24 },
    stage: "nurture_60",
    readiness_score: 67,
    likelihood_score: 58,
    assigned_to: "Sarah Chen",
    created_at: "2026-02-27",
    last_contact_at: "2026-03-12",
    next_contact_at: "2026-04-03",
    days_in_pipeline: 25,
    conversation: [
      { id: "m17", sender: "fin",       message: "Hi Ryan, reaching out about your Fundwell application. Your revenue and time in business are excellent — the one blocker is credit score. Let's work on a plan.", timestamp: "2026-02-27T10:00:00", channel: "email" },
      { id: "m18", sender: "applicant", message: "Credit score has always been my issue. Not sure what to do.", timestamp: "2026-02-28T14:00:00", channel: "email", sentiment: "disengaged" },
      { id: "m19", sender: "fin",       message: "Totally understandable. Here's a specific 90-day plan: (1) Pay down credit card balances below 30% utilization, (2) Dispute any errors on your report, (3) Don't open new credit lines. This typically improves scores 30–60 points.", timestamp: "2026-02-28T15:00:00", channel: "email" },
      { id: "m20", sender: "fin",       message: "Hi Ryan! 30-day check-in. Have you started the credit improvement plan?", timestamp: "2026-03-12T10:00:00", channel: "email" },
    ],
    notes: [
      { id: "n3", author: "Sarah Chen", date: "2026-03-12", text: "Ryan hasn't replied since Feb 28. May need a personal outreach call. Mark at-risk if no response by next week." },
    ],
    scheduled_actions: [
      { id: "sa13", day: 0,  label: "Decline message sent",   date: "2026-02-27", status: "done",     type: "auto" },
      { id: "sa14", day: 13, label: "30-day nurture sent",    date: "2026-03-12", status: "done",     type: "auto" },
      { id: "sa15", day: 35, label: "60-day check-in",        date: "2026-04-03", status: "upcoming", type: "auto" },
    ],
  },
  {
    id: "lead-005",
    business_name: "GreenEdge Landscaping",
    contact_name: "Carlos Mendez",
    industry: "Landscaping",
    location: "Austin, TX",
    monthly_revenue: 16500,
    time_in_business: 30,
    credit_score: 658,
    loan_amount: 120000,
    decline_reason: "Insufficient Revenue",
    decline_details: { revenue_target: 22000, credit_target: 640, months_target: 24 },
    stage: "nurture_30",
    readiness_score: 72,
    likelihood_score: 68,
    assigned_to: "James Park",
    created_at: "2026-03-09",
    last_contact_at: "2026-03-17",
    next_contact_at: "2026-04-01",
    days_in_pipeline: 15,
    conversation: [
      { id: "m21", sender: "fin",       message: "Hi Carlos! We reviewed your application. You're very close — just need to bump monthly revenue from $16.5K to $22K. Your credit and tenure look great.", timestamp: "2026-03-09T09:00:00", channel: "email" },
      { id: "m22", sender: "applicant", message: "Thanks! We have 3 new contracts starting next month so revenue should jump. Would that help?", timestamp: "2026-03-10T11:00:00", channel: "email", sentiment: "positive" },
      { id: "m23", sender: "fin",       message: "Absolutely! If those contracts push you to $22K+ consistently for 2 months, you'd likely qualify. Keep me posted!", timestamp: "2026-03-10T11:30:00", channel: "email" },
      { id: "m24", sender: "fin",       message: "Hi Carlos, quick check-in — how are the new contracts going?", timestamp: "2026-03-17T10:00:00", channel: "email" },
    ],
    notes: [],
    scheduled_actions: [
      { id: "sa16", day: 0,  label: "Decline message sent",  date: "2026-03-09", status: "done",     type: "auto" },
      { id: "sa17", day: 23, label: "30-day nurture",        date: "2026-04-01", status: "upcoming", type: "auto" },
    ],
  },
  {
    id: "lead-006",
    business_name: "The Ember Kitchen",
    contact_name: "James Okafor",
    industry: "Restaurant",
    location: "Atlanta, GA",
    monthly_revenue: 55000,
    time_in_business: 48,
    credit_score: 644,
    loan_amount: 300000,
    decline_reason: "High Existing Debt",
    decline_details: { revenue_target: 40000, credit_target: 640, months_target: 36 },
    stage: "nurture_60",
    readiness_score: 74,
    likelihood_score: 71,
    assigned_to: "Aisha Williams",
    created_at: "2026-02-26",
    last_contact_at: "2026-03-19",
    next_contact_at: "2026-04-05",
    days_in_pipeline: 26,
    conversation: [
      { id: "m27", sender: "fin",       message: "Hi James, your restaurant metrics are strong. The issue is existing debt load — reducing it by 20% would likely get you over the line.", timestamp: "2026-02-26T10:00:00", channel: "email" },
      { id: "m28", sender: "applicant", message: "We have a loan from a previous expansion. Working on paying it down.", timestamp: "2026-02-27T09:00:00", channel: "email", sentiment: "neutral" },
      { id: "m29", sender: "fin",       message: "That's exactly the right move. Once your debt-to-revenue ratio improves, we can fast-track your application.", timestamp: "2026-02-27T10:00:00", channel: "email" },
      { id: "m30", sender: "fin",       message: "Hi James! 30-day check-in — how's the debt paydown going?", timestamp: "2026-03-12T10:00:00", channel: "email" },
      { id: "m31", sender: "applicant", message: "Paid off $12K last month. Should be able to clear another $15K by April.", timestamp: "2026-03-19T08:30:00", channel: "email", sentiment: "positive" },
    ],
    notes: [
      { id: "n4", author: "Aisha Williams", date: "2026-03-19", text: "James is consistently paying down debt. At this rate, should qualify by May. Keep in 60-day nurture for now." },
    ],
    scheduled_actions: [
      { id: "sa18", day: 0,  label: "Decline message sent", date: "2026-02-26", status: "done",     type: "auto" },
      { id: "sa19", day: 14, label: "30-day nurture sent",  date: "2026-03-12", status: "done",     type: "auto" },
      { id: "sa20", day: 38, label: "60-day check-in",      date: "2026-04-05", status: "upcoming", type: "auto" },
    ],
  },
  {
    id: "lead-007",
    business_name: "SparkClean Services",
    contact_name: "Diana Torres",
    industry: "Cleaning Services",
    location: "Dallas, TX",
    monthly_revenue: 22000,
    time_in_business: 8,
    credit_score: 672,
    loan_amount: 50000,
    decline_reason: "Time in Business",
    decline_details: { revenue_target: 18000, credit_target: 650, months_target: 12 },
    stage: "declined",
    readiness_score: 48,
    likelihood_score: 41,
    assigned_to: "James Park",
    created_at: "2026-03-16",
    last_contact_at: "2026-03-16",
    next_contact_at: "2026-04-15",
    days_in_pipeline: 8,
    conversation: [
      { id: "m33", sender: "fin", message: "Hi Diana, thanks for applying with Fundwell. Your revenue and credit score both exceed our minimums — the only blocker is time in business. You're at 8 months and need 12. In just 4 months, you should qualify.", timestamp: "2026-03-16T10:00:00", channel: "email" },
    ],
    notes: [],
    scheduled_actions: [
      { id: "sa21", day: 0,  label: "Decline message sent", date: "2026-03-16", status: "done",     type: "auto" },
      { id: "sa22", day: 30, label: "30-day nurture",       date: "2026-04-15", status: "upcoming", type: "auto" },
    ],
  },
  {
    id: "lead-008",
    business_name: "Apex Auto Body & Paint",
    contact_name: "Marcus Webb",
    industry: "Automotive",
    location: "Houston, TX",
    monthly_revenue: 38000,
    time_in_business: 36,
    credit_score: 568,
    loan_amount: 200000,
    decline_reason: "Low Credit Score",
    decline_details: { revenue_target: 30000, credit_target: 620, months_target: 24 },
    stage: "nurture_30",
    readiness_score: 55,
    likelihood_score: 47,
    assigned_to: "Sarah Chen",
    created_at: "2026-03-02",
    last_contact_at: "2026-03-10",
    next_contact_at: "2026-03-28",
    days_in_pipeline: 22,
    conversation: [
      { id: "m34", sender: "fin",       message: "Hi Marcus, your auto body business has strong revenue and great tenure. Credit score at 568 is the only gap — our minimum is 620. With focused effort, that's achievable in 90 days.", timestamp: "2026-03-02T10:00:00", channel: "email" },
      { id: "m35", sender: "applicant", message: "I've been trying to improve it but it's been slow. What specifically helps the most?", timestamp: "2026-03-03T09:00:00", channel: "email", sentiment: "positive" },
      { id: "m36", sender: "fin",       message: "The fastest moves: (1) Get utilization below 30% on each card, (2) Become an authorized user on a family member's old, good account, (3) Set up autopay to avoid missed payments. These three changes typically show results in 60 days.", timestamp: "2026-03-03T09:30:00", channel: "email" },
      { id: "m37", sender: "fin",       message: "Hi Marcus, quick 30-day check-in — how's the credit work going?", timestamp: "2026-03-10T10:00:00", channel: "email" },
    ],
    notes: [],
    scheduled_actions: [
      { id: "sa23", day: 0,  label: "Decline message sent", date: "2026-03-02", status: "done",     type: "auto" },
      { id: "sa24", day: 26, label: "30-day nurture",       date: "2026-03-28", status: "upcoming", type: "auto" },
    ],
  },
  {
    id: "lead-009",
    business_name: "Luxe & Lash Beauty Studio",
    contact_name: "Aisha Patel",
    industry: "Beauty & Wellness",
    location: "Phoenix, AZ",
    monthly_revenue: 19000,
    time_in_business: 27,
    credit_score: 695,
    loan_amount: 75000,
    decline_reason: "Incomplete Documentation",
    decline_details: { revenue_target: 15000, credit_target: 650, months_target: 24 },
    stage: "ready",
    readiness_score: 88,
    likelihood_score: 89,
    assigned_to: "Aisha Williams",
    created_at: "2026-02-22",
    last_contact_at: "2026-03-23",
    next_contact_at: "2026-03-25",
    days_in_pipeline: 30,
    conversation: [
      { id: "m38", sender: "fin",       message: "Hi Aisha! Your application looks strong financially — the only issue was missing 6 months of bank statements. Once you submit those, we can proceed.", timestamp: "2026-02-22T10:00:00", channel: "email" },
      { id: "m39", sender: "applicant", message: "Oh! I didn't realize I needed those. I'll gather them right away.", timestamp: "2026-02-22T14:00:00", channel: "email", sentiment: "positive" },
      { id: "m40", sender: "fin",       message: "Perfect! Once we have them we can fast-track your review.", timestamp: "2026-02-22T14:30:00", channel: "email" },
      { id: "m41", sender: "fin",       message: "Hi Aisha, we've received and verified your bank statements. Your application is now complete and ready for full review!", timestamp: "2026-03-23T10:00:00", channel: "email" },
      { id: "m42", sender: "applicant", message: "That's amazing! How long does the review take?", timestamp: "2026-03-23T12:00:00", channel: "email", sentiment: "positive" },
    ],
    notes: [
      { id: "n5", author: "Aisha Williams", date: "2026-03-23", text: "Documentation complete. All criteria met. Priority re-application candidate — sending link on March 25." },
    ],
    scheduled_actions: [
      { id: "sa25", day: 0,    label: "Decline message sent",     date: "2026-02-22", status: "done",     type: "auto" },
      { id: "sa26", day: null, label: "Docs received — re-queue", date: "2026-03-23", status: "done",     type: "manual" },
      { id: "sa27", day: null, label: "Final re-application step", date: "2026-03-25", status: "upcoming", type: "auto" },
    ],
  },
  {
    id: "lead-010",
    business_name: "Grounds & Glory Coffee",
    contact_name: "Priya Nair",
    industry: "Food & Beverage",
    location: "Portland, OR",
    monthly_revenue: 14500,
    time_in_business: 20,
    credit_score: 638,
    loan_amount: 80000,
    decline_reason: "Insufficient Revenue",
    decline_details: { revenue_target: 20000, credit_target: 640, months_target: 18 },
    stage: "nurture_30",
    readiness_score: 63,
    likelihood_score: 60,
    assigned_to: "James Park",
    created_at: "2026-03-06",
    last_contact_at: "2026-03-14",
    next_contact_at: "2026-04-05",
    days_in_pipeline: 18,
    conversation: [
      { id: "m43", sender: "fin",       message: "Hi Priya! You're close — $5,500/month away from our revenue threshold. With your current trajectory, you could be there in 3–4 months.", timestamp: "2026-03-06T10:00:00", channel: "email" },
      { id: "m44", sender: "applicant", message: "We're looking at adding catering services. Would that count?", timestamp: "2026-03-07T08:00:00", channel: "email", sentiment: "positive" },
      { id: "m45", sender: "fin",       message: "Absolutely! Catering revenue counts toward your monthly total. That could be a great way to close the gap.", timestamp: "2026-03-07T08:30:00", channel: "email" },
      { id: "m46", sender: "fin",       message: "Hi Priya, quick update check — has the catering side kicked off yet?", timestamp: "2026-03-14T10:00:00", channel: "email" },
    ],
    notes: [],
    scheduled_actions: [
      { id: "sa28", day: 0,  label: "Decline message sent", date: "2026-03-06", status: "done",     type: "auto" },
      { id: "sa29", day: 30, label: "30-day nurture",       date: "2026-04-05", status: "upcoming", type: "auto" },
    ],
  },
  {
    id: "lead-011",
    business_name: "Skyline Fitness Club",
    contact_name: "Devon Park",
    industry: "Fitness & Wellness",
    location: "Seattle, WA",
    monthly_revenue: 48000,
    time_in_business: 54,
    credit_score: 661,
    loan_amount: 180000,
    decline_reason: "High Existing Debt",
    decline_details: { revenue_target: 35000, credit_target: 650, months_target: 36 },
    stage: "ready",
    readiness_score: 86,
    likelihood_score: 87,
    assigned_to: "Sarah Chen",
    created_at: "2026-02-23",
    last_contact_at: "2026-03-20",
    next_contact_at: "2026-03-29",
    days_in_pipeline: 29,
    conversation: [
      { id: "m47", sender: "fin",       message: "Hi Devon! Your fitness club has strong revenue and tenure. The existing debt load was the one gap — let's work on a plan to get you there.", timestamp: "2026-02-23T10:00:00", channel: "email" },
      { id: "m48", sender: "applicant", message: "Makes sense. We've been paying down the equipment loan aggressively.", timestamp: "2026-02-24T09:00:00", channel: "email", sentiment: "positive" },
      { id: "m49", sender: "fin",       message: "Perfect — keep going. Once your debt-to-revenue ratio clears our threshold, you'll be ready to re-apply.", timestamp: "2026-02-24T09:30:00", channel: "email" },
      { id: "m50", sender: "fin",       message: "Hi Devon! Great news — you've paid down enough to meet our debt-to-revenue ratio. You're now in the ready stage. Congratulations!", timestamp: "2026-03-20T10:00:00", channel: "email" },
      { id: "m51", sender: "applicant", message: "That's great! I've been working hard on this. Ready to re-apply!", timestamp: "2026-03-20T14:00:00", channel: "email", sentiment: "positive" },
    ],
    notes: [
      { id: "n6", author: "Sarah Chen", date: "2026-03-20", text: "Devon has cleared debt threshold. Sending re-application prompt March 29." },
    ],
    scheduled_actions: [
      { id: "sa30", day: 0,    label: "Decline message sent",     date: "2026-02-23", status: "done",     type: "auto" },
      { id: "sa31", day: 15,   label: "30-day nurture sent",      date: "2026-03-10", status: "done",     type: "auto" },
      { id: "sa32", day: 25,   label: "Readiness alert triggered", date: "2026-03-20", status: "done",     type: "auto" },
      { id: "sa33", day: null, label: "Re-application invitation", date: "2026-03-29", status: "upcoming", type: "auto" },
    ],
  },
  {
    id: "lead-012",
    business_name: "Downtown Deli Inc.",
    contact_name: "Frank Moretti",
    industry: "Restaurant",
    location: "Newark, NJ",
    monthly_revenue: 31000,
    time_in_business: 38,
    credit_score: 629,
    loan_amount: 95000,
    decline_reason: "Insufficient Revenue",
    decline_details: { revenue_target: 35000, credit_target: 620, months_target: 24 },
    stage: "nurture_60",
    readiness_score: 73,
    likelihood_score: 69,
    assigned_to: "Aisha Williams",
    created_at: "2026-02-24",
    last_contact_at: "2026-03-14",
    next_contact_at: "2026-04-01",
    days_in_pipeline: 28,
    conversation: [
      { id: "m52", sender: "fin",       message: "Hi Frank! Your deli is doing well — you're at $31K and need $35K. Just a $4K monthly gap. At your current growth rate, you'll hit it in 2–3 months.", timestamp: "2026-02-24T10:00:00", channel: "email" },
      { id: "m53", sender: "applicant", message: "We're adding breakfast hours next month. That should help a lot.", timestamp: "2026-02-25T09:00:00", channel: "email", sentiment: "positive" },
      { id: "m54", sender: "fin",       message: "Smart move! Breakfast is typically high-margin. Keep me posted!", timestamp: "2026-02-25T10:00:00", channel: "email" },
      { id: "m55", sender: "fin",       message: "Hi Frank! 30-day check-in. How did the breakfast expansion go?", timestamp: "2026-03-10T10:00:00", channel: "email" },
      { id: "m56", sender: "applicant", message: "Revenue went up about $3K last month. Getting close!", timestamp: "2026-03-14T08:00:00", channel: "email", sentiment: "positive" },
    ],
    notes: [
      { id: "n7", author: "Aisha Williams", date: "2026-03-14", text: "Breakfast expansion added $3K/mo. One more good month and Frank should hit the threshold." },
    ],
    scheduled_actions: [
      { id: "sa34", day: 0,  label: "Decline message sent", date: "2026-02-24", status: "done",     type: "auto" },
      { id: "sa35", day: 14, label: "30-day nurture sent",  date: "2026-03-10", status: "done",     type: "auto" },
      { id: "sa36", day: 36, label: "60-day check-in",      date: "2026-04-01", status: "upcoming", type: "auto" },
    ],
  },
  {
    id: "lead-013",
    business_name: "Pacific Rim Noodle House",
    contact_name: "Lisa Chang",
    industry: "Restaurant",
    location: "San Francisco, CA",
    monthly_revenue: 42000,
    time_in_business: 18,
    credit_score: 701,
    loan_amount: 150000,
    decline_reason: "Insufficient Revenue",
    decline_details: { revenue_target: 50000, credit_target: 680, months_target: 18 },
    stage: "nurture_30",
    readiness_score: 69,
    likelihood_score: 73,
    assigned_to: "Sarah Chen",
    created_at: "2026-03-08",
    last_contact_at: "2026-03-22",
    next_contact_at: "2026-04-07",
    days_in_pipeline: 16,
    conversation: [
      { id: "m57", sender: "fin",       message: "Hi Lisa! Your restaurant has excellent credit and solid tenure. The revenue gap is the main focus — $42K vs $50K needed. Your catering operation could help close this fast.", timestamp: "2026-03-08T10:00:00", channel: "email" },
      { id: "m58", sender: "applicant", message: "Yes we're planning a corporate catering push in Q2. Should add $8–10K per month.", timestamp: "2026-03-09T09:00:00", channel: "email", sentiment: "positive" },
      { id: "m59", sender: "fin",       message: "That would close the gap entirely! Make sure to document that revenue in your bank statements for 2 months and you'll be in great shape.", timestamp: "2026-03-09T09:30:00", channel: "email" },
      { id: "m60", sender: "fin",       message: "Hi Lisa, quick check-in — has the catering push started rolling out?", timestamp: "2026-03-22T10:00:00", channel: "email" },
    ],
    notes: [],
    scheduled_actions: [
      { id: "sa37", day: 0,  label: "Decline message sent", date: "2026-03-08", status: "done",     type: "auto" },
      { id: "sa38", day: 30, label: "30-day nurture",       date: "2026-04-07", status: "upcoming", type: "auto" },
    ],
  },
  {
    id: "lead-014",
    business_name: "Blue Ridge HVAC Co.",
    contact_name: "Tommy Bell",
    industry: "Home Services",
    location: "Charlotte, NC",
    monthly_revenue: 67000,
    time_in_business: 72,
    credit_score: 598,
    loan_amount: 400000,
    decline_reason: "Low Credit Score",
    decline_details: { revenue_target: 50000, credit_target: 640, months_target: 48 },
    stage: "nurture_60",
    readiness_score: 62,
    likelihood_score: 55,
    assigned_to: "James Park",
    created_at: "2026-02-23",
    last_contact_at: "2026-03-06",
    next_contact_at: "2026-03-29",
    days_in_pipeline: 29,
    conversation: [
      { id: "m61", sender: "fin",       message: "Hi Tommy! Blue Ridge HVAC has stellar revenue and experience. The only blocker is credit — 598 vs 640 needed. This is fixable in 3–4 months.", timestamp: "2026-02-23T10:00:00", channel: "email" },
      { id: "m62", sender: "applicant", message: "Yeah I know my credit's not great. Had some personal issues a couple years back.", timestamp: "2026-02-24T14:00:00", channel: "email", sentiment: "disengaged" },
      { id: "m63", sender: "fin",       message: "Totally understandable. The good news is we look at business credit trajectory, not just the number. Consistent improvement over the next 90 days will help a lot.", timestamp: "2026-02-24T15:00:00", channel: "email" },
      { id: "m64", sender: "fin",       message: "Hi Tommy! 30-day check-in — any progress on the credit improvement plan?", timestamp: "2026-03-06T10:00:00", channel: "email" },
    ],
    notes: [
      { id: "n8", author: "James Park", date: "2026-03-06", text: "Tommy disengaged after initial messages. Try a personal phone call — business metrics are too strong to lose this lead." },
    ],
    scheduled_actions: [
      { id: "sa39", day: 0,  label: "Decline message sent", date: "2026-02-23", status: "done",     type: "auto" },
      { id: "sa40", day: 11, label: "30-day nurture sent",  date: "2026-03-06", status: "done",     type: "auto" },
      { id: "sa41", day: 34, label: "60-day check-in",      date: "2026-03-29", status: "upcoming", type: "auto" },
    ],
  },
  {
    id: "lead-015",
    business_name: "Harbor Freight & Supply",
    contact_name: "Nadia Okonkwo",
    industry: "Wholesale",
    location: "Baltimore, MD",
    monthly_revenue: 88000,
    time_in_business: 60,
    credit_score: 671,
    loan_amount: 500000,
    decline_reason: "High Existing Debt",
    decline_details: { revenue_target: 60000, credit_target: 660, months_target: 48 },
    stage: "ready",
    readiness_score: 85,
    likelihood_score: 82,
    assigned_to: "Aisha Williams",
    created_at: "2026-02-22",
    last_contact_at: "2026-03-22",
    next_contact_at: "2026-03-26",
    days_in_pipeline: 30,
    conversation: [
      { id: "m65", sender: "fin",       message: "Hi Nadia! Harbor Freight & Supply is a strong business. You exceeded revenue and tenure requirements — the existing debt load was the issue. You've now paid it down enough to qualify. Congratulations!", timestamp: "2026-03-22T09:00:00", channel: "email" },
      { id: "m66", sender: "applicant", message: "Wow, that's great news! I didn't expect it to happen this quickly.", timestamp: "2026-03-22T11:00:00", channel: "email", sentiment: "positive" },
      { id: "m67", sender: "fin",       message: "Your consistent paydown made all the difference. Ready to start the re-application?", timestamp: "2026-03-22T11:30:00", channel: "email" },
    ],
    notes: [
      { id: "n9", author: "Aisha Williams", date: "2026-03-22", text: "Nadia is our largest pipeline deal at $500K. Priority re-application — scheduling a call for March 26." },
    ],
    scheduled_actions: [
      { id: "sa42", day: 0,    label: "Decline message sent",     date: "2026-02-22", status: "done",     type: "auto" },
      { id: "sa43", day: 14,   label: "30-day nurture sent",      date: "2026-03-08", status: "done",     type: "auto" },
      { id: "sa44", day: 28,   label: "Readiness alert triggered", date: "2026-03-22", status: "done",     type: "auto" },
      { id: "sa45", day: null, label: "Re-application invitation", date: "2026-03-26", status: "upcoming", type: "auto" },
    ],
  },
];

export const CS_REPS = ["Sarah Chen", "James Park", "Aisha Williams"];

export function getCRMMetrics(leads: CRMLead[]) {
  const now = new Date();
  const atRisk = leads.filter((l) => {
    const last = new Date(l.last_contact_at);
    return (now.getTime() - last.getTime()) / 86400000 > 21;
  });
  const followupsDue = leads.filter((l) => {
    const next = new Date(l.next_contact_at);
    return next <= now && l.stage !== "won";
  });
  const readyToClose = leads.filter((l) => l.likelihood_score >= 80);
  const avgDays = Math.round(
    leads.reduce((s, l) => s + l.days_in_pipeline, 0) / leads.length
  );

  return {
    active: leads.filter((l) => l.stage !== "won").length,
    followupsDue: followupsDue.length,
    atRisk: atRisk.length,
    readyToClose: readyToClose.length,
    avgDaysToClose: avgDays,
  };
}

export type UpcomingAction = {
  id: string;
  date: string;
  type: "auto" | "manual";
  label: string;
  lead_name: string;
  lead_id: string;
};

export function getUpcoming30Days(leads: CRMLead[]): {
  thisWeek: UpcomingAction[];
  nextWeek: UpcomingAction[];
  later: UpcomingAction[];
} {
  const now = new Date();
  const actions: UpcomingAction[] = [];

  for (const lead of leads) {
    if (lead.next_contact_at) {
      const d = new Date(lead.next_contact_at);
      const diffDays = Math.round((d.getTime() - now.getTime()) / 86400000);
      if (diffDays >= -1 && diffDays <= 30) {
        const sa = lead.scheduled_actions.find((a) => a.status === "upcoming");
        actions.push({
          id: `${lead.id}-next`,
          date: lead.next_contact_at,
          type: "auto",
          label: sa?.label ?? "Bethany follow-up",
          lead_name: lead.business_name,
          lead_id: lead.id,
        });
      }
    }
  }

  actions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const dayBuckets = (max: number, min = 0) =>
    actions.filter((a) => {
      const diff = (new Date(a.date).getTime() - now.getTime()) / 86400000;
      return diff >= min && diff < max;
    });

  return {
    thisWeek: dayBuckets(7),
    nextWeek: dayBuckets(14, 7),
    later: dayBuckets(31, 14),
  };
}
