import { Box } from "~/features/reading/boxes";
import { follow, type Mode } from "~/features/reading/modes";
import { Notes } from "~/features/reading/notes";
import type { Progress } from "~/features/reading/progress";
import type { Reading } from "~/features/reading/publication";
import { SignIn, visitorNote } from "~/features/study/progress";
import { Icon } from "~/ui/elements";
import { Completion, doneLabel } from "./button";
import { completionLabel, type Next, nextStep, verifying } from "./next";
import { Sources } from "./sources";

type Change = (next: Mode, anchor?: string) => void;

interface Props {
  data: Reading;
  path: string;
  mode: Mode;
  progress: Progress;
  strategy: boolean;
  change: Change;
}

interface StepProps {
  next: Next;
  primary: boolean;
  change: Change;
}

type Fact = [term: string, value: string, done: boolean];

export function Closing(props: Props) {
  const { lesson } = props.data;

  return (
    <>
      <Sources data={props.data} />
      <Notes key={lesson.slug} id={lesson.slug} title={lesson.title} url={props.path} />
      <Finish {...props} />
    </>
  );
}

function Finish({ data, mode, progress, strategy, change }: Props) {
  const visitor = progress.member === false;
  const quiz = mode === "exercicios" && verifying(progress);
  const foot = (
    <>
      {visitor ? (
        <SignIn label="Entrar" />
      ) : (
        <Completion
          key={data.lesson.id}
          progress={progress}
          label={completionLabel(progress, strategy)}
        />
      )}
      <Step next={nextStep(data, progress, mode)} primary={!quiz} change={change} />
    </>
  );

  return (
    <Box
      id="concluir"
      title="Ao terminar"
      icon="flag"
      className="st-finish"
      foot={foot}
    >
      <Status facts={facts(progress, visitor)} />
      {visitor && <p className="st-remark">{visitorNote}</p>}
    </Box>
  );
}

function Status({ facts }: { facts: Fact[] }) {
  if (!facts.length) {
    return null;
  }

  return (
    <dl className="facts plain st-status">
      {facts.map(([term, value, done]) => (
        <div key={term} data-done={done || undefined}>
          <dt>{term}</dt>
          <dd>
            {done && (
              <span className="st-done-mark" aria-hidden="true">
                <Icon name="correct" size={16} />
              </span>
            )}
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Step({ next, primary, change }: StepProps) {
  const target = next.mode;

  return (
    <a
      className={primary ? "button primary st-next" : "button st-next"}
      href={next.href}
      onClick={(event) => target && follow(event, () => change(target, next.anchor))}
    >
      <span className="st-next-label">{next.label}</span>
      <Icon name="arrow" size={16} />
    </a>
  );
}

function facts({ complete, approved, version }: Progress, visitor: boolean): Fact[] {
  const items: Fact[] = [];

  if (!visitor) {
    items.push(["Leitura", complete ? doneLabel : "Pendente", complete]);
  }

  if (version) {
    items.push(["Verificação", approved ? "Aprovada" : "Pendente", approved]);
  }

  return items;
}
