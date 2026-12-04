import { notFound } from "next/navigation";
import WorkDetail from "@/components/atlas/WorkDetail";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let documentId: string;
  try {
    documentId = decodeURIComponent(id);
  } catch {
    notFound();
  }
  return <WorkDetail id={documentId} />;
}
