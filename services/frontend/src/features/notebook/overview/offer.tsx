import { useEffect, useState } from "react";
import {
  importLocal,
  pendingImport,
  postponeImport,
} from "~/features/notebook/profile";
import { useTask } from "~/features/notebook/shared";
import { Icon, Toast } from "~/ui/elements";
import { useExit } from "~/ui/motion";

type Pending = Awaited<ReturnType<typeof pendingImport>>;

export function Offer() {
  const [pending, setPending] = useState<Pending>(null);
  const task = useTask();
  const { ref, mounted, closing } = useExit<HTMLElement>(!!pending);

  useEffect(() => {
    let active = true;

    pendingImport()
      .then((value) => active && setPending(value))
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  const add = () =>
    task.run(async () => {
      await importLocal();
      setPending(null);
    }, "Anotações deste aparelho adicionadas ao seu caderno.");
  const later = () =>
    task.run(async () => {
      await postponeImport();
      setPending((value) => value && { ...value, later: true });
    });

  return (
    <>
      {mounted && (
        <section
          ref={ref}
          className="nb-offer"
          aria-labelledby="nb-offer-title"
          data-later={pending?.later || undefined}
          data-closing={closing || undefined}
        >
          <Copy pending={pending} />
          <div className="nb-offer-actions">
            <button
              type="button"
              className="button primary small"
              disabled={task.busy}
              onClick={() => void add()}
            >
              <Icon name="upload" size={16} />
              Adicionar
            </button>
            {!pending?.later && (
              <button
                type="button"
                className="button quiet small"
                disabled={task.busy}
                onClick={() => void later()}
              >
                Agora não
              </button>
            )}
          </div>
        </section>
      )}
      <Toast {...task.notice} />
    </>
  );
}

function Copy({ pending }: { pending: Pending }) {
  const count = pending?.count ?? 0;
  const amount = count === 1 ? "1 registro" : `${count} registros`;

  return (
    <div className="nb-offer-copy">
      <h2 id="nb-offer-title">
        {pending?.later
          ? "Anotações deste aparelho fora do caderno"
          : "Encontramos anotações salvas neste aparelho. Adicionar ao seu caderno?"}
      </h2>
      <p>
        {amount} guardados antes de você entrar. Eles continuam neste navegador até você
        decidir.
      </p>
    </div>
  );
}
