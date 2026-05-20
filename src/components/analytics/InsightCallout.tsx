import * as React from "react";

type Props = {
  icon: string;
  text: React.ReactNode;
  index?: number;
};

export default function InsightCallout({ icon, text, index = 0 }: Props) {
  return (
    <div
      className="card-enter w-full rounded-2xl bg-white/80 border border-[var(--brand-slate)] pl-5 pr-6 py-4 flex items-start gap-4 shadow-[0_2px_8px_rgba(15,31,61,0.04)]"
      style={{
        borderLeft: "4px solid var(--brand-coral)",
        "--i": index,
      } as React.CSSProperties}
    >
      <span className="text-xl leading-none mt-0.5 shrink-0">{icon}</span>
      <p className="text-sm text-[var(--brand-navy)] leading-relaxed">{text}</p>
    </div>
  );
}
