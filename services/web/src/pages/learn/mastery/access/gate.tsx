import type { ReactNode } from "react";
import { Button, Icon } from "@/ui";
import { MasteryFrame } from "../surface/frame";

interface GateProps {
  checked: boolean;
  read: boolean;
  mastered: boolean;
  error: boolean;
  unavailable?: boolean;
  retry(): void;
  href: string;
  children: ReactNode;
}

export function QuickGate({
  checked,
  read,
  mastered,
  error,
  unavailable,
  retry,
  href,
  children,
}: GateProps) {
  if (checked && read && mastered && !error) {
    return children;
  }

  return (
    <section className="quickGate" aria-labelledby="quick-gate-title">
      <div className="quickBadge" aria-hidden="true">
        <Icon name="lock" size={22} />
      </div>
      <div>
        <h2 id="quick-gate-title">Liberar a Aula rápida</h2>
        <p>
          {unavailable
            ? "Esta aula ainda não tem uma verificação disponível."
            : "Conclua a leitura e acerte pelo menos duas das três questões da verificação desta aula."}
        </p>
        <MasteryFrame>
          <div role="status">
            {error ? (
              <p>Não foi possível conferir seu progresso.</p>
            ) : unavailable ? null : checked ? (
              <ul className="gateSteps">
                <li>
                  <Icon name={read ? "check" : "book"} size={16} />
                  {read ? "Leitura concluída" : "Leitura a concluir"}
                </li>
                <li>
                  <Icon name={mastered ? "check" : "question"} size={16} />
                  {mastered ? "Verificação concluída" : "Verificação a concluir"}
                </li>
              </ul>
            ) : (
              <p>Consultando seu progresso…</p>
            )}
          </div>
        </MasteryFrame>
        <noscript>
          Ative o JavaScript para consultar o progresso do seu caderno.
        </noscript>
        <div className="actions">
          {error && <Button onClick={retry}>Tentar novamente</Button>}
          <Button to={href} variant={read || error ? "light" : "primary"}>
            Ler a aula
          </Button>
          {!unavailable && (
            <Button
              to={`${href}?modo=exercicios#verificacao`}
              variant={read && !error ? "primary" : "light"}
            >
              Fazer a verificação
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
