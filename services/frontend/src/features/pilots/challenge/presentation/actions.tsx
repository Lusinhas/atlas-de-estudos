import type { ReactNode } from "react";
import { Button, Icon } from "@/ui";

export function Actions({ children }: { children?: ReactNode }) {
  return (
    <div className="trainingActions">
      {children}
      <Button variant="light" to="/aulas">
        <Icon name="back" size={16} /> Voltar à biblioteca
      </Button>
    </div>
  );
}
