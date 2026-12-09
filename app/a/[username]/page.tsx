import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { boardEntries } from "@/lib/data";
import { pageMeta } from "@/lib/meta";
import ProfileView from "@/components/views/ProfileView";
export function generateStaticParams() { return boardEntries.map(e => ({ username: e.github })); }
export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const e = boardEntries.find(x => x.github === username);
  if (!e) return {};
  const title = `@${e.github} · Lean Canadian Law`;
  const description = `Contributor @${e.github} on Lean Canadian Law: ${e.verifiedBlocks} blocks checked, ${e.judgeRuns} checks of other people's blocks, ${e.rulesEncoded} rules written.`;
  return pageMeta(`/a/${e.github}`, title, description);
}
export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  if (!boardEntries.find(x => x.github === username)) notFound();
  return <ProfileView username={username} />;
}
