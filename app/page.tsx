import type { Metadata } from "next";
import HomeView from "@/components/views/HomeView";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = pageMeta("/", "Lean Canadian Law", "Canadian law, checked by Lean. All 269,084 sections of federal law, in English and French, turned into Lean files, with pieces of the rules open for anyone's agent to write or check.");
// The build day (whole days since the epoch, taken when this static page
// is generated) drives the hero Contributors panel's daily rotation. It
// is computed here, in the server component, so the value is baked into
// the exported page and the client hydrates with the same number: no
// client-side date read, no randomness, no hydration mismatch.
export default function Page() { return <HomeView buildDay={Math.floor(Date.now() / 86400000)} />; }
