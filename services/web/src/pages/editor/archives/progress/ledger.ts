type Stamp = { size: number; modified: number; digest: string };
type Ledger = { manual: number[]; files: Record<string, Stamp> };
type ProgressStore = Pick<Storage, "getItem" | "setItem">;

export class VolumeProgress {
  private readonly key = "atlas.editor.export.v1";
  private readonly progress: Ledger;

  constructor(
    private readonly revision: string,
    private readonly storage?: ProgressStore,
  ) {
    this.progress = this.read();
  }

  get confirmed() {
    return new Set([
      ...this.progress.manual,
      ...Object.keys(this.progress.files).map(Number),
    ]);
  }

  confirm(number: number) {
    this.confirmAll([number]);
  }

  confirmAll(numbers: readonly number[]) {
    this.progress.manual = [...new Set([...this.progress.manual, ...numbers])];
    this.persist();
  }

  async matches(number: number, file: File) {
    const stamp = this.progress.files[number];

    if (
      !stamp ||
      stamp.size !== file.size ||
      stamp.modified !== file.lastModified ||
      !file.size
    ) {
      return false;
    }

    return stamp.digest === (await fingerprint(file));
  }

  async saved(number: number, file: File) {
    const digest = await fingerprint(file);
    this.progress.files[number] = {
      size: file.size,
      modified: file.lastModified,
      digest,
    };
    this.persist();
  }

  private read(): Ledger {
    try {
      const saved = JSON.parse(this.storage?.getItem(this.key) ?? "null");

      if (
        saved?.revision === this.revision &&
        Array.isArray(saved.manual) &&
        saved.files &&
        typeof saved.files === "object"
      ) {
        return {
          manual: saved.manual.filter(Number.isSafeInteger),
          files: saved.files,
        };
      }
    } catch {}

    return { manual: [], files: {} };
  }

  private persist() {
    try {
      this.storage?.setItem(
        this.key,
        JSON.stringify({ revision: this.revision, ...this.progress }),
      );
    } catch {}
  }
}

export function progressFor(revision: string) {
  try {
    return new VolumeProgress(revision, window.localStorage);
  } catch {
    return new VolumeProgress(revision);
  }
}

async function fingerprint(file: File) {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());

  return Array.from(new Uint8Array(digest), (value) =>
    value.toString(16).padStart(2, "0"),
  ).join("");
}
