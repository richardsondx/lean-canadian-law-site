import RegionalLibrary from "@/components/RegionalLibrary";
export const metadata = { title: "Law Library · provincial" };
export default function Page() {
  return <RegionalLibrary municipal={false} />;
}
