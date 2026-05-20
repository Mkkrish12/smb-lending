import SimulationClient from "@/components/simulation/SimulationClient";

export const metadata = {
  title: "AI Triage Simulation — Lemuria",
  description: "Live walkthrough of AI-powered SMB loan triage.",
};

export default function SimulationPage() {
  return <SimulationClient />;
}
