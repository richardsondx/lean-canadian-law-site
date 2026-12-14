import { blocks } from "@/lib/data";
import { redirect } from "next/navigation";

export function generateStaticParams() {
  return blocks.map(b => ({ "block-id": b.id }));
}

// Keep existing bookmarks working on static hosts without Netlify redirects.
export default async function Page({ params }: { params: Promise<{ "block-id": string }> }) {
  const { "block-id": id } = await params;
  redirect(`/b/${id}/#agent`);
}
