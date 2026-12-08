import { useState } from "react";
import { Icon } from "~/ui/elements";

interface ZoneProps {
  files: File[];
  pending: boolean;
  choose: (list: FileList | null) => void;
}

const scales = [
  ["gigabyte", 1e9],
  ["megabyte", 1e6],
  ["kilobyte", 1e3],
] as const;

export function DropZone({ files, pending, choose }: ZoneProps) {
  const [over, setOver] = useState(false);
  const chosen = files.length > 0;
  const total = files.reduce((sum, file) => sum + file.size, 0);

  return (
    <label
      className="editor-drop"
      data-filled={chosen || undefined}
      data-over={over || undefined}
      onDragEnter={() => setOver(true)}
      onDragLeave={(event) => setOver(inside(event.currentTarget, event.relatedTarget))}
      onDrop={() => setOver(false)}
    >
      <span className="empty-tile" aria-hidden="true">
        <Icon name={chosen ? "externalFile" : "upload"} size={20} />
      </span>
      <strong className="editor-drop-title">{title(files, over)}</strong>
      <span className="meta">
        <span>{chosen ? size(total) : "TAR.GZ, TGZ ou ZIP"}</span>
        {files.length > 1 && <span>{files.map((file) => file.name).join(", ")}</span>}
      </span>
      <span className="button small" aria-hidden="true">
        {action(files)}
      </span>
      <input
        type="file"
        name="file"
        accept=".gz,.tgz,.zip"
        multiple
        required
        disabled={pending}
        onChange={(event) => choose(event.target.files)}
      />
    </label>
  );
}

function inside(zone: Element, target: EventTarget | null) {
  return target instanceof Node && zone.contains(target);
}

function title(files: File[], over: boolean) {
  if (over) {
    return "Solte para enviar";
  }

  if (files.length > 1) {
    return `${files.length} arquivos do acervo`;
  }

  return files[0]?.name ?? "Arraste o arquivo do acervo até aqui";
}

function action(files: File[]) {
  if (!files.length) {
    return "Escolher arquivo";
  }

  return files.length > 1 ? "Trocar arquivos" : "Trocar arquivo";
}

function size(bytes: number) {
  const [unit, scale] = scales.find(([, step]) => bytes >= step) ?? ["byte", 1];
  const format = { style: "unit", unit, maximumFractionDigits: 1 } as const;

  return new Intl.NumberFormat("pt-BR", format).format(bytes / scale);
}
