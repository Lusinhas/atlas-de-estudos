import type { EditorState } from "~/features/editor/session";
import { DrawIcon } from "~/ui/elements/symbols";
import { useTabIndicator } from "./indicator";

export const sections = {
  aulas: ["Aulas", "book", "Revise leituras e organize aulas por curso e unidade."],
  questoes: [
    "Questões",
    "question",
    "Edite enunciados, alternativas, gabaritos e resoluções.",
  ],
  redacoes: [
    "Redações",
    "write",
    "Gerencie temas, propostas de escrita e textos de apoio.",
  ],
  provas: ["Provas", "exam", "Consulte e edite os cadernos de cada instituição."],
  instituicoes: [
    "Instituições",
    "exam",
    "Cadastre as instituições que identificam as provas e as propostas de redação.",
  ],
  arquivos: [
    "Arquivos",
    "image",
    "Envie imagens e revise descrições, legendas e créditos.",
  ],
  transferir: [
    "Importação e exportação",
    "exchange",
    "Importe um pacote de conteúdo ou baixe o acervo.",
  ],
  auditoria: ["Auditoria", "history", "Consulte o histórico de alterações no acervo."],
  estudantes: [
    "Contas e acesso",
    "user",
    "Gerencie as contas e as permissões de acesso ao Atlas.",
  ],
} as const;

const paths = {
  book: "M3 5.5c3-1.4 6.3-.9 9 1.2 2.7-2.1 6-2.6 9-1.2v13c-3-1.4-6.3-.9-9 1.2-2.7-2.1-6-2.6-9-1.2Z M12 7v12",
  question: "M4 4h16v12H9l-5 4Z M9 8a3 3 0 0 1 5.5.5c0 1.8-2.5 1.8-2.5 3 M12 14h.01",
  write: "m4 16 12-12a2 2 0 0 1 3 3L7 19l-4 1Z M14.5 5.5l3 3 M11 21h10",
  exam: "M5 3h11l3 3v15H5Z M15 3v5h4 M8 11h7 M8 14h8 M8 17h5",
  image: "M3 4h18v16H3z M3 16l5-5 4 4 3-3 6 6 M16 8h.01",
  exchange: "M3 8h16l-4-4 M21 16H5l4 4 M19 8l-4 4 M5 16l4-4",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M4.5 21v-2a7.5 6 0 0 1 15 0v2",
  history: "M3 4v5h5 M3.5 9a9 9 0 1 1 .7 8 M12 7v5l3 2",
  home: "m3 10 9-7 9 7 M5 9v11h5v-6h4v6h5V9",
  arrow: "M4 12h15 m-6-6 6 6-6 6",
};

type Section = keyof typeof sections;
const collections: Section[] = ["aulas", "questoes", "redacoes", "provas"];
const utilities: Section[] = ["instituicoes", "arquivos", "transferir"];

function tools(state: EditorState) {
  return state.role === "admin" || !state.role
    ? [...utilities, "auditoria" as const]
    : utilities;
}

export function EditorTabs({ state }: { state: EditorState }) {
  const rail = useTabIndicator(state.section);

  return (
    <nav ref={rail} className="editor-tabs" aria-label="Áreas administrativas">
      <a href="/admin">
        <DrawIcon stroke={paths.home} size={18} weight={1.65} />
        <strong>Visão geral</strong>
      </a>
      {[...collections, ...tools(state)].map((key) => (
        <a
          key={key}
          href={`/admin/${key}`}
          aria-current={key === state.section ? "page" : undefined}
        >
          <DrawIcon stroke={paths[sections[key][1]]} size={18} weight={1.65} />
          <strong>{sections[key][0]}</strong>
        </a>
      ))}
    </nav>
  );
}

export function EditorDirectory({ state }: { state: EditorState }) {
  return (
    <section className="editor-directory" aria-labelledby="editor-heading">
      <h2 id="editor-heading">Gestão do acervo</h2>
      <nav aria-label="Áreas administrativas">
        <ul aria-label="Coleções editoriais">{collections.map(card)}</ul>
        <section aria-labelledby="editor-tools-heading">
          <h3 id="editor-tools-heading">Ferramentas do acervo</h3>
          <ul>{tools(state).map(card)}</ul>
        </section>
      </nav>
    </section>
  );
}

function card(key: Section) {
  const [title, icon, description] = sections[key];
  const id = `editor-card-${key}`;

  return (
    <li key={key}>
      <a
        className={`editor-link editor-${key}`}
        href={`/admin/${key}`}
        aria-labelledby={id}
        aria-describedby={`${id}-description`}
      >
        <span className="editor-glyph">
          <DrawIcon stroke={paths[icon]} size={24} weight={1.65} />
        </span>
        <span>
          <strong id={id}>{title}</strong>
          <small id={`${id}-description`}>{description}</small>
        </span>
        <DrawIcon stroke={paths.arrow} size={18} weight={1.65} />
      </a>
    </li>
  );
}
