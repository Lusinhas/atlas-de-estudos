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

type Form = ReturnType<typeof useIdentity>;

const saveId = "identidade-salvar";
const summary =
  "Valem para todas as páginas, a aba do navegador, os favoritos, o leitor sem rede, " +
  "a documentação da API e o site adicionado à tela inicial do celular.";
const conflict =
  "Outra pessoa mudou a identidade durante a edição. Confira o estado atual e salve " +
  "de novo.";

export function SiteIdentity({ identity, token }: PanelProps) {
  const form = useIdentity(identity, token);
  const { draft, problems, change } = form;

  return (
    <form
      method="post"
      className="settings-form brand-form"
      onSubmit={form.save}
      noValidate
    >
      <SettingsSection
        id="identidade"
        title="Nome e ícone do site"
        description={summary}
        footer={<Commands form={form} />}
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
      <Toast {...form.notice} />
    </form>
  );
}

function useIdentity(identity: Site, token: string) {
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
    } else if (dirty) {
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

  function reset() {
    change(draftOf(saved));
    document.getElementById(saveId)?.focus();
  }

  const { pending, notice } = action;
  const restore = () => change(defaultDraft);

  return { draft, problems, dirty, pending, notice, change, save, restore, reset };
}

function Commands({ form }: { form: Form }) {
  const { dirty, pending } = form;
  const original = standard(form.draft);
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
        onClick={() => !original && !pending && form.restore()}
      >
        Restaurar padrão
      </button>
      {dirty && (
        <button type="button" className="button quiet arrive" onClick={form.reset}>
          Desfazer alterações
        </button>
      )}
      <button
        id={saveId}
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
