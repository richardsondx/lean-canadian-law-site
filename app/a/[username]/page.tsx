import { notFound } from "next/navigation";
import { boardEntries } from "@/lib/data";
import ProfileView from "@/components/views/ProfileView";
export function generateStaticParams() { return boardEntries.map(e => ({ username: e.github })); }
export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  if (!boardEntries.find(x => x.github === username)) notFound();
  return <ProfileView username={username} />;
}
