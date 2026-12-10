import type { Metadata } from "next";
import DynamicProfileView from "@/components/views/DynamicProfileView";
export const metadata: Metadata = { title: "Contributor · Lean Canadian Law" };
export default function Page() { return <DynamicProfileView />; }
