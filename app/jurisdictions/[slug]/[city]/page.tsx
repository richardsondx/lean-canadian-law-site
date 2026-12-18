import Building from "@/components/Building";
import { cities } from "@/lib/building.mjs";
export function generateStaticParams() {
  return Object.entries(cities).map(([city, slug]) => ({ city, slug }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ city: string; slug: string }>;
}) {
  return <Building city={(await params).city} />;
}
