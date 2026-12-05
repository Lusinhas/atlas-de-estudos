import type { QuestionDetailDto } from "@atlas/core";
import {
  type EntryRevision,
  notebook,
  readRevision,
  writeEntry,
} from "@atlas/notebook";
import { useEffect, useState } from "react";
import { grade, guideFor, scoreOf } from "../../pages/practice/grading";

export function useAnswer(item: QuestionDetailDto, title: string) {
  const [rev, revision] = useState<EntryRevision>();
  const [choice, choose] = useState("");
  const [saving, save] = useState(false);
  const [message, notify] = useState("");

  useEffect(() => {
    let live = true;
    let known: string | undefined;
    let reading = 0;

    async function refresh(current: number) {
      const row = await readRevision("answer", item.id);

      if (!live || reading !== current || known === row.token) {
        return;
      }

      known = row.token;
      revision(row);
      const value = row.entry?.value;
      const selected =
        value && typeof value === "object" && "choice" in value ? value.choice : "";
      choose(typeof selected === "string" ? selected : "");
      notify(row.entry ? "Resposta recuperada do seu caderno." : "");
    }

    function update() {
      const current = ++reading;

      void refresh(current).catch(() => {
        if (live && reading === current) {
          known = undefined;
          revision(undefined);
          choose("");
          notify("Não foi possível ler o caderno local.");
        }
      });
    }

    const stop = notebook.listen(update);
    update();

    return () => {
      live = false;
      stop();
    };
  }, [item.id]);

  async function submit() {
    if (!rev || !choice || saving) {
      return;
    }

    save(true);

    try {
      const value = rev.entry?.value;
      const previous = value && typeof value === "object" ? value : {};
      const correct = scoreOf(grade(guideFor(item), choice));
      await writeEntry(
        {
          collection: "answer",
          recordId: item.id,
          value: {
            ...previous,
            questionId: item.id,
            questionNumber: item.number,
            questionTitle: title,
            choice,
            writing: "",
            correct,
            answeredAt: new Date().toISOString(),
            href: "/questoes/" + item.id,
            institutionName: item.exam.institution.shortName,
            year: item.exam.year,
            subject: item.subject?.name,
          },
        },
        rev.token,
      );
      revision(await readRevision("answer", item.id));
      notify(
        correct === true
          ? "Resposta correta, salva no caderno."
          : "Resposta salva no caderno. Consulte a resolução.",
      );
    } catch {
      notify(
        "Não foi possível salvar. Reabra a aula para conferir a versão atual do caderno.",
      );
    } finally {
      save(false);
    }
  }

  return { ready: Boolean(rev), choice, choose, saving, submit, message };
}
