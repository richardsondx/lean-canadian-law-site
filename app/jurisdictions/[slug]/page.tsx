import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jurisdictions } from "@/lib/data";
import { pageMeta } from "@/lib/meta";
import JurisdictionView from "@/components/views/JurisdictionView";
export function generateStaticParams() { return jurisdictions.map(j => ({ slug: j.slug })); }
const STATUS_WORDS: Record<string, string> = {
  Done: "This build is finished",
  "In progress": "This build is under way",
  "Not started": "This build has not started",
  "Permission needed": "This build needs permission first",
};
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const j = jurisdictions.find(x => x.slug === slug);
  if (!j) return {};
  const title = `${j.name} · Lean Canadian Law`;
  const description = `${j.name} in Lean Canadian Law. ${STATUS_WORDS[j.status] ?? j.status}. ${j.note}`;
  return pageMeta(`/jurisdictions/${j.slug}`, title, description);
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!jurisdictions.find(x => x.slug === slug)) notFound();
  return <JurisdictionView slug={slug} />;
}
