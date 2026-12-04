import { Button } from "@/ui";
import { Choices } from "../../common";
import { followup } from "../questions";

export function FollowUp({
  start,
  recorded,
  choice,
  select,
  disabled,
  submit,
}: {
  start: string;
  recorded: string;
  choice: string;
  select(value: string): void;
  disabled: boolean;
  submit(): void;
}) {
  const due = new Date(Date.parse(start) + 7 * 86400000);

  if (Date.now() < due.getTime()) {
    return (
      <p>
        Continue a leitura. Uma questão de juros sem pistas estará disponível aqui em{" "}
        {due.toLocaleDateString("pt-BR")}.
      </p>
    );
  }

  return (
    <>
      <Choices
        prompt={followup.prompt}
        choices={followup.choices}
        value={recorded || choice}
        select={select}
        disabled={Boolean(recorded)}
      />
      {recorded ? (
        <p role="status">
          {recorded === followup.answer ? "Você acertou." : "Reveja os dois períodos."}{" "}
          O saldo é 500 × 1,10 × 1,10 = R$ 605,00.
        </p>
      ) : (
        <Button disabled={disabled || !choice} onClick={submit}>
          Registrar tentativa sem pistas
        </Button>
      )}
    </>
  );
}
