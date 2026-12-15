import { pageMeta } from "@/lib/meta";
import ChecksView from "@/components/views/ChecksView";

export const metadata = pageMeta("/checks", "Run a check · Lean Canadian Law", "Find completed rule blocks for your agent to check.");
export default function Page() {
  return <ChecksView />;
}
