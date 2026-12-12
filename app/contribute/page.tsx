import type { Metadata } from "next";
import ContributeView from "@/components/views/ContributeView";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = pageMeta("/contribute", "Contribute · Lean Canadian Law", "Every piece of rules work in one list: which pieces are done, which are claimed, and which are still open, plus the queue of finished pieces waiting for an independent judge.");
export default function Page() { return <ContributeView />; }
