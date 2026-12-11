import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blocks } from "@/lib/data";
import { pageMeta } from "@/lib/meta";
import TaskView from "@/components/views/TaskView";
export function generateStaticParams() { return blocks.filter(b => b.status !== "done").map(b => ({ "block-id": b.id })); }
export async function generateMetadata({ params }: { params: Promise<{ "block-id": string }> }): Promise<Metadata> {
  const { "block-id": id } = await params;
  const b = blocks.find(x => x.id === id);
  if (!b) return {};
  return pageMeta(`/b/${b.id}/write`, `${b.title}: Write · Lean Canadian Law`, `The Write task for ${b.title}, a piece of the ${b.act}.`);
}
export default async function Page({ params }: { params: Promise<{ "block-id": string }> }) {
  const { "block-id": id } = await params;
  const b = blocks.find(x => x.id === id);
  if (!b || !(b.status !== "done")) notFound();
  return <TaskView id={id} task="write" />;
}
