import { sectionMeta } from "@/lib/meta";
export const metadata = sectionMeta("faq");
import FaqView from "@/components/views/FaqView";
export default function Page() { return <FaqView />; }
