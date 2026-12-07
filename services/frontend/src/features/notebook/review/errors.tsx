import { useEffect, useRef } from "react";
import { Box, Layout } from "~/features/notebook/layout";
import { type Attempt, listAttempts } from "~/features/notebook/local";
import { Notice, Pending, useLoad, useTask } from "~/features/notebook/shared";
import { AtlasIcon, ButtonLink, Illustration, Toast } from "~/ui/elements";
import { Mistake } from "./mistake";
import { Counts } from "./reasons";

export function Errors() {
  const { value, error } = useLoad<Attempt[] | null>(listAttempts, null);
  const marked = value?.filter((row) => row.reason) ?? [];
  const heading = useLostFocus(marked.length);
  const task = useTask();
  const count = marked.length === 1 ? "1 questão" : `${marked.length} questões`;

  return (
    <Layout path="/caderno/erros" rail={marked.length > 0 && <Counts items={marked} />}>
      <Box
        id="nb-mistakes-title"
        title="Questões classificadas"
        heading={heading}
        meta={marked.length > 0 && <p>{count}</p>}
        className="nb-mistakes"
      >
        <Notice text={error} />
        {value === null && !error && <Pending label="Abrindo o caderno de erros…" />}
        {marked.length > 0 && (
          <div className="nb-rows">
            {marked.map((item) => (
              <Mistake key={item.questionId} attempt={item} page={task} />
            ))}
          </div>
        )}
        {value !== null && !marked.length && <Clean />}
      </Box>
      <Toast {...task.notice} />
    </Layout>
  );
}

function useLostFocus(length: number) {
  const heading = useRef<HTMLHeadingElement>(null);
  const count = useRef(length);

  useEffect(() => {
    const lost = length < count.current && document.activeElement === document.body;
    count.current = length;

    if (lost) {
      heading.current?.focus({ preventScroll: true });
    }
  }, [length]);

  return heading;
}

function Clean() {
  return (
    <section className="nb-empty" aria-labelledby="nb-errors-empty">
      <Illustration
        src="/art/sections/notebook-empty.png"
        as="div"
        className="nb-art"
      />
      <h3 id="nb-errors-empty">Nenhuma questão classificada</h3>
      <p>Após errar uma questão, registre o motivo da resposta para retomá-la aqui.</p>
      <ButtonLink primary href="/questoes">
        <AtlasIcon name="question" size={16} />
        Praticar questões
      </ButtonLink>
    </section>
  );
}
