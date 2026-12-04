import { importArchive, inspectArchiveSelection } from "@atlas/authoring";

export async function restoreVolumes(
  files: readonly File[],
  start: number,
  events: {
    stopped: () => boolean;
    signal?: AbortSignal;
    start: (filename: string) => void;
    complete: (position: number, warnings: string[]) => void;
  },
) {
  const selection = await inspectArchiveSelection(files, { signal: events.signal });
  let position = start;

  for (const file of selection.slice(start)) {
    if (events.stopped()) {
      break;
    }

    events.start(file.name);
    const report = await importArchive(file);
    position += 1;
    events.complete(position, report.warnings);
  }

  return position;
}
