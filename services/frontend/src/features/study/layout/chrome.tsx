import type { ReactNode } from "react";
import { PageHeader } from "~/ui/elements";
import type { Model } from "~/ui/scene";
import { Facts } from "./rows";

interface OpeningProps {
  title: string;
  description: string;
  icon?: Model;
  image?: string;
  art?: ReactNode;
  badge?: ReactNode;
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
