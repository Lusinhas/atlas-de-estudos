import { type ContentBlock, plainTextFromMarkup } from "@atlas/core";
import { useId } from "react";

import { Inline } from "@/ui/material";
import { Table } from "@/ui/material/media";
import { Credits } from "../citations";
import type { Section } from "../prompt/sections";
import { keyed } from "./blocks";

type Source = Extract<ContentBlock, { type: "source" }>;

export function tableOf(part: Section) {
  const [block, ...rest] = part.blocks;

  if (block?.type === "table" && rest.every((b): b is Source => b.type === "source")) {
    return { block, credits: rest };
  }
}

export function TableSheets({ sheets }: { sheets: Section[] }) {
  const label = useId();
  const title = sheets[0]?.title ?? "";

  return (
    <section className="promptTables" aria-labelledby={label}>
      <h3 id={label}>
        <Inline text={title} />
      </h3>
      {keyed(sheets, (s) => s.anchor ?? JSON.stringify(s.blocks[0])).map(
        ({ key, item }) => (
          <TableSheet key={key} part={item} groupLabel={label} />
        ),
      )}
    </section>
  );
}

function TableSheet({ part, groupLabel }: { part: Section; groupLabel: string }) {
  const id = useId();
  const content = tableOf(part);

  if (!content) {
    return null;
  }

  const { block, credits } = content;
  const caption = block.caption;
  const distinct =
    caption &&
    plainTextFromMarkup(caption).trim().toLowerCase() !==
      plainTextFromMarkup(part.title).trim().toLowerCase();
  const numeric =
    block.headers.length === 2 &&
    block.rows.every((row) =>
      /^\s*[+\-−]?\d[\d\s.,]*(?:\s*%)?\s*$/u.test(row[1] ?? ""),
    );

  const years = numeric && block.headers[0]?.trim().toLowerCase() === "ano";
  const split = numeric && !years && block.rows.length >= 8;
  const middle = Math.ceil(block.rows.length / 2);
  const groups = split
    ? [block.rows.slice(0, middle), block.rows.slice(middle)]
    : [block.rows];

  return (
    <figure
      className="promptTable"
      id={part.anchor}
      data-numeric={numeric || undefined}
      data-years={(years && block.rows.length <= 5) || undefined}
    >
      {distinct && (
        <figcaption id={id} className="promptTableTitle">
          <Inline text={caption} />
        </figcaption>
      )}
      <div className="promptTableBody" data-split={split || undefined}>
        {keyed(groups, (rows) => JSON.stringify(rows[0])).map(({ item: rows, key }) => (
          <Table
            key={key}
            block={{ ...block, rows }}
            labelledBy={distinct ? id : groupLabel}
          />
        ))}
      </div>
      {credits.length > 0 && (
        <div className="promptTableSources">
          <Credits blocks={credits} compact />
        </div>
      )}
    </figure>
  );
}
