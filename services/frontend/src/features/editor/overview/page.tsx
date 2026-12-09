import { Changes } from "~/features/admin/history/table";
import {
  creatable,
  createHref,
  type Section,
  sections,
} from "~/features/editor/navigation";
import { type EditorState, type Row, resources } from "~/features/editor/session";
import { ContentSection } from "~/features/identity/settings";
import { Icon } from "~/ui/elements";
import { EmptyState } from "~/ui/page";
import { SettingRow } from "~/ui/settings";

const keys = Object.keys(resources) as Section[];

export function Overview({ state }: { state: EditorState }) {
  return (
    <>
      <ContentSection
        title="Acervo"
        description="Registros cadastrados em cada coleção editorial."
      >
        <Totals counts={state.counts ?? {}} />
      </ContentSection>
      <Transfers />
      {state.recent && <Recent items={state.recent} />}
    </>
  );
}

function Transfers() {
  return (
    <ContentSection
      rows
      title="Transferência"
      description="Leve o acervo de uma instalação para outra em volumes numerados."
    >
      <SettingRow
        id="overview-importar-pacote"
        title="Importar pacote"
        description="Envie um pacote TAR.GZ, TGZ ou ZIP e confira o recibo da importação."
      >
        <a className="button" href="/admin/transferir">
          <Icon name="upload" size={16} />
          Importar pacote
        </a>
      </SettingRow>
      <SettingRow
        id="overview-exportar-acervo"
        title="Exportar acervo"
        description="Prepare os volumes do acervo e baixe-os na ordem indicada."
      >
        <a className="button" href="/admin/transferir#exportar">
          <Icon name="download" size={16} />
          Exportar acervo
        </a>
      </SettingRow>
    </ContentSection>
  );
}

function Totals({ counts }: { counts: Record<string, number | null> }) {
  return (
    <div className="editor-table">
      <table className="table editor-totals" aria-label="Coleções editoriais">
        <thead>
          <tr>
            <th scope="col">Coleção</th>
            <th scope="col" className="numeric">
              Registros
            </th>
            <th scope="col">
              <span className="visually-hidden">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {keys.map((key) => (
            <Total key={key} section={key} count={counts[key]} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Total({ section, count }: { section: Section; count?: number | null }) {
  const [title, icon] = sections[section];

  return (
    <tr data-invert="">
      <th scope="row">
        <div className="editor-record">
          <span className="editor-glyph">
            <Icon name={icon} size={16} />
          </span>
          <a className="editor-record-link" href={`/admin/${section}`}>
            {title}
          </a>
        </div>
      </th>
      <td data-label="Registros" className="numeric">
        {typeof count === "number" ? count : "—"}
      </td>
      <td className="editor-record-actions">
        {creatable.includes(section) && (
          <a
            className="button small editor-row-action"
            href={createHref(section)}
            aria-label={`Criar registro em ${title}`}
          >
            <Icon name="plus" size={16} />
            Criar
          </a>
        )}
      </td>
    </tr>
  );
}

function Recent({ items }: { items: Row[] }) {
  const more = (
    <a className="button small quiet" href="/admin/auditoria">
      Ver histórico completo
      <Icon name="arrow" size={16} />
    </a>
  );

  return (
    <ContentSection
      title="Alterações recentes"
      description="As últimas entradas do histórico de alterações."
      aside={more}
    >
      {items.length ? (
        <Changes items={items} label="Alterações recentes" />
      ) : (
        <div className="settings-rows">
          <EmptyState icon="history" title="Nenhuma alteração ainda">
            As criações, edições e entradas da equipe aparecem aqui assim que acontecem.
          </EmptyState>
        </div>
      )}
    </ContentSection>
  );
}
