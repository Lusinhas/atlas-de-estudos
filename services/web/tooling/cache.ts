import { resolve } from "node:path";
import { compile } from "./compile.ts";

type Build = ReturnType<typeof compile>;

export class OfflineBuild {
  private pending?: Build;
  private inputs = new Set<string>();
  private revision = 0;

  constructor(private readonly root: string) {}

  invalidate(file: string) {
    const source = resolve(file);
    const initial = !this.inputs.size && this.initialSource(source);

    if (this.pending && (initial || this.inputs.has(source))) {
      this.revision++;
      this.pending = undefined;

      return true;
    }

    return false;
  }

  async read(watch: (inputs: string[]) => void): Build {
    const revision = this.revision;
    this.pending ??= compile(this.root);
    const pending = this.pending;

    try {
      const bundle = await pending;

      if (revision !== this.revision) {
        return this.read(watch);
      }

      if (this.inputs !== bundle.inputs) {
        this.inputs = bundle.inputs;
        watch([...this.inputs]);
      }

      return bundle;
    } catch (error) {
      if (this.pending === pending) {
        this.pending = undefined;
      }

      throw error;
    }
  }
  private initialSource(source: string) {
    return [
      resolve(this.root, "src"),
      resolve(this.root, "data/offline"),
      resolve(this.root, "../../scripts/offline"),
      resolve(this.root, "../../packages"),
    ].some((path) => source.startsWith(`${path}/`));
  }
}
