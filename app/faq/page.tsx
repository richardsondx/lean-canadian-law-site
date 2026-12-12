import type { Metadata } from "next";
import FaqView from "@/components/views/FaqView";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = pageMeta("/faq", "FAQ · Lean Canadian Law", "Plain answers: what the stages of a rules block mean, what the four layers are, how claiming and points work, and what the grandfather clause is.");
export default function Page() { return <FaqView />; }
