import { type KeyboardEvent, useState } from "react";
import { useOperation } from "@/application/data/controls";
import { Button, Disclosure, OperationNotice } from "@/ui";
import { mutate } from "../../access";
import type { Institution } from "./read";

export function CreateBoard({ created }: { created(item: Institution): void }) {
  const [name, setName] = useState("");
  const [shortName, setShort] = useState("");
  const [slug, setSlug] = useState("");
  const operation = useOperation();

  const allowed = Boolean(
    name.trim() && shortName.trim() && /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(slug),
  );
  const submit = () => operation.run(create, "Instituição disponível no acervo.");

  function enter(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") {
      return;
    }

    event.preventDefault();

    if (allowed && !operation.busy) {
      void submit();
    }
  }

  async function create() {
    const response = await mutate("/institutions", "POST", {
      name: name.trim(),
      shortName: shortName.trim(),
      slug,
    });
    const { institution } = (await response.json()) as { institution: Institution };

    created(institution);
    setName("");
    setShort("");
    setSlug("");
  }

  return (
    <Disclosure className="boardCreate" title="Cadastrar instituição">
      <div className="stack">
        <label className="field">
          Nome completo
          <input
            onKeyDown={enter}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="field">
          Sigla
          <input
            onKeyDown={enter}
            value={shortName}
            onChange={(e) => setShort(e.target.value)}
          />
        </label>
        <label className="field">
          Identificador na URL
          <input
            value={slug}
            onKeyDown={enter}
            maxLength={160}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="universidade-exemplo"
          />
        </label>
        <Button type="button" disabled={!allowed || operation.busy} onClick={submit}>
          Salvar instituição
        </Button>
        <OperationNotice message={operation.message} />
      </div>
    </Disclosure>
  );
}
