import type { ParagraphBlock, TableBlock } from "@atlas/core";
import { useId } from "react";

import { Inline } from "@/ui/material";
import { Table } from "@/ui/material/media";

export function Comparison({
  table,
  intro,
  heading,
}: {
  table: TableBlock;
  intro?: ParagraphBlock;
  heading?: { id: string; text: string };
}) {
  const title = useId();
  const repeated =
    heading && comparable(heading.text) === comparable(table.caption ?? "");

  return (
    <section className="lessonComparison" data-labelled={repeated || undefined}>
      {!repeated && (
        <h4 id={title}>
          <Inline text={table.caption ?? ""} />
        </h4>
      )}
      {intro && (
        <p>
          <Inline text={intro.text} />
        </p>
      )}
      <Table block={table} labelledBy={repeated ? heading.id : title} />
    </section>
  );
}

function comparable(text: string) {
  return text.trim().normalize("NFC").replace(/\s+/gu, " ");
}
