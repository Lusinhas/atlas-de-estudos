import { Button } from "@/ui";
import { interestPath } from "../questions";

export function DiagnosticReturn() {
  return (
    <p className="pilotReturn">
      <Button variant="light" to={`${interestPath}#sondagem`}>
        Voltar à sondagem de juros
      </Button>
    </p>
  );
}
