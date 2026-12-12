import type { Block } from "~/features/lesson/publication";
import { Reveal } from "~/features/lesson/solution";
import { Field, Save, useDraft } from "~/features/reader/notes";
import { SignIn, useMember } from "~/features/study/progress";
import { RichText } from "~/ui/content";

interface Target {
  id: string;
  title: string;
  url: string;
}

interface Props extends Target {
  label?: string;
  blocks: Block[];
}

export function Answer({ label, blocks, ...target }: Props) {
  const member = useMember();

  return (
    <div className="st-response">
      {member === false ? <Invite /> : <Draft {...target} />}
      {blocks.length > 0 && (
        <Reveal
          open={label ?? "Conferir o raciocínio"}
          close={label ? "Ocultar resposta" : "Ocultar o raciocínio"}
        >
          <div className="st-solution">
            {blocks[0].type !== "heading" && blocks[0].type !== "callout" && (
              <h3>Resolução</h3>
            )}
            <RichText value={blocks} inlineListItems />
          </div>
        </Reveal>
      )}
    </div>
  );
}

function Draft(props: Target) {
  const note = useDraft({ ...props, exercise: true });

  return (
    <>
      <Field
        note={note}
        label="Sua resposta"
        placeholder="Escreva sua resposta…"
        compact
      />
      <Save note={note} label="Salvar resposta" variant="primary" />
    </>
  );
}

function Invite() {
  return (
    <div className="st-notes st-visitor">
      <p>Entre para guardar seu raciocínio no caderno.</p>
      <SignIn label="Entrar para anotar" quiet />
    </div>
  );
}
