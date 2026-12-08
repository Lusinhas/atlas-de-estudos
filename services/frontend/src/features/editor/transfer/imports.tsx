import { type FormEvent, useRef, useState } from "react";
import { Progress } from "~/features/editor/controls";
import { useAction } from "~/features/editor/session";
import { ContentSection } from "~/features/identity/settings";
import { Icon, Toast, usePress } from "~/ui/elements";
import { SettingsFooter } from "~/ui/settings";
import { emptyReceipt, merge, type Receipt, Summary } from "./receipt";
import { ImportBatch, sendVolume } from "./upload";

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
        await batch.current.prepare(files);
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
    setCompleted(0);
    setBegan(false);
    setReceipt(emptyReceipt);
    batch.current = new ImportBatch();
  }

  return (
    <ContentSection
      rows
      title="Importar pacote"
      description="Selecione um pacote, um ZIP de volumes ou as partes numeradas, na ordem do plano de exportação."
    >
      <form className="setting-form editor-import" method="post" onSubmit={submit}>
        <Picker files={files} pending={action.pending} choose={choose} />
        {began && (
          <Progress
            value={completed}
            total={total}
            label="Volumes importados"
            summary={`${completed} de ${total} volumes importados.`}
          />
        )}
        {done && <Summary receipt={receipt} />}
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

interface PickerProps {
  files: File[];
  pending: boolean;
  choose: (list: FileList | null) => void;
}

function Picker({ files, pending, choose }: PickerProps) {
  const names = files.map((file) => file.name).join(", ");

  return (
    <label className="editor-drop" data-filled={names ? "" : undefined}>
      <Icon name="upload" size={24} />
      <span className="editor-drop-copy">
        <strong>Arquivo do acervo</strong>
        <small>
          {names || "TAR.GZ, TGZ ou ZIP. Arraste até aqui ou escolha no aparelho."}
        </small>
      </span>
      <span className="button small" aria-hidden="true">
        Escolher arquivos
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
