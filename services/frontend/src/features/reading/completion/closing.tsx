import type { Progress } from "~/features/reading/actions";
import { follow, type Mode } from "~/features/reading/modes";
import { Notes } from "~/features/reading/notes";
import type { Reading } from "~/features/reading/publication";
import { SignIn, visitorNote } from "~/features/study/progress";
import { Icon } from "~/ui/elements";
import { Completion } from "./button";
import { closingNote, type Next, nextStep, verifying } from "./next";
import { Sources } from "./sources";

interface Props {
  data: Reading;
  path: string;
  mode: Mode;
  progress: Progress;
  strategy: boolean;
  change: (next: Mode, anchor?: string) => void;
}

interface StepProps {
  next: Next;
  primary: boolean;
  change: Props["change"];
}

export function Closing({ data, path, mode, progress, strategy, change }: Props) {
  const { lesson } = data;
  const visitor = progress.member === false;
  const quiet = mode === "exercicios" && verifying(progress);
  const noun = strategy ? "estratégia" : "aula";

  return (
    <div className="st-closing">
      <section
        className="next-step st-finish"
        id="concluir"
        aria-labelledby="ao-terminar"
        data-done={progress.complete || undefined}
      >
        <div className="st-finish-copy">
          <h2 id="ao-terminar">Ao terminar</h2>
          <p>{visitor ? visitorNote : closingNote(progress, noun)}</p>
        </div>
        <div className="actions">
          {visitor ? (
            <SignIn label="Entrar para salvar" />
          ) : (
            <Completion
              key={lesson.id}
              progress={progress}
              strategy={strategy}
              quiet={quiet}
            />
          )}
          <Step
            next={nextStep(data, progress, mode)}
            primary={visitor || (progress.complete && !quiet)}
            change={change}
          />
        </div>
      </section>
      <Notes key={lesson.slug} id={lesson.slug} title={lesson.title} url={path} />
      <Sources data={data} />
    </div>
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
      <span className="st-next-label">
        {next.label}
        {next.detail && <small>{next.detail}</small>}
      </span>
      <Icon name="arrow" size={16} />
    </a>
  );
}
