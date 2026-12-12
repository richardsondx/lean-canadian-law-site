import type { Metadata } from "next";
import ShowcaseView from "@/components/views/ShowcaseView";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = pageMeta("/showcase", "Showcase · Lean Canadian Law", "Civic projects built on this project's data and its generator tool: the featured project, every listed project, and how to submit one of yours.");
export default function Page() { return <ShowcaseView />; }
