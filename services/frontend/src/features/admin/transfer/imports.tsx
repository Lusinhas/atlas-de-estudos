import { type FormEvent, useRef, useState } from "react";
import {
  emptyReceipt,
  ImportBatch,
  merge,
  type Receipt,
  sendVolume,
} from "~/features/admin/package";
import { useAction } from "~/features/editor/session";
import { ContentSection } from "~/features/identity/settings";
import { Fold, Icon, Toast, usePress } from "~/ui/elements";
import { SettingsFooter } from "~/ui/settings";
import { Progress } from "./progress";
import { Summary } from "./receipt";
import { DropZone } from "./zone";

const order = "Os volumes são enviados um de cada vez, na ordem escolhida.";

export function Imports({ token }: { token: string }) {
  const [files, setFiles] = useState<File[]>([]);
  const [completed, setCompleted] = useState(0);
  const [began, setBegan] = useState(false);
  const [receipt, setReceipt] = useState<Receipt>(emptyReceipt);
  const batch = useRef(new ImportBatch());
  const control = usePress<HTMLButtonElement>(true);
  const action = useAction();
  const total = batch.current.total;
  const done = began && total > 0 && completed === total;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (done) {
      return;
    }

    action.run(async () => {
      if (!began) {
        const next = new ImportBatch();

        await next.prepare(files);
        batch.current = next;
        setCompleted(0);
        setReceipt(emptyReceipt);
        setBegan(true);
      }

      await batch.current.resume(
        (file) => sendVolume(file, token),
        (volume) => {
          setCompleted(batch.current.completed);
          setReceipt((current) => merge(current, volume ?? {}));
        },
      );

      return "Pacote importado.";
    });
  }

  function choose(list: FileList | null) {
    setFiles(Array.from(list ?? []));
    setBegan(false);
  }

  return (
    <ContentSection
      rows
      title="Importar pacote"
      description="Selecione um pacote, um ZIP de volumes ou as partes numeradas, na ordem do plano de exportação."
    >
      <form className="setting-form editor-import" method="post" onSubmit={submit}>
        <div className="editor-import-body">
          <DropZone files={files} pending={action.pending} choose={choose} />
          <Fold open={began}>
            <Progress
              value={completed}
              total={total}
              label="Volumes importados"
              summary={`${completed} de ${total} volumes importados.`}
            />
          </Fold>
          <Fold open={done}>
            <Summary receipt={receipt} />
          </Fold>
        </div>
        <SettingsFooter note={order}>
          <button
            ref={control}
            className="button primary"
            data-press
            type="submit"
            data-busy={action.pending || undefined}
            aria-disabled={action.pending || done || undefined}
            disabled={!files.length}
          >
            <Icon name="upload" size={16} />
            <span key={began && !done ? "resume" : "start"} className="arrive">
              {began && !done ? "Continuar importação" : "Importar acervo"}
            </span>
          </button>
        </SettingsFooter>
        <Toast {...action.notice} />
      </form>
    </ContentSection>
  );
}
