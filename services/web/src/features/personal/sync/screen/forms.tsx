import type { FormEvent } from "react";
import { Button } from "../../../../ui/styles";

type Props = {
  busy: boolean;
  connect: (name: string, phrase?: string) => Promise<void>;
};

export function ConnectForms({ busy, connect }: Props) {
  function submit(join: boolean) {
    return (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const name = String(data.get("device") ?? "").trim();
      const phrase = join ? String(data.get("phrase") ?? "").trim() : undefined;
      if (name && (!join || phrase)) {
        void connect(name, phrase);
      }
    };
  }

  return (
    <div className="atlas-sync-grid">
      <form className="panel atlas-personal-form" onSubmit={submit(false)}>
        <h3>Este é meu primeiro aparelho</h3>
        <label className="field">
          Nome deste aparelho
          <input name="device" defaultValue="Meu aparelho" maxLength={80} required />
        </label>
        <div>
          <Button type="submit" disabled={busy}>
            Criar cofre de sincronização
          </Button>
        </div>
      </form>
      <form className="panel atlas-personal-form" onSubmit={submit(true)}>
        <h3>Já tenho uma frase</h3>
        <label className="field">
          Nome deste aparelho
          <input name="device" defaultValue="Meu aparelho" maxLength={80} required />
        </label>
        <label className="field">
          Frase de sincronização
          <textarea
            name="phrase"
            rows={3}
            required
            autoComplete="off"
            spellCheck={false}
            autoCapitalize="characters"
            maxLength={180}
          />
        </label>
        <div>
          <Button type="submit" variant="secondary" disabled={busy}>
            Conectar com a frase
          </Button>
        </div>
      </form>
    </div>
  );
}
