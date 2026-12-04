import { Icon } from "@/ui/symbols";

export function ChoiceMarker({ result }: { result: "correct" | "incorrect" }) {
  const correct = result === "correct";

  return (
    <span className="choiceMarker">
      <Icon name={correct ? "check" : "close"} size={16} />
      <span>{correct ? "Gabarito" : "Sua resposta"}</span>
    </span>
  );
}
