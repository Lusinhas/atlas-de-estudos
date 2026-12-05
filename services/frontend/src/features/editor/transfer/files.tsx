import { type FormEvent, useState } from "react";
import { ClientForm } from "@/application/data/browser";
import { BusyLabel, Button, Icon, OperationNotice } from "@/ui";
import { fault, mutate } from "../access";
import { ExportPanel, ImportPanel } from "../archives";
import { FilePicker } from "./picker";

export function Transfer({
  media = false,
  done,
}: {
  media?: boolean;
  done?: () => void;
}) {
  return media ? (
    <MediaUpload done={done} />
  ) : (
    <div className="archiveDesk">
      <ImportPanel />
      <ExportPanel />
    </div>
  );
}

function MediaUpload({ done }: { done?: () => void }) {
  const [files, select] = useState<File[]>([]);
  const [message, notify] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);

    try {
      await mutate("/assets", "POST", data);
      form.reset();
      select([]);
      notify("Arquivo adicionado.");
      done?.();
    } catch (error) {
      notify(fault(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="archiveImport">
      <h2>
        <Icon name="exam" />
        Enviar imagem
      </h2>
      <ClientForm className="stack" onSubmit={upload}>
        <FilePicker media busy={busy} files={files} select={select} />
        <label className="field">
          Descrição da imagem
          <input name="alt" required maxLength={500} />
        </label>
        <div className="actions">
          <Button type="submit" disabled={busy}>
            <BusyLabel busy={busy} working="Enviando…" idle="Enviar imagem" />
          </Button>
        </div>
      </ClientForm>
      <OperationNotice message={message} />
    </section>
  );
}
