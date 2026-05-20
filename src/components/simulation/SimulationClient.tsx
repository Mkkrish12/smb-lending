"use client";

import * as React from "react";
import { Play, RotateCcw, ChevronDown, Check, X, AlertTriangle, Loader2, RefreshCw, Mail } from "lucide-react";
import type { ScoreBreakdown } from "@/lib/triageScore";

type Recommendation = "ADVANCE" | "DECLINE" | "NEEDS_INFO" | "HOLD";
type EligibilityResult = "pass" | "flag" | "fail";
type StepStatus = "hidden" | "running" | "done" | "flagged" | "failed";

type SubCheck = { text: string; status: "pass" | "warn" | "fail" };
type Field = { label: string; value: string | null; confidence: number | null };

type SimulationScenario = {
  id: "A" | "B" | "C" | "LIVE";
  label: string;
  sourceEmail?: boolean;
  from: string;
  ownerName: string;
  businessName: string;
  location: string;
  industry: string;
  monthlyRevenue: string;
  loanRequested: string;
  timeInBusiness: string;
  loanPurpose: string;
  existingDebt: string;
  creditScore: string;
  phone: string;
  riskEngineHint?: string;
  eligibilitySubChecks: SubCheck[];
  eligibilityResult: EligibilityResult;
  fields: Field[];
  riskScore: number | null;
  riskTier: string | null;
  scoreBreakdown?: ScoreBreakdown | null;
  recommendation: Recommendation;
  crmNextAction?: string;
  bethanyBriefing?: string;
  missingFieldsList?: string[];
  applicantEmail?: string;
};

// Pre-calculated using the industry-standard 5-component scorecard:
// Maria Santos: credit(720)=25 + time(60mo)=20 + ratio(2.67x)=20 + debt_cov(5.4x)=20  + rev_stab(45k)=7  = 92 → ADVANCE
// Mike Russo:   credit(520)=0  + time(18mo)=5  + ratio(6.4x)=10  + debt_cov(1.007x)=10 + rev_stab(28k)=7  = 32 → DECLINE
// Priya Nair:   revenue missing → NEEDS_INFO, score=null

