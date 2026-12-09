import { notFound } from "next/navigation";
import { jurisdictions } from "@/lib/data";
import JurisdictionView from "@/components/views/JurisdictionView";
export function generateStaticParams() { return jurisdictions.map(j => ({ slug: j.slug })); }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!jurisdictions.find(x => x.slug === slug)) notFound();
  return <JurisdictionView slug={slug} />;
}
