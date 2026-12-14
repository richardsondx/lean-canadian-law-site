import { sectionMeta } from "@/lib/meta";
import Projects from "./Projects";
export const metadata = sectionMeta("github");
export default function Page() {
  return <Projects />;
}
