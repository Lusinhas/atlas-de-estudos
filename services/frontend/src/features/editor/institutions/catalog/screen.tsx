import { useRevalidator } from "react-router";
import { Section } from "@/ui";
import type { DeskItem } from "../../access";
import { InstitutionRows } from "../../ledger";
import { CreateBoard } from "./create";

export function InstitutionDesk({ rows }: { rows: DeskItem[] }) {
  const catalog = useRevalidator();

  return (
    <Section title="Instituições cadastradas">
      <CreateBoard
        created={() => {
          void catalog.revalidate();
        }}
      />
      {rows.length ? (
        <InstitutionRows rows={rows} />
      ) : (
        <p>Nenhuma instituição cadastrada.</p>
      )}
    </Section>
  );
}
