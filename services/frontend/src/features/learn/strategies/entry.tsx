import { strategyPath } from "@/application/data";
import { Button, Icon } from "@/ui";

export function StrategyEntry() {
  return (
    <aside className="strategyEntry">
      <Icon name="compass" size={26} />
      <div>
        <h2>Estratégias de prova</h2>
        <p>Pratique a leitura dos enunciados e a escolha de métodos de resolução.</p>
      </div>
      <Button variant="light" to={strategyPath}>
        Explorar estratégias <Icon name="arrow" size={15} />
      </Button>
    </aside>
  );
}
