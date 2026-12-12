import type { Metadata } from "next";
import FindingsView from "@/components/views/FindingsView";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = pageMeta("/findings", "Findings · Lean Canadian Law", "Every flaw reported against this project's data and rules, with the sample and counts behind it, and where it stands: filed, in independent review, confirmed, or fixed.");
export default function Page() { return <FindingsView />; }
