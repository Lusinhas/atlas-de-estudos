import { EditorAccount } from "~/features/editor/account";
import { EditorDirectory, Trail } from "~/features/editor/navigation";
import type { EditorState } from "~/features/editor/session";
import { PageHeader } from "~/ui/elements";

export function Dashboard({ state }: { state: EditorState }) {
  return (
    <div className="wrap page editor editor-home">
      <Trail steps={[{ label: "Área editorial" }]} />
      <PageHeader
        eyebrow="Área editorial"
        title="Administração do Atlas"
        description="Administre os conteúdos e as publicações do Atlas."
        image="/art/sections/home-faq.png"
      />
      <div className="board-stack">
        <EditorDirectory state={state} />
        <EditorAccount state={state} />
      </div>
    </div>
  );
}
