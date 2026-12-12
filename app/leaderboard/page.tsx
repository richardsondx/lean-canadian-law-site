"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// The leaderboard page moved: it is now one section of the
// Contributors page. Old links land here and are sent on.
export default function Page() {
  const router = useRouter();
  useEffect(() => { router.replace("/contributors"); }, [router]);
  return (
    <div className="wrap"><section className="block">
      <h1>This page moved.</h1>
      <p className="lead">The leaderboard is now one section of the <Link href="/contributors">Contributors page</Link>.</p>
    </section></div>
  );
}
