import { type FormEvent, useState } from "react";
import { useAction } from "~/features/editor/session/request";
import { ContentSection } from "~/features/identity/settings";
import { Toast } from "~/ui/elements";
import { SettingSwitch, SettingsFooter } from "~/ui/settings";
import {
  asMap,
  changed,
  fetchSections,
  type SectionKey,
  type SiteSection,
  saveSections,
  siteSections,
  type Visibility,
} from "./model";

const keys = Object.keys(siteSections) as SectionKey[];
const conflict =
  "Outra pessoa mudou as seções durante a edição. Confira o estado atual e salve de novo.";
const summary =
  "Estudantes e visitantes deixam de abrir as seções ocultas: as páginas e as " +
  "consultas avisam que a seção não está disponível, e a busca deixa de mostrá-la. " +
  "Editores e administradores continuam vendo tudo para preparar o conteúdo.";

export function SiteSections(props: { sections: SiteSection[]; token: string }) {
  const [saved, setSaved] = useState(() => asMap(props.sections));
  const [draft, setDraft] = useState(saved);
  const action = useAction();
  const changes = changed(saved, draft);
  const dirty = Object.keys(changes).length > 0;

  function adopt(list: SiteSection[]) {
    const next = asMap(list);

    setSaved(next);
    setDraft(next);
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!dirty) {
      return;
    }

    action.run(async () => {
      try {
        adopt(await saveSections(props.token, changes));
      } catch (error) {
        if ((error as { status?: number }).status !== 409) {
          throw error;
        }

        adopt(await fetchSections(props.token));
        throw new Error(conflict);
      }

      return "Seções salvas.";
    });
  }

  return (
    <form method="post" className="settings-form" onSubmit={save}>
      <ContentSection
        rows
        title="Seções visíveis para os estudantes"
        description={summary}
        footer={
          <Commands
            dirty={dirty}
            pending={action.pending}
            draft={draft}
            reset={() => setDraft(saved)}
          />
        }
      >
        {keys.map((key) => (
          <Switch key={key} name={key} draft={draft} change={setDraft} />
        ))}
      </ContentSection>
      <Toast {...action.notice} />
    </form>
  );
}

interface SwitchProps {
  name: SectionKey;
  draft: Visibility;
  change: (next: Visibility) => void;
}

function Switch({ name, draft, change }: SwitchProps) {
  const [title, text] = siteSections[name];
  const visible = draft[name] !== false;

  return (
    <SettingSwitch
      name={name}
      title={title}
      description={text}
      checked={visible}
      onChange={(event) => change({ ...draft, [name]: event.target.checked })}
    />
  );
}

interface CommandsProps {
  dirty: boolean;
  pending: boolean;
  draft: Visibility;
  reset: () => void;
}

function Commands({ dirty, pending, draft, reset }: CommandsProps) {
  const open = keys.filter((key) => draft[key] !== false).length;

  const note = (
    <span role="status">
      {open} de {keys.length} seções visíveis
    </span>
  );

  return (
    <SettingsFooter note={note}>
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
        Salvar seções
      </button>
    </SettingsFooter>
  );
}
