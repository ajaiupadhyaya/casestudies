import { notFound } from "next/navigation";
import { CaseStudyPage } from "@/components/cases/CaseStudyPage";
import { MarketMakingCase } from "@/components/market-making/MarketMakingCase";
import { StatArbCase } from "@/components/stat-arb/StatArbCase";
import { CASE_STUDIES, getCaseBySlug } from "@/lib/cases";

export function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getCaseBySlug(slug);
  if (!study) return { title: "Case not found" };
  return {
    title: `${study.shortTitle} — Quant Portfolio`,
    description: study.objective,
  };
}

export default async function CasePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getCaseBySlug(slug);
  if (!study) notFound();
  if (slug === "market-making") return <MarketMakingCase />;
  if (slug === "stat-arb") return <StatArbCase />;
  return <CaseStudyPage study={study} />;
}
