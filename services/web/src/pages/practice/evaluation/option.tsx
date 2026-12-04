import type { QuestionChoiceDto, QuestionDetailDto } from "@atlas/core";
import type { ReactNode } from "react";

import { Material } from "@/ui/material";
import { type Verdict, verdictFor } from "../grading";
import { ChoiceMarker } from "./marker";

interface OptionProps {
  option: QuestionChoiceDto;
  assets: QuestionDetailDto["assets"];
  selected: string;
  choose: (value: string) => void;
  verdict?: Verdict;
  stamp?: string;
}

export function Option({
  option,
  assets,
  selected,
  choose,
  verdict,
  stamp,
}: OptionProps) {
  const marked = selected === option.letter;
  const result = verdictFor(option.letter, verdict);

  return (
    <ChoiceRow
      name="alternativa"
      letter={option.letter}
      selected={marked}
      choose={choose}
      result={result}
      stamp={stamp}
    >
      <Material blocks={option.content} assets={assets} support />
      {option.asset && (
        <img src={option.asset.url} alt={option.asset.alt} loading="lazy" />
      )}
    </ChoiceRow>
  );
}

interface RowProps {
  name: string;
  letter: string;
  selected: boolean;
  choose(value: string): void;
  children: ReactNode;
  result?: ReturnType<typeof verdictFor>;
  stamp?: string;
}

export function ChoiceRow({
  name,
  letter,
  selected,
  choose,
  children,
  result,
  stamp,
}: RowProps) {
  return (
    <label
      className={selected ? "choice selected" : "choice"}
      data-verdict={result}
      data-reveal={result && stamp ? true : undefined}
    >
      <input
        type="radio"
        name={name}
        value={letter}
        checked={selected}
        onChange={() => choose(letter)}
        required
      />
      <strong>{letter}</strong>
      <div>{children}</div>
      {result && <ChoiceMarker key={stamp ?? "record"} result={result} />}
    </label>
  );
}
