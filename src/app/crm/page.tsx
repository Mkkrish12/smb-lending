import { CRM_SEED_LEADS } from "@/lib/crm-seed";
import CRMClient from "./CRMClient";

export default function CRMPage() {
  // Seed data provides a fully populated demo.
  // Replace with a Supabase query + CRM join when the schema is extended.
  return <CRMClient leads={CRM_SEED_LEADS} />;
}
