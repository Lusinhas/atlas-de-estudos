import { array, object, text } from "../data";
import type { Props } from "./blocks";
import { fragments, inline } from "./inline";

export function Table({ value }: Props) {
  const { caption, headers, rows } = object(value);

  return (
    <div className="study-table">
      <table>
        {text(caption) ? <caption>{text(caption)}</caption> : null}
        {array(headers).length ? (
          <thead>
            <tr>
              {fragments(headers).map(({ key, value }) => (
                <th key={key} scope="col">
                  {inline(value)}
                </th>
              ))}
            </tr>
          </thead>
        ) : null}
        <tbody>
          {fragments(rows).map(({ key, value }) => (
            <tr key={key}>
              {fragments(value).map((cell) => (
                <td key={cell.key}>{inline(cell.value)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
