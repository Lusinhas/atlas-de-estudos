import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { Button } from "@/ui";
import type { DeskItem } from "../../access";
import { CreateBoard, readEditor, useInstitutions } from "../catalog";
import { ExamField } from "./exams";

export function Affiliation({
  data,
  question,
  required,
}: {
  data: DeskItem;
  question: boolean;
  required?: boolean;
}) {
  const catalog = useInstitutions();
  const [params] = useSearchParams();
  const initialExam = typeof data.examId === "string" ? data.examId : "";
  const [board, select] = useState(
    typeof data.institutionId === "string"
      ? data.institutionId
      : (params.get("instituicao") ?? ""),
  );
  const [exam, choose] = useState(initialExam);

  useEffect(() => {
    if (!question || !initialExam) {
      return;
    }

    const request = new AbortController();
    readEditor<{ institutionId?: string; exam?: { institutionId: string } }>(
      `/exams/${encodeURIComponent(initialExam)}`,
      request.signal,
    ).then(
      ({ exam, institutionId }) => {
        const linked = exam?.institutionId ?? institutionId;

        if (!request.signal.aborted && linked) {
          select((current) => current || linked);
        }
      },
      () => {},
    );

    return () => request.abort();
  }, [initialExam, question]);

  function change(id: string) {
    select(id);
    choose("");
  }

  return (
    <div className="stack">
      <label className="field">
        Instituição
        <select
          name={question ? undefined : "institutionId"}
          value={board}
          required={required && !question}
          onChange={(event) => change(event.target.value)}
        >
          <option value="">Selecionar instituição</option>
          {board && !catalog.items.some((item) => item.id === board) && (
            <option value={board}>Instituição vinculada</option>
          )}
          {catalog.items.map((item) => (
            <option key={item.id} value={item.id}>
              {item.shortName} · {item.name}
            </option>
          ))}
        </select>
      </label>
      {catalog.failed && (
        <Button variant="light" onClick={catalog.retry}>
          Tentar consultar as instituições
        </Button>
      )}
      <CreateBoard
        created={(item) => {
          catalog.add(item);
          change(item.id);
        }}
      />
      {question && <ExamField key={board} board={board} value={exam} choose={choose} />}
    </div>
  );
}
