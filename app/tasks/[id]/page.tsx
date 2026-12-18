import { allTasks } from "@/lib/regional-tasks";
import TaskPage from "@/components/TaskPage";
export function generateStaticParams() {
  return allTasks(false).map(({ id }) => ({ id }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <TaskPage id={(await params).id} />;
}
