import { keyed } from "~/ui/common/keys";
import { imageSource } from "~/ui/media";
import { Prose } from "./prose";

type Props = { item: Record<string, unknown> };

export function Table({ item }: Props) {
  const headers = Array.isArray(item.headers) ? item.headers : [];
  const rows = Array.isArray(item.rows) ? item.rows : [];

  return (
    <div className="rich-table">
      <table>
        {typeof item.caption === "string" && (
          <caption>
            <Prose compact text={item.caption} />
          </caption>
        )}
        {headers.length > 0 && (
          <thead>
            <tr>
              {keyed(headers).map(({ key, value }) => (
                <th scope="col" key={key}>
                  <Prose text={value} />
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {keyed(rows).map(({ key, value: row }) => (
            <tr key={key}>
              {Array.isArray(row) &&
                keyed(row).map(({ key: cellKey, value }) => (
                  <td key={cellKey}>
                    <Prose text={String(value)} />
                  </td>
                ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Media({ item }: Props) {
  const asset =
    typeof item.asset === "object" && item.asset ? (item.asset as Props["item"]) : item;
  const key =
    typeof asset.key === "string"
      ? asset.key.split("/").map(encodeURIComponent).join("/")
      : "";
  const url = imageSource(
    asset.url ?? item.src ?? (key ? `/api/assets/${key}` : undefined),
  );

  if (!url) {
    return null;
  }

  return (
    <figure>
      <img
        src={url}
        alt={String(asset.alt ?? item.alt ?? "")}
        referrerPolicy="no-referrer"
      />
      {typeof item.caption === "string" && (
        <figcaption>
          <Prose text={item.caption} compact />
        </figcaption>
      )}
    </figure>
  );
}
