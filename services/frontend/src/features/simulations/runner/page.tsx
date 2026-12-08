import { useEffect, useState } from "react";
import { activeOwner, onOwnerChange } from "~/features/notebook/local";
import type { Catalog } from "~/features/practice/transport";
import { Frame } from "~/ui/practice";
import { signedIn } from "~/ui/session";
import { Runner, SetupHead } from "./session";

export function Simulation({ catalog }: { catalog: Catalog }) {
  const [owner, setOwner] = useState("");
  const [message, show] = useState("");

  useEffect(() => {
    if (!signedIn()) {
      setOwner("visitante");
      return;
    }

    let active = true;
    const unsubscribe = onOwnerChange(() => {
      active = false;
      setOwner("");
      show("O caderno ativo mudou. Reabra o simulado para continuar.");
    });
    activeOwner()
      .then((id) => active && setOwner(id))
      .catch(() => {
        if (active) {
          show("Não foi possível abrir o caderno. Reabra o simulado para continuar.");
        }
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  if (owner) {
    return <Runner key={owner} owner={owner} catalog={catalog} />;
  }

  return (
    <Frame>
      <SetupHead />
      {message ? (
        <p className="notice warning" role="status">
          {message} <a href="/simulados">Reabrir simulado</a>
        </p>
      ) : (
        <Waiting />
      )}
    </Frame>
  );
}

function Waiting() {
  return (
    <div className="pr-waiting" aria-hidden="true">
      <span className="skeleton" />
      <span className="skeleton" />
    </div>
  );
}
