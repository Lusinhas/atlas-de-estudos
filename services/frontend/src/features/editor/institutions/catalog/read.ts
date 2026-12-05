import { editorFetch } from "@atlas/authoring";
import { useState } from "react";

import { useResource } from "@/application/data/browser/resource";

export interface Institution {
  id: string;
  slug: string;
  name: string;
  shortName: string;
}

export async function readEditor<T>(path: string, signal: AbortSignal) {
  const response = await editorFetch(path, { signal });

  if (!response.ok) {
    throw new Error("Não foi possível consultar os registros editoriais.");
  }

  return (await response.json()) as T;
}

export function useInstitutions() {
  const [created, setItems] = useState<Institution[]>([]);
  const { data, failed, refresh } = useResource(readInstitutions);
  const rows = new Map(data?.items.map((item) => [item.id, item]));

  for (const row of created) {
    rows.set(row.id, row);
  }

  const items = Array.from(rows.values()).sort((a, b) =>
    a.shortName.localeCompare(b.shortName, "pt-BR"),
  );

  function add(row: Institution) {
    setItems((list) =>
      [...list.filter((item) => item.id !== row.id), row].sort((a, b) =>
        a.shortName.localeCompare(b.shortName, "pt-BR"),
      ),
    );
  }

  return { items, failed, add, retry: refresh };
}

function readInstitutions(signal: AbortSignal) {
  return readEditor<{ items: Institution[] }>("/institutions", signal);
}
