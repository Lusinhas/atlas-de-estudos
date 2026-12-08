import { Box } from "~/features/reading/boxes";
import { SignIn, useMember } from "~/features/study/progress";
import { useDraft } from "./draft";
import { Field, Save } from "./field";

interface Props {
  id: string;
  title: string;
  url: string;
  exercise?: boolean;
}

const anchor = "minhas-anotacoes";

export function Notes(props: Props) {
  const member = useMember();

  if (member === false) {
    return props.exercise ? <Invite /> : <VisitorBox />;
  }

  return props.exercise ? <Answer {...props} /> : <NoteBox {...props} />;
}

function NoteBox(props: Props) {
  const note = useDraft(props);
  const strategy = props.url.startsWith("/treinos/estrategias");
  const foot = (
    <>
      <p className="hint">A anotação fica guardada em Meu caderno.</p>
      <Save note={note} label="Salvar anotação" />
    </>
  );

  return (
    <Box id={anchor} title="Minhas anotações" icon="annotation" foot={foot}>
      <Field
        note={note}
        label={strategy ? "Anotação sobre a estratégia" : "Anotação sobre a aula"}
        placeholder="Registre uma ideia ou dúvida desta aula."
      />
    </Box>
  );
}

function Answer(props: Props) {
  const note = useDraft(props);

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

function VisitorBox() {
  return (
    <Box
      id={anchor}
      title="Minhas anotações"
      icon="annotation"
      foot={<SignIn label="Entre para anotar" />}
    >
      <p className="st-remark">
        Entre para anotar ideias e dúvidas desta aula no seu caderno.
      </p>
    </Box>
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