const SCENARIOS: SimulationScenario[] = [
  {
    id: "A",
    label: "Maria Santos",
    from: "maria.santos@brightsidebakery.com",
    ownerName: "Maria Santos",
    businessName: "Brightside Bakery",
    location: "Austin, TX",
    industry: "Food & Beverage",
    monthlyRevenue: "$45,000",
    loanRequested: "$120,000",
    timeInBusiness: "5 years",
    loanPurpose: "Open second location + equipment",
    existingDebt: "SBA loan ~$30,000 remaining",
    creditScore: "720",
    phone: "512-334-8821",
    riskEngineHint: "Credit 720 ✓ · Ratio 2.7x ✓ · Debt coverage 5.4x ✓",
    eligibilitySubChecks: [
      { text: "5 years in business ✓", status: "pass" },
      { text: "Food & Beverage ✓", status: "pass" },
      { text: "Loan/revenue ratio: 2.7x ✓", status: "pass" },
    ],
    eligibilityResult: "pass",
    fields: [
      { label: "Owner name", value: "Maria Santos", confidence: 0.99 },
      { label: "Business name", value: "Brightside Bakery", confidence: 0.98 },
      { label: "Location", value: "Austin, TX", confidence: 0.96 },
      { label: "Monthly revenue", value: "$45,000", confidence: 0.92 },
      { label: "Loan requested", value: "$120,000", confidence: 0.99 },
      { label: "Time in business", value: "5 years", confidence: 0.97 },
      { label: "Existing debt", value: "SBA ~$30,000", confidence: 0.78 },
      { label: "Credit score", value: "720", confidence: 0.85 },
      { label: "Phone", value: "512-334-8821", confidence: 0.99 },
    ],
    riskScore: 92,
    riskTier: "A",
    scoreBreakdown: { credit: 25, timeInBusiness: 20, loanToRevenue: 20, debtCoverage: 20, revenueStability: 7 },
    recommendation: "ADVANCE",
    crmNextAction: "Request 3 months bank statements and 2022–2023 tax returns",
  },
  {
    id: "B",
    label: "Mike Russo",
    from: "mike.russo@russobar.com",
    ownerName: "Mike Russo",
    businessName: "Russo's Bar & Lounge",
    location: "Brooklyn, NY",
    industry: "Food & Beverage",
    monthlyRevenue: "$28,000",
    loanRequested: "$180,000",
    timeInBusiness: "18 months",
    loanPurpose: "Working capital",
    existingDebt: "MCA $55,000 + credit line $45,000",
    creditScore: "520",
    phone: "718-334-9021",
    riskEngineHint: "Credit 520 ✗ below minimum · Debt load $100k · Score: 32",
    eligibilitySubChecks: [
      { text: "18 months in business ✓ (min 12)", status: "pass" },
      { text: "Food & Beverage ✓", status: "pass" },
      { text: "Loan/revenue ratio: 6.4x ⚠ high", status: "warn" },
    ],
    eligibilityResult: "flag",
    fields: [
      { label: "Owner name", value: "Mike Russo", confidence: 0.98 },
      { label: "Business name", value: "Russo's Bar & Lounge", confidence: 0.97 },
      { label: "Location", value: "Brooklyn, NY", confidence: 0.95 },
      { label: "Monthly revenue", value: "$28,000", confidence: 0.88 },
      { label: "Loan requested", value: "$180,000", confidence: 0.99 },
      { label: "Time in business", value: "18 months", confidence: 0.95 },
      { label: "Existing debt", value: "$55k MCA + $45k credit line", confidence: 0.82 },
      { label: "Credit score", value: "520", confidence: 0.85 },
      { label: "Phone", value: "718-334-9021", confidence: 0.97 },
    ],
    riskScore: 32,
    riskTier: "C",
    scoreBreakdown: { credit: 0, timeInBusiness: 5, loanToRevenue: 10, debtCoverage: 10, revenueStability: 7 },
    recommendation: "DECLINE",
    bethanyBriefing: "Credit 520 — below minimum threshold · $100k total debt load · Loan/revenue ratio 6.4x · Advise credit repair and full debt paydown before reapplying",
  },
  {
    id: "C",
    label: "Priya Nair",
    from: "priya.nair@bloomflorist.com",
    ownerName: "Priya Nair",
    businessName: "Bloom & Co Florist",
    location: "Chicago, IL",
    industry: "Retail — Florist",
    monthlyRevenue: "—",
    loanRequested: "$75,000",
    timeInBusiness: "3 years",
    loanPurpose: "Refrigerated van + storage expansion",
    existingDebt: "None stated",
    creditScore: "—",
    phone: "—",
    riskEngineHint: "Revenue missing · Credit not stated → NEEDS INFO",
    eligibilitySubChecks: [
      { text: "3 years in business ✓", status: "pass" },
      { text: "Retail ✓", status: "pass" },
      { text: "Revenue missing — cannot compute ratio", status: "warn" },
    ],
    eligibilityResult: "flag",
    fields: [
      { label: "Owner name", value: "Priya Nair", confidence: 0.91 },
      { label: "Business name", value: "Bloom & Co Florist", confidence: 0.97 },
      { label: "Location", value: "Chicago, IL", confidence: 0.93 },
      { label: "Monthly revenue", value: null, confidence: null },
      { label: "Loan requested", value: "$75,000", confidence: 0.99 },
      { label: "Time in business", value: "3 years", confidence: 0.95 },
      { label: "Credit score", value: null, confidence: 0 },
      { label: "Phone", value: null, confidence: null },
    ],
    riskScore: null,
    riskTier: null,
    scoreBreakdown: null,
    recommendation: "NEEDS_INFO",
    missingFieldsList: ["Monthly revenue", "Phone number"],
    applicantEmail: "priya.nair@bloomflorist.com",
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function ConfidenceBar({ confidence }: { confidence: number | null }) {
  if (confidence === null) return <div className="h-1 w-12 rounded-full bg-[var(--brand-slate)]" />;
  const color = confidence > 0.8 ? "var(--brand-green)" : confidence >= 0.6 ? "var(--brand-amber)" : "var(--brand-coral)";
  return (
    <div className="h-1 w-12 rounded-full bg-[var(--brand-slate)] overflow-hidden">
      <div className="h-full rounded-full" style={{ width: `${Math.max(0, confidence) * 100}%`, background: color }} />
    </div>
  );
}

function ScoreBreakdownCard({ breakdown }: { breakdown: ScoreBreakdown }) {
  const rows: Array<{ label: string; points: number; max: number }> = [
    { label: "Credit score", points: breakdown.credit, max: 25 },
    { label: "Time in business", points: breakdown.timeInBusiness, max: 20 },
    { label: "Loan/revenue ratio", points: breakdown.loanToRevenue, max: 25 },
    { label: "Debt coverage", points: breakdown.debtCoverage, max: 20 },
    { label: "Revenue base", points: breakdown.revenueStability, max: 10 },
  ];
  return (
    <div className="rounded-xl border border-[var(--brand-slate)] bg-[#fafaf8] p-3 mt-3">
      <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--brand-muted)] mb-2">Score breakdown</div>
      <div className="flex flex-col gap-1.5">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-2">
            <span className="text-[11px] text-[var(--brand-muted)] w-28 shrink-0 leading-tight">{row.label}</span>
            <div className="flex-1 h-1.5 rounded-full bg-[var(--brand-slate)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${(row.points / row.max) * 100}%`,
                  background: row.points / row.max >= 0.8
                    ? "var(--brand-green)"
                    : row.points / row.max >= 0.5
                      ? "var(--brand-amber)"
                      : "var(--brand-coral)",
                }}
              />
            </div>
            <span className="text-[11px] font-semibold tabular-nums text-[var(--brand-navy)] shrink-0">
              {row.points}/{row.max}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StepIcon({ status }: { status: StepStatus }) {
  if (status === "running") return <div className="h-6 w-6 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0"><Loader2 size={12} className="animate-spin text-blue-500" /></div>;
  if (status === "done") return <div className="h-6 w-6 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0"><Check size={11} strokeWidth={3} className="text-emerald-500" /></div>;
  if (status === "flagged") return <div className="h-6 w-6 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0"><AlertTriangle size={11} className="text-amber-500" /></div>;
  if (status === "failed") return <div className="h-6 w-6 rounded-full bg-red-50 border border-red-200 flex items-center justify-center shrink-0"><X size={11} strokeWidth={3} className="text-red-500" /></div>;
  return null;
}

function PanelShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[var(--brand-slate)] bg-white flex flex-col overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[var(--brand-slate)] shrink-0">
        <h2 className="font-display text-sm font-bold tracking-tight text-[var(--brand-navy)] uppercase">{title}</h2>
      </div>
      <div className="flex-1 overflow-auto p-5">{children}</div>
    </div>
  );
}

