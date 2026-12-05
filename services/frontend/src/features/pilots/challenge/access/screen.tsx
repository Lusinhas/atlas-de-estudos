import { lazy, type ReactNode, Suspense, useLayoutEffect } from "react";

import { Button } from "@/ui";
import { Actions, Progress } from "../presentation";
import { useCourseAccess } from "./state";

import "@/ui/theme/learning";

const Exercise = lazy(() => import("../exercise"));

interface Props {
  course: string;
  title: string;
  lessonId?: string;
  children: ReactNode;
}

export function CourseGate({ course, title, lessonId, children }: Props) {
  const status = useCourseAccess(course, lessonId);
  const open = status.phase === "ready" && !status.challenge;

  useLayoutEffect(() => {
    if (open && location.hash) {
      const id = location.hash.slice(1);
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    }
  }, [open]);

  return (
    <>
      {!open && (
        <section
          className="wrap courseGate"
          data-training={status.challenge ? true : undefined}
          aria-label={`Estudo de ${title}`}
        >
          {status.challenge ? (
            <Progress challenge={status.challenge} />
          ) : (
            <h1>{title}</h1>
          )}
          {status.challenge ? (
            <Suspense
              fallback={
                <>
                  <p role="status">Preparando as questões…</p>
                  <Actions />
                </>
              }
            >
              <Exercise
                key={status.challenge.id}
                course={course}
                challenge={status.challenge}
                refresh={status.retry}
              />
            </Suspense>
          ) : status.phase === "error" ? (
            <>
              <p role="alert">
                O caderno deste aparelho não pôde ser lido. Confira se o armazenamento
                do navegador está disponível.
              </p>
              <Button onClick={status.retry}>Tentar novamente</Button>
            </>
          ) : (
            <p role="status">Consultando o estado desta disciplina no caderno…</p>
          )}
          <noscript>
            Ative o JavaScript para verificar o treino desta disciplina.
          </noscript>
          {!status.challenge && <Actions />}
        </section>
      )}
      <div
        className="courseAccess"
        hidden={!open}
        inert={!open}
        data-checking={status.phase === "checking" || undefined}
      >
        {children}
      </div>
    </>
  );
}
