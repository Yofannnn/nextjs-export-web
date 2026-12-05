import { ComplianceEditPage } from "@/features/compliance/pages";

export default async function EditDocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ComplianceEditPage kind="document" id={id} />;
}
