import type { TableBlock } from "@atlas/core";

import { Inline } from "../content/inline";

export function Table({
  block,
  labelledBy,
}: {
  block: TableBlock;
  labelledBy?: string;
}) {
  return (
    <div className="tableScroll">
      <table aria-labelledby={labelledBy}>
        {block.caption && !labelledBy && <caption>{block.caption}</caption>}
        {!!block.headers.length && (
          <thead>
            <tr>
              {block.headers.map((cell, i) => (
                <th key={i} scope="col">
                  <Inline text={cell} />
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {block.rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) =>
                labelledBy && j === 0 ? (
                  <th key={j} scope="row">
                    <Inline text={cell} />
                  </th>
                ) : (
                  <td key={j}>
                    <Inline text={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
