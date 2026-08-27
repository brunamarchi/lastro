import { notFound } from "next/navigation";

import { CandidateHeader } from "@/components/CandidateHeader";
import { ProfileTabs } from "@/components/ProfileTabs";
import { MOCK_CANDIDATES } from "@/data/mock/candidates";
import { repository } from "@/data/repository";

export function generateStaticParams() {
  return MOCK_CANDIDATES.map((candidate) => ({ id: candidate.id }));
}

interface CandidateLayoutProps {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}

export default async function CandidateLayout({ children, params }: CandidateLayoutProps) {
  const { id } = await params;
  const candidate = await repository.getCandidate(id);
  if (!candidate) notFound();

  return (
    <div>
      <CandidateHeader candidate={candidate} />
      <ProfileTabs candidateId={candidate.id} />
      {children}
    </div>
  );
}
