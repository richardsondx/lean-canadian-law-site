import type { Metadata } from "next";
import ChangelogView from "@/components/views/ChangelogView";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = pageMeta("/changelog", "Changelog · Lean Canadian Law", "Every change to the law data, the rules, and how this project is run, in date order, generated from the changelog in the repository.");
export default function Page() { return <ChangelogView />; }
