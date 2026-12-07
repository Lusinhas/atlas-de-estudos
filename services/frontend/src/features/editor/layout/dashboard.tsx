import { EditorAccount } from "~/features/editor/account";
import { EditorDirectory } from "~/features/editor/navigation";
import type { EditorState } from "~/features/editor/session";
import { PageHeader } from "~/ui/elements";
import { Crumb } from "~/ui/page";

export function Dashboard({ state }: { state: EditorState }) {
  return (
    <div className="wrap page editor editor-home">
      <Crumb trail={[{ label: "Administração do Atlas" }]} />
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
