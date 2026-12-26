import { PaperPage } from "@/components/admin/office/PaperPage";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <PaperPage kind="quote" id={(await params).id} />;
}
