import type { Metadata } from "next";
import JurisdictionsView from "@/components/views/JurisdictionsView";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = pageMeta("/jurisdictions", "Provinces and territories · Lean Canadian Law", "All fourteen jurisdictions: the federal build, the ten provinces, and the three territories. Three builds are done, British Columbia is in progress, and ten have not started.");
export default function Page() { return <JurisdictionsView />; }
