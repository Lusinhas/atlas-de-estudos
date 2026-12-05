import type { Collection, Entry, Profile } from "../storage";

export type Revision = Pick<Entry, "updatedAt" | "editId" | "version">;
export type Change = {
  collection: Collection;
  recordId: string;
  value: unknown;
  expectedOwner?: string;
  revision?: Revision;
  removed?: boolean;
  once?: boolean;
};

export function nextRecord(
  change: Change,
  owner: string,
  profile?: Profile,
  previous?: Entry,
): Entry {
  const updatedAt = new Date(
    Math.max(Date.now(), time(previous?.updatedAt) + 1),
  ).toISOString();

  return {
    owner,
    collection: change.collection,
    recordId: change.recordId,
    value: change.value,
    updatedAt,
    deletedAt: change.removed ? updatedAt : null,
    version: (previous?.version ?? 0) + 1,
    remoteVersion:
      previous?.remoteVersion ?? (previous?.pending ? 0 : (previous?.version ?? 0)),
    deviceId: profile?.device.id ?? "local",
    pending: Boolean(profile),
    editId: crypto.randomUUID(),
  };
}

export function requireRevision(
  previous: Entry | undefined,
  revision: Revision | undefined,
) {
  if (
    !revision ||
    (previous?.updatedAt === revision.updatedAt &&
      previous?.version === revision.version &&
      previous?.editId === revision.editId)
  ) {
    return;
  }

  throw new Error(
    "Outra aba já alterou o registro. Confira a versão atual antes de gravar.",
  );
}

export function requireOwner(owner: string, expectedOwner?: string) {
  if (expectedOwner !== undefined && owner !== expectedOwner) {
    throw new Error(
      "O caderno ativo mudou. Abra o registro no caderno atual antes de editar.",
    );
  }
}

function time(value?: string) {
  const parsed = Date.parse(value ?? "");
  return Number.isFinite(parsed) ? parsed : 0;
}
