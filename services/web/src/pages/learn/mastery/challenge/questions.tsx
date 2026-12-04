import type { LessonAssessmentDto } from "@atlas/core";
import { useEffect, useRef, useState } from "react";

import { BusyLabel, Button } from "@/ui";
import { CorrectionActions, Feedback } from "./feedback";
import { CheckItem } from "./item";
import { useSubmission } from "./submit";

interface Props {
  plan: LessonAssessmentDto;
  title: string;
  href: string;
  completed: boolean;
  reload(): void;
  restart(): void;
}

export function Questions({ plan, title, href, completed, reload, restart }: Props) {
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const { result, busy, failed, submit } = useSubmission(plan, title, href);
  const heading = useRef<HTMLDivElement>(null);
  const item = plan.items[step];
  const previous = useRef(-1);

  useEffect(() => {
    if (previous.current !== step) {
      heading.current?.querySelector("legend")?.focus();
      previous.current = step;
    }
  }, [step]);

  if (!item) {
    return null;
  }

  return (
    <div ref={heading} tabIndex={-1} className="masteryQuestion">
      {result ? (
        <Feedback result={result} plan={plan} />
      ) : (
        <CheckItem
          key={item.id}
          item={item}
          index={step}
          busy={busy}
          value={picks[item.id]}
          select={(letter) => setPicks({ ...picks, [item.id]: letter })}
        />
      )}
      {failed && (
        <p role="alert">
          {failed === "version"
            ? "Esta verificação foi atualizada. Carregue as três questões atuais."
            : failed === "save"
              ? "Não foi possível salvar o resultado no caderno."
              : "Não foi possível corrigir as respostas. Suas escolhas continuam aqui."}
        </p>
      )}
      <div className="actions">
        {failed === "version" ? (
          <Button onClick={reload}>Atualizar verificação</Button>
        ) : result ? (
          <CorrectionActions
            passed={result.passed}
            busy={busy}
            failed={failed === "save"}
            completed={completed}
            href={href}
            save={() => void submit(picks)}
            restart={restart}
          />
        ) : (
          <>
            {step > 0 && (
              <Button disabled={busy} variant="light" onClick={() => setStep(step - 1)}>
                Anterior
              </Button>
            )}
            {step < plan.items.length - 1 ? (
              <Button disabled={!picks[item.id]} onClick={() => setStep(step + 1)}>
                Próxima questão
              </Button>
            ) : (
              <Button
                disabled={!picks[item.id] || busy}
                onClick={() => void submit(picks)}
              >
                <BusyLabel
                  busy={busy}
                  working="Corrigindo…"
                  idle="Corrigir respostas"
                />
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
