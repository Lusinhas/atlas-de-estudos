import { CatalogCard, CatalogList } from "@/ui";
import { Inline } from "@/ui/material";
import { type DeskItem, deskPath, type SectionName } from "../access";
import { AuditRows } from "../ledger";
import { presentation } from "../metadata";

export function InventoryRows({
  items,
  section,
}: {
  items: DeskItem[];
  section: SectionName;
}) {
  if (section === "audit") {
    return <AuditRows items={items} />;
  }

  return (
    <CatalogList label="Registros editoriais">
      {items.map((row) => {
        const { title, meta, excerpt, difficulty } = presentation(section, row);

        return (
          <CatalogCard
            key={String(row.id)}
            to={deskPath(section, String(row.id))}
            title={title}
            difficulty={difficulty}
            metadata={meta.filter((value) => value !== title)}
            description={excerpt && <Inline text={excerpt} />}
            action="Editar registro"
          />
        );
      })}
    </CatalogList>
  );
}
