import type { ReactNode } from "react";
import { PageHeader } from "~/ui/elements";
import { Facts } from "./rows";

interface OpeningProps {
  title: string;
  description: string;
  image?: string;
  area: "study" | "training";
  eyebrow: string;
  facts?: string[];
  cover?: boolean;
  children?: ReactNode;
}

export function Banner({ facts = [], children, ...heading }: OpeningProps) {
  return (
    <PageHeader {...heading}>
      {!!facts.length && <Facts items={facts} />}
      {children && <div className="actions">{children}</div>}
    </PageHeader>
  );
}
