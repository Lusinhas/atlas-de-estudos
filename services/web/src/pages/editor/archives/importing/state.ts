import { type FormEvent, useEffect, useRef, useState } from "react";
import { fault } from "../../resources";
import { useImportNotice } from "../feedback/state";
import { restoreVolumes } from "./queue";
import { ImportSelection } from "./selection";

export function useImport() {
  const [files, setFiles] = useState<File[]>([]);
  const [position, setPosition] = useState(0);
  const [busy, setBusy] = useState(false);
  const { notice, notify, clear } = useImportNotice();
  const [warnings, setWarnings] = useState<string[]>([]);
  const running = useRef(false);
  const inspection = useRef<AbortController | null>(null);
  const pause = useRef(false);
  const [selection] = useState(() => new ImportSelection());

  useEffect(
    () => () => {
      selection.cancel();
      pause.current = true;
      inspection.current?.abort();
    },
    [selection],
  );

  async function select(chosen: File[]) {
    if (running.current) {
      return;
    }

    setFiles([]);
    setPosition(0);
    setWarnings([]);
    clear();

    if (chosen.length === 1 && /\.zip$/i.test(chosen[0]?.name ?? "")) {
      notify("checking", "Lendo o índice do ZIP…");
    }

    try {
      const result = await selection.choose(chosen);

      if (result) {
        setFiles(result.files);
        setWarnings(result.warnings);
        setPosition(result.position);
        clear();
      }
    } catch (error) {
      notify("error", fault(error));
    }
  }

  async function upload(event: FormEvent) {
    event.preventDefault();

    if (running.current || !files[position]) {
      return;
    }

    running.current = true;
    pause.current = false;
    setBusy(true);
    notify("checking", "Conferindo os manifestos das partes selecionadas…");
    const controller = new AbortController();
    inspection.current = controller;

    try {
      const end = await restoreVolumes(files, position, {
        stopped: () => pause.current,
        signal: controller.signal,
        start: (name) => notify("progress", `Importando ${name}…`),
        complete: (done, notices) => {
          setPosition(done);
          setWarnings(selection.complete(done, notices));
        },
      });

      const complete = end === files.length;
      notify(
        complete ? "done" : "paused",
        complete ? "Importação concluída." : "Importação pausada.",
      );
    } catch (error) {
      if (pause.current && error === controller.signal.reason) {
        notify("paused", "Importação pausada.");
      } else {
        notify("error", fault(error));
      }
    } finally {
      inspection.current = null;
      running.current = false;
      setBusy(false);
    }
  }

  function pauseAfterFile() {
    pause.current = true;
    inspection.current?.abort();
    notify("paused", "A importação vai pausar após o arquivo atual.");
  }

  return { files, position, busy, notice, warnings, select, upload, pauseAfterFile };
}
