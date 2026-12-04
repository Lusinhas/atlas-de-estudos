import { archiveSelection } from "../envelope";
import { sameSelection } from "../envelope/identity";

export class ImportSelection {
  private active: AbortController | undefined;
  private files: File[] = [];
  private position = 0;
  private warnings: string[] = [];

  cancel() {
    this.active?.abort();
  }

  async choose(files: File[]) {
    this.cancel();
    const task = new AbortController();
    this.active = task;

    try {
      const next = await archiveSelection(files, task.signal);
      task.signal.throwIfAborted();

      const resume = await sameSelection(this.files, next, this.position, task.signal);
      task.signal.throwIfAborted();

      if (!resume) {
        this.position = 0;
        this.warnings = [];
        this.files = next;
      } else {
        this.files = [
          ...this.files.slice(0, this.position),
          ...next.slice(this.position),
        ];
      }

      return { files: this.files, position: this.position, warnings: this.warnings };
    } catch (error) {
      if (!task.signal.aborted) {
        throw error;
      }
    }
  }

  complete(position: number, notices: string[]) {
    this.position = position;
    this.warnings = this.warnings.concat(notices);

    return this.warnings;
  }
}
