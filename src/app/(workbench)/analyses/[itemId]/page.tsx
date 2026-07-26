import { redirect } from "next/navigation";

export default async function AnalysisDetail({ params }: { params: Promise<{ itemId: string }> }) {
  const { itemId } = await params;
  redirect(`/queue?item=${encodeURIComponent(itemId)}`);
}
