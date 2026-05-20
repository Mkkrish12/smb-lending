import { listCRMLeadsFromDb } from "@/lib/crmData";
import CRMClient from "./CRMClient";

export default async function CRMPage() {
  const leads = await listCRMLeadsFromDb();
  return <CRMClient leads={leads} />;
}
