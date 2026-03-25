import SimulateForm from "@/components/simulate/SimulateForm";
import MayaVoiceButton from "@/components/MayaVoiceButtonClient";

export default function SimulatePage() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Simulate a Declined Applicant
          </h1>
        </div>
        <div className="shrink-0 flex flex-col items-start sm:items-end gap-1">
          <p className="text-xs font-semibold text-[var(--brand-muted)]">Quick voice qualify</p>
          <MayaVoiceButton />
        </div>
      </div>
      <div className="mt-8">
        <SimulateForm />
      </div>
    </div>
  );
}