function fmtMoney(n: number) {
  return `$${n.toLocaleString()}`;
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function SimulationClient() {
  const [selectedScenarioId, setSelectedScenarioId] = React.useState<"A" | "B" | "C">("A");
  const [runtimeScenario, setRuntimeScenario] = React.useState<SimulationScenario>(SCENARIOS[0]);
  const [isRunning, setIsRunning] = React.useState(false);
  const [hasDone, setHasDone] = React.useState(false);

  const [leftVisible, setLeftVisible] = React.useState(false);
  const [steps, setSteps] = React.useState<StepStatus[]>(Array(7).fill("hidden") as StepStatus[]);
  const [visibleSubChecks, setVisibleSubChecks] = React.useState(0);
  const [startTimestamp, setStartTimestamp] = React.useState("");
  const [recordId, setRecordId] = React.useState("");
  const [liveRiskHint, setLiveRiskHint] = React.useState<string | null>(null);

  const [visibleFields, setVisibleFields] = React.useState(0);
  const [scoreVisible, setScoreVisible] = React.useState(false);
  const [riskScore, setRiskScore] = React.useState(0);
  const [badgeVisible, setBadgeVisible] = React.useState(false);
  const [outcomeCardVisible, setOutcomeCardVisible] = React.useState(false);
  const [breakdownVisible, setBreakdownVisible] = React.useState(false);

  const timeoutsRef = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  const intervalsRef = React.useRef<ReturnType<typeof setInterval>[]>([]);

  // Form tab state
  const [ownerName, setOwnerName] = React.useState("");
  const [businessName, setBusinessName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [monthlyRevenue, setMonthlyRevenue] = React.useState("");
  const [loanAmount, setLoanAmount] = React.useState("");
  const [timeInBusinessMonths, setTimeInBusinessMonths] = React.useState("");
  const [existingDebt, setExistingDebt] = React.useState("");
  const [creditScore, setCreditScore] = React.useState("");
  const [loanPurpose, setLoanPurpose] = React.useState("");
  const [formLoading, setFormLoading] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  // Email tab state
  const [tryItTab, setTryItTab] = React.useState<"form" | "email">("form");
  const [emailText, setEmailText] = React.useState("");
  const [generateLoading, setGenerateLoading] = React.useState(false);
  const [generateError, setGenerateError] = React.useState<string | null>(null);
  const [emailLoading, setEmailLoading] = React.useState(false);
  const [emailError, setEmailError] = React.useState<string | null>(null);

  // ── Timer utilities ───────────────────────────────────────────────────────

  function schedule(fn: () => void, delay: number) {
    const t = setTimeout(fn, delay);
    timeoutsRef.current.push(t);
  }
  function clearAllTimers() {
    timeoutsRef.current.forEach(clearTimeout);
    intervalsRef.current.forEach(clearInterval);
    timeoutsRef.current = [];
    intervalsRef.current = [];
  }
  function updateStep(index: number, status: StepStatus) {
    setSteps((prev) => {
      const next = [...prev] as StepStatus[];
      next[index] = status;
      return next;
    });
  }
  function resetState() {
    setLeftVisible(false);
    setSteps(Array(7).fill("hidden") as StepStatus[]);
    setVisibleSubChecks(0);
    setStartTimestamp("");
    setRecordId("");
    setVisibleFields(0);
    setScoreVisible(false);
    setRiskScore(0);
    setBadgeVisible(false);
    setOutcomeCardVisible(false);
    setBreakdownVisible(false);
    setIsRunning(false);
    setHasDone(false);
    setLiveRiskHint(null);
  }
  function resetAll() {
    clearAllTimers();
    resetState();
    setRuntimeScenario(SCENARIOS.find((s) => s.id === selectedScenarioId) ?? SCENARIOS[0]);
  }

  // ── Simulation orchestration ──────────────────────────────────────────────

  function playScenario(scenario: SimulationScenario, applicantId?: string) {
    clearAllTimers();
    resetState();
    setRuntimeScenario(scenario);
    setIsRunning(true);
    const ts = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setStartTimestamp(ts);
    setRecordId(applicantId ?? `LM-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 90000) + 10000)}`);

    const fieldCount = scenario.fields.length;
    const STEP4_START = 3200;
    const lastFieldAt = STEP4_START + (fieldCount - 1) * 400;
    const STEP4_DONE = lastFieldAt + 500;
    const SCORE_DURATION = 1500;
    const STEP5_DONE = STEP4_DONE + SCORE_DURATION;
    const STEP6_DONE = STEP5_DONE + 500;

    schedule(() => { setLeftVisible(true); updateStep(0, "done"); }, 0);
    schedule(() => updateStep(1, "running"), 500);
    schedule(() => updateStep(1, "done"), 1300);
    schedule(() => updateStep(2, "running"), 1500);
    schedule(() => setVisibleSubChecks(1), 1500);
    schedule(() => setVisibleSubChecks(2), 1800);
    schedule(() => setVisibleSubChecks(3), 2100);
    schedule(() => updateStep(2, scenario.eligibilityResult === "fail" ? "failed" : scenario.eligibilityResult === "flag" ? "flagged" : "done"), 3000);

    if (scenario.eligibilityResult === "fail") {
      schedule(() => {
        updateStep(5, "done");
        setScoreVisible(true);
        setBadgeVisible(true);
        setOutcomeCardVisible(true);
        setIsRunning(false);
        setHasDone(true);
      }, 3800);
      return;
    }

    schedule(() => updateStep(3, "running"), STEP4_START);
    for (let i = 0; i < fieldCount; i++) schedule(() => setVisibleFields(i + 1), STEP4_START + i * 400);
    schedule(() => { updateStep(3, "done"); updateStep(4, "running"); setScoreVisible(true); }, STEP4_DONE);

    if (scenario.riskScore !== null) {
      schedule(() => {
        const finalScore = scenario.riskScore ?? 0;
        const intervalMs = 30;
        const ticks = SCORE_DURATION / intervalMs;
        const increment = finalScore / ticks;
        let current = 0;
        const iv = setInterval(() => {
          current += increment;
          if (current >= finalScore) {
            setRiskScore(finalScore);
            clearInterval(iv);
          } else {
            setRiskScore(Math.round(current));
          }
        }, intervalMs);
        intervalsRef.current.push(iv);
      }, STEP4_DONE);
    }

    schedule(() => { updateStep(4, "done"); setBadgeVisible(true); }, STEP5_DONE);
    schedule(() => {
      setOutcomeCardVisible(true);
      if (scenario.scoreBreakdown) setBreakdownVisible(true);
    }, STEP5_DONE + 200);
    schedule(() => updateStep(5, "done"), STEP6_DONE);
    if (scenario.recommendation === "DECLINE") {
      schedule(() => { updateStep(6, "done"); setIsRunning(false); setHasDone(true); }, STEP6_DONE + 800);
    } else {
      schedule(() => { setIsRunning(false); setHasDone(true); }, STEP6_DONE + 150);
    }
  }

  function runPresetDemo() {
    const scenario = SCENARIOS.find((s) => s.id === selectedScenarioId) ?? SCENARIOS[0];
    playScenario(scenario);
  }

  // ── Form tab handlers ─────────────────────────────────────────────────────

  function handleClearForm() {
    setOwnerName(""); setBusinessName(""); setEmail("");
    setMonthlyRevenue(""); setLoanAmount(""); setTimeInBusinessMonths("");
    setExistingDebt(""); setCreditScore(""); setLoanPurpose("");
    setFormError(null);
  }

  async function handleLiveSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFormLoading(true);
    try {
      const res = await fetch("/api/triage/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          owner_name: ownerName.trim(),
          business_name: businessName.trim(),
          email: email.trim(),
          monthly_revenue: Number(monthlyRevenue),
          loan_amount: Number(loanAmount),
          time_in_business_months: Number(timeInBusinessMonths),
          existing_debt: existingDebt ? Number(existingDebt) : 0,
          credit_score: Number(creditScore),
          loan_purpose: loanPurpose.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        applicant_id?: string;
        extracted_fields?: Record<string, { value: string | number | null; confidence: number }>;
        risk_score?: number;
        risk_tier?: string;
        score_breakdown?: import("@/lib/triageScore").ScoreBreakdown;
        recommendation?: Recommendation;
        eligibility?: { eligible: boolean; reason: string | null };
        next_action?: string;
        reasoning?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "Failed to process application");

      const recommendation = data.recommendation ?? "NEEDS_INFO";
      const ef = data.extracted_fields ?? {};
      const revNum = Number(monthlyRevenue);
      const loanNum = Number(loanAmount);
      const ratio = revNum > 0 ? (loanNum / revNum).toFixed(1) : "—";

      const liveScenario: SimulationScenario = {
        id: "LIVE",
        label: `${ownerName.trim()} · Live`,
        from: email.trim(),
        ownerName: ownerName.trim(),
        businessName: businessName.trim(),
        location: "—",
        industry: String(ef.industry?.value ?? "Unknown"),
        monthlyRevenue: revNum ? fmtMoney(revNum) : "—",
        loanRequested: loanNum ? fmtMoney(loanNum) : "—",
        timeInBusiness: `${timeInBusinessMonths} months`,
        loanPurpose: loanPurpose.trim() || "Not provided",
        existingDebt: existingDebt ? fmtMoney(Number(existingDebt)) : "$0",
        creditScore: creditScore || "—",
        phone: "—",
        riskEngineHint: data.risk_tier ? `Score: ${data.risk_score} · Tier ${data.risk_tier}` : undefined,
        eligibilitySubChecks: [
          { text: `${timeInBusinessMonths} months in business ${Number(timeInBusinessMonths) >= 12 ? "✓" : "✗"}`, status: Number(timeInBusinessMonths) >= 12 ? "pass" : "fail" },
          { text: `Loan/revenue ratio: ${ratio}x ${Number(ratio) > 6 ? "⚠ high" : "✓"}`, status: Number(ratio) > 6 ? "warn" : "pass" },
          { text: `Credit score: ${creditScore}${Number(creditScore) < 650 ? " ⚠ below preferred" : " ✓"}`, status: Number(creditScore) < 650 ? "warn" : "pass" },
        ],
        eligibilityResult: data.eligibility?.eligible ? (Number(ratio) > 6 || Number(creditScore) < 650 ? "flag" : "pass") : "fail",
        fields: [
          { label: "Owner name", value: String(ef.owner_name?.value ?? ownerName.trim()), confidence: ef.owner_name?.confidence ?? 0.9 },
          { label: "Business name", value: String(ef.business_name?.value ?? businessName.trim()), confidence: ef.business_name?.confidence ?? 0.9 },
          { label: "Industry", value: String(ef.industry?.value ?? "Unknown"), confidence: ef.industry?.confidence ?? 0.5 },
          { label: "Monthly revenue", value: ef.monthly_revenue?.value ? fmtMoney(Number(ef.monthly_revenue.value)) : null, confidence: ef.monthly_revenue?.confidence ?? 0 },
          { label: "Loan requested", value: ef.loan_requested?.value ? fmtMoney(Number(ef.loan_requested.value)) : null, confidence: ef.loan_requested?.confidence ?? 0.95 },
          { label: "Time in business", value: String(ef.time_in_business?.value ?? `${timeInBusinessMonths} months`), confidence: ef.time_in_business?.confidence ?? 0.9 },
          { label: "Existing debt", value: String(ef.existing_debt?.value ?? (existingDebt ? fmtMoney(Number(existingDebt)) : "$0")), confidence: ef.existing_debt?.confidence ?? 0.8 },
          { label: "Credit score", value: ef.credit_score?.value != null ? String(ef.credit_score.value) : null, confidence: ef.credit_score?.confidence ?? 0 },
          { label: "Loan purpose", value: String(ef.loan_purpose?.value ?? (loanPurpose || "— not provided")), confidence: ef.loan_purpose?.confidence ?? 0.6 },
        ],
        riskScore: data.risk_score ?? null,
        riskTier: data.risk_tier ?? null,
        scoreBreakdown: data.score_breakdown ?? null,
        recommendation,
        crmNextAction: data.next_action,
        bethanyBriefing: data.reasoning,
        missingFieldsList: recommendation === "NEEDS_INFO" ? ["Monthly revenue", "Phone number"] : undefined,
        applicantEmail: email.trim(),
      };

      setLiveRiskHint(data.next_action ?? null);
      playScenario(liveScenario, data.applicant_id);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setFormLoading(false);
    }
  }

  // ── Email tab handlers ────────────────────────────────────────────────────

  function handleClearEmail() {
    setEmailText("");
    setEmailError(null);
    setGenerateError(null);
  }

  async function handleGenerateEmail() {
    setGenerateError(null);
    setGenerateLoading(true);
    try {
      const res = await fetch("/api/triage/generate-email");
      const data = (await res.json()) as { email?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to generate email");
      setEmailText(data.email ?? "");
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setGenerateLoading(false);
    }
  }

  async function handleEmailSubmit() {
    if (!emailText.trim()) {
      setEmailError("Please paste an email or generate one first.");
      return;
    }
    setEmailError(null);
    setEmailLoading(true);
    try {
      const res = await fetch("/api/triage/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ raw_email: emailText.trim() }),
      });
      const data = (await res.json()) as {
        error?: string;
        applicant_id?: string;
        extracted_fields?: Record<string, { value: string | number | null; confidence: number }>;
        risk_score?: number;
        risk_tier?: string;
        score_breakdown?: import("@/lib/triageScore").ScoreBreakdown;
        recommendation?: Recommendation;
        eligibility?: { eligible: boolean; reason: string | null };
        next_action?: string;
        reasoning?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "Failed to process email");

      const recommendation = data.recommendation ?? "NEEDS_INFO";
      const ef = data.extracted_fields ?? {};

      const revVal = typeof ef.monthly_revenue?.value === "number" ? ef.monthly_revenue.value : 0;
      const loanVal = typeof ef.loan_requested?.value === "number" ? ef.loan_requested.value : 0;
      const ratio = revVal > 0 ? (loanVal / revVal).toFixed(1) : "—";
      const tibVal = String(ef.time_in_business?.value ?? "—");
      const csVal = ef.credit_score?.value != null ? String(ef.credit_score.value) : null;

      const emailScenario: SimulationScenario = {
        id: "LIVE",
        label: `${String(ef.owner_name?.value ?? "Applicant")} · Email`,
        sourceEmail: true,
        from: String(ef.email?.value ?? "email submission"),
        ownerName: String(ef.owner_name?.value ?? "—"),
        businessName: String(ef.business_name?.value ?? "—"),
        location: "—",
        industry: String(ef.industry?.value ?? "Unknown"),
        monthlyRevenue: revVal ? fmtMoney(revVal) : "—",
        loanRequested: loanVal ? fmtMoney(loanVal) : "—",
        timeInBusiness: tibVal,
        loanPurpose: String(ef.loan_purpose?.value ?? "Not stated"),
        existingDebt: String(ef.existing_debt?.value ?? "None stated"),
        creditScore: csVal ?? "—",
        phone: String(ef.phone?.value ?? "—"),
        riskEngineHint: data.risk_tier ? `Score: ${data.risk_score} · Tier ${data.risk_tier}` : "Extracted from email",
        eligibilitySubChecks: [
          { text: `Time in business: ${tibVal}`, status: "pass" },
          { text: revVal > 0 ? `Loan/revenue ratio: ${ratio}x ${Number(ratio) > 6 ? "⚠ high" : "✓"}` : "Revenue missing — cannot compute ratio", status: revVal > 0 && Number(ratio) <= 6 ? "pass" : "warn" },
          { text: csVal ? `Credit score: ${csVal}${Number(csVal) < 650 ? " ⚠ below preferred" : " ✓"}` : "Credit score not stated", status: csVal && Number(csVal) >= 650 ? "pass" : "warn" },
        ],
        eligibilityResult: data.eligibility?.eligible ? (revVal === 0 || Number(ratio) > 6 || (csVal !== null && Number(csVal) < 650) ? "flag" : "pass") : "fail",
        fields: [
          { label: "Owner name", value: ef.owner_name?.value != null ? String(ef.owner_name.value) : null, confidence: ef.owner_name?.confidence ?? 0 },
          { label: "Business name", value: ef.business_name?.value != null ? String(ef.business_name.value) : null, confidence: ef.business_name?.confidence ?? 0 },
          { label: "Industry", value: ef.industry?.value != null ? String(ef.industry.value) : null, confidence: ef.industry?.confidence ?? 0 },
          { label: "Monthly revenue", value: revVal ? fmtMoney(revVal) : null, confidence: ef.monthly_revenue?.confidence ?? 0 },
          { label: "Loan requested", value: loanVal ? fmtMoney(loanVal) : null, confidence: ef.loan_requested?.confidence ?? 0 },
          { label: "Time in business", value: ef.time_in_business?.value != null ? String(ef.time_in_business.value) : null, confidence: ef.time_in_business?.confidence ?? 0 },
          { label: "Existing debt", value: ef.existing_debt?.value != null ? String(ef.existing_debt.value) : null, confidence: ef.existing_debt?.confidence ?? 0 },
          { label: "Credit score", value: csVal, confidence: ef.credit_score?.confidence ?? 0 },
          { label: "Loan purpose", value: ef.loan_purpose?.value != null ? String(ef.loan_purpose.value) : null, confidence: ef.loan_purpose?.confidence ?? 0 },
          { label: "Phone", value: ef.phone?.value != null ? String(ef.phone.value) : null, confidence: ef.phone?.confidence ?? 0 },
        ],
        riskScore: data.risk_score ?? null,
        riskTier: data.risk_tier ?? null,
        scoreBreakdown: data.score_breakdown ?? null,
        recommendation,
        crmNextAction: data.next_action,
        bethanyBriefing: data.reasoning,
        missingFieldsList: recommendation === "NEEDS_INFO" ? ["Monthly revenue", "Credit score"] : undefined,
        applicantEmail: String(ef.email?.value ?? ""),
      };

      setLiveRiskHint(data.next_action ?? null);
      playScenario(emailScenario, data.applicant_id);
    } catch (err) {
      setEmailError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setEmailLoading(false);
    }
  }

  // ── Derived values ────────────────────────────────────────────────────────

  const scenario = runtimeScenario;
  const anyStepVisible = steps.some((s) => s !== "hidden");
  const isLiveResult = hasDone && scenario.id === "LIVE";

  const badgeStyle: React.CSSProperties =
    scenario.recommendation === "ADVANCE"
      ? { background: "var(--brand-green)", color: "white" }
      : scenario.recommendation === "DECLINE"
        ? { background: "var(--brand-coral)", color: "white" }
        : scenario.recommendation === "NEEDS_INFO"
          ? { background: "#6C63FF", color: "white" }
          : { background: "var(--brand-amber)", color: "white" };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-5">
      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-3xl font-bold tracking-tight text-[var(--brand-navy)]">LEMURIA</span>
          <span className="text-sm font-body font-medium text-[var(--brand-muted)]">AI Triage Demo</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <select
              value={selectedScenarioId}
              disabled={isRunning}
              onChange={(e) => {
                clearAllTimers();
                setSelectedScenarioId(e.target.value as "A" | "B" | "C");
                setRuntimeScenario(SCENARIOS.find((s) => s.id === e.target.value) ?? SCENARIOS[0]);
                resetState();
              }}
              className="appearance-none pl-3 pr-8 py-2 rounded-xl border border-[var(--brand-slate)] bg-white text-sm font-body font-medium text-[var(--brand-navy)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--brand-coral)] disabled:opacity-60"
            >
              {SCENARIOS.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
            <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--brand-muted)] pointer-events-none" />
          </div>
          <button onClick={runPresetDemo} disabled={isRunning} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-opacity disabled:opacity-50" style={{ background: "var(--brand-coral)" }}>
            <Play size={13} />Run Demo
          </button>
          <button onClick={resetAll} disabled={!anyStepVisible && !leftVisible} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border border-[var(--brand-slate)] bg-white text-[var(--brand-navy)] hover:bg-[var(--brand-slate)] transition-colors disabled:opacity-40">
            <RotateCcw size={13} />Reset
          </button>
        </div>
      </div>

      {/* ── Three panels ── */}
      <div className="grid gap-4" style={{ gridTemplateColumns: "1fr 1fr 1fr", height: "calc(100vh - 230px)", minHeight: 480 }}>
        {/* Left: Incoming Application */}
        <PanelShell title="Incoming Application">
          {!leftVisible ? <div className="h-full flex items-center justify-center text-sm text-[var(--brand-muted)]">Waiting for application…</div> : (
            <div className="rounded-xl border-2 p-4 card-enter" style={{ borderColor: "var(--brand-coral)", background: "#fff9f7" }}>
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold text-white" style={{ background: "var(--brand-coral)" }}>● NEW</span>
                {scenario.sourceEmail && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">
                    <Mail size={10} />Source: Email
                  </span>
                )}
                <span className="text-xs text-[var(--brand-muted)]">Just received</span>
              </div>
              {[
                { label: "From", value: scenario.from },
                { label: "Business name", value: scenario.businessName },
                { label: "Owner name", value: scenario.ownerName },
                { label: "Location", value: scenario.location },
                { label: "Monthly revenue", value: scenario.monthlyRevenue },
                { label: "Loan requested", value: scenario.loanRequested },
                { label: "Time in business", value: scenario.timeInBusiness },
                { label: "Loan purpose", value: scenario.loanPurpose },
                { label: "Existing debt", value: scenario.existingDebt },
                { label: "Credit score", value: scenario.creditScore },
              ].map((row) => (
                <div key={row.label} className="flex gap-3 py-1.5 border-b border-[var(--brand-slate)] last:border-0">
                  <span className="text-xs text-[var(--brand-muted)] w-28 shrink-0 pt-0.5 leading-snug">{row.label}</span>
                  <span className="text-sm font-medium text-[var(--brand-navy)] leading-snug">{row.value}</span>
                </div>
              ))}
            </div>
          )}
        </PanelShell>

        {/* Middle: Agent Activity */}
        <PanelShell title="Agent Activity">
          {!anyStepVisible ? <div className="h-full flex items-center justify-center text-sm text-[var(--brand-muted)]">Click Run Demo or submit a live application</div> : (
            <div className="flex flex-col gap-4">
              {[
                { label: "Application received", subtitle: startTimestamp ? `Today at ${startTimestamp}` : "" },
                { label: "Pre-filter check", subtitle: "No spam · No duplicate · New thread" },
                { label: "Eligibility check", subtitle: "" },
                { label: "Extracting fields with AI", subtitle: "" },
                { label: "Running risk engine", subtitle: scenario.riskEngineHint ?? "" },
                { label: "Writing to CRM", subtitle: recordId ? `Record created · ${recordId}` : "" },
                { label: "Bethany call queued", subtitle: "Voice agent scheduled · ETA < 1 hour" },
              ].map((stepDef, i) => {
                const status = steps[i];
                if (status === "hidden") return null;
                return (
                  <div key={i} className="flex gap-3 card-enter">
                    <div className="mt-0.5"><StepIcon status={status} /></div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[var(--brand-navy)]">{stepDef.label}</div>
                      {stepDef.subtitle && <div className="text-xs text-[var(--brand-muted)] mt-0.5">{stepDef.subtitle}</div>}
                      {i === 2 && visibleSubChecks > 0 && (
                        <ul className="mt-2 flex flex-col gap-1.5">
                          {scenario.eligibilitySubChecks.slice(0, visibleSubChecks).map((check, ci) => (
                            <li key={ci} className="flex items-center gap-1.5 text-xs card-enter">
                              <span className={check.status === "pass" ? "text-emerald-500 font-bold" : check.status === "warn" ? "text-amber-500 font-bold" : "text-red-500 font-bold"}>
                                {check.status === "pass" ? "✓" : check.status === "warn" ? "⚠" : "✗"}
                              </span>
                              <span className={check.status === "warn" ? "text-amber-700" : check.status === "fail" ? "text-red-700" : "text-[var(--brand-muted)]"}>{check.text}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                );
              })}
              {hasDone && <div className="mt-2 text-xs text-[var(--brand-muted)] border-t border-[var(--brand-slate)] pt-3">✓ Triage complete · {new Date().toLocaleTimeString()}</div>}
            </div>
          )}
        </PanelShell>

        {/* Right: Extracted Data */}
        <PanelShell title="Extracted Data">
          {visibleFields === 0 && !scoreVisible ? <div className="h-full flex items-center justify-center text-sm text-[var(--brand-muted)]">Awaiting field extraction…</div> : (
            <div className="flex flex-col gap-5">
              {visibleFields > 0 && (
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--brand-muted)] mb-2">Field Extraction</div>
                  <div className="flex flex-col gap-2">
                    {scenario.fields.slice(0, visibleFields).map((field, fi) => (
                      <div key={fi} className="flex items-center gap-2 card-enter">
                        <span className="text-xs text-[var(--brand-muted)] w-28 shrink-0 leading-snug">{field.label}</span>
                        <span className={`text-xs flex-1 font-medium leading-snug ${field.value === null ? "text-[var(--brand-muted)] italic" : "text-[var(--brand-navy)]"}`}>
                          {field.value ?? "— not provided"}
                        </span>
                        <ConfidenceBar confidence={field.confidence} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {scoreVisible && (
                <div className="card-enter">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--brand-muted)] mb-3">Risk Assessment</div>
                  {scenario.riskScore !== null ? (
                    <div className="flex items-end gap-2 mb-1">
                      <span className="font-display text-5xl font-bold text-[var(--brand-navy)] tabular-nums leading-none">{riskScore}</span>
                      <span className="text-sm text-[var(--brand-muted)] pb-1">/ 100 · Tier <span className="font-semibold text-[var(--brand-navy)]">{scenario.riskTier}</span></span>
                    </div>
                  ) : (
                    <div className="text-sm text-[var(--brand-muted)] italic mb-4">Risk score: cannot compute</div>
                  )}

                  {/* Score breakdown */}
                  {breakdownVisible && scenario.scoreBreakdown && (
                    <ScoreBreakdownCard breakdown={scenario.scoreBreakdown} />
                  )}

                  {badgeVisible && (
                    <div className="flex flex-col items-center gap-3 card-enter mt-4">
                      <div className="px-6 py-3 rounded-2xl font-display text-2xl font-bold tracking-wide" style={badgeStyle}>
                        {scenario.recommendation === "NEEDS_INFO" ? "NEEDS INFO" : scenario.recommendation}
                      </div>
                      {outcomeCardVisible && (
                        <div className="w-full card-enter">
                          {scenario.recommendation === "ADVANCE" && (
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                              <div className="text-sm font-semibold text-emerald-800 mb-1.5">CRM record created</div>
                              <div className="text-xs text-emerald-700 space-y-1">
                                <div>Stage: Application Review</div>
                                <div>Next action: <span className="font-medium">{liveRiskHint ?? scenario.crmNextAction}</span></div>
                                <div>Assigned to: Loan Officer</div>
                              </div>
                            </div>
                          )}
                          {scenario.recommendation === "DECLINE" && (
                            <div className="rounded-xl border border-red-200 bg-red-50 p-3">
                              <div className="text-sm font-semibold text-red-800 mb-1.5">Bethany call queued</div>
                              <div className="text-xs text-red-700 space-y-1">
                                <div>Voice agent will contact applicant within 1 hour</div>
                                <div className="font-medium mt-1">Briefed with:</div>
                                <div>{scenario.bethanyBriefing}</div>
                              </div>
                            </div>
                          )}
                          {scenario.recommendation === "NEEDS_INFO" && (
                            <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3">
                              <div className="text-sm font-semibold text-indigo-800 mb-1.5">Follow-up email generated</div>
                              <div className="text-xs text-indigo-700 space-y-1">
                                <div>Requesting: <span className="font-medium">{scenario.missingFieldsList?.join(" · ")}</span></div>
                                <div>Sent to: {scenario.applicantEmail}</div>
                              </div>
                            </div>
                          )}
                          {scenario.recommendation === "HOLD" && (
                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                              <div className="text-sm font-semibold text-amber-800 mb-1.5">Application on hold</div>
                              <div className="text-xs text-amber-700">{liveRiskHint ?? scenario.bethanyBriefing ?? "Queue manual review and follow-up."}</div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </PanelShell>
      </div>

      {/* ── Try It Yourself ── */}
      <div className="rounded-2xl border border-[var(--brand-slate)] bg-white p-6">
        <h2 className="font-display text-xl font-bold text-[var(--brand-navy)] mb-4">Try It Yourself — Submit a live application.</h2>

        {/* Tabs */}
        <div className="flex gap-2 mb-5">
          {(["form", "email"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setTryItTab(tab)}
              className={`h-8 px-4 rounded-full text-xs font-semibold transition-colors border ${
                tryItTab === tab
                  ? "text-white border-transparent"
                  : "bg-white text-[var(--brand-muted)] border-[var(--brand-slate)] hover:bg-[var(--brand-slate)]"
              }`}
              style={tryItTab === tab ? { background: "var(--brand-coral)", borderColor: "var(--brand-coral)" } : {}}
            >
              {tab === "form" ? "Form" : "Email"}
            </button>
          ))}
        </div>

        {/* ── Form tab ── */}
        {tryItTab === "form" && (
          <form onSubmit={(e) => void handleLiveSubmit(e)} className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1.5">Owner name</label>
              <input required value={ownerName} onChange={(e) => setOwnerName(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-[var(--brand-slate)] bg-white text-sm text-[var(--brand-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-coral)]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1.5">Business name</label>
              <input required value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-[var(--brand-slate)] bg-white text-sm text-[var(--brand-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-coral)]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1.5">Email address</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-[var(--brand-slate)] bg-white text-sm text-[var(--brand-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-coral)]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1.5">Monthly revenue in dollars</label>
              <input required type="number" min={0} value={monthlyRevenue} onChange={(e) => setMonthlyRevenue(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-[var(--brand-slate)] bg-white text-sm text-[var(--brand-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-coral)]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1.5">Loan amount requested in dollars</label>
              <input required type="number" min={0} value={loanAmount} onChange={(e) => setLoanAmount(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-[var(--brand-slate)] bg-white text-sm text-[var(--brand-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-coral)]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1.5">Time in business in months</label>
              <input required type="number" min={0} value={timeInBusinessMonths} onChange={(e) => setTimeInBusinessMonths(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-[var(--brand-slate)] bg-white text-sm text-[var(--brand-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-coral)]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1.5">Existing debt in dollars</label>
              <input type="number" min={0} value={existingDebt} onChange={(e) => setExistingDebt(e.target.value)} placeholder="0 if none" className="w-full px-3 py-2.5 rounded-xl border border-[var(--brand-slate)] bg-white text-sm text-[var(--brand-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-coral)]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1.5">Credit score</label>
              <input required type="number" min={300} max={850} value={creditScore} onChange={(e) => setCreditScore(e.target.value)} placeholder="e.g. 680" className="w-full px-3 py-2.5 rounded-xl border border-[var(--brand-slate)] bg-white text-sm text-[var(--brand-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-coral)]" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1.5">Loan purpose</label>
              <input value={loanPurpose} onChange={(e) => setLoanPurpose(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-[var(--brand-slate)] bg-white text-sm text-[var(--brand-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-coral)]" />
            </div>
            <div className="col-span-2 flex items-center gap-3 flex-wrap">
              <button type="submit" disabled={formLoading} className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity disabled:opacity-60" style={{ background: "var(--brand-coral)" }}>
                {formLoading ? <><Loader2 size={13} className="animate-spin" />Processing…</> : "Submit Live Application"}
              </button>
              <button
                type="button"
                onClick={handleClearForm}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                  isLiveResult
                    ? "border-[var(--brand-coral)] text-[var(--brand-coral)] bg-[rgba(255,107,74,0.06)] hover:bg-[rgba(255,107,74,0.12)]"
                    : "border-[var(--brand-slate)] text-[var(--brand-muted)] bg-white hover:bg-[var(--brand-slate)]"
                }`}
              >
                <X size={13} />Clear
                {isLiveResult && <span className="ml-1 text-[10px] font-normal opacity-70">· Submit another</span>}
              </button>
              {formError && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">{formError}</div>}
            </div>
          </form>
        )}

        {/* ── Email tab ── */}
        {tryItTab === "email" && (
          <div className="flex flex-col gap-4">
            <textarea
              rows={8}
              value={emailText}
              onChange={(e) => setEmailText(e.target.value)}
              placeholder="Paste an email from a loan applicant here, or click Generate Random Email below..."
              className="w-full px-4 py-3 rounded-xl border border-[var(--brand-slate)] bg-white text-sm text-[var(--brand-navy)] resize-y focus:outline-none focus:ring-2 focus:ring-[var(--brand-coral)] leading-relaxed"
              style={{ minHeight: "180px" }}
            />
            <div className="flex items-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => void handleGenerateEmail()}
                disabled={generateLoading}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-[var(--brand-slate)] bg-white text-[var(--brand-navy)] hover:bg-[var(--brand-slate)] transition-colors disabled:opacity-60"
              >
                {generateLoading
                  ? <><Loader2 size={13} className="animate-spin" />Generating…</>
                  : <><RefreshCw size={13} />Generate random email</>}
              </button>
              <button
                type="button"
                onClick={() => void handleEmailSubmit()}
                disabled={emailLoading}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity disabled:opacity-60"
                style={{ background: "var(--brand-coral)" }}
              >
                {emailLoading
                  ? <><Loader2 size={13} className="animate-spin" />Processing…</>
                  : "Submit Email"}
              </button>
              <button
                type="button"
                onClick={handleClearEmail}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                  isLiveResult && scenario.sourceEmail
                    ? "border-[var(--brand-coral)] text-[var(--brand-coral)] bg-[rgba(255,107,74,0.06)] hover:bg-[rgba(255,107,74,0.12)]"
                    : "border-[var(--brand-slate)] text-[var(--brand-muted)] bg-white hover:bg-[var(--brand-slate)]"
                }`}
              >
                <X size={13} />Clear
                {isLiveResult && scenario.sourceEmail && <span className="ml-1 text-[10px] font-normal opacity-70">· Submit another</span>}
              </button>
            </div>
            {generateError && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">{generateError}</div>}
            {emailError && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">{emailError}</div>}
          </div>
        )}
      </div>
    </div>
  );
}
