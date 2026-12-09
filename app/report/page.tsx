import type { Metadata } from "next";
import ReportView from "@/components/views/ReportView";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = pageMeta("/report", "Report a flaw · Lean Canadian Law", "Found something wrong in the data or the rules? Prove it with your agent, and the proof is your contribution. A confirmed finding becomes a fix the reporter gets first claim on.");
export default function Page() { return <ReportView />; }
