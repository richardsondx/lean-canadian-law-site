import { pageMeta } from "@/lib/meta";
import ContributorGuide from "@/components/views/ContributorGuide";

export const metadata = pageMeta("/contribute/guide", "Contributor guide · Lean Canadian Law", "Review queues, contribution tracks and reference links.");
export default function Page() {
  return <ContributorGuide />;
}
