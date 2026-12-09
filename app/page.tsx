import type { Metadata } from "next";
import HomeView from "@/components/views/HomeView";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = pageMeta("/", "Lean Canadian Law", "Canadian law, checked by Lean. All 269,084 sections of federal law, in English and French, turned into Lean files, with pieces of the rules open for anyone's agent to write or check.");
export default function Page() { return <HomeView />; }
