import { useEffect, useMemo, useState } from "react";
import { scoped } from "~/features/identity/session/scope";
import { Exercises, Notes, useProgress } from "~/features/reading/actions";
import { Examples, Theory } from "~/features/reading/content";
import { modesFor, ReaderHeader, Sequence, Tabs } from "~/features/reading/layout";
import { Sources } from "~/features/reading/materials";
import { Circuit, Interest } from "~/features/reading/pilots";
import type { Reading } from "~/features/reading/publication";
import { Link } from "~/features/study/layout";
import { lessonLink } from "~/features/study/routing";
import { GroupInlineMath } from "~/ui/content/prose";
import { useReaderMode } from "./mode";
import { Quick } from "./quick";

export function Reader({ url, data }: { url: URL; data: Reading }) {
  const { lesson } = data;
  const path = lessonLink(lesson);
  const modes = useMemo(() => modesFor(data), [data]);
  const { mode, change, panel } = useReaderMode(url, path, modes);
  const strategy = lesson.course?.slug === "estrategias-de-prova";
  const progress = useProgress(lesson, path);
  const [size, setSize] = useState(1);
  const [error, setError] = useState("");
  useEffect(() => {
    const value = localStorage.getItem(scoped("atlas.reader.size"));

    if (value !== null && ["0", "1", "2"].includes(value)) {
      setSize(Number(value));
    }
  }, []);

  return (
    <GroupInlineMath value>
      <div className="st-reader" data-size={size} data-reader-mode={mode}>
        <ReaderHeader data={data} strategy={strategy} />
        <Sequence data={data} strategy={strategy} quick={mode !== "teoria"} />
        <div className="st-reading">
          <Tabs
            path={path}
            mode={mode}
            modes={modes}
            change={change}
            size={size}
            data={data}
            locked={!(progress.complete && progress.approved)}
            setSize={(n) => {
              setSize(n);
              localStorage.setItem(scoped("atlas.reader.size"), String(n));
            }}
          />
          <div ref={panel} className="st-pages" key={mode}>
            {mode === "teoria" && (
              <>
                {lesson.urlSlug === "exponenciais-juros-e-meia-vida" && (
                  <Interest id={lesson.id} />
                )}
                {lesson.urlSlug === "corrente-circuitos-e-consumo-de-energia" && (
                  <Circuit id={lesson.id} />
                )}
                <Theory data={data} />
              </>
            )}
            {mode === "exemplos" && <Examples data={data} />}
            {mode === "exercicios" && (
              <Exercises data={data} path={path} progress={progress} />
            )}
            {mode === "rapida" && <Quick data={data} path={path} progress={progress} />}
            {mode !== "rapida" && (
              <>
                <Sources data={data} />
                <Notes
                  key={lesson.slug}
                  id={lesson.slug}
                  title={lesson.title}
                  url={path}
                />
                <div className="st-lessonactions">
                  <button
                    type="button"
                    className="st-btn st-primary st-complete"
                    aria-pressed={progress.complete}
                    onClick={() =>
                      progress
                        .toggle()
                        .catch(() => setError("Não foi possível salvar a leitura."))
                    }
                  >
                    {progress.complete
                      ? strategy
                        ? "Estratégia concluída"
                        : "Aula concluída"
                      : `Marcar ${strategy ? "estratégia" : "aula"} como concluída`}
                  </button>
                  {error && <p role="status">{error}</p>}

                  {data.previous && (
                    <Link href={lessonLink(data.previous)}>
                      {strategy ? "Estratégia anterior" : "Aula anterior"}
                    </Link>
                  )}
                  {data.next && (
                    <Link href={lessonLink(data.next)}>
                      {strategy ? "Próxima estratégia" : "Próxima aula"}
                    </Link>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </GroupInlineMath>
  );
}
