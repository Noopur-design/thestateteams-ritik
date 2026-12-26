import { PaperPrint } from "@/components/admin/office/PaperPrint";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <PaperPrint id={(await params).id} />;
}
