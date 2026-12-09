import { notFound } from "next/navigation";
import { blocks } from "@/lib/data";
import BlockView from "@/components/views/BlockView";
export function generateStaticParams() { return blocks.map(b => ({ "block-id": b.id })); }
export default async function Page({ params }: { params: Promise<{ "block-id": string }> }) {
  const { "block-id": id } = await params;
  if (!blocks.find(x => x.id === id)) notFound();
  return <BlockView id={id} />;
}
