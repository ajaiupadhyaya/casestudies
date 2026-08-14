export type CasePillar = "microstructure" | "research" | "risk" | "derivatives";

export type CaseStatus = "not_started" | "in_progress" | "complete";

export type CaseSectionId =
  | "overview"
  | "methodology"
  | "parameters"
  | "models"
  | "validation"
  | "writeup"
  | "limitations";

export interface CaseSection {
  id: CaseSectionId;
  title: string;
  description: string;
}

export interface CaseStudy {
  slug: string;
  number: number;
  title: string;
  shortTitle: string;
  pillar: CasePillar;
  status: CaseStatus;
  context: string;
  objective: string;
  inScope: string[];
  interactiveParams: string[];
  deliverables: string[];
  validationStandard: string;
  writeupQuestions: string[];
  limitationsPrompts: string[];
  sections: CaseSection[];
}
