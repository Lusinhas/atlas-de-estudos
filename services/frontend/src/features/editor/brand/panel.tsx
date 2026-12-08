import { type FormEvent, useState } from "react";
import { useAction } from "~/features/editor/session/request";
import { adoptSite, paintHead, type Site } from "~/ui/brand";
import { Toast } from "~/ui/elements";
import { SettingsFooter, SettingsSection } from "~/ui/settings";
import { IconRow, TextRow } from "./fields";
import {
  type Draft,
  defaultDraft,
  draftOf,
  type Field,
  fetchIdentity,
  type Patch,
  type Problems,
  patchOf,
  problemsOf,
  saveIdentity,
  standard,
} from "./model";
import { Preview } from "./preview";

interface PanelProps {
  identity: Site;
  token: string;
}

const summary =
  "Valem para todas as páginas, a aba do navegador, os favoritos, o leitor sem rede, " +
  "a documentação da API e o site adicionado à tela inicial do celular.";
const conflict =
  "Outra pessoa mudou a identidade durante a edição. Confira o estado atual e salve " +
  "de novo.";

export function SiteIdentity({ identity, token }: PanelProps) {
  const [saved, setSaved] = useState(identity);
  const [draft, setDraft] = useState(() => draftOf(identity));
  const [problems, setProblems] = useState<Problems>({});
  const action = useAction();
  const patch = patchOf(saved, draft);
  const dirty = Object.keys(patch).length > 0;

  function change(next: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...next }));
    setProblems({});
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = problemsOf(draft);
    const first = (Object.keys(found) as Field[])[0];

    if (first) {
      setProblems(found);
      document.getElementById(`identidade-${first}-campo`)?.focus();
      return;
    }

    if (dirty) {
      action.run(() => store(patch));
    }
  }

  async function store(changes: Patch) {
    try {
      adopt(await saveIdentity(token, changes));
    } catch (error) {
      if ((error as { status?: number }).status !== 409) {
        throw error;
      }

      adopt(await fetchIdentity(token));
      throw new Error(conflict);
    }

    return "Identidade salva.";
  }

  function adopt(site: Site) {
    setSaved(site);
    setDraft(draftOf(site));
    adoptSite(site);
    paintHead(site);
  }

  const footer = (
    <Commands
      dirty={dirty}
      draft={draft}
      pending={action.pending}
      restore={() => change(defaultDraft)}
      reset={() => change(draftOf(saved))}
    />
  );

  return (
    <form method="post" className="settings-form brand-form" onSubmit={save} noValidate>
      <SettingsSection
        id="identidade"
        title="Nome e ícone do site"
        description={summary}
        footer={footer}
      >
        <TextRow field="name" draft={draft} problem={problems.name} change={change} />
        <TextRow
          field="shortName"
          draft={draft}
          problem={problems.shortName}
          change={change}
        />
        <IconRow draft={draft} change={change} />
        <Preview draft={draft} />
      </SettingsSection>
      <Toast {...action.notice} />
    </form>
  );
}

interface CommandsProps {
  dirty: boolean;
  draft: Draft;
  pending: boolean;
  restore: () => void;
  reset: () => void;
}

function Commands({ dirty, draft, pending, restore, reset }: CommandsProps) {
  const original = standard(draft);
  const note = dirty
    ? "Alterações ainda não salvas"
    : original
      ? "Nome e ícone padrão em uso"
      : "Identidade personalizada em uso";

  return (
    <SettingsFooter note={<span role="status">{note}</span>}>
      <button
        type="button"
        className="button quiet"
        aria-disabled={original || pending || undefined}
        onClick={() => !original && !pending && restore()}
      >
        Restaurar padrão
      </button>
      {dirty && (
        <span className="arrive">
          <button type="button" className="button quiet" onClick={reset}>
            Desfazer alterações
          </button>
        </span>
      )}
      <button
        type="submit"
        className="button primary"
        aria-disabled={!dirty || pending || undefined}
        data-busy={pending || undefined}
      >
        Salvar identidade
      </button>
    </SettingsFooter>
  );
}
