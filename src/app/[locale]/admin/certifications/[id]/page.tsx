import { ComplianceEditPage } from "@/features/compliance/pages";

export default async function EditCertificationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ComplianceEditPage kind="certification" id={id} />;
}
