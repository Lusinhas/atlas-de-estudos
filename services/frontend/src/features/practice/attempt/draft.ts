import type { QuestionDetailDto } from "@atlas/core";
import { useState } from "react";

import { object, useRecord, words } from "@/application/data/notebook";
import { grade, guideFor } from "../grading";
import { type Summation, selectedSum } from "../summation";
import { assessmentMessage, saveAttempt } from "./result";

export function useAttempt(
  question: QuestionDetailDto,
  title: string,
  sum?: Summation,
) {
  const entry = useRecord("answer", question.id);
  const draft = useDraft(entry?.value);
  const [feedback, setFeedback] = useState("");
  const [stamp, setStamp] = useState("");
  const [busy, setBusy] = useState(false);
  const automatic = question.choices.length > 0 || Boolean(sum);
  const [editing, setEditing] = useState(false);
  const selected = sum ? selectedSum(draft.selected, sum.codes) : draft.selected;
  const saved = sum ? selectedSum(draft.savedChoice, sum.codes) : draft.savedChoice;

  const verdict =
    automatic && !editing && selected && selected === saved
      ? grade(guideFor(question, sum?.key), selected)
      : undefined;
  const reveal = Boolean(stamp && stamp === draft.savedAt && !busy);

  const canSubmit = !busy && Boolean(automatic ? selected : draft.answer.trim());

  function choose(letter: string) {
    setEditing(true);
    setStamp("");
    setFeedback("");
    draft.setChoice(letter);
  }

  async function confirm() {
    if (!canSubmit) {
      return;
    }

    setBusy(true);

    try {
      const { answeredAt, correct } = await saveAttempt({
        question,
        title,
        ...draft,
        selected,
        sum,
      });
      setEditing(false);

      setStamp(answeredAt);
      setFeedback(automatic ? "" : assessmentMessage(correct));
    } catch {
      setFeedback("Não foi possível salvar sua resposta. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return {
    entry,
    draft,
    feedback,
    stamp,
    busy,
    automatic,
    selected,
    verdict,
    reveal,
    choose,
    confirm,
    canSubmit,
  };
}

function useDraft(value: unknown) {
  const saved = object(value);
  const [choice, setChoice] = useState<string | null>(null);
  const [writing, setWriting] = useState<string | null>(null);
  const [review, setReview] = useState<boolean | null>(null);
  const [assessment, setAssessment] = useState<string | null>(null);
  const savedChoice = words(saved.choice).trim().toUpperCase();
  const selected = choice ?? savedChoice;
  const answer = writing ?? words(saved.writing);
  const marked = review ?? Boolean(saved.review);
  const rating = assessment ?? words(saved.selfAssessment);

  return {
    savedChoice,
    savedAt: words(saved.answeredAt),
    selected,
    answer,
    marked,
    rating,
    setChoice,
    setWriting,
    setReview,
    setAssessment,
  };
}
