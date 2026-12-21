import { SpmbPortalApp } from '@/components/spmb/spmb-app-router';

export default function ApplicantShow({
    applicant,
}: {
    applicant?: { id: number };
}) {
    const id = applicant?.id ?? 1;
    return <SpmbPortalApp initialPath={`/admin/applicants/${id}`} />;
}
