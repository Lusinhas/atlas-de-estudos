import { join } from "node:path";
import type { Run, Shard } from "./slice";

type Case = { name: string; path: string };
export type Phase = "regions" | "motion";
export type Inventory = {
  phase: Phase;
  scope: string;
  shard: Shard;
  whole: string[];
  assigned: string[];
};

const totals = { regions: 4, motion: 2 } as const;

export function keys(runs: Run<Case>[], phase: Phase) {
  const preferences = phase === "motion" ? ["reduce", "no-preference"] : ["static"];
  return runs.flatMap(({ device, restriction, cases, source }) => [
    ...(restriction ? [identify([source, device.name, "acesso-anonimo", "/"])] : []),
    ...cases.flatMap((item) => {
      const digest = new Bun.CryptoHasher("sha256")
        .update(JSON.stringify(item))
        .digest("hex");
      return preferences.map((mode) =>
        identify([source, device.name, item.name, item.path, mode, digest]),
      );
    }),
  ]);
}

export function verify(inventories: Inventory[]) {
  if (
    inventories.length !== 6 ||
    new Set(inventories.map(({ scope }) => scope)).size !== 1
  ) {
    throw new Error("O inventário dirigido está incompleto ou tem escopos diferentes.");
  }

  for (const phase of ["regions", "motion"] as const) {
    const current = inventories.filter((item) => item.phase === phase);
    const total = totals[phase];
    const whole = current[0]?.whole;
    const parts = new Set(current.map(({ shard }) => shard.part));
    if (
      !whole?.length ||
      current.length !== total ||
      parts.size !== total ||
      current.some(
        ({ shard, whole: other, assigned }) =>
          shard.total !== total ||
          !Number.isInteger(shard.part) ||
          shard.part < 1 ||
          shard.part > total ||
          !assigned.length ||
          identify(other.toSorted()) !== identify(whole.toSorted()),
      )
    ) {
      throw new Error(`As partes de ${phase} divergem do inventário completo.`);
    }

    const assigned = current.flatMap((item) => item.assigned);
    if (
      new Set(whole).size !== whole.length ||
      identify(assigned.toSorted()) !== identify(whole.toSorted())
    ) {
      throw new Error(`A união de ${phase} contém lacunas ou casos duplicados.`);
    }
  }
}

function identify(values: string[]) {
  return JSON.stringify(values);
}

if (import.meta.main) {
  const path = process.argv[2];
  if (!path) {
    throw new Error("Informe o diretório com os inventários dirigidos.");
  }

  const files = await Array.fromAsync(new Bun.Glob("**/inventory.json").scan(path));
  const inventories = await Promise.all(
    files.map((file) => Bun.file(join(path, file)).json() as Promise<Inventory>),
  );
  verify(inventories);
  console.log(
    `${inventories.length} partes conferidas com cobertura dirigida integral.`,
  );
}
