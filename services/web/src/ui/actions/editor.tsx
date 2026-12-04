import { useRouteLoaderData } from "react-router";
import { WritingLink } from "./writing";

const sections = {
  lessons: "aulas",
  questions: "questoes",
  exams: "provas",
  essays: "redacoes",
};

export function AdminLink({
  section,
  id,
}: {
  section: keyof typeof sections;
  id: string;
  appearance?: "compact" | "writing" | "booklet";
}) {
  const session = useRouteLoaderData("root") as { editor?: boolean } | undefined;

  if (!session?.editor) {
    return null;
  }

  const to = `/admin/${sections[section]}?${new URLSearchParams({ id })}`;

  return (
    <WritingLink to={to} data-editor-shortcut="" viewTransition>
      Editar conteúdo
    </WritingLink>
  );
}
