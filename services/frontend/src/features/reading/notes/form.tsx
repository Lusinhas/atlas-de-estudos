import { SignIn, useMember } from "~/features/study/progress";
import { useDraft } from "./draft";
import { Field, Save } from "./field";

interface Props {
  id: string;
  title: string;
  url: string;
}

export function Answer(props: Props) {
  const member = useMember();

  return member === false ? <Invite /> : <Draft {...props} />;
}

function Draft(props: Props) {
  const note = useDraft({ ...props, exercise: true });

  return (
    <div className="st-answer-note">
      <Field
        note={note}
        label="Sua resposta"
        placeholder="Escreva seu raciocínio."
        compact
      />
      <div className="st-answer-actions">
        <Save note={note} label="Salvar resposta" small />
      </div>
    </div>
  );
}

function Invite() {
  return (
    <div className="st-notes st-visitor">
      <p>Entre para guardar seu raciocínio no caderno.</p>
      <SignIn label="Entre para anotar" quiet />
    </div>
  );
}
