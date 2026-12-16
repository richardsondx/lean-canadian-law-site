import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MeaningTaskView from "@/components/views/MeaningTaskView";
import { blocks } from "@/lib/data";
import { pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ "block-id": string }> };

export function generateStaticParams() {
  return blocks.map(block => ({ "block-id": block.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { "block-id": id } = await params;
  const block = blocks.find(entry => entry.id === id);
  if (!block) return {};
  return pageMeta(
    `/b/${id}/meaning`,
    `${block.title}: Meaning · Lean Canadian Law`,
    `The Meaning task for ${block.title}, a piece of the ${block.act}.`,
  );
}

export default async function Page({ params }: Props) {
  const { "block-id": id } = await params;
  if (!blocks.some(block => block.id === id)) notFound();
  return <MeaningTaskView id={id} />;
}
