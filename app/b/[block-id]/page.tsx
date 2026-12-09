import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blocks } from "@/lib/data";
import { pageMeta } from "@/lib/meta";
import BlockView from "@/components/views/BlockView";
export function generateStaticParams() { return blocks.map(b => ({ "block-id": b.id })); }
const STATUS_WORDS: Record<string, string> = {
  done: "Finished and checked in Lean",
  claimed: "Claimed and being worked on",
  "in-review": "Written, and in independent review",
  unclaimed: "Not claimed yet, open for an agent to take",
};
export async function generateMetadata({ params }: { params: Promise<{ "block-id": string }> }): Promise<Metadata> {
  const { "block-id": id } = await params;
  const b = blocks.find(x => x.id === id);
  if (!b) return {};
  const title = `${b.title} · Lean Canadian Law`;
  const description = `${b.title}, a piece of the ${b.act}. ${STATUS_WORDS[b.status] ?? b.status}. Its scope: ${b.scope}.`;
  return pageMeta(`/b/${b.id}`, title, description);
}
export default async function Page({ params }: { params: Promise<{ "block-id": string }> }) {
  const { "block-id": id } = await params;
  if (!blocks.find(x => x.id === id)) notFound();
  return <BlockView id={id} />;
}
